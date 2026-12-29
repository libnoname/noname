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
		name: "tw",
		connect: true,
		character: { ...collectCharacterData("character") },
		characterSort: {
			tw: characterSort,
		},
		characterFilter: { ...collectCharacterData("characterFilter") },
		characterTitle: { ...collectCharacterData("characterTitle"), ...characterTitles },
		dynamicTranslate: { ...collectCharacterData("dynamicTranslate") },
		characterIntro: { ...collectCharacterData("characterIntro"), ...characterIntros },
		characterSubstitute: {
			huan_zhugeliang: [["huan_zhugeliang_shadow", []]],
			huan_caoang: [["huan_caoang_shadow", []]],
			huan_sunce: [["huan_sunce_shadow", []]],
			tw_sb_sp_zhugeliang: [["sb_zhugeliang", []]],
		},
		card: { ...cards },
		skill: { ...collectCharacterData("skill") },
		perfectPair: { ...collectCharacterData("perfectPair") },
		translate: { ...collectCharacterData("translate"), ...translates, ...voices, ...characterSortTranslate },
		pinyins: { ...pinyins },
	};
});
