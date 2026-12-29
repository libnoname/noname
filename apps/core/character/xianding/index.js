import { lib, game, ui, get, ai, _status } from "noname";
import cards from "./card.js";
import pinyins from "./pinyin.js";
import translates from "./translate.js";
import characterTitles from "./characterTitle.js";
import characterIntros from "./intro.js";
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
		name: "xianding",
		connect: true,
		character: { ...collectCharacterData("character") },
		characterSort: {
			xianding: characterSort,
		},
		characterSubstitute: {
			v_sunshangxiang: [["v_sunshangxiang_shadow", []]],
			v_guanyinping: [["v_guanyinping_shadow", []]],
			v_zhangxingcai: [["v_zhangxingcai_shadow", []]],
			dc_sb_simayi: [["dc_sb_simayi_shadow", []]],
			dc_sb_zhouyu: [["dc_sb_zhouyu_shadow", []]],
			dc_sb_lusu: [["dc_sb_lusu_shadow", []]],
			dc_sb_jiaxu: [["dc_sb_jiaxu_shadow", []]],
			dc_sb_xunyu: [["dc_sb_xunyu_shadow", []]],
			dc_sb_jiangwei: [["dc_sb_jiangwei_shadow", []]],
			dc_sb_luxun: [["dc_sb_luxun_shadow", []]],
			dc_sb_pangtong: [["dc_sb_pangtong_shadow", []]],
			dc_sb_zhugeliang: [["dc_sb_zhugeliang_shadow", []]],
		},
		characterFilter: { ...collectCharacterData("characterFilter") },
		characterTitle: { ...collectCharacterData("characterTitle"), ...characterTitles },
		dynamicTranslate: { ...collectCharacterData("dynamicTranslate") },
		characterIntro: { ...collectCharacterData("characterIntro"), ...characterIntros },
		perfectPair: { ...collectCharacterData("perfectPair") },
		card: { ...cards },
		skill: { ...collectCharacterData("skill") },
		translate: { ...collectCharacterData("translate"), ...translates, ...voices, ...characterSortTranslate },
		pinyins: { ...pinyins },
	};
});
