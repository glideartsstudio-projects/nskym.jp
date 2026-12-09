import CarouselSwipers from "../../img/js/lib/CarouselSwipers.js";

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

function buildItemGalleryFromApiImages() {
	const apiImageAreas = document.querySelectorAll(".sysItemImages:not([data-gallery-ready])");

	apiImageAreas.forEach((area) => {
		if (area.querySelector(".swiper-main") || area.querySelector(".swiper-thumb")) return;

		const sourceList = area.querySelector(".sysImageListSimple");
		if (!sourceList) return;

		const sourceItems = Array.from(sourceList.children).filter((item) => item.querySelector("img"));
		if (!sourceItems.length) return;

		area.dataset.galleryReady = "true";

		if (!area.closest(".p-item-detail__image")) {
			area.classList.add("p-item-detail__image");
		}

		const main = document.createElement("div");
		main.className = "swiper-main";

		sourceList.classList.add("image", "swiper-wrapper");
		sourceItems.forEach((item) => item.classList.add("swiper-slide"));

		sourceList.parentNode.insertBefore(main, sourceList);
		main.appendChild(sourceList);

		const thumb = document.createElement("div");
		thumb.className = "swiper-thumb";

		const thumbList = document.createElement("ul");
		thumbList.className = "image swiper-wrapper";

		sourceItems.forEach((item) => {
			const thumbItem = document.createElement("li");
			const image = item.querySelector("img")?.cloneNode(true);

			if (!image) return;

			thumbItem.className = "swiper-slide";
			thumbItem.appendChild(image);
			thumbList.appendChild(thumbItem);
		});

		if (!thumbList.children.length) return;

		thumb.appendChild(thumbList);
		main.insertAdjacentElement("afterend", thumb);
	});
}

function initItemGallery() {
	const thumbItems = document.querySelectorAll(".swiper-thumb .swiper-slide");
	const mainItems = document.querySelectorAll(".swiper-main .swiper-slide");
	if (!thumbItems.length || !mainItems.length) return;

	const pcMq = window.matchMedia("(min-width: 1080px)");
	let mainCarousel = null;

	mainItems.forEach((item, index) => {
		if (item.id) return;
		item.id = `item-gallery-image-${index + 1}`;
	});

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

	thumbItems.forEach((thumb, index) => {
		thumb.setAttribute("role", "button");
		thumb.setAttribute("tabindex", "0");

		const activateThumb = () => {
			setActiveThumb(index);

			if (pcMq.matches) {
				const target = mainItems[index];
				if (target?.id) {
					if (window.location.hash === `#${target.id}`) {
						target.scrollIntoView({ behavior: "smooth", block: "start" });
						return;
					}

					window.location.hash = target.id;
					return;
				}

				target?.scrollIntoView({ behavior: "smooth", block: "start" });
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
	buildItemGalleryFromApiImages();
	initItemGallery();
});
