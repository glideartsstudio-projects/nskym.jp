import CarouselSwipers from "../../assets/js/lib/CarouselSwipers.js";

function initAsideFilter() {
	const aside = document.querySelector(".p-aside");
	if (!aside) return;

	const html = document.body;
	const filter = document.querySelector(".c-filter");
	const closeBtn = aside.querySelector(".p-aside-head .close");
	const navItems = aside.querySelectorAll(".p-aside-nav li");

	if (filter) {
		filter.addEventListener("click", () => {
			html.classList.add("filterOpened");
		});
	}

	if (closeBtn) {
		closeBtn.addEventListener("click", () => {
			html.classList.remove("filterOpened");
		});
	}

	navItems.forEach((item) => {
		item.addEventListener("click", () => {
			aside.dataset.change = item.classList[0];
		});
	});
}

function initItemGallery() {
	const thumbItems = document.querySelectorAll(".swiper-thumb .swiper-slide");
	const mainItems = document.querySelectorAll(".swiper-main .swiper-slide");
	if (!thumbItems.length || !mainItems.length) return;

	const pcMq = window.matchMedia("(min-width: 1080px)");
	let mainCarousel = null;
	let scrollAnimationId = 0;

	const setActiveThumb = (index) => {
		thumbItems.forEach((thumb, i) => {
			thumb.classList.toggle("is-active", i === index);
			thumb.toggleAttribute("aria-current", i === index);
		});
	};

	const destroyCarousel = () => {
		mainCarousel?.destroy();
		mainCarousel = null;
	};

	const initCarousel = () => {
		if (mainCarousel || pcMq.matches) return;

		mainCarousel = new CarouselSwipers({
			selector: ".swiper-main",
			parameters: {
				slidesPerView: 1,
				on: {
					slideChange: (swiper) => {
						setActiveThumb(swiper.realIndex);
					},
				},
			},
		});
	};

	const syncMode = () => {
		if (pcMq.matches) {
			destroyCarousel();
			return;
		}

		initCarousel();
	};

	const getScrollTargetTop = (element) => {
		const imageArea = element.closest(".p-item-detail__image");
		const offsetValue = imageArea ? getComputedStyle(imageArea).getPropertyValue("--item-gallery-scroll-offset") : "";
		const offset = parseFloat(offsetValue) || 0;
		const maxTop = document.documentElement.scrollHeight - window.innerHeight;
		const top = element.getBoundingClientRect().top + window.scrollY - offset;

		return Math.max(0, Math.min(top, maxTop));
	};

	const smoothScrollTo = (targetTop) => {
		if (scrollAnimationId) cancelAnimationFrame(scrollAnimationId);

		const startTop = window.scrollY;
		const distance = targetTop - startTop;
		const duration = Math.min(700, Math.max(320, Math.abs(distance) * 0.45));
		const startTime = performance.now();
		const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

		const tick = (now) => {
			const progress = Math.min((now - startTime) / duration, 1);

			window.scrollTo(0, startTop + distance * easeOutCubic(progress));

			if (progress < 1) {
				scrollAnimationId = requestAnimationFrame(tick);
				return;
			}

			scrollAnimationId = 0;
		};

		scrollAnimationId = requestAnimationFrame(tick);
	};

	thumbItems.forEach((thumb, index) => {
		thumb.setAttribute("role", "button");
		thumb.setAttribute("tabindex", "0");

		const activateThumb = () => {
			setActiveThumb(index);

			if (pcMq.matches) {
				const target = mainItems[index];
				if (target) smoothScrollTo(getScrollTargetTop(target));
				return;
			}

			mainCarousel?.swipers[0]?.slideTo(index);
		};

		thumb.addEventListener("pointerdown", (event) => {
			if (!pcMq.matches) return;
			event.preventDefault();
			activateThumb();
		});

		thumb.addEventListener("click", () => {
			if (pcMq.matches) return;
			activateThumb();
		});

		thumb.addEventListener("keydown", (event) => {
			if (event.key !== "Enter" && event.key !== " ") return;
			event.preventDefault();
			activateThumb();
		});
	});

	const observer = new IntersectionObserver(
		(entries) => {
			if (!pcMq.matches) return;

			entries.forEach((entry) => {
				if (!entry.isIntersecting) return;
				const index = [...mainItems].indexOf(entry.target);
				setActiveThumb(index);
			});
		},
		{ threshold: 0.5 },
	);

	mainItems.forEach((item) => observer.observe(item));
	setActiveThumb(0);
	syncMode();

	pcMq.addEventListener("change", () => {
		syncMode();
		setActiveThumb(0);
	});
}

document.addEventListener("DOMContentLoaded", () => {
	initAsideFilter();
	initItemGallery();
});
