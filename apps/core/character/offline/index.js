import { lib, game, ui, get, ai, _status } from "noname";
import cards from "./card.js";
import pinyins from "./pinyin.js";
import translates from "./translate.js";
import characterIntros from "./intro.js";
import characterTitles from "./characterTitle.js";
import voices from "./voices.js";
import { characterSort, characterSortTranslate } from "./sort.js";

const characterContributions = Object.values(import.meta.glob("./characters/*.js", { eager: true }));

function collectCharacterData(section) {
	const data = {};
	for (const contribution of characterContributions) {
		Object.assign(data, contribution[section]);
	}
	return data;
}

game.import("character", function () {
	return {
		name: "offline",
		connect: true,
		connectBanned: ["zhangliang", "yj_tianchuan"],
		character: { ...collectCharacterData("character") },
		characterSort: {
			offline: characterSort,
		},
		characterFilter: { ...collectCharacterData("characterFilter") },
		characterTitle: { ...collectCharacterData("characterTitle"), ...characterTitles },
		characterSubstitute: {
			jd_sb_sp_zhugeliang: [["sb_zhugeliang", []]],
			shinin_zhenji: [["awaken_shinin_zhenji", []]],
			shinin_wuguotai: [["awaken_shinin_wuguotai", []]],
			shinin_ruiji: [["awaken_shinin_ruiji", []]],
			shinin_lvlingqi: [["awaken_shinin_lvlingqi", []]],
			shinin_dongwan: [["awaken_shinin_dongwan", []]],
			zc26_sp_xushi: [["zc26_sp_xushi_shadow", ["die:xushi"]]],
			sm_shenmo_sunquan: [
				["sm_shen_sunquan", []],
				["sm_mo_sunquan", []],
			],
			sm_shenmo_sunce: [
				["sm_shen_sunce", []],
				["sm_devil_sunce", []],
			],
			lx_simazhao: [["lx_simazhao_shadow", ["die:jin_jsrg_simazhao"]]],
			lx_caomao: [["lx_caomao_shadow", []]],
		},
		dynamicTranslate: { ...collectCharacterData("dynamicTranslate") },
		characterIntro: { ...collectCharacterData("characterIntro"), ...characterIntros },
		card: { ...cards },
		skill: { ...collectCharacterData("skill") },
		translate: { ...collectCharacterData("translate"), ...translates, ...voices, ...characterSortTranslate },
		pinyins: { ...pinyins },
	};
});
