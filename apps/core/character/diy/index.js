import { lib, game, ui, get, ai, _status } from "noname";
import cards from "./card.js";
import pinyins from "./pinyin.js";
import translates from "./translate.js";
import characterIntros from "./intro.js";
import dynamicTranslates from "./dynamicTranslate.js";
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
		name: "diy",
		connect: true,
		connectBanned: ["ns_huamulan", "ns_yuji", "ns_duangui", "ns_liuzhang", "key_yuu"],
		character: { ...collectCharacterData("character") },
		characterSort: {
			diy: characterSort,
		},
		characterFilter: { ...collectCharacterData("characterFilter") },
		characterTitle: { ...collectCharacterData("characterTitle") },
		dynamicTranslate: { ...collectCharacterData("dynamicTranslate"), ...dynamicTranslates },
		characterIntro: { ...collectCharacterData("characterIntro"), ...characterIntros },
		card: { ...cards },
		skill: { ...collectCharacterData("skill") },
		perfectPair: { ...collectCharacterData("perfectPair") },
		translate: { ...collectCharacterData("translate"), ...translates, ...characterSortTranslate },
		pinyins: { ...pinyins },
	};
});
