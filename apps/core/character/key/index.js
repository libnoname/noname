import { lib, game, ui, get, ai, _status } from "noname";
import cards from "./card.js";
import pinyins from "./pinyin.js";
import translates from "./translate.js";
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
		name: "key",
		connect: true,
		character: { ...collectCharacterData("character") },
		characterSort: {
			key: characterSort,
		},
		characterFilter: {
			...collectCharacterData("characterFilter"),
			key_jojiro(mode) {
				return mode == "chess" || mode == "tafang";
			},
			key_yuu(mode) {
				return mode == "identity" || mode == "doudizhu" || mode == "single" || (mode == "versus" && _status.mode != "standard" && _status.mode != "three");
			},
			key_tomoya(mode) {
				return mode != "chess" && mode != "tafang" && mode != "stone";
			},
			key_sunohara(mode) {
				return mode != "guozhan";
			},
		},
		characterTitle: { ...collectCharacterData("characterTitle"), key_kotomi: "#g落英逐紫裙", key_jojiro: "战棋专属角色", key_kud: "#b千夜", key_misuzu: "#b长发及腰黑长直", key_kamome: "#b仿生纱", key_nao: "#b潮鸣", key_kyou: "#b长发及腰黑长直", key_yuuki: "#b4399司命", key_kyouko: "#b阿阿阿687", key_tenzen: "#b皋耳击", key_kotarou: "#bb1154486224", key_seira: "#b阿开木木W🍀", key_kiyu: "#b无面◎隐者", key_tomoyo: "#b长发及腰黑长直", key_minagi: "#b无面◎隐者" },
		card: { ...cards },
		skill: { ...collectCharacterData("skill") },
		translate: { ...collectCharacterData("translate"), ...translates, ...voices, ...characterSortTranslate },
		pinyins: { ...pinyins },
	};
});
