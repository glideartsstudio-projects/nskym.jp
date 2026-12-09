/* aiship RENTAL: allow rental start dates from today + OPTIONS.minimumDays calendar days (Japan time).
 * Paste the contents into User JS (without <script> tags).
 * This adds a browser-side restriction only; existing unavailable dates stay unavailable.
 */
(function () {
	"use strict";

	// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
	// 設定欄：受付日数と、毎年繰り返す休業期間を指定します。
	// 0 = 当日から ／ 3 = 3日後から ／ 5 = 5日後から ／ 7 = 7日後から
	// 暦日で計算します（土日祝を含む）。指定した日も選択可能です。
	// 例：11月25日に「5」を設定 → 11月30日以降が選択可能。
	// aiship側で予約済み・在庫なし等の不可日は、有効になりません。
	// 変更後は保存・反映し、商品ページを再読み込みしてください。
	// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

	var OPTIONS = {
		minimumDays: 10, // 本日から何日後の利用開始を受け付けるか
		closedPeriods: [
			// 毎年の休業期間。開始日・終了日とも含みます。
			{ start: "12-29", end: "01-05" }, // 年末年始（年またぎ対応）
			{ start: "08-10", end: "08-15" }, // 夏季休業
		],
	};

	if (!Number.isInteger(OPTIONS.minimumDays) || OPTIONS.minimumDays < 0) {
		console.error("レンタル日付設定：minimumDays は0以上の整数にしてください。");
		return;
	}

	if (window.__nskymRentalMinimumDaysInstalled) return;
	window.__nskymRentalMinimumDaysInstalled = true;

	var MINIMUM_DAYS = OPTIONS.minimumDays;
	var DAY_MS = 86400000;
	var blockedClass = "nskym-rental-too-soon";
	var originalState = new WeakMap();
	var highlightState = new WeakMap();
	var cellSelector = ".sysRentalSchedules td[data-rentalstartdate]";

	function dateNumber(value) {
		var match = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/.exec(String(value || "").trim());
		if (!match) return null;
		var year = Number(match[1]),
			month = Number(match[2]),
			day = Number(match[3]);
		var result = Date.UTC(year, month - 1, day);
		var check = new Date(result);
		return check.getUTCFullYear() === year && check.getUTCMonth() === month - 1 && check.getUTCDate() === day
			? result
			: null;
	}

	function earliestDate() {
		var now = new Date();
		var parts = new Intl.DateTimeFormat("en-US", {
			timeZone: "Asia/Tokyo",
			year: "numeric",
			month: "2-digit",
			day: "2-digit",
		}).formatToParts(now);
		var values = {};
		parts.forEach(function (part) {
			values[part.type] = part.value;
		});
		return Date.UTC(Number(values.year), Number(values.month) - 1, Number(values.day)) + MINIMUM_DAYS * DAY_MS;
	}

	function tooSoon(value) {
		var date = dateNumber(value);
		return date !== null && date < earliestDate();
	}

	function monthDay(value) {
		var match = /^(\d{2})-(\d{2})$/.exec(String(value || ""));
		if (!match) return null;
		var month = Number(match[1]),
			day = Number(match[2]);
		var check = new Date(Date.UTC(2000, month - 1, day));
		return check.getUTCMonth() === month - 1 && check.getUTCDate() === day ? month * 100 + day : null;
	}

	if (
		!Array.isArray(OPTIONS.closedPeriods) ||
		OPTIONS.closedPeriods.some(function (period) {
			return !period || monthDay(period.start) === null || monthDay(period.end) === null;
		})
	) {
		console.error("レンタル日付設定：休業期間は MM-DD の形式で指定してください。");
		return;
	}

	function isClosed(date) {
		var day = new Date(date);
		var value = (day.getUTCMonth() + 1) * 100 + day.getUTCDate();
		return OPTIONS.closedPeriods.some(function (period) {
			var start = monthDay(period.start),
				end = monthDay(period.end);
			return start <= end ? value >= start && value <= end : value >= start || value <= end;
		});
	}

	function scheduleFor(scope) {
		var rental = scope.closest(".sysRentalSchedules");
		if (!rental && scope.querySelector) rental = scope.querySelector(".sysRentalSchedules");
		if (!rental) return null;
		var info = rental.querySelector(".sysRentalScheduleInfo");
		if (!info) return null;
		function read(selector, attribute) {
			var element = info.querySelector(selector);
			var raw = element && element.getAttribute(attribute);
			return raw !== null && raw !== undefined && /^-?\d+$/.test(raw) ? Number(raw) : null;
		}
		var reach = read(".sysRentalReachDay", "data-rentalreachday");
		var useDays = read(".sysRentalUseDays", "data-rentalusedays");
		var returnDay = read(".sysRentalReturnDay", "data-rentalreturnday");
		var extensionScope = rental.closest("form") || rental.parentElement || rental;
		var extension =
			extensionScope.querySelector('select[name="rental_extend_date"]') ||
			extensionScope.querySelector('input[name="rental_extend_date"]');
		var extra = extension ? Number(extension.value) : 0;
		// 設定不足時に適当な日数で判定しない。受付を止めて確認を促す。
		if (
			reach === null ||
			useDays === null ||
			useDays < 1 ||
			returnDay === null ||
			!Number.isInteger(extra) ||
			extra < 0
		)
			return null;
		return { reach: reach, useDays: useDays + extra, returnDay: returnDay + extra };
	}

	function blockedReason(value, schedule) {
		var date = dateNumber(value);
		if (date === null) return "";
		if (tooSoon(value)) return "ご利用開始日は、本日から" + MINIMUM_DAYS + "日後以降をお選びください。";
		if (OPTIONS.closedPeriods.length === 0) return "";
		if (!schedule) return "お届け日・利用日数・返却日の設定を確認できません。店舗へお問い合わせください。";
		if (isClosed(date + schedule.reach * DAY_MS) || isClosed(date + schedule.returnDay * DAY_MS)) {
			return "お届け予定日・ご利用期間・返却日が休業期間に重ならない日程をお選びください。";
		}
		for (var i = 0; i < schedule.useDays; i++) {
			if (isClosed(date + i * DAY_MS))
				return "お届け予定日・ご利用期間・返却日が休業期間に重ならない日程をお選びください。";
		}
		return "";
	}

	// A disabled start date may still belong to the currently selected rental period.
	// Keep it disabled, but display the store's native period colors without strike-through.
	function refreshSelectedHighlight(cell) {
		var periodClasses = [
			"sysRentalSchedulesDays",
			"sysRentalSchedulesReach",
			"sysRentalSchedulesReturn",
			"sysRentalSchedulesSend",
		];
		var signature = periodClasses
			.filter(function (name) {
				return cell.classList.contains(name);
			})
			.join(" ");
		var oldSignature = highlightState.get(cell);
		if (!signature || !cell.classList.contains(blockedClass)) {
			if (cell.classList.contains("nskym-rental-selected-period"))
				cell.classList.remove("nskym-rental-selected-period");
			highlightState.delete(cell);
			return;
		}
		if (signature === oldSignature && cell.classList.contains("nskym-rental-selected-period")) return;
		var sample = cell.cloneNode(true);
		sample.removeAttribute("data-rentalstartdate");
		sample.removeAttribute("aria-disabled");
		sample.classList.remove("sysRentalSchedulesInvalid", blockedClass, "nskym-rental-selected-period");
		sample.classList.add("sysRentalSchedulesValid");
		sample.style.visibility = "hidden";
		sample.style.position = "absolute";
		sample.style.pointerEvents = "none";
		cell.parentElement.appendChild(sample);
		var computed = window.getComputedStyle(sample);
		cell.style.setProperty("--nskym-period-background", computed.backgroundColor);
		cell.style.setProperty("--nskym-period-color", computed.color);
		var sampleDay = sample.querySelector(".sysRentalSchedulesDay");
		cell.style.setProperty(
			"--nskym-period-day-color",
			sampleDay ? window.getComputedStyle(sampleDay).color : computed.color,
		);
		sample.remove();
		highlightState.set(cell, signature);
		cell.classList.add("nskym-rental-selected-period");
	}

	function restrictDates() {
		document.querySelectorAll(cellSelector).forEach(function (cell) {
			var reason = blockedReason(cell.getAttribute("data-rentalstartdate"), scheduleFor(cell));
			if (!reason) {
				var original = originalState.get(cell);
				if (original && cell.classList.contains(blockedClass)) {
					cell.classList.remove(blockedClass);
					if (original.valid) {
						cell.classList.remove("sysRentalSchedulesInvalid");
						cell.classList.add("sysRentalSchedulesValid");
					}
					if (original.aria === null) cell.removeAttribute("aria-disabled");
					else cell.setAttribute("aria-disabled", original.aria);
					originalState.delete(cell);
				}
				refreshSelectedHighlight(cell);
				return;
			}
			if (!originalState.has(cell))
				originalState.set(cell, {
					valid: cell.classList.contains("sysRentalSchedulesValid"),
					aria: cell.getAttribute("aria-disabled"),
				});
			if (cell.classList.contains("sysRentalSchedulesValid")) cell.classList.remove("sysRentalSchedulesValid");
			if (!cell.classList.contains("sysRentalSchedulesInvalid")) cell.classList.add("sysRentalSchedulesInvalid");
			if (!cell.classList.contains(blockedClass)) cell.classList.add(blockedClass);
			if (cell.getAttribute("aria-disabled") !== "true") cell.setAttribute("aria-disabled", "true");
			refreshSelectedHighlight(cell);
		});
	}

	function blockClick(event) {
		var target = event.target instanceof Element ? event.target : null;
		var cell = target && target.closest(cellSelector);
		if (!cell || !blockedReason(cell.getAttribute("data-rentalstartdate"), scheduleFor(cell))) return;
		event.preventDefault();
		event.stopImmediatePropagation();
	}

	function blockInvalidSubmission(event) {
		var form = event.target;
		if (!(form instanceof HTMLFormElement)) return;
		var fields = form.querySelectorAll('input[name="rental_start_date"]');
		for (var i = 0; i < fields.length; i++) {
			var reason = blockedReason(fields[i].value, scheduleFor(fields[i]));
			if (!reason) continue;
			event.preventDefault();
			event.stopImmediatePropagation();
			window.alert(reason);
			return;
		}
	}

	function start() {
		var style = document.createElement("style");
		style.textContent =
			"." +
			blockedClass +
			" .sysRentalSchedulesValidPrice { display:none !important; }" +
			"." +
			blockedClass +
			" { cursor:default !important; }" +
			".sysRentalSchedules td." +
			blockedClass +
			".nskym-rental-selected-period {" +
			"background:var(--nskym-period-background) !important;" +
			"color:var(--nskym-period-color) !important;text-decoration:none !important;}" +
			".sysRentalSchedules td." +
			blockedClass +
			".nskym-rental-selected-period .sysRentalSchedulesDay {" +
			"color:var(--nskym-period-day-color) !important;text-decoration:none !important;}";
		document.head.appendChild(style);
		restrictDates();
		// Calendar HTML and classes are replaced asynchronously when switching months.
		// Only schedule once per frame; idempotent updates avoid observer loops.
		var scheduled = false;
		var observer = new MutationObserver(function (records) {
			var relevant = records.some(function (record) {
				return (
					record.target instanceof Element &&
					(record.target.closest(".sysRentalSchedules") ||
						Array.from(record.addedNodes || []).some(function (node) {
							return (
								node instanceof Element &&
								(node.matches(".sysRentalSchedules") || node.querySelector(".sysRentalSchedules"))
							);
						}))
				);
			});
			if (!relevant || scheduled) return;
			scheduled = true;
			window.requestAnimationFrame(function () {
				scheduled = false;
				restrictDates();
			});
		});
		observer.observe(document.body, {
			childList: true,
			subtree: true,
			attributes: true,
			attributeFilter: [
				"class",
				"data-rentalstartdate",
				"data-rentalreachday",
				"data-rentalusedays",
				"data-rentalreturnday",
			],
		});
		document.addEventListener("visibilitychange", restrictDates);
		window.addEventListener("focus", restrictDates);
		window.setInterval(restrictDates, 60000);
	}

	document.addEventListener("click", blockClick, true);
	document.addEventListener(
		"keydown",
		function (event) {
			if (event.key === "Enter" || event.key === " ") blockClick(event);
		},
		true,
	);

	document.addEventListener("submit", blockInvalidSubmission, true);
	document.addEventListener(
		"change",
		function (event) {
			if (event.target instanceof Element && event.target.matches('[name="rental_extend_date"]')) restrictDates();
		},
		true,
	);

	if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
	else start();
})();
