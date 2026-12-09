var changeAccordion = () => {
	const selector = ".p-faq-list__item";

	document.addEventListener("click", (e) => {
		const target = checkMatchingTarget(e, selector);
		if (target) changeElement(target);
	});

	function changeElement(target) {
		target.classList.toggle("open");
	}
};

var checkMatchingTarget = (e, selector) => {
	let target = e.target;
	if (target && target.matches(selector)) return target;
	else return target.closest(selector);
};

document.addEventListener("DOMContentLoaded", () => {
	changeAccordion();
});
