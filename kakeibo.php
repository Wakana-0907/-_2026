<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xml:lang="ja" lang="ja">
<head>
    <meta http-equiv="Content-Type" content="text/html;charset=UTF-8" />
    <title>出納帳</title>
</head>
<body>
    <h2>出納帳</h2>
    <form action="kakeibo.php" method="POST">
        <select name="pm">
            <option value="plus">収入</option>
            <option value="minus">支出</option>
        </select>
        金額:<input type="text" name="kingaku" size="10">
        用途:<input type="text" name="yoto" size="20">
        <input type="submit" value="記録">
    </form>

    <hr>
    <?php
    $file = "kakeibo.dat";
    // データ保存処理
    if ($_SERVER['REQUEST_METHOD'] == 'POST'){
        $data = $_POST['pm'] . " " . $_POST['kingaku'] . " " . $_POST['yoto'] . "\n";
        $fp = fopen($file, "a");
        fwrite($fp, $data);
        fclose($fp);
    }
    // データ表示処理
    if (file_exists($file)){
        $fp = fopen($file, "r");
        echo "<h3>これまでの出納</h3>";
        while ($line = fgets($fp)) {
            echo htmlspecialchars($line) . "<br />";
        }
        fclose($fp);
    }
    ?>
</body>
</html>