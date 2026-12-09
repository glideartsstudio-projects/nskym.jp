class CarouselSwipers {
	constructor(options = {}) {
		this.options = this.getDefaults(options);

		this.carousel = [];
		this.swipers = [];
		this.initialized = false;
		this.rafIds = [];

		this.init();
	}

	getDefaults(options) {
		const defaults = {
			selector: ".swiper",
			parameters: {},
			forceProgressbar: false,
			debug: false,

			// 自動再計算
			autoUpdate: true,
			autoUpdateFrames: [1, 2, 6],
		};

		return {
			...defaults,
			...options,
		};
	}

	log(...args) {
		if (!this.options.debug) return;
		console.log("[CarouselSwipers]", ...args);
	}

	getElements() {
		return Array.from(document.querySelectorAll(this.options.selector));
	}

	init() {
		this.destroy(false);

		this.carousel = this.getElements();
		this.swipers = [];

		if (!this.carousel.length) {
			this.initialized = true;
			return this;
		}

		this.carousel.forEach((element, index) => {
			const params = this._buildParams(element, index);
			const swiper = new Swiper(element, params);
			this.swipers.push(swiper);

			if (swiper.pagination) {
				swiper.pagination.update();
			}
		});

		this.initialized = true;

		if (this.options.autoUpdate) {
			this.scheduleAutoUpdates();
		}

		return this;
	}

	update() {
		if (!this.swipers.length) return this;

		this.swipers.forEach((swiper) => {
			if (!swiper) return;
			swiper.update();
			if (swiper.pagination) {
				swiper.pagination.update();
			}
		});

		return this;
	}

	scheduleAutoUpdates() {
		const frames = Array.isArray(this.options.autoUpdateFrames) ? this.options.autoUpdateFrames : [1, 2, 6];

		frames.forEach((frameCount) => {
			this.runAfterFrames(frameCount, () => {
				this.update();
			});
		});
	}

	runAfterFrames(frameCount, callback) {
		let count = 0;

		const tick = () => {
			count += 1;

			if (count >= frameCount) {
				callback();
				return;
			}

			const id = requestAnimationFrame(tick);
			this.rafIds.push(id);
		};

		const id = requestAnimationFrame(tick);
		this.rafIds.push(id);
	}

	clearRafs() {
		this.rafIds.forEach((id) => cancelAnimationFrame(id));
		this.rafIds = [];
	}

	_buildParams(element, index) {
		const params = this._cloneParams(this.options.parameters);
		const pgEl = element.querySelector(".swiper-pagination");

		if (pgEl) {
			params.pagination = {
				...(params.pagination || {}),
				el: pgEl,
			};
		}

		if (params.breakpoints && pgEl) {
			Object.keys(params.breakpoints).forEach((bp) => {
				const bpParams = params.breakpoints[bp];
				if (!bpParams) return;

				if (bpParams.pagination !== undefined) {
					bpParams.pagination = {
						...(bpParams.pagination || {}),
						el: pgEl,
					};

					if (this.options.forceProgressbar) {
						bpParams.pagination.type = "progressbar";
						bpParams.pagination.enabled = true;
					}
				}
			});
		}

		this._resolveThumbsSwiper(params, index);

		const userOn = params.on || {};
		params.on = {
			...userOn,

			breakpoint: (sw, bpParams) => {
				if (typeof userOn.breakpoint === "function") {
					userOn.breakpoint(sw, bpParams);
				}

				if (pgEl && bpParams?.pagination) {
					bpParams.pagination.el = pgEl;

					if (this.options.forceProgressbar) {
						bpParams.pagination.type = "progressbar";
						bpParams.pagination.enabled = true;
					}
				}

				if (sw.pagination) {
					sw.pagination.destroy();
					sw.pagination.init();
					sw.pagination.render();
					sw.pagination.update();
				}
			},

			resize: (sw) => {
				if (typeof userOn.resize === "function") {
					userOn.resize(sw);
				}

				sw.update();
				if (sw.pagination) {
					sw.pagination.update();
				}
			},
		};

		return params;
	}

	_cloneParams(src) {
		const params = { ...(src || {}) };

		if (params.pagination) params.pagination = { ...params.pagination };
		if (params.navigation) params.navigation = { ...params.navigation };
		if (params.thumbs) params.thumbs = { ...params.thumbs };
		if (params.on) params.on = { ...params.on };

		if (params.breakpoints) {
			const nextBreakpoints = {};

			Object.keys(params.breakpoints).forEach((key) => {
				nextBreakpoints[key] = { ...params.breakpoints[key] };

				if (nextBreakpoints[key].pagination) {
					nextBreakpoints[key].pagination = {
						...nextBreakpoints[key].pagination,
					};
				}
			});

			params.breakpoints = nextBreakpoints;
		}

		return params;
	}

	_resolveThumbsSwiper(params, index) {
		if (!params?.thumbs?.swiper) return;

		const thumbTarget = params.thumbs.swiper;

		if (thumbTarget && typeof thumbTarget === "object" && Array.isArray(thumbTarget.swipers)) {
			params.thumbs.swiper = thumbTarget.swipers[index] || thumbTarget.swipers[0] || null;
		}
	}

	_destroySwipers() {
		this.swipers.forEach((instance) => {
			if (!instance) return;

			try {
				if (instance.params?.loop && typeof instance.loopDestroy === "function") {
					instance.loopDestroy();
				}

				if (typeof instance.destroy === "function") {
					instance.destroy(true, true);
				}
			} catch (e) {
				this.log("Swiper destroy failed:", e);
			}
		});

		this.swipers = [];
	}

	_cleanupDom() {
		if (!this.carousel?.length) return;

		this.carousel.forEach((root) => {
			if (!root) return;

			root.classList.remove(
				"swiper-initialized",
				"swiper-horizontal",
				"swiper-vertical",
				"swiper-backface-hidden",
			);

			const wrapper = root.querySelector(".swiper-wrapper");
			if (wrapper) {
				wrapper.style.transform = "";
				wrapper.style.transitionDuration = "";
				wrapper.style.transitionDelay = "";
			}

			root.querySelectorAll(".swiper-slide").forEach((slide) => {
				slide.classList.remove(
					"swiper-slide-duplicate",
					"swiper-slide-duplicate-active",
					"swiper-slide-duplicate-next",
					"swiper-slide-duplicate-prev",
				);

				slide.style.width = "";
				slide.style.marginRight = "";
				slide.style.transform = "";
			});
		});
	}

	destroy(resetState = true) {
		this.clearRafs();
		this._destroySwipers();
		this._cleanupDom();

		if (resetState) {
			this.carousel = [];
			this.initialized = false;
		}

		return this;
	}
}

export default CarouselSwipers;
