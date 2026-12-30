import { lib, game, get, _status, ai, ui } from "noname";

const fontSizeConfig = "codeMirror_fontSize";
const lineWrappingConfig = "codeMirror_lineWrapping";
const fullscreenConfig = "codeMirror_fullscreen";
const defaultFontSize = 16;
const minFontSize = 12;
const maxFontSize = 32;
// 与 layout.css 中 .statusbar #window 的顶部留白保持一致
const statusbarHeight = 24;

/** @type {{ owner: unknown, theme: import("@codemirror/state").Extension } | null} */
let fontThemeCache = null;

/** @type {Record<string, string>} */
const languageLabels = {
	javascript: "JavaScript",
	typescript: "TypeScript",
	json: "JSON",
	css: "CSS",
	html: "HTML",
	markdown: "Markdown",
	vue: "Vue",
};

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

/**
 * @param {unknown} value
 * @returns {number}
 */
function parseFontSize(value) {
	const size = Number.parseFloat(String(value ?? ""));
	if (!Number.isFinite(size)) {
		return defaultFontSize;
	}
	return Math.min(maxFontSize, Math.max(minFontSize, Math.round(size)));
}

class CodeEditor {
	/**
	 * @param {{ value?: string, language?: string, title?: string, saveInput?: (code: string) => unknown }} [config]
	 */
	constructor(config = {}) {
		this.value = config.value ?? "";
		this.language = config.language ?? "javascript";
		this.title = config.title;
		this.saveInput = config.saveInput ?? (() => {});
		this.touchscreen = !!lib.config.touchscreen;
		this.editorHost = /** @type {Window & { saveNonameInput?: () => void }} */ (window);

		/** @type {HTMLDivElement | null} */
		this.container = null;
		/** @type {HTMLDivElement | null} */
		this.loading = null;
		/** @type {HTMLDivElement | null} */
		this.page = null;
		/** @type {HTMLDivElement | null} */
		this.toolbar = null;
		/** @type {HTMLDivElement | null} */
		this.body = null;
		/** @type {HTMLDivElement | null} */
		this.errorBar = null;
		/** @type {HTMLDivElement | null} */
		this.statusLeft = null;
		/** @type {HTMLDivElement | null} */
		this.statusRight = null;
		/** @type {HTMLButtonElement | null} */
		this.fontSizeDown = null;
		/** @type {HTMLButtonElement | null} */
		this.fontSizeUp = null;
		/** @type {HTMLButtonElement | null} */
		this.wrapButton = null;
		/** @type {HTMLButtonElement | null} */
		this.fullscreenButton = null;
		/** @type {HTMLButtonElement | null} */
		this.cancelButton = null;
		/** @type {HTMLButtonElement | null} */
		this.saveButton = null;

		/** @type {any} */
		this.modules = null;
		/** @type {import("@codemirror/view").EditorView | undefined} */
		this.view = undefined;
		/** @type {import("@codemirror/state").Text | undefined} */
		this.savedDoc = undefined;
		/** @type {any} */
		this.wrapCompartment = null;
		/** @type {any} */
		this.editableCompartment = null;

		this.fontSize = parseFontSize(lib.config[fontSizeConfig]);
		this.wrap = typeof lib.config[lineWrappingConfig] == "boolean" ? lib.config[lineWrappingConfig] : this.touchscreen;
		this.fullscreen = typeof lib.config[fullscreenConfig] == "boolean" ? lib.config[fullscreenConfig] : this.touchscreen;

		/** @type {(() => void) | null} */
		this.saveHandler = null;
		/** @type {(() => void) | null} */
		this.viewportBinding = null;
		this.saving = false;
		this.closed = false;
		this.ownsShortcutPause = false;
		this.ownsSystemPause = false;
		this.touching = false;
		this.pendingViewportSync = false;
	}

	/**
	 * 初始化入口：首个 await 前先挂载遮罩与加载取消入口，
	 * 防止首次加载期间用户切换底层表单，同时拦截安卓返回键。
	 * @returns {Promise<import("@codemirror/view").EditorView | undefined>}
	 */
	async init() {
		try {
			// 必须在任何 await 之前同步完成：遮罩、暂停标记、触摸隔离、临时返回键处理
			this.mountOverlay();

			const [{ basicSetup }, { EditorView, keymap }, { linter, lintGutter }, { search, openSearchPanel }, { Compartment, EditorState, Prec }, { indentUnit }, { indentWithTab }] = await Promise.all([import("codemirror"), import("@codemirror/view"), import("@codemirror/lint"), import("@codemirror/search"), import("@codemirror/state"), import("@codemirror/language"), import("@codemirror/commands")]);
			if (this.closed) {
				return;
			}
			this.modules = { basicSetup, EditorView, keymap, linter, lintGutter, search, openSearchPanel, Compartment, EditorState, Prec, indentUnit, indentWithTab };
			this.wrapCompartment = new Compartment();
			this.editableCompartment = new Compartment();

			this.createToolbar();
			const extensions = await this.createExtensions();
			if (this.closed) {
				return;
			}

			this.createView(extensions);
			if (!this.view || !this.container) {
				return;
			}
			this.removeLoading();
			this.applyFullscreen();
			this.applyFontSize();
			this.updateStatus();

			activeEditor = this;
			this.view.focus();
			this.syncViewport();
			return this.view;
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
				this.save();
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
			this.requestClose();
		});
		loading.appendChild(cancelButton);
		this.loading = loading;

		// 初始化开始即注册返回键/保存键处理：view 尚未创建时直接取消初始化
		this.saveHandler = () => {
			if (this.view) {
				this.save();
			} else {
				this.requestClose();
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
		this.view?.requestMeasure();
		this.keepCursorVisible();
	}

	/**
	 * 软键盘弹出等导致可视高度缩小时，确保光标仍处于可滚动可视区域内。
	 */
	keepCursorVisible() {
		const view = this.view;
		const EditorView = this.modules?.EditorView;
		if (!view || !EditorView || this.closed) {
			return;
		}
		const head = view.state.selection.main.head;
		view.dispatch({
			effects: EditorView.scrollIntoView(head, { y: "nearest", x: "nearest" }),
		});
	}

	/**
	 * 固定主题只创建一次，字号通过 CSS 自定义属性调整，
	 * 避免 CodeMirror 的 style-mod 在反复打开或调整字号时持续累积样式表。
	 * @returns {import("@codemirror/state").Extension}
	 */
	fontTheme() {
		const EditorView = this.modules.EditorView;
		if (!fontThemeCache || fontThemeCache.owner !== EditorView) {
			fontThemeCache = {
				owner: EditorView,
				theme: EditorView.theme({
					"&": {
						fontSize: "var(--editor2-font-size, 16px)",
					},
					".cm-scroller": {
						fontFamily: 'SFMono-Regular, Consolas, "Liberation Mono", Menlo, "Courier New", monospace',
						lineHeight: "1.6",
					},
					".cm-content": {
						padding: "6px 0",
					},
				}),
			};
		}
		return fontThemeCache.theme;
	}

	createToolbar() {
		const container = this.container;
		if (!container) {
			return;
		}
		const page = ui.create.div(".editor-page", container);
		this.page = page;
		this.toolbar = ui.create.div(".editor2-toolbar", page);
		this.body = ui.create.div(".editor2-body", page);
		this.errorBar = ui.create.div(".editor2-error", page);
		const statusBar = ui.create.div(".editor2-status", page);
		this.statusLeft = ui.create.div(".editor2-status-left", "", statusBar);
		this.statusRight = ui.create.div(".editor2-status-right", "", statusBar);

		const titleNode = ui.create.div(".editor2-title", this.title || "代码编辑器", this.toolbar);
		titleNode.title = this.title || "代码编辑器";

		this.fontSizeDown = this.addButton("A−", () => this.changeFontSize(-2), { title: "减小字号" });
		this.fontSizeUp = this.addButton("A＋", () => this.changeFontSize(2), { title: "增大字号" });
		this.wrapButton = this.addButton(
			"换行",
			() => {
				const view = this.view;
				if (!view) {
					return;
				}
				this.wrap = !this.wrap;
				game.saveConfig(lineWrappingConfig, this.wrap);
				this.wrapButton?.classList.toggle("on", this.wrap);
				view.dispatch({ effects: this.wrapCompartment.reconfigure(this.wrap ? this.modules.EditorView.lineWrapping : []) });
				view.focus();
			},
			{ title: "自动换行" }
		);
		this.wrapButton.classList.toggle("on", this.wrap);
		this.addButton(
			"搜索",
			() => {
				if (this.view) {
					this.modules.openSearchPanel(this.view);
				}
			},
			{ title: "搜索（Ctrl+F）" }
		);
		this.fullscreenButton = this.addButton("全屏", () => this.applyFullscreenToggle(), { title: "全屏显示" });
		this.cancelButton = this.addButton("取消", () => this.requestClose(), { title: "放弃修改并关闭（Esc）" });
		this.saveButton = this.addButton("保存", () => this.save(), { title: "保存（Ctrl+S）", primary: true });
	}

	/**
	 * @param {string} label
	 * @param {() => void} onclick
	 * @param {{ title?: string, primary?: boolean }} [options]
	 * @returns {HTMLButtonElement}
	 */
	addButton(label, onclick, options = {}) {
		const button = document.createElement("button");
		button.type = "button";
		button.className = "editor2-button";
		if (options.primary) {
			button.classList.add("primary");
		}
		if (options.title) {
			button.title = options.title;
		}
		button.textContent = label;
		button.addEventListener("click", event => {
			event.preventDefault();
			event.stopPropagation();
			onclick();
		});
		this.toolbar?.appendChild(button);
		return button;
	}

	/**
	 * @returns {Promise<import("@codemirror/state").Extension[]>}
	 */
	async createExtensions() {
		const { basicSetup, EditorView, keymap, lintGutter, search, EditorState, Prec, indentUnit, indentWithTab } = this.modules;
		const extensions = [
			basicSetup,
			lintGutter(),
			search({ top: true }),
			EditorState.tabSize.of(4),
			indentUnit.of("\t"),
			this.fontTheme(),
			this.wrapCompartment.of(this.wrap ? EditorView.lineWrapping : []),
			this.editableCompartment.of(EditorView.editable.of(true)),
			// 保存期间拒绝一切文档变更，避免回调完成时用旧快照关闭窗口而丢失后续输入。
			EditorState.transactionFilter.of(transaction => (this.saving && transaction.docChanged ? [] : transaction)),
			EditorView.updateListener.of(update => {
				if (update.docChanged) {
					this.hideError();
				}
				if (update.docChanged || update.selectionSet) {
					this.updateStatus();
				}
			}),
			Prec.high(
				keymap.of([
					indentWithTab,
					{
						key: "Mod-s",
						preventDefault: true,
						run: () => {
							this.save();
							return true;
						},
					},
					{
						key: "Mod-Enter",
						preventDefault: true,
						run: () => {
							this.save();
							return true;
						},
					},
					{
						key: "Escape",
						run: () => {
							// 搜索面板或补全提示由 CodeMirror 自己关闭，避免误关编辑器
							if (this.view?.dom.querySelector(".cm-search") || this.view?.dom.querySelector(".cm-tooltip")) {
								return false;
							}
							this.requestClose();
							return true;
						},
					},
				])
			),
			EditorView.contentAttributes.of({
				spellcheck: "false",
				autocorrect: "off",
				autocapitalize: "off",
			}),
		];
		await this.createLanguageExtensions(extensions);
		return extensions;
	}

	/**
	 * @param {import("@codemirror/state").Extension[]} extensions
	 */
	async createLanguageExtensions(extensions) {
		const language = this.language;
		if (language === "javascript" || language === "typescript") {
			const { javascript, scopeCompletionSource, javascriptLanguage, esLint } = await import("@codemirror/lang-javascript");
			if (this.closed) {
				return;
			}
			const { security } = await import("@/util/sandbox.js");
			if (this.closed) {
				return;
			}
			let proxyWindow = Object.assign({}, window, {
				_status: _status,
				lib: lib,
				game: game,
				ui: ui,
				get: get,
				ai: ai,
				player: lib.element.player,
				card: lib.element.card,
				event: lib.element.event,
				dialog: lib.element.dialog,
			});
			if (security.isSandboxRequired()) {
				const { Monitor, AccessAction } = security.importSandbox();
				new Monitor()
					.action(AccessAction.DEFINE)
					.action(AccessAction.WRITE)
					.action(AccessAction.DELETE)
					.require("target", proxyWindow)
					.require("property", "_status", "lib", "game", "ui", "get", "ai", "player", "card", "event", "dialog")
					.then((access, nameds, control) => {
						if (access.action == AccessAction.DEFINE) {
							control.preventDefault();
							control.stopPropagation();
							control.setReturnValue(false);
							return;
						}

						//
						control.overrideParameter("target", window);
					})
					.start();
			} else {
				const keys = ["_status", "lib", "game", "ui", "get", "ai", "player", "card", "event", "dialog"];

				for (const key of keys) {
					const descriptor = Reflect.getOwnPropertyDescriptor(proxyWindow, key);
					if (!descriptor) {
						continue;
					}
					descriptor.writable = false;
					descriptor.enumerable = true;
					descriptor.configurable = false;
					Reflect.defineProperty(proxyWindow, key, descriptor);
				}

				proxyWindow = new Proxy(proxyWindow, {
					set(target, propertyKey, value, receiver) {
						if (typeof propertyKey == "string" && keys.includes(propertyKey)) {
							return Reflect.set(target, propertyKey, value, receiver);
						}

						return Reflect.set(window, propertyKey, value);
					},
				});
			}

			extensions.push(
				javascript({ typescript: true }),
				javascriptLanguage.data.of({
					autocomplete: scopeCompletionSource(proxyWindow),
				})
			);
			if (language === "javascript") {
				const { Linter } = await import("eslint-linter-browserify");
				if (this.closed) {
					return;
				}
				extensions.push(
					this.modules.linter(
						esLint(new Linter(), {
							rules: {
								"no-class-assign": 0,
								"no-console": 0,
								"no-constant-condition": [
									"error",
									{
										checkLoops: false,
									},
								],
								"no-irregular-whitespace": [
									"error",
									{
										skipStrings: true,
										skipTemplates: true,
									},
								],
								"prefer-const": 0,
								"no-redeclare": 0,
								"no-undef": 0,
								"no-empty": [
									"error",
									{
										allowEmptyCatch: true,
									},
								],
								"no-unused-vars": 1,
								"require-yield": 0,
								"no-fallthrough": ["error", { commentPattern: "\\[falls[\\s\\w]*through\\]" }],
							},
							languageOptions: {
								ecmaVersion: 13,
								sourceType: "module",
							},
						})
					)
				);
			}
		} else if (language === "css") {
			const { css } = await import("@codemirror/lang-css");
			if (this.closed) {
				return;
			}
			extensions.push(css());
		} else if (language === "json") {
			const { json, jsonParseLinter } = await import("@codemirror/lang-json");
			if (this.closed) {
				return;
			}
			extensions.push(json(), this.modules.linter(jsonParseLinter()));
		} else if (language === "html") {
			const { html } = await import("@codemirror/lang-html");
			if (this.closed) {
				return;
			}
			extensions.push(html());
		} else if (language === "markdown") {
			const { markdown } = await import("@codemirror/lang-markdown");
			if (this.closed) {
				return;
			}
			extensions.push(markdown());
		} else if (language === "vue") {
			const { vue } = await import("@codemirror/lang-vue");
			if (this.closed) {
				return;
			}
			extensions.push(vue());
		}
	}

	/**
	 * @param {import("@codemirror/state").Extension[]} extensions
	 */
	createView(extensions) {
		const { EditorView } = this.modules;
		this.container?.style.setProperty("--editor2-font-size", `${this.fontSize}px`);
		const view = new EditorView({
			doc: this.value,
			parent: this.body,
			extensions,
		});
		this.view = view;
		this.savedDoc = view.state.doc;
	}

	isDirty() {
		return !!this.view && !!this.savedDoc && !this.view.state.doc.eq(this.savedDoc);
	}

	updateStatus() {
		const view = this.view;
		if (!view) {
			return;
		}
		const head = view.state.selection.main.head;
		const line = view.state.doc.lineAt(head);
		if (this.statusRight) {
			this.statusRight.textContent = `行 ${line.number}，列 ${head - line.from + 1}`;
		}
		const label = languageLabels[this.language] || "纯文本";
		if (this.statusLeft) {
			this.statusLeft.textContent = this.isDirty() ? `${label} · 未保存` : label;
		}
	}

	/**
	 * @param {unknown} error
	 */
	showError(error) {
		if (!this.errorBar) {
			return;
		}
		const tip = lib.getErrorTip(error) || "";
		const message = error instanceof Error ? error.message : String(error);
		this.errorBar.textContent = tip ? `保存失败：${message}（${tip}）` : `保存失败：${message}`;
		this.errorBar.classList.add("shown");
	}

	hideError() {
		if (!this.errorBar) {
			return;
		}
		this.errorBar.classList.remove("shown");
		this.errorBar.textContent = "";
	}

	/**
	 * @param {boolean} editable
	 */
	setEditable(editable) {
		if (!this.view) {
			return;
		}
		this.view.dispatch({ effects: this.editableCompartment.reconfigure(this.modules.EditorView.editable.of(editable)) });
	}

	applyFontSize() {
		if (this.fontSizeDown) {
			this.fontSizeDown.disabled = this.fontSize <= minFontSize;
		}
		if (this.fontSizeUp) {
			this.fontSizeUp.disabled = this.fontSize >= maxFontSize;
		}
		this.container?.style.setProperty("--editor2-font-size", `${this.fontSize}px`);
		if (this.view) {
			this.view.requestMeasure();
		}
		this.updateStatus();
	}

	/**
	 * @param {number} delta
	 */
	changeFontSize(delta) {
		this.fontSize = Math.min(maxFontSize, Math.max(minFontSize, this.fontSize + delta));
		game.saveConfig(fontSizeConfig, `${this.fontSize}px`);
		this.applyFontSize();
		this.view?.focus();
	}

	applyFullscreen() {
		this.page?.classList.toggle("editor2-fullscreen", this.fullscreen);
		if (this.fullscreenButton) {
			this.fullscreenButton.textContent = this.fullscreen ? "还原" : "全屏";
			this.fullscreenButton.title = this.fullscreen ? "还原窗口" : "全屏显示";
		}
		this.view?.requestMeasure();
	}

	applyFullscreenToggle() {
		this.fullscreen = !this.fullscreen;
		game.saveConfig(fullscreenConfig, this.fullscreen);
		this.applyFullscreen();
	}

	requestClose() {
		if (this.closed || this.saving) {
			return;
		}
		if (this.view && this.isDirty() && !confirm("当前修改尚未保存，确定要放弃吗？")) {
			this.view.focus();
			return;
		}
		this.destroy();
	}

	async save() {
		const currentView = this.view;
		if (this.closed || this.saving || !currentView) {
			return;
		}
		this.saving = true;
		const snapshot = currentView.state.doc;
		const snapshotText = snapshot.toString();
		try {
			if (this.saveButton) {
				this.saveButton.disabled = true;
			}
			if (this.cancelButton) {
				this.cancelButton.disabled = true;
			}
			this.setEditable(false);
			await this.saveInput(snapshotText);
			if (this.closed) {
				return;
			}
			if (!currentView.state.doc.eq(snapshot)) {
				throw new Error("保存期间内容发生变化，未关闭编辑器，请确认后重试");
			}
			this.destroy();
		} catch (error) {
			if (!this.closed && this.view) {
				this.showError(error);
			}
		} finally {
			if (!this.closed && this.view) {
				this.saving = false;
				this.setEditable(true);
				if (this.saveButton?.isConnected) {
					this.saveButton.disabled = false;
				}
				if (this.cancelButton?.isConnected) {
					this.cancelButton.disabled = false;
				}
				this.view.focus();
			}
		}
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
		if (this.view) {
			try {
				this.view.destroy();
			} catch (error) {
				console.error("销毁编辑器失败", error);
			}
			this.view = undefined;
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
		if (activeEditor === this) {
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

	const editor = new CodeEditor(config);
	/** @type {() => void} */
	let start = () => {};
	const task = new Promise((resolve, reject) => {
		start = () => editor.init().then(resolve, reject);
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
