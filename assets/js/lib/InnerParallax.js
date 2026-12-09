export default class InnerParallax {
	constructor(options = {}) {
		const { wrap = ".js-parallax", item = "[data-parallax]", defaultSpeed = 0.2 } = options;

		this.wraps = [...document.querySelectorAll(wrap)];

		this.items = this.wraps
			.map((wrapEl) => {
				const targets = [...wrapEl.querySelectorAll(item)];

				if (!targets.length) return null;

				return {
					wrap: wrapEl,
					targets: targets.map((el) => ({
						el,
						speed: parseFloat(el.dataset.speed) || defaultSpeed,
						direction: el.dataset.reverse === "true" ? 1 : -1,
					})),
					isInView: false,
				};
			})
			.filter(Boolean);

		if (!this.items.length) {
			console.warn("[InnerParallax] no items");
			return;
		}

		this.ticking = false;

		this.onScroll = this.onScroll.bind(this);
		this.update = this.update.bind(this);

		this.initObserver();
		this.init();
	}

	init() {
		window.addEventListener("scroll", this.onScroll, { passive: true });
		window.addEventListener("resize", this.onScroll);

		this.onScroll();
	}

	initObserver() {
		this.observer = new IntersectionObserver(
			(entries) => {
				entries.forEach((entry) => {
					const item = this.items.find((i) => i.wrap === entry.target);
					if (!item) return;

					item.isInView = entry.isIntersecting;
				});

				this.onScroll();
			},
			{
				threshold: 0,
			},
		);

		this.items.forEach((item) => {
			this.observer.observe(item.wrap);
		});
	}

	onScroll() {
		if (this.ticking) return;

		this.ticking = true;
		requestAnimationFrame(this.update);
	}

	update() {
		this.items.forEach((item) => {
			if (!item.isInView) return;

			const rect = item.wrap.getBoundingClientRect();

			const wrapCenter = rect.top + rect.height / 2;
			const viewportCenter = window.innerHeight / 2;

			const offset = wrapCenter - viewportCenter;

			item.targets.forEach((t) => {
				const y = offset * t.speed * t.direction;
				t.el.style.transform = `translate3d(0, ${y}px, 0)`;
			});
		});

		this.ticking = false;
	}

	destroy() {
		window.removeEventListener("scroll", this.onScroll);
		window.removeEventListener("resize", this.onScroll);

		if (this.observer) {
			this.observer.disconnect();
		}

		this.items.forEach((item) => {
			item.targets.forEach((t) => {
				t.el.style.transform = "";
			});
		});
	}
}
