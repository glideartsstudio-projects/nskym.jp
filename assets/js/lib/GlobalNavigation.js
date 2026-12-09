class GlobalNavigation {
	constructor(options) {
		this.options = this.getDefaults(options);
		this.menu = document.querySelector(this.options.selector.menu);
		this.overlay = document.querySelector(this.options.selector.overlay);
		this.isScrolling = true;
		this.init();
	}

	getDefaults(options) {
		const defaults = {
			selector: {
				menu: ".l-header-menu",
				overlay: ".c-overlay",
			},
			event: "click",
			trigger: "navigationOpened",
			trigger2: "navigationClosed",
		};

		return Object.assign({}, defaults, options);
	}

	init() {
		this.addListeners();
	}

	addListeners() {
		// menuが存在する場合のみ
		if (this.menu) {
			this.menu.addEventListener(this.options.event, () => {
				if (!document.body.classList.contains(this.options.trigger)) {
					document.body.classList.add(this.options.trigger);
				} else if (!document.body.classList.contains(this.options.trigger2)) {
					this._startClose();
				}
			});
		}

		// overlayが存在する場合のみ
		if (this.overlay) {
			this.overlay.addEventListener(this.options.event, () => {
				if (
					document.body.classList.contains(this.options.trigger) &&
					!document.body.classList.contains(this.options.trigger2)
				) {
					this._startClose();
				}
			});
		}
	}

	_startClose() {
		document.body.classList.add(this.options.trigger2);
		document.body.addEventListener(
			"animationend",
			() => {
				document.body.classList.remove(this.options.trigger);
				document.body.classList.remove(this.options.trigger2);
			},
			{ once: true },
		);
	}

	destroy() {
		// 必要ならremoveEventListener用に関数を保持する設計にすると良い
	}
}

export default GlobalNavigation;
