import "../../../noname.js";
import { game } from "../../game/index.js";
import { createApp } from "vue";
import OnloadSplash_default from "./OnloadSplash2.vue.js";
import { lib } from "../../library/index.js";
import { ui } from "../../ui/index.js";
import _defineProperty from "../../../_virtual/_@oxc-project_runtime@0.164.0/helpers/esm/defineProperty.js";
// noname/init/onload/default-splash.ts
var DefaultSplash = class {
	constructor() {
		_defineProperty(this, "id", "style1");
		_defineProperty(this, "name", "样式一");
		_defineProperty(this, "path", "image/splash/style1/");
		_defineProperty(this, "resolve", void 0);
		_defineProperty(this, "app", void 0);
		_defineProperty(this, "clicked", void 0);
	}
	async init(node, resolve) {
		this.resolve = resolve;
		if (lib.config.touchscreen) {
			node.classList.add("touch");
			lib.setScroll(node);
		}
		if (lib.config.player_border !== "wide") node.classList.add("slim");
		node.dataset.radius_size = lib.config.radius_size;
		node.dataset.splash_style = lib.config.splash_style;
		this.app = createApp(OnloadSplash_default, {
			handle: this.handle.bind(this),
			click: this.click.bind(this)
		});
		this.app.mount(node);
		if (lib.config.mousewheel) node.addEventListener("wheel", ui.click.mousewheel);
	}
	async dispose(node) {
		node.delete(1e3);
		await new Promise((resolve) => this.clicked.listenTransition(resolve, 500));
		return true;
	}
	preview(node) {
		node.className = "button character";
		node.style.width = "200px";
		node.style.height = `${node.offsetWidth * 1080 / 2400}px`;
		node.style.display = "flex";
		node.style.flexDirection = "column";
		node.style.alignItems = "center";
		node.style.backgroundSize = "100% 100%";
		node.setBackgroundImage(`image/splash/${this.id}.jpg`);
	}
	handle(mode) {
		return lib.path.join(this.path, `${mode}.jpg`);
	}
	click(mode, node) {
		node.classList.add("clicked");
		if (game.layout !== "mobile" && lib.layoutfixed.indexOf(mode) !== -1) {
			game.layout = "mobile";
			ui.css.layout.href = `${lib.assetURL}layout/${game.layout}/layout.css`;
		} else if (game.layout === "mobile" && lib.config.layout !== "mobile" && lib.layoutfixed.indexOf(mode) === -1) {
			game.layout = lib.config.layout;
			if (game.layout === "default") ui.css.layout.href = "";
			else ui.css.layout.href = `${lib.assetURL}layout/${game.layout}/layout.css`;
		}
		this.clicked = node;
		this.resolve(mode);
	}
};
export { DefaultSplash };
