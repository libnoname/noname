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
		name: "collab",
		connect: true,
		character: { ...collectCharacterData("character") },
		characterSort: {
			collab: characterSort,
		},
		characterSubstitute: {
			zhutiexiong: [["wu_zhutiexiong", ["die:zhutiexiong"]]],
			liuxiecaojie: [["liuxiecaojie_shadow", []]],
			yuanshaoyuanshu: [
				["yuanshaoyuanshu_shao", []],
				["yuanshaoyuanshu_shu", []],
			],
			taipingsangong: [["taipingsangong_ultimate", ["die:taipingsangong"]]],
			ol_re_nianshou: [
				["ol_re_nianshou_level1", []],
				["ol_re_nianshou_level2", []],
			],
		},
		characterFilter: { ...collectCharacterData("characterFilter") },
		characterInitFilter: { ...collectCharacterData("characterInitFilter") },
		characterTitle: { ...collectCharacterData("characterTitle"), ...characterTitles },
		dynamicTranslate: { ...collectCharacterData("dynamicTranslate") },
		characterIntro: { ...collectCharacterData("characterIntro"), ...characterIntros },
		card: { ...cards },
		skill: { ...collectCharacterData("skill") },
		translate: { ...collectCharacterData("translate"), ...translates, ...voices, ...characterSortTranslate },
		pinyins: { ...pinyins },
	};
});
