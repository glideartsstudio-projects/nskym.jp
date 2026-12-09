import GlobalNavigation from "../../img/js/lib/GlobalNavigation.js";
import InnerParallax from "../../img/js/lib/InnerParallax.js";
import Lenis from "../../img/js/lib/lenis.js";

document.addEventListener("DOMContentLoaded", () => {
	document.body.classList.add("domContentLoaded");

	const gnav = new GlobalNavigation();
	const inrprx = new InnerParallax();

	const lenis = new Lenis({
		lerp: 0.08,
		smoothWheel: true,
		smoothTouch: false,
	});

	function raf(time) {
		lenis.raf(time);
		requestAnimationFrame(raf);
	}

	requestAnimationFrame(raf);
});

window.addEventListener("load", () => {
	document.body.classList.add("onLoadComplete");
});
