import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_wanglang: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["stdgushe", "stdjici"],
	},
};

export const skill = {
	//王司徒
	stdgushe: {
		audio: "gushe",
		enable: "phaseUse",
		usable: 1,
		filterTarget(card, player, target) {
			return player.canCompare(target);
		},
		filter(event, player) {
			return player.countCards("h") > 0;
		},
		async content(event, trigger, player) {
			let num = 1,
				target = event.target;
			while (num > 0 && player.canCompare(target)) {
				num--;
				let winner = [],
					failure = [];
				let result = await player.chooseToCompare(target).forResult();
				if (result.bool) {
					failure.push(target);
					target.chat(lib.skill.gushe.chat.randomGet());
					await player.draw();
				} else if (result.tie) {
					failure = [player, target];
				} else {
					failure.push(player);
					target.chat(lib.skill.gushe.chat.randomGet());
					await target.draw();
				}
				if (player.canCompare(target)) {
					for (let loser of failure) {
						let choice = loser.countCards("h", card => get.value(card) <= 6 && card.number > 10) > 0;
						const { bool } = await loser.chooseBool("是否与其再次拼点？").set("choice", choice).forResult();
						if (bool) {
							num++;
						}
					}
				}
			}
		},
		ai: {
			order: 7,
			result: {
				target(player, target) {
					let hs = player.getCards("h");
					if (hs.some(card => get.value(card) <= 6 && card.number > 10) || (player.getHp() < 2 && player.getHp() + player.countCards("h", { name: ["tao", "jiu"] }) > 2) || (player.getHp() > 1 && player.getHp() + player.countCards("h", { name: "tao" }) > 2)) {
						return -1;
					}
					return 0;
				},
			},
		},
	},
	stdjici: {
		audio: "jici",
		trigger: {
			player: "compare",
			target: "compare",
		},
		filter(event, player) {
			if (event.player == player && event.iwhile) {
				return false;
			}
			return true;
		},
		check(event, player) {
			return (player.getHp() < 2 && player.getHp() + player.countCards("h", { name: ["tao", "jiu"] }) > 2) || (player.getHp() > 1 && player.getHp() + player.countCards("h", { name: "tao" }) > 2);
		},
		async content(event, trigger, player) {
			await player.loseHp();
			if (player == trigger.player) {
				trigger.num1 = 13;
			} else {
				trigger.num2 = 13;
			}
			game.log(player, "的拼点牌点数为13");
		},
	},
};

export const translate = {
	std_wanglang: "标王朗",
	std_wanglang_prefix: "标",
	stdgushe: "鼓舌",
	stdgushe_info: "出牌阶段限一次，你可以与一名角色拼点，拼点赢的角色摸一张牌，然后拼点输的角色可以与对方重复此流程。",
	stdjici: "激词",
	stdjici_info: "当你亮出拼点牌时，你可以失去1点体力，令此牌点数视为k。",
};

export const characterTitle = {
	std_wanglang: "曹魏三公",
};

export const rank = "b";

export const rarity = "rare";
