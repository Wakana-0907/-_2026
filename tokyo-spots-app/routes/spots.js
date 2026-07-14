const express = require('express');
const router  = express.Router();
const pool    = require('../db/pool');

// ─────────────────────────────────────────────────────────────
// GET /api/spots
// クエリパラメータ:
//   category  : sightseeing | gourmet | park | museum | shopping | temple
//   area      : 浅草 | 上野 | 新宿 | 渋谷 | 銀座 | 秋葉原 | 六本木 | お台場 | 有明 | 豊洲 | 押上 | 丸の内
//   price     : 無料 | 〜500 | 〜1500 | 〜3000 | 3000〜
//   lat, lon  : 基準座標（数値）
//   radius    : 検索半径 km（数値、デフォルト 5）
// ─────────────────────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const { category, area, price, lat, lon, radius } = req.query;

    // 空間検索を使うかどうか
    const useGeo = lat && lon;
    const r      = parseFloat(radius) || 5.0;
    const clat   = parseFloat(lat);
    const clon   = parseFloat(lon);

    let query  = `
      SELECT
        s.spot_id,
        s.name,
        s.category,
        s.area,
        s.address,
        s.latitude,
        s.longitude,
        s.price_range,
        s.open_hour,
        s.close_hour,
        s.closed_day,
        s.url,
        s.description,
        ROUND(AVG(r.rating), 1) AS avg_rating,
        COUNT(r.review_id)      AS review_count
        ${useGeo
          ? `, ROUND(haversine_km($1::numeric, $2::numeric, s.latitude, s.longitude), 2) AS dist_km`
          : `, NULL::numeric AS dist_km`}
      FROM tokyo_spot s
      LEFT JOIN spot_review r ON s.spot_id = r.spot_id
    `;

    const conditions = [];
    // パラメータ番号は useGeo の場合 $1,$2 を座標で使うので $3 から開始
    const values     = useGeo ? [clat, clon] : [];
    let   paramIdx   = values.length + 1;

    if (useGeo) {
      conditions.push(
        `haversine_km($1::numeric, $2::numeric, s.latitude, s.longitude) <= $${paramIdx++}::numeric`
      );
      values.push(r);
    }
    if (category) {
      conditions.push(`s.category = $${paramIdx++}`);
      values.push(category);
    }
    if (area) {
      conditions.push(`s.area = $${paramIdx++}`);
      values.push(area);
    }
    if (price) {
      conditions.push(`s.price_range = $${paramIdx++}`);
      values.push(price);
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    query += `
      GROUP BY
        s.spot_id, s.name, s.category, s.area, s.address,
        s.latitude, s.longitude, s.price_range,
        s.open_hour, s.close_hour, s.closed_day, s.url, s.description
    `;
    query += useGeo
      ? ' ORDER BY dist_km'
      : ' ORDER BY s.spot_id';

    const result = await pool.query(query, values);
    res.json({ ok: true, count: result.rows.length, spots: result.rows });

  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, error: err.message });
  }
});

// ─────────────────────────────────────────────────────────────
// GET /api/spots/:id  — 1件詳細＋口コミ
// ─────────────────────────────────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);

    const spotRes = await pool.query(
      `SELECT s.*,
              ROUND(AVG(r.rating), 1) AS avg_rating,
              COUNT(r.review_id)      AS review_count
       FROM tokyo_spot s
       LEFT JOIN spot_review r ON s.spot_id = r.spot_id
       WHERE s.spot_id = $1
       GROUP BY s.spot_id`,
      [id]
    );
    if (spotRes.rows.length === 0) {
      return res.status(404).json({ ok: false, error: 'Not found' });
    }

    const reviewRes = await pool.query(
      `SELECT rating, review_text,
              TO_CHAR(review_date, 'YYYY-MM-DD') AS review_date
       FROM spot_review
       WHERE spot_id = $1
       ORDER BY review_date DESC`,
      [id]
    );

    res.json({
      ok:      true,
      spot:    spotRes.rows[0],
      reviews: reviewRes.rows,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, error: err.message });
  }
});

// ─────────────────────────────────────────────────────────────
// GET /api/spots/meta/filters  — フィルター選択肢一覧
// ─────────────────────────────────────────────────────────────
router.get('/meta/filters', async (req, res) => {
  try {
    const [cats, areas, prices] = await Promise.all([
      pool.query(`SELECT DISTINCT category FROM tokyo_spot ORDER BY category`),
      pool.query(`SELECT DISTINCT area     FROM tokyo_spot ORDER BY area`),
      pool.query(`SELECT DISTINCT price_range FROM tokyo_spot ORDER BY price_range`),
    ]);
    res.json({
      ok:         true,
      categories: cats.rows.map(r => r.category),
      areas:      areas.rows.map(r => r.area),
      prices:     prices.rows.map(r => r.price_range),
    });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

module.exports = router;
