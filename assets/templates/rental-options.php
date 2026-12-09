<?php

	$rentalOptionSets = [
		'formal' => [
			'label' => '留袖・訪問着・小紋用',
			'items' => [
				['腰紐', '4本', 'icon_koshihimo.svg'],
				['帯板', '1枚', 'icon_obiita.svg'],
				['帯枕', '1個', 'icon_obimakura.svg'],
				['衿芯', '1本', 'icon_erishin.svg'],
				['伊達締め', '2本', 'icon_datejime.svg'],
				['タオル', '3枚', 'icon_ towel.svg'],
				['コーリンベルト', '1本', 'icon_ belt.svg'],
			],
		],
		'furisode' => [
			'label' => '振袖用',
			'items' => [
				['腰紐', '5本', 'icon_koshihimo.svg'],
				['三重仮紐', '1本', 'icon_karihimo.svg'],
				['帯板', '前板・後板 各1枚', 'icon_obiita.svg'],
				['帯枕', '1個', 'icon_obimakura.svg'],
				['衿芯', '1本', 'icon_erishin.svg'],
				['伊達締め', '2本', 'icon_datejime.svg'],
				['タオル', '4枚', 'icon_ towel.svg'],
				['コーリンベルト', '1本', 'icon_ belt.svg'],
			],
		],
		'hakama' => [
			'label' => '二尺袖・卒業袴用',
			'items' => [
				['腰紐', '5本', 'icon_koshihimo.svg'],
				['帯板', '1枚', 'icon_obiita.svg'],
				['衿芯', '1本', 'icon_erishin.svg'],
				['伊達締め', '2本', 'icon_datejime.svg'],
				['タオル', '2枚', 'icon_ towel.svg'],
				['コーリンベルト', '1本', 'icon_ belt.svg'],
			],
		],
	];
	$rentalOptionSet = $rentalOptionSets[$RENTAL_OPTION_TYPE ?? 'furisode'];

?>

<section class="p-item-options" aria-labelledby="rental-options-title">
	<header class="p-item-options__heading">
		<h3 id="rental-options-title" class="p-item-options__title u-txt-font-serif">レンタルオプション</h3>
	</header>

	<div class="p-item-options__group">
		<ul class="p-item-options__items p-item-options__items--pair" aria-label="草履バッグセットの内容">
			<li>
				<img src="../assets/images/rental/icon_zori.svg" alt="" width="52" height="56" loading="lazy">
				<span class="p-item-options__item-name">草履</span>
				<span class="p-item-options__quantity">1足</span>
			</li>
			<li>
				<img src="../assets/images/rental/icon_bag.svg" alt="" width="52" height="56" loading="lazy">
				<span class="p-item-options__item-name">バッグ</span>
				<span class="p-item-options__quantity">1点</span>
			</li>
		</ul>
		<div class="p-item-options__intro">
			<h4 class="p-item-options__name u-txt-font-serif">草履バッグセット</h4>
			<p class="p-item-options__price"><span class="u-txt-font-number">11,000</span>円<span>（税込）</span></p>
			<p class="p-item-options__description">草履とバッグをセットでお貸し出しいたします。</p>
		</div>
	</div>

	<div class="p-item-options__group">
		<ul class="p-item-options__items" aria-label="<?php echo $rentalOptionSet['label']; ?>の着付け小物">
			<?php foreach ($rentalOptionSet['items'] as [$name, $quantity, $icon]): ?>
				<li>
					<img src="../assets/images/rental/<?php echo rawurlencode($icon); ?>" alt="" width="52" height="56" loading="lazy">
					<span class="p-item-options__item-name"><?php echo $name; ?></span>
					<span class="p-item-options__quantity"><?php echo $quantity; ?></span>
				</li>
			<?php endforeach; ?>
		</ul>
		<div class="p-item-options__intro">
			<h4 class="p-item-options__name u-txt-font-serif">着付け小物一式</h4>
			<p class="p-item-options__price"><span class="u-txt-font-number">5,500</span>円<span>（税込）</span></p>
			<p class="p-item-options__description">小物は一式でのお貸し出しとなります。</p>
		</div>
	</div>

	<div class="p-item-options__notice">
		<p class="p-item-options__notice-title">お客様にご用意いただくもの・ご注意</p>
		<ul class="c-notice">
			<li>肌着（肌襦袢・裾よけ）・足袋など直接肌につけるものは、衛生上の理由からレンタルしておりません。お客様ご自身でご用意ください。</li>
			<li>肌着・足袋は店舗での販売のみとなり、オンラインショップでは販売しておりません。</li>
			<li>オプション品の紛失・破損時のご請求額は、四谷本店に確認のうえ、別途ご案内いたします。ご利用規約にも追記予定です。</li>
		</ul>
	</div>
</section>
