<!DOCTYPE html>
<html lang="ja">
	<head>


		<meta http-equiv="Content-Type" content="text/html; charset=UTF-8">
		<meta content="width=device-width, initial-scale=1, user-scalable=yes, viewport-fit=cover" name="viewport">
		<meta content="black-translucent" name="apple-mobile-web-app-status-bar-style">

		<meta name="description" content="<?php
		if ($DESCRIPTION) {
			echo $DESCRIPTION;
		} else {
			echo '錦屋マリエマリエは昭和21年（1946年）創業の『きもの工芸 錦屋』から受け継がれる日本の美しいきもの文化を呉服販売、および婚礼衣装レンタルを通じて、より多くのお客様へお伝えする事を心待ちにしております。';
		}
		?>">
		<meta name="keywords" content="<?php
		if ($KEYWORDS) {
			echo $KEYWORDS . '錦屋,マリエマリエ,錦屋マリエマリエ,貸衣装,婚礼衣装,七五三,着物,日枝神社,香取神宮,四谷';
		} else {
			echo '錦屋,マリエマリエ,錦屋マリエマリエ,貸衣装,婚礼衣装,七五三,着物,日枝神社,香取神宮,四谷';
		}
		?>">

		<title><?php
			$url = $_SERVER['REQUEST_URI'];
			if ( $url === $ROOT_DIR ) {
				echo '錦屋マリエマリエ';
			} else {
				if ($TITLE) echo $TITLE, ' | 錦屋マリエマリエ';
			}
		?></title>

		<meta property="og:title" content="<?php
			$url = $_SERVER["REQUEST_URI"];
			if ( $url === $ROOT_DIR ) {
				echo "錦屋マリエマリエ";
			} else {
				if ($TITLE) echo $TITLE, " | 錦屋マリエマリエ";
			}
		?>">
		<meta property="og:site_name" content="錦屋マリエマリエ">
		<meta property="og:description" content="<?php
		if ($DESCRIPTION) {
			echo $DESCRIPTION;
		} else {
			echo '錦屋マリエマリエは昭和21年（1946年）創業の『きもの工芸 錦屋』から受け継がれる日本の美しいきもの文化を呉服販売、および婚礼衣装レンタルを通じて、より多くのお客様へお伝えする事を心待ちにしております。';
		}
		?>">
		<meta property="og:type" content="website">
		<meta property="og:url" content="<?php echo (empty($_SERVER['HTTPS']) ? 'http://' : 'https://') . $_SERVER['HTTP_HOST'] . $_SERVER['REQUEST_URI']; ?>">
		<meta property="og:image" content="<?php echo $ROOT_DIR; ?>assets/images/common/facebook-og-image.png">
		<meta property="og:locale" content="ja_JP">

		<link rel="preconnect" href="https://fonts.googleapis.com">
		<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
		<link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&family=Playfair+Display:ital,wght@0,400..900;1,400..900&display=swap" rel="stylesheet">

		<link rel="icon" href="<?php echo $ROOT_DIR; ?>assets/images/common/favicon.ico">
		<link rel="stylesheet" href="<?php echo $ROOT_DIR; ?>assets/css/common.css">
		<?php echo $UNIQUE_CSS; ?>

		<script src="<?php echo $ROOT_DIR; ?>assets/js/common.js" type="module" defer></script>
		<?php echo $UNIQUE_SCRIPT; ?>




