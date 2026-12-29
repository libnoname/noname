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
		name: "sp",
		connect: true,
		character: { ...collectCharacterData("character") },
		characterSort: {
			sp: characterSort,
		},
		characterFilter: { ...collectCharacterData("characterFilter") },
		characterTitle: { ...collectCharacterData("characterTitle"), ...characterTitles },
		characterSubstitute: {
			sp_ol_caocao: [["sp_ol_caocao_shadow", ["die:sp_ol_caocao"]]],
		},
		dynamicTranslate: { ...collectCharacterData("dynamicTranslate") },
		characterIntro: { ...collectCharacterData("characterIntro"), ...characterIntros },
		card: { ...cards },
		skill: { ...collectCharacterData("skill") },
		perfectPair: { ...collectCharacterData("perfectPair") },
		translate: { ...collectCharacterData("translate"), ...translates, ...voices, ...characterSortTranslate },
		pinyins: { ...pinyins },
	};
});
