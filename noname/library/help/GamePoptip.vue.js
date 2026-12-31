import { lib } from "../index.js";
import { Fragment, createElementBlock, createElementVNode, defineComponent, openBlock, renderList, toDisplayString, unref } from "vue";
import "../../../noname.js";
// noname/library/help/GamePoptip.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = { class: "game-poptip" };
var _hoisted_2 = ["innerHTML"];
var GamePoptip_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	persist: false,
	__name: "GamePoptip",
	setup(__props) {
		const items = lib.poptip.getIdList("rule").map((id) => ({
			id,
			name: lib.poptip.getName(id),
			info: lib.poptip.getInfo(id)
		}));
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("dl", _hoisted_1, [(openBlock(true), createElementBlock(Fragment, null, renderList(unref(items), (item) => {
				return openBlock(), createElementBlock("div", {
					key: item.id,
					class: "game-poptip-entry"
				}, [createElementVNode("dt", null, toDisplayString(item.name), 1), createElementVNode("dd", { innerHTML: item.info }, null, 8, _hoisted_2)]);
			}), 128))]);
		};
	}
});
export { GamePoptip_vue_vue_type_script_setup_true_lang_default as default };
