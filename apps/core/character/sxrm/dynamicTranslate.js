import { lib, game, ui, get, ai, _status } from "noname";

const dynamicTranslates = {
	sxrmweiwo_rende(player, skill) {
		const targets = player.getStorage(skill);
		let info = lib.translate[`${skill}_info`];
		if (!targets?.length) {
			return info;
		}
		let str = `${get.translation(targets)}${targets.length > 1 ? "中的一人" : ""}`;
		return info.replace("其他角色", str);
	},
	sxrmweiwo_qingnang(player, skill) {
		const targets = player.getStorage(skill);
		let info = lib.translate[`${skill}_info`];
		if (!targets?.length) {
			return info;
		}
		let str = `${get.translation(targets)}${targets.length > 1 ? "中的一人" : ""}`;
		return info.replace("一名角色", str);
	},
	sxrmweiwo_longyin(player, skill) {
		const targets = player.getStorage(skill);
		let info = lib.translate[`${skill}_info`];
		if (!targets?.length) {
			return info;
		}
		let str = `${get.translation(targets)}${targets.length > 1 ? "中的一人" : ""}`;
		return info.replace("一名角色", str);
	},
};

export default dynamicTranslates;
