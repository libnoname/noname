import { lib, game, get, _status, ai, ui } from "noname";

const fontSizeConfig = "codeMirror_fontSize";
const lineWrappingConfig = "codeMirror_lineWrapping";
const fullscreenConfig = "codeMirror_fullscreen";
const defaultFontSize = 16;
const minFontSize = 12;
const maxFontSize = 32;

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
 * @type {{ container: HTMLDivElement, view: import("@codemirror/view").EditorView } | null}
 */
let activeEditor = null;
/**
 * 正在初始化中的编辑器任务。首个 await 前登记，后续调用复用同一任务。
 * @type {Promise<import("@codemirror/view").EditorView | undefined> | null}
 */
let pendingEditor = null;

/**
 * 读取当前活动编辑器，避免调用方在 await 后被 TypeScript 的旧收窄影响。
 * @returns {{ container: HTMLDivElement, view: import("@codemirror/view").EditorView } | null}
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
		activeEditor.view.focus();
		return activeEditor.view;
	}
	if (pendingEditor) {
		const view = await pendingEditor;
		if (view && getActiveEditor()?.view === view) {
			view.focus();
		}
		return view;
	}

	const task = Promise.resolve()
		.then(() => initializeEditor(config))
		.finally(() => {
			if (pendingEditor === task) {
				pendingEditor = null;
			}
		});
	pendingEditor = task;
	return task;
}

/**
 * @param {{ value?: string, language?: string, title?: string, saveInput?: (code: string) => unknown }} [config]
 * @returns {Promise<import("@codemirror/view").EditorView | undefined>}
 */
async function initializeEditor(config = {}) {
	const { value = "", language = "javascript", title, saveInput = () => {} } = config;

	const touchscreen = !!lib.config.touchscreen;
	const editorHost = /** @type {Window & { saveNonameInput?: () => void }} */ (window);

	/** @type {HTMLDivElement | null} */
	let container = null;
	/** @type {import("@codemirror/view").EditorView | undefined} */
	let view;
	/** @type {import("@codemirror/state").Text | undefined} */
	let savedDoc;
	/** @type {(() => void) | null} */
	let saveHandler = null;
	/** @type {(() => void) | null} */
	let cleanupViewport = null;
	let saving = false;
	let closed = false;
	let ownsShortcutPause = false;
	let ownsSystemPause = false;

	/**
	 * 统一释放浮层、暂停状态、事件监听与 EditorView。
	 * 初始化中途失败时 view 可能尚未创建，这里必须允许无 view 清理。
	 */
	function cleanup() {
		if (closed) {
			return;
		}
		closed = true;
		if (pendingEditor) {
			// 初始化期间被取消时，允许下一次调用立即开始新的初始化任务
			pendingEditor = null;
		}
		if (cleanupViewport) {
			cleanupViewport();
			cleanupViewport = null;
		}
		if (saveHandler && editorHost.saveNonameInput === saveHandler) {
			delete editorHost.saveNonameInput;
		}
		const currentContainer = container;
		container = null;
		if (view) {
			try {
				view.destroy();
			} catch (error) {
				console.error("销毁编辑器失败", error);
			}
			view = undefined;
		}
		if (currentContainer) {
			currentContainer.remove();
		}
		if (ownsShortcutPause) {
			ui.window.classList.remove("shortcutpaused");
			ownsShortcutPause = false;
		}
		if (ownsSystemPause) {
			ui.window.classList.remove("systempaused");
			ownsSystemPause = false;
		}
		if (activeEditor && activeEditor.container === currentContainer) {
			activeEditor = null;
		}
	}

	try {
		const [{ basicSetup }, { EditorView, keymap }, { linter, lintGutter }, { search, openSearchPanel }, { Compartment, EditorState, Prec }, { indentUnit }, { indentWithTab }] = await Promise.all([import("codemirror"), import("@codemirror/view"), import("@codemirror/lint"), import("@codemirror/search"), import("@codemirror/state"), import("@codemirror/language"), import("@codemirror/commands")]);
		if (closed) {
			return;
		}

		// 编辑器始终挂在不受 document.body 缩放影响的独立固定浮层中。
		container = ui.create.div(".popup-container.editor2");
		document.documentElement.appendChild(container);
		container.classList.add("editor2-detached");
		if (!ui.window.classList.contains("shortcutpaused")) {
			ui.window.classList.add("shortcutpaused");
			ownsShortcutPause = true;
		}
		if (!ui.window.classList.contains("systempaused")) {
			ui.window.classList.add("systempaused");
			ownsSystemPause = true;
		}

		const page = ui.create.div(".editor-page", container);
		const toolbar = ui.create.div(".editor2-toolbar", page);
		const body = ui.create.div(".editor2-body", page);
		const errorBar = ui.create.div(".editor2-error", page);
		const statusBar = ui.create.div(".editor2-status", page);
		const statusLeft = ui.create.div(".editor2-status-left", "", statusBar);
		const statusRight = ui.create.div(".editor2-status-right", "", statusBar);

		const titleNode = ui.create.div(".editor2-title", title || "代码编辑器", toolbar);
		titleNode.title = title || "代码编辑器";

		let fontSize = parseFontSize(lib.config[fontSizeConfig]);
		let wrap = typeof lib.config[lineWrappingConfig] == "boolean" ? lib.config[lineWrappingConfig] : touchscreen;
		let fullscreen = typeof lib.config[fullscreenConfig] == "boolean" ? lib.config[fullscreenConfig] : touchscreen;

		const fontCompartment = new Compartment();
		const wrapCompartment = new Compartment();
		const editableCompartment = new Compartment();

		/**
		 * @param {number} size
		 */
		function fontTheme(size) {
			return EditorView.theme({
				"&": {
					fontSize: `${size}px`,
				},
				".cm-scroller": {
					fontFamily: 'SFMono-Regular, Consolas, "Liberation Mono", Menlo, "Courier New", monospace',
					lineHeight: "1.6",
				},
				".cm-content": {
					padding: "6px 0",
				},
			});
		}

		/**
		 * @param {string} label
		 * @param {() => void} onclick
		 * @param {{ title?: string, primary?: boolean }} [options]
		 */
		function addButton(label, onclick, options = {}) {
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
			toolbar.appendChild(button);
			return button;
		}

		function isDirty() {
			return !!view && !!savedDoc && !view.state.doc.eq(savedDoc);
		}

		function updateStatus() {
			if (!view) {
				return;
			}
			const head = view.state.selection.main.head;
			const line = view.state.doc.lineAt(head);
			statusRight.textContent = `行 ${line.number}，列 ${head - line.from + 1}`;
			const label = languageLabels[language] || "纯文本";
			statusLeft.textContent = isDirty() ? `${label} · 未保存` : label;
		}

		/**
		 * @param {unknown} error
		 */
		function showError(error) {
			const tip = lib.getErrorTip(error) || "";
			const message = error instanceof Error ? error.message : String(error);
			errorBar.textContent = tip ? `保存失败：${message}（${tip}）` : `保存失败：${message}`;
			errorBar.classList.add("shown");
		}

		function hideError() {
			errorBar.classList.remove("shown");
			errorBar.textContent = "";
		}

		function setEditable(editable) {
			if (!view) {
				return;
			}
			view.dispatch({ effects: editableCompartment.reconfigure(EditorView.editable.of(editable)) });
		}

		function applyFontSize() {
			fontSizeDown.disabled = fontSize <= minFontSize;
			fontSizeUp.disabled = fontSize >= maxFontSize;
			if (view) {
				view.dispatch({ effects: fontCompartment.reconfigure(fontTheme(fontSize)) });
			}
			updateStatus();
		}

		/**
		 * @param {number} delta
		 */
		function changeFontSize(delta) {
			fontSize = Math.min(maxFontSize, Math.max(minFontSize, fontSize + delta));
			game.saveConfig(fontSizeConfig, `${fontSize}px`);
			applyFontSize();
			view?.focus();
		}

		function applyFullscreen() {
			page.classList.toggle("editor2-fullscreen", fullscreen);
			fullscreenButton.textContent = fullscreen ? "还原" : "全屏";
			fullscreenButton.title = fullscreen ? "还原窗口" : "全屏显示";
			view?.requestMeasure();
		}

		function requestClose() {
			if (closed || saving) {
				return;
			}
			const currentView = view;
			if (currentView && isDirty() && !confirm("当前修改尚未保存，确定要放弃吗？")) {
				currentView.focus();
				return;
			}
			cleanup();
		}

		async function save() {
			const currentView = view;
			if (closed || saving || !currentView) {
				return;
			}
			saving = true;
			const snapshot = currentView.state.doc;
			const snapshotText = snapshot.toString();
			try {
				saveButton.disabled = true;
				cancelButton.disabled = true;
				setEditable(false);
				await saveInput(snapshotText);
				if (closed) {
					return;
				}
				if (!currentView.state.doc.eq(snapshot)) {
					throw new Error("保存期间内容发生变化，未关闭编辑器，请确认后重试");
				}
				cleanup();
			} catch (error) {
				if (!closed && view) {
					showError(error);
				}
			} finally {
				if (!closed && view) {
					saving = false;
					setEditable(true);
					if (saveButton.isConnected) {
						saveButton.disabled = false;
					}
					if (cancelButton.isConnected) {
						cancelButton.disabled = false;
					}
					view.focus();
				}
			}
		}

		saveHandler = () => {
			save();
		};

		const fontSizeDown = addButton("A−", () => changeFontSize(-2), { title: "减小字号" });
		const fontSizeUp = addButton("A＋", () => changeFontSize(2), { title: "增大字号" });
		const wrapButton = addButton(
			"换行",
			() => {
				if (!view) {
					return;
				}
				wrap = !wrap;
				game.saveConfig(lineWrappingConfig, wrap);
				wrapButton.classList.toggle("on", wrap);
				view.dispatch({ effects: wrapCompartment.reconfigure(wrap ? EditorView.lineWrapping : []) });
				view.focus();
			},
			{ title: "自动换行" }
		);
		wrapButton.classList.toggle("on", wrap);
		addButton(
			"搜索",
			() => {
				if (view) {
					openSearchPanel(view);
				}
			},
			{ title: "搜索（Ctrl+F）" }
		);
		const fullscreenButton = addButton("全屏", applyFullscreenToggle, { title: "全屏显示" });
		const cancelButton = addButton("取消", requestClose, { title: "放弃修改并关闭（Esc）" });
		const saveButton = addButton("保存", () => save(), { title: "保存（Ctrl+S）", primary: true });

		function applyFullscreenToggle() {
			fullscreen = !fullscreen;
			game.saveConfig(fullscreenConfig, fullscreen);
			applyFullscreen();
		}

		const updateListener = EditorView.updateListener.of(update => {
			if (update.docChanged) {
				hideError();
			}
			if (update.docChanged || update.selectionSet) {
				updateStatus();
			}
		});

		const extensions = [
			basicSetup,
			lintGutter(),
			search({ top: true }),
			EditorState.tabSize.of(4),
			indentUnit.of("\t"),
			fontCompartment.of(fontTheme(fontSize)),
			wrapCompartment.of(wrap ? EditorView.lineWrapping : []),
			editableCompartment.of(EditorView.editable.of(true)),
			// 保存期间拒绝一切文档变更，避免回调完成时用旧快照关闭窗口而丢失后续输入。
			EditorState.transactionFilter.of(transaction => (saving && transaction.docChanged ? [] : transaction)),
			updateListener,
			Prec.high(
				keymap.of([
					indentWithTab,
					{
						key: "Mod-s",
						preventDefault: true,
						run: () => {
							save();
							return true;
						},
					},
					{
						key: "Mod-Enter",
						preventDefault: true,
						run: () => {
							save();
							return true;
						},
					},
					{
						key: "Escape",
						run: () => {
							// 搜索面板或补全提示由 CodeMirror 自己关闭，避免误关编辑器
							if (view?.dom.querySelector(".cm-search") || view?.dom.querySelector(".cm-tooltip")) {
								return false;
							}
							requestClose();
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

		if (language === "javascript" || language === "typescript") {
			const { javascript, scopeCompletionSource, javascriptLanguage, esLint } = await import("@codemirror/lang-javascript");
			if (closed) {
				return;
			}
			const { security } = await import("@/util/sandbox.js");
			if (closed) {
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
				if (closed) {
					return;
				}
				extensions.push(
					linter(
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
			if (closed) {
				return;
			}
			extensions.push(css());
		} else if (language === "json") {
			const { json, jsonParseLinter } = await import("@codemirror/lang-json");
			if (closed) {
				return;
			}
			extensions.push(json(), linter(jsonParseLinter()));
		} else if (language === "html") {
			const { html } = await import("@codemirror/lang-html");
			if (closed) {
				return;
			}
			extensions.push(html());
		} else if (language === "markdown") {
			const { markdown } = await import("@codemirror/lang-markdown");
			if (closed) {
				return;
			}
			extensions.push(markdown());
		} else if (language === "vue") {
			const { vue } = await import("@codemirror/lang-vue");
			if (closed) {
				return;
			}
			extensions.push(vue());
		}
		if (closed) {
			return;
		}

		view = new EditorView({
			doc: value,
			parent: body,
			extensions,
		});

		savedDoc = view.state.doc;

		let touching = false;
		let pendingViewportSync = false;
		const applyViewport = () => {
			if (closed || !container) {
				return;
			}
			const vv = window.visualViewport;
			const left = vv ? vv.offsetLeft : 0;
			const top = vv ? vv.offsetTop : 0;
			const width = vv ? vv.width : window.innerWidth;
			const height = vv ? vv.height : window.innerHeight;
			container.style.left = `${left}px`;
			container.style.top = `${top}px`;
			container.style.width = `${width}px`;
			container.style.height = `${height}px`;
			// 窗口/软键盘/页面平移后让 CodeMirror 重新测量坐标与行高缓存。
			view?.requestMeasure();
		};
		const syncViewport = () => {
			if (touching) {
				pendingViewportSync = true;
				return;
			}
			applyViewport();
		};
		const startTouch = () => {
			touching = true;
		};
		const endTouch = () => {
			if (!touching) {
				return;
			}
			touching = false;
			if (pendingViewportSync) {
				pendingViewportSync = false;
				// 先让当前点击按用户看到的布局完成光标定位，再调整浮层与视口。
				setTimeout(applyViewport, 50);
			}
		};
		const vv = window.visualViewport;
		page.addEventListener("touchstart", startTouch, { capture: true, passive: true });
		page.addEventListener("touchend", endTouch, { capture: true, passive: true });
		page.addEventListener("touchcancel", endTouch, { capture: true, passive: true });
		window.addEventListener("resize", syncViewport);
		if (vv) {
			vv.addEventListener("resize", syncViewport);
			vv.addEventListener("scroll", syncViewport);
		}
		cleanupViewport = () => {
			page.removeEventListener("touchstart", startTouch, { capture: true });
			page.removeEventListener("touchend", endTouch, { capture: true });
			page.removeEventListener("touchcancel", endTouch, { capture: true });
			window.removeEventListener("resize", syncViewport);
			if (vv) {
				vv.removeEventListener("resize", syncViewport);
				vv.removeEventListener("scroll", syncViewport);
			}
		};
		syncViewport();

		if (saveHandler) {
			editorHost.saveNonameInput = saveHandler;
		}
		page.addEventListener("keydown", event => event.stopPropagation());
		page.addEventListener("keyup", event => event.stopPropagation());

		applyFullscreen();
		applyFontSize();
		updateStatus();

		activeEditor = { container, view };
		view.focus();

		return view;
	} catch (error) {
		cleanup();
		console.error("编辑器初始化失败", error);
		return undefined;
	}
}
