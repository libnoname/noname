import { lib, game, ui, get, ai, _status } from "noname";
import cards from "./card.js";
import pinyins from "./pinyin.js";
import translates from "./translate.js";
import dynamicTranslates from "./dynamicTranslate.js";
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
		name: "sxrm",
		connect: true,
		character: { ...collectCharacterData("character") },
		characterSort: {
			sxrm: characterSort,
		},
		characterSubstitute: {},
		characterFilter: { ...collectCharacterData("characterFilter") },
		characterTitle: { ...collectCharacterData("characterTitle") },
		dynamicTranslate: { ...collectCharacterData("dynamicTranslate"), ...dynamicTranslates },
		characterIntro: { ...collectCharacterData("characterIntro") },
		card: { ...cards },
		skill: { ...collectCharacterData("skill") },
		translate: { ...collectCharacterData("translate"), ...translates, ...voices, ...characterSortTranslate },
		pinyins: { ...pinyins },
	};
});
