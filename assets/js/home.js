let kv;

class KeyVisual {
	constructor(selector, { interval = 7000, fadeOverlap = 1200 } = {}) {
		this.el = document.querySelector(selector);
		if (!this.el) return;
		this.items = [...this.el.querySelectorAll(".p-kv-image-list .item")];
		this.interval = interval;
		this.fadeOverlap = fadeOverlap;
		this.index = 0;
		this.timer = null;
		this.running = false;

		if (!this.items.length) return;

		// 初期表示
		this.items[0].classList.add("is-active");
		this._restartKen(this.items[0]);

		document.addEventListener("visibilitychange", () => {
			document.hidden ? this.pause() : this.start();
		});

		// 画面内のみ再生（任意）
		if ("IntersectionObserver" in window) {
			const io = new IntersectionObserver(
				(es) => {
					es.forEach((e) => {
						if (e.isIntersecting && this.running) {
							this.start();
						} else {
							this.pause();
						}
					});
				},
				{ threshold: 0.1 },
			);
			io.observe(this.el);
		} else {
			// startしない
		}
	}

	_restartKen(item) {
		const img = item.querySelector("img");
		if (!img) return;
		img.classList.remove("ken-run");
		void img.offsetWidth; // reflowでCSS animationリセット
		img.classList.add("ken-run");
	}

	_tick = () => {
		if (!this.running) return;

		const cur = this.items[this.index];
		const nextIndex = (this.index + 1) % this.items.length;
		const nxt = this.items[nextIndex];

		// 次フレームを最前面に先出し（フェードIN）
		nxt.classList.add("is-next");
		this._restartKen(nxt);

		// 現在フレームは退場へ
		cur.classList.add("is-leaving");

		// フェード重なり終了後にクリーンアップ
		setTimeout(() => {
			cur.classList.remove("is-active", "is-leaving");
			nxt.classList.remove("is-next");
			nxt.classList.add("is-active");
			this.index = nextIndex;

			// 次サイクルを予約（ドリフト防止でsetTimeout連鎖）
			if (this.running) this.timer = setTimeout(this._tick, this.interval);
		}, this.fadeOverlap);
	};

	start() {
		if (this.items.length < 2) return;
		this.pause(); // ← 先にタイマーだけ止める
		this.running = true; // ← その後で running を true
		this.timer = setTimeout(this._tick, this.interval);
	}

	pause() {
		if (this.timer) clearTimeout(this.timer);
		this.timer = null;
		// running は変えない（visibilitychangeで再開しやすくするならここで false にしてもOK）
	}

	stop() {
		// 完全停止したいとき用
		this.pause();
		this.running = false;
	}

	next() {
		// 手動送り
		this.pause();
		this.running = true;
		this._tick();
	}
}

function createScrollSticky(options = {}) {
	const { target, onClass = "is-sticky", root = document.body, offset = 0 } = options;

	const el = typeof target === "string" ? document.querySelector(target) : target;

	if (!el) {
		console.warn("[createScrollSticky] target not found");
		return null;
	}

	let ticking = false;

	const update = () => {
		const rect = el.getBoundingClientRect();

		// 上端を超えたらON、上に戻ったらOFF
		const isSticky = rect.top <= offset;

		root.classList.toggle(onClass, isSticky);
		ticking = false;
	};

	const onScroll = () => {
		if (ticking) return;
		ticking = true;
		requestAnimationFrame(update);
	};

	window.addEventListener("scroll", onScroll, { passive: true });
	window.addEventListener("resize", onScroll);

	// 初期判定
	update();

	return {
		destroy() {
			window.removeEventListener("scroll", onScroll);
			window.removeEventListener("resize", onScroll);
			root.classList.remove(onClass);
		},
	};
}

document.addEventListener("DOMContentLoaded", () => {
	kv = new KeyVisual(".p-kv", { interval: 8000, fadeOverlap: 1500 });

	createScrollSticky({
		target: ".l-contents",
		offset: 0,
	});
});

window.addEventListener("load", () => {
	if (kv) kv.start();
});
