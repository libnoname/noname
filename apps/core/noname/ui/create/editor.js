import { lib, game, get, _status, ai, ui } from "noname";
import { basicSetup } from "codemirror";
import { EditorView, keymap } from "@codemirror/view";
import { linter, lintGutter } from "@codemirror/lint";
import { search, openSearchPanel } from "@codemirror/search";
import { Compartment, EditorState, Prec } from "@codemirror/state";
import { indentUnit } from "@codemirror/language";
import { indentWithTab } from "@codemirror/commands";

const fontSizeConfig = "codeMirror_fontSize";
const lineWrappingConfig = "codeMirror_lineWrapping";
const fullscreenConfig = "codeMirror_fullscreen";
const defaultFontSize = 16;
const minFontSize = 12;
const maxFontSize = 32;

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

export class CodeEditor {
	/**
	 * @param {import("./editorOverlay.js").EditorOverlay} overlay
	 * @param {{ value?: string, language?: string, title?: string, saveInput?: (code: string) => unknown }} [config]
	 */
	constructor(overlay, config = {}) {
		this.overlay = overlay;
		this.value = config.value ?? "";
		this.language = config.language ?? "javascript";
		this.title = config.title;
		this.saveInput = config.saveInput ?? (() => {});
		this.touchscreen = !!lib.config.touchscreen;
		/** @type {HTMLDivElement | null} */
		this.page = null;
		/** @type {HTMLDivElement | null} */
		this.toolbar = null;
		/** @type {HTMLDivElement | undefined} */
		this.body = undefined;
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

		/** @type {EditorView | undefined} */
		this.view = undefined;
		/** @type {import("@codemirror/state").Text | undefined} */
		this.savedDoc = undefined;
		this.wrapCompartment = new Compartment();
		this.editableCompartment = new Compartment();

		this.fontSize = parseFontSize(lib.config[fontSizeConfig]);
		this.wrap = typeof lib.config[lineWrappingConfig] == "boolean" ? lib.config[lineWrappingConfig] : this.touchscreen;
		this.fullscreen = typeof lib.config[fullscreenConfig] == "boolean" ? lib.config[fullscreenConfig] : this.touchscreen;
		this.saving = false;
	}

	async init() {
		this.createToolbar();
		const extensions = await this.createExtensions();
		if (this.overlay.closed) {
			return;
		}

		this.createView(extensions);
		if (!this.view || !this.overlay.container) {
			return;
		}
		this.overlay.removeLoading();
		this.applyFullscreen();
		this.applyFontSize();
		this.updateStatus();
		return this.view;
	}

	/**
	 * 软键盘弹出等导致可视高度缩小时，确保光标仍处于可滚动可视区域内。
	 */
	keepCursorVisible() {
		const view = this.view;
		if (!view || this.overlay.closed) {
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
		const container = this.overlay.container;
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
				view.dispatch({ effects: this.wrapCompartment.reconfigure(this.wrap ? EditorView.lineWrapping : []) });
				view.focus();
			},
			{ title: "自动换行" }
		);
		this.wrapButton.classList.toggle("on", this.wrap);
		this.addButton(
			"搜索",
			() => {
				if (this.view) {
					openSearchPanel(this.view);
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
			if (this.overlay.closed) {
				return;
			}
			const { security } = await import("@/util/sandbox.js");
			if (this.overlay.closed) {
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
				if (this.overlay.closed) {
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
			if (this.overlay.closed) {
				return;
			}
			extensions.push(css());
		} else if (language === "json") {
			const { json, jsonParseLinter } = await import("@codemirror/lang-json");
			if (this.overlay.closed) {
				return;
			}
			extensions.push(json(), linter(jsonParseLinter()));
		} else if (language === "html") {
			const { html } = await import("@codemirror/lang-html");
			if (this.overlay.closed) {
				return;
			}
			extensions.push(html());
		} else if (language === "markdown") {
			const { markdown } = await import("@codemirror/lang-markdown");
			if (this.overlay.closed) {
				return;
			}
			extensions.push(markdown());
		} else if (language === "vue") {
			const { vue } = await import("@codemirror/lang-vue");
			if (this.overlay.closed) {
				return;
			}
			extensions.push(vue());
		}
	}

	/**
	 * @param {import("@codemirror/state").Extension[]} extensions
	 */
	createView(extensions) {
		this.overlay.container?.style.setProperty("--editor2-font-size", `${this.fontSize}px`);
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
		this.view.dispatch({ effects: this.editableCompartment.reconfigure(EditorView.editable.of(editable)) });
	}

	applyFontSize() {
		if (this.fontSizeDown) {
			this.fontSizeDown.disabled = this.fontSize <= minFontSize;
		}
		if (this.fontSizeUp) {
			this.fontSizeUp.disabled = this.fontSize >= maxFontSize;
		}
		this.overlay.container?.style.setProperty("--editor2-font-size", `${this.fontSize}px`);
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
		if (this.overlay.closed || this.saving) {
			return;
		}
		if (this.view && this.isDirty() && !confirm("当前修改尚未保存，确定要放弃吗？")) {
			this.view.focus();
			return;
		}
		this.overlay.destroy();
	}

	async save() {
		const currentView = this.view;
		if (this.overlay.closed || this.saving || !currentView) {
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
			if (this.overlay.closed) {
				return;
			}
			if (!currentView.state.doc.eq(snapshot)) {
				throw new Error("保存期间内容发生变化，未关闭编辑器，请确认后重试");
			}
			this.overlay.destroy();
		} catch (error) {
			if (!this.overlay.closed && this.view) {
				this.showError(error);
			}
		} finally {
			if (!this.overlay.closed && this.view) {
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
}
