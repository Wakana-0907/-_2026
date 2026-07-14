<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xml:lang="ja" lang="ja">
<head>
    <meta http-equiv="Content-Type" content="text/html;charset=UTF-8" />
    <title>アンケート</title>
</head>
<body>
    <h2>端末アンケート</h2>
    <form action="enquete.php" method="POST">
        <input type="radio" name="ctype" value="Windows">Windows<br>
        <input type="radio" name="ctype" value="Macintosh">Macintosh<br>
        <input type="radio" name="ctype" value="iPhone">iPhone<br>
        <input type="submit" value="投票">
    </form>

    <?php
    $file = "enquete.dat";
    // 投票処理
    if (isset($_POST['ctype'])){
        $fp = fopen($file, "a");
        fwrite($fp, $_POST['ctype'] . "\n");
        fclose($fp);
    }
    // 結果表示
    if (file_exists($file)){
        $lines = file($file);
        echo "<h3>集計結果</h3>";
        foreach ($lines as $line) {
            echo htmlspecialchars($line) . "<br />";
        }
    }
    ?>
</body>
</html>