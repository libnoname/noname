import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_guanxing: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["stdwuyou"],
	},
};

export const skill = {
	//关兴
	stdwuyou: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return game.hasPlayer(current => player.canCompare(current));
		},
		filterTarget(card, player, target) {
			return player.canCompare(target);
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const result = await player.chooseToCompare(target).forResult();
			if (!result.bool) {
				player.addTempSkill(event.name + "_effect");
				await player.addAdditionalSkills(event.name + "_effect", "new_rewusheng");
			}
			const winner = result.winner;
			if (!winner) {
				return;
			}
			const loser = player == winner ? target : player;
			const juedou = get.autoViewAs({ name: "juedou", isCard: true });
			if (winner.canUse(juedou, loser, false)) {
				await winner.useCard(juedou, loser, false);
			}
		},
		ai: {
			order: 9,
			result: {
				target(player, target) {
					return get.effect(target, { name: "juedou" }, player, player) * get.attitude(player, target);
				},
			},
		},
		derivation: "new_rewusheng",
		subSkill: {
			effect: {
				charlotte: true,
				mark: true,
				marktext: "佑",
				intro: {
					content: "视为拥有〖武圣〗",
				},
			},
		},
	},
};

export const translate = {
	std_guanxing: "标关兴",
	std_guanxing_prefix: "标",
	stdwuyou: "武佑",
	stdwuyou_info: `出牌阶段限一次，你可以与一名角色进行拼点，若你没赢，你本回合视为拥有${get.poptip("new_rewusheng")}。然后拼点赢的角色视为对没赢的角色使用一张【决斗】。`,
};

export const characterTitle = {
	//宣传图
	std_guanxing: "龙骧将军",
};

export const rank = "am";

export const rarity = "legend";
