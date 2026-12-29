import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xy_chengong: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["remingce", "xy_jizheng"],
	},
};

export const skill = {
	//陈宫
	xy_jizheng: {
		trigger: { player: "drawBegin" },
		usable: 1,
		filter(event, player) {
			return game.hasPlayer(curr => curr.hasUseTarget({ name: "sha", isCard: true }, false));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill))
				.set("ai", target => {
					const player = get.player();
					const card = new lib.element.VCard({ name: "sha", isCard: true });
					return target.getUseValue(card, false) * get.attitude(player, target);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			trigger.cancel();
			const target = event.targets[0];
			const card = new lib.element.VCard({ name: "sha", isCard: true });
			await target.chooseUseTarget(card, false, true, "nodistance");
		},
	},
};

export const translate = {
	xy_chengong_prefix: "徐兖",
	xy_chengong: "徐兖陈宫",
	xy_jizheng: "积诤",
	xy_jizheng_info: "每回合限一次，当你摸牌时，你可以改为令一名角色视为使用一张无视距离的【杀】。",
};

export const characterTitle = {
	xy_chengong: "刚直壮烈",
};

export const rank = "c";

export const rarity = "rare";
