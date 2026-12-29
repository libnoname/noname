import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_sunshao: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["stddingyi", "stdzuici"],
	},
};

export const skill = {
	//孙邵
	stddingyi: {
		audio: "mjdingyi",
		trigger: { global: "phaseJieshuBegin" },
		filter(event, player) {
			return !event.player.countCards("e");
		},
		async cost(event, trigger, player) {
			event.result = await trigger.player.chooseBool(get.prompt(event.skill), "摸一张牌").forResult();
			event.result.targets = [trigger.player];
		},
		async content(event, trigger, player) {
			await event.targets[0].draw();
		},
	},
	stdzuici: {
		audio: "mjzuici",
		trigger: {
			player: "damageEnd",
		},
		filter(event, player) {
			if (!event.source) {
				return false;
			}
			return player.canMoveCard(
				null,
				null,
				game.filterPlayer(current => current != event.source),
				event.source
			);
		},
		direct: true,
		clearTime: true,
		async content(event, trigger, player) {
			const next = player.moveCard(
				game.filterPlayer(current => current != trigger.source),
				trigger.source
			);
			next.prompt = get.prompt("stdzuici", trigger.source);
			next.prompt2 = "将场上一张牌移动到其区域内";
			next.logSkill = event.name;
			await next;
		},
	},
};

export const translate = {
	std_sunshao_prefix: "标",
	std_sunshao: "标孙邵",
	stddingyi: "定仪",
	stddingyi_info: "一名角色的结束阶段，若其装备区内没有牌，其可以摸一张牌。",
	stdzuici: "罪辞",
	stdzuici_info: "当你受到伤害后，你可以将场上的一张牌移至伤害来源区域内。",
};

export const characterTitle = {
	std_sunshao: "编记政言",
};

export const rank = "bp";

export const rarity = "rare";
