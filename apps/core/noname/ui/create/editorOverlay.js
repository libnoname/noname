import { ui } from "noname";

/** @typedef {import("./editor.js").CodeEditor} CodeEditor */

// 与 layout.css 中 .statusbar #window 的顶部留白保持一致
const statusbarHeight = 24;

/**
 * 同一时间只允许一个编辑器弹窗，避免多个弹窗互相覆盖窗口状态类。
 * @type {CodeEditor | null}
 */
let activeEditor = null;
/**
 * 正在初始化中的编辑器任务。首个 await 前登记，后续调用复用同一任务。
 * @type {Promise<import("@codemirror/view").EditorView | undefined> | null}
 */
let pendingEditor = null;

/**
 * 读取当前活动编辑器，避免调用方在 await 后被 TypeScript 的旧收窄影响。
 * @returns {CodeEditor | null}
 */
function getActiveEditor() {
	return activeEditor;
}

export class EditorOverlay {
	constructor() {
		/** @type {CodeEditor | null} */
		this.editor = null;
		this.editorHost = /** @type {Window & { saveNonameInput?: () => void }} */ (window);

		/** @type {HTMLDivElement | null} */
		this.container = null;
		/** @type {HTMLDivElement | null} */
		this.loading = null;
		/** @type {(() => void) | null} */
		this.saveHandler = null;
		/** @type {(() => void) | null} */
		this.viewportBinding = null;
		this.closed = false;
		this.ownsShortcutPause = false;
		this.ownsSystemPause = false;
		this.touching = false;
		this.pendingViewportSync = false;
	}

	/**
	 * 初始化入口：首个 await 前先挂载遮罩与加载取消入口，
	 * 防止首次加载期间用户切换底层表单，同时拦截安卓返回键。
	 * @param {Parameters<typeof createEditor>[0]} config
	 * @returns {Promise<import("@codemirror/view").EditorView | undefined>}
	 */
	async init(config) {
		try {
			// 必须在任何 await 之前同步完成：遮罩、暂停标记、触摸隔离、临时返回键处理
			this.mountOverlay();

			const { CodeEditor } = await import("./editor.js");
			if (this.closed) {
				return;
			}
			this.editor = new CodeEditor(this, config);
			const view = await this.editor.init();
			if (this.closed || !view) {
				return;
			}
			activeEditor = this.editor;
			view.focus();
			this.syncViewport();
			return view;
		} catch (error) {
			const cancelled = this.closed;
			this.destroy();
			if (!cancelled) {
				throw error;
			}
			return undefined;
		}
	}

	/**
	 * 同步挂载独立固定浮层、加载遮罩、取消入口与临时返回键处理器。
	 */
	mountOverlay() {
		const container = ui.create.div(".popup-container.editor2");
		document.documentElement.appendChild(container);
		container.classList.add("editor2-detached");
		this.container = container;

		if (!ui.window.classList.contains("shortcutpaused")) {
			ui.window.classList.add("shortcutpaused");
			this.ownsShortcutPause = true;
		}
		if (!ui.window.classList.contains("systempaused")) {
			ui.window.classList.add("systempaused");
			this.ownsSystemPause = true;
		}

		// 键盘事件不向游戏层冒泡（加载阶段同样生效）
		container.addEventListener("keydown", event => {
			event.stopPropagation();
			if (event.defaultPrevented || event.isComposing) {
				return;
			}
			if ((event.ctrlKey || event.metaKey) && !event.altKey && String(event.key ?? "").toLowerCase() === "s") {
				event.preventDefault();
				this.editor?.save();
			}
		});
		container.addEventListener("keyup", event => event.stopPropagation());

		const loading = ui.create.div(".editor2-loading", container);
		ui.create.div(".editor2-loading-text", "正在加载编辑器…", loading);
		const cancelButton = document.createElement("button");
		cancelButton.type = "button";
		cancelButton.className = "editor2-button";
		cancelButton.textContent = "取消";
		cancelButton.addEventListener("click", event => {
			event.preventDefault();
			event.stopPropagation();
			this.destroy();
		});
		loading.appendChild(cancelButton);
		this.loading = loading;

		// 初始化开始即注册返回键/保存键处理：view 尚未创建时直接取消初始化
		this.saveHandler = () => {
			if (this.editor?.view) {
				this.editor.save();
			} else {
				this.destroy();
			}
		};
		this.editorHost.saveNonameInput = this.saveHandler;

		this.bindViewport();
	}

	removeLoading() {
		if (this.loading) {
			this.loading.remove();
			this.loading = null;
		}
	}

	/**
	 * 绑定窗口与 visualViewport 变化，并隔离浮层内触摸事件，避免触发游戏全局手势。
	 */
	bindViewport() {
		if (this.viewportBinding || !this.container) {
			return;
		}
		const container = this.container;
		const stopTouch = event => {
			event.stopPropagation();
		};
		for (const type of ["touchstart", "touchmove", "touchend", "touchcancel"]) {
			container.addEventListener(type, stopTouch, { passive: true });
		}
		const startTouch = () => {
			this.touching = true;
		};
		const endTouch = () => {
			if (!this.touching) {
				return;
			}
			this.touching = false;
			if (this.pendingViewportSync) {
				this.pendingViewportSync = false;
				// 先让当前点击按用户看到的布局完成光标定位，再调整浮层与视口。
				setTimeout(() => this.updateViewport(), 50);
			}
		};
		container.addEventListener("touchstart", startTouch, { passive: true });
		container.addEventListener("touchend", endTouch, { passive: true });
		container.addEventListener("touchcancel", endTouch, { passive: true });

		const sync = () => this.syncViewport();
		const vv = window.visualViewport;
		window.addEventListener("resize", sync);
		if (vv) {
			vv.addEventListener("resize", sync);
			vv.addEventListener("scroll", sync);
		}

		this.viewportBinding = () => {
			for (const type of ["touchstart", "touchmove", "touchend", "touchcancel"]) {
				container.removeEventListener(type, stopTouch);
			}
			container.removeEventListener("touchstart", startTouch);
			container.removeEventListener("touchend", endTouch);
			container.removeEventListener("touchcancel", endTouch);
			window.removeEventListener("resize", sync);
			if (vv) {
				vv.removeEventListener("resize", sync);
				vv.removeEventListener("scroll", sync);
			}
		};

		this.syncViewport();
	}

	syncViewport() {
		if (this.touching) {
			this.pendingViewportSync = true;
			return;
		}
		this.updateViewport();
	}

	updateViewport() {
		if (this.closed || !this.container) {
			return;
		}
		const vv = window.visualViewport;
		const left = vv ? vv.offsetLeft : 0;
		// 独立浮层脱离了 body，需要自行保留 iOS 嵌入式状态栏的顶部避让
		const statusbarInset = document.body?.classList.contains("statusbar") ? statusbarHeight : 0;
		const top = (vv ? vv.offsetTop : 0) + statusbarInset;
		const width = vv ? vv.width : window.innerWidth;
		const height = Math.max(0, (vv ? vv.height : window.innerHeight) - statusbarInset);
		this.container.style.left = `${left}px`;
		this.container.style.top = `${top}px`;
		this.container.style.width = `${width}px`;
		this.container.style.height = `${height}px`;
		// 窗口/软键盘/页面平移后让 CodeMirror 重新测量坐标与行高缓存。
		this.editor?.view?.requestMeasure();
		this.editor?.keepCursorVisible();
	}

	/**
	 * 统一释放浮层、暂停状态、事件监听与 EditorView。
	 * 初始化中途失败时 view 可能尚未创建，这里必须允许无 view 清理。
	 */
	destroy() {
		if (this.closed) {
			return;
		}
		this.closed = true;
		if (pendingEditor) {
			// 初始化期间被取消时，允许下一次调用立即开始新的初始化任务
			pendingEditor = null;
		}
		if (this.viewportBinding) {
			this.viewportBinding();
			this.viewportBinding = null;
		}
		if (this.saveHandler && this.editorHost.saveNonameInput === this.saveHandler) {
			delete this.editorHost.saveNonameInput;
		}
		const container = this.container;
		this.container = null;
		this.loading = null;
		if (this.editor?.view) {
			try {
				this.editor.view.destroy();
			} catch (error) {
				console.error("销毁编辑器失败", error);
			}
			this.editor.view = undefined;
		}
		if (container) {
			container.remove();
		}
		if (this.ownsShortcutPause) {
			ui.window.classList.remove("shortcutpaused");
			this.ownsShortcutPause = false;
		}
		if (this.ownsSystemPause) {
			ui.window.classList.remove("systempaused");
			this.ownsSystemPause = false;
		}
		if (activeEditor === this.editor) {
			activeEditor = null;
		}
	}
}

/**
 * 创建 CodeMirror 6 编辑器弹窗。
 *
 * 达成以下目标：
 * - 保留原有的 `value / language / saveInput` 调用方式，所有旧调用点无需改动；
 * - 补充快捷键、未保存提示、字号与自动换行等编辑体验；
 * - 关闭时销毁 EditorView，避免反复打开导致监听器和 DOM 泄漏；
 * - 触摸屏下默认全屏，并跟随软键盘调整高度。
 *
 * @param {{ value?: string, language?: string, title?: string, saveInput?: (code: string) => unknown }} [config]
 * @returns {Promise<import("@codemirror/view").EditorView | undefined>}
 */
export async function createEditor(config = {}) {
	if (activeEditor) {
		activeEditor.view?.focus();
		return activeEditor.view;
	}
	if (pendingEditor) {
		const view = await pendingEditor;
		if (view && getActiveEditor()?.view === view) {
			view.focus();
		}
		return view;
	}

	const overlay = new EditorOverlay();
	/** @type {() => void} */
	let start = () => {};
	const task = new Promise((resolve, reject) => {
		start = () => overlay.init(config).then(resolve, reject);
	}).finally(() => {
		if (pendingEditor === task) {
			pendingEditor = null;
		}
	});
	pendingEditor = task;
	// 在 pendingEditor 登记之后再同步启动：遮罩与返回键处理仍会在首个 await 前完成
	start();
	return task;
}
