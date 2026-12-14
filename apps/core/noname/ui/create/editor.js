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
	const { value = "", language = "javascript", title, saveInput = () => {} } = config;

	if (activeEditor) {
		activeEditor.view.focus();
		return activeEditor.view;
	}

	const touchscreen = !!lib.config.touchscreen;
	// 游戏在窄屏/移动端会把 document.body 整体 scale 缩放，CodeMirror 的坐标计算不支持祖先 transform，
	// 会导致点击位置与光标错位。把编辑器挂到 html 下，绕开 body 的缩放。
	const detached = touchscreen || (game.documentZoom || 1) !== 1;

	const [{ basicSetup }, { EditorView, keymap }, { linter, lintGutter }, { search, openSearchPanel }, { Compartment, EditorState, Prec }, { indentUnit }, { indentWithTab }] = await Promise.all([import("codemirror"), import("@codemirror/view"), import("@codemirror/lint"), import("@codemirror/search"), import("@codemirror/state"), import("@codemirror/language"), import("@codemirror/commands")]);

	const container = ui.create.div(".popup-container.editor2");
	(detached ? document.documentElement : ui.window).appendChild(container);
	if (detached) {
		container.classList.add("editor2-detached");
	}
	ui.window.classList.add("shortcutpaused");
	ui.window.classList.add("systempaused");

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

	/** @type {import("@codemirror/view").EditorView} */
	let view;
	/** @type {import("@codemirror/state").Text} */
	let savedDoc;
	/** @type {VisualViewport | null} */
	let viewport = null;
	let saving = false;
	let closed = false;
	const editorHost = /** @type {Window & { saveNonameInput?: () => void }} */ (window);

	/**
	 * @param {number} size
	 */
	function fontTheme(size) {
		return EditorView.theme({
			"&": {
				fontSize: `${size / (detached ? 1 : game.documentZoom || 1)}px`,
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
		view.focus();
	}

	function applyFullscreen() {
		page.classList.toggle("editor2-fullscreen", fullscreen);
		fullscreenButton.textContent = fullscreen ? "还原" : "全屏";
		fullscreenButton.title = fullscreen ? "还原窗口" : "全屏显示";
	}

	function cleanup() {
		if (closed) {
			return;
		}
		closed = true;
		if (viewport && syncViewport) {
			viewport.removeEventListener("resize", syncViewport);
			viewport.removeEventListener("scroll", syncViewport);
		}
		if (editorHost.saveNonameInput === saveHandler) {
			delete editorHost.saveNonameInput;
		}
		view.destroy();
		container.remove();
		ui.window.classList.remove("shortcutpaused");
		ui.window.classList.remove("systempaused");
		if (activeEditor && activeEditor.container === container) {
			activeEditor = null;
		}
	}

	function requestClose() {
		if (closed || saving) {
			return;
		}
		if (isDirty() && !confirm("当前修改尚未保存，确定要放弃吗？")) {
			view.focus();
			return;
		}
		cleanup();
	}

	async function save() {
		if (closed || saving) {
			return;
		}
		saving = true;
		saveButton.disabled = true;
		try {
			await saveInput(view.state.doc.toString());
			cleanup();
		} catch (error) {
			showError(error);
			view.focus();
		} finally {
			saving = false;
			if (saveButton.isConnected) {
				saveButton.disabled = false;
			}
		}
	}

	/** @type {() => void} */
	const saveHandler = () => {
		save();
	};

	const fontSizeDown = addButton("A−", () => changeFontSize(-2), { title: "减小字号" });
	const fontSizeUp = addButton("A＋", () => changeFontSize(2), { title: "增大字号" });
	const wrapButton = addButton(
		"换行",
		() => {
			wrap = !wrap;
			game.saveConfig(lineWrappingConfig, wrap);
			wrapButton.classList.toggle("on", wrap);
			view.dispatch({ effects: wrapCompartment.reconfigure(wrap ? EditorView.lineWrapping : []) });
			view.focus();
		},
		{ title: "自动换行" }
	);
	wrapButton.classList.toggle("on", wrap);
	addButton("搜索", () => openSearchPanel(view), { title: "搜索（Ctrl+F）" });
	const fullscreenButton = addButton("全屏", applyFullscreenToggle, { title: "全屏显示" });
	addButton("取消", requestClose, { title: "放弃修改并关闭（Esc）" });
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
						if (view.dom.querySelector(".cm-search") || view.dom.querySelector(".cm-tooltip")) {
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
		const { security } = await import("@/util/sandbox.js");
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
		extensions.push(css());
	} else if (language === "json") {
		const { json, jsonParseLinter } = await import("@codemirror/lang-json");
		extensions.push(json(), linter(jsonParseLinter()));
	} else if (language === "html") {
		const { html } = await import("@codemirror/lang-html");
		extensions.push(html());
	} else if (language === "markdown") {
		const { markdown } = await import("@codemirror/lang-markdown");
		extensions.push(markdown());
	} else if (language === "vue") {
		const { vue } = await import("@codemirror/lang-vue");
		extensions.push(vue());
	}

	view = new EditorView({
		doc: value,
		parent: body,
		extensions,
	});

	savedDoc = view.state.doc;
	lib.setScroll(view.scrollDOM);

	/** @type {(() => void) | undefined} */
	let syncViewport;
	if (touchscreen && window.visualViewport) {
		const vv = window.visualViewport;
		viewport = vv;
		let touching = false;
		let pendingViewportSync = false;
		const applyViewport = () => {
			if (closed) {
				return;
			}
			const zoom = detached ? 1 : game.documentZoom || 1;
			container.style.height = `${vv.height / zoom}px`;
			container.style.top = `${vv.offsetTop / zoom}px`;
			// 键盘弹出/页面平移后让 CodeMirror 重新测量，避免继续使用旧的坐标缓存
			view?.requestMeasure();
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
				// 让当前这次点击先按用户看到的布局完成光标定位，再调整视口
				setTimeout(applyViewport, 50);
			}
		};
		syncViewport = () => {
			if (touching) {
				pendingViewportSync = true;
				return;
			}
			applyViewport();
		};
		page.addEventListener("touchstart", startTouch, { capture: true, passive: true });
		page.addEventListener("touchend", endTouch, { capture: true, passive: true });
		page.addEventListener("touchcancel", endTouch, { capture: true, passive: true });
		vv.addEventListener("resize", syncViewport);
		vv.addEventListener("scroll", syncViewport);
		syncViewport();
	}

	editorHost.saveNonameInput = saveHandler;
	page.addEventListener("keydown", event => event.stopPropagation());
	page.addEventListener("keyup", event => event.stopPropagation());

	applyFullscreen();
	applyFontSize();
	updateStatus();

	activeEditor = { container, view };
	view.focus();

	return view;
}
