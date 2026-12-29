import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_sxrm_liubei: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["twchengbian"],
		img: "image/character/sxrm_liubei.jpg",
		dieAudios: ["sxrm_liubei"],
	},
};

export const skill = {
	//tw疑刘备 哒哒哒哒哒
	twchengbian: {
		audio: "sxrmchengbian",
		trigger: {
			player: ["phaseZhunbeiBegin", "phaseJieshuBegin"],
		},
		filter(event, player) {
			return game.hasPlayer(current => player.canCompare(current, true));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), (card, player2, target) => {
					return player2.canCompare(target, true);
				})
				.set("ai", target => {
					const player2 = get.player();
					return get.effect(target, { name: "juedou" }, player2, player2);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			await player.draw(1);
			const target = event.targets[0];
			if (!player.canCompare(target)) return;
			const next = player.chooseToCompare(target).set("isDelay", true);
			await next;
			await game.delay();
			const card = new lib.element.VCard({ name: "juedou", isCard: true });
			if (player.canUse(card, target)) {
				const next2 = player.useCard(card, target);
				player
					.when({
						player: "useCardAfter",
					})
					.filter(evt => evt === next2)
					.step(async (event2, trigger2, player2) => {
						player2.removeSkill("twchengbian_sha");
						target.removeSkill("twchengbian_sha");
						const result = await game.createEvent("chooseToCompare", false).set("player", player2).set("parentEvent", next).setContent("chooseToCompareEffect").forResult();
						if (result?.winner) {
							await result.winner.drawTo(result.winner.maxHp);
						}
					});
				player.storage.twchengbian_sha_max = Math.floor(player.countCards("h") / 2);
				player.storage.twchengbian_sha_used = 0;
				target.storage.twchengbian_sha_max = Math.floor(target.countCards("h") / 2);
				target.storage.twchengbian_sha_used = 0;
				player.addTempSkill("twchengbian_sha");
				target.addTempSkill("twchengbian_sha");
				await next2;
				player.removeSkill("twchengbian_sha");
				target.removeSkill("twchengbian_sha");
			}
		},
		group: "twchengbian_compare",
		subSkill: {
			compare: {
				audio: "twchengbian",
				trigger: {
					player: "compare",
					target: "compare",
				},
				filter(event, player) {
					return !event.iwhile;
				},
				forced: true,
				async content(event, trigger, player) {
					const bonus = Math.min(game.roundNumber || 0, 4);
					if (bonus > 0) {
						if (trigger.player === player) {
							trigger.num1 = Math.min(13, trigger.num1 + bonus);
						} else {
							trigger.num2 = Math.min(13, trigger.num2 + bonus);
						}
						game.log(player, "的拼点牌点数+", "#g", bonus);
					}
				},
			},
			sha: {
				audio: "twchengbian",
				enable: "chooseToRespond",
				filterCard: true,
				selectCard: 1,
				position: "h",
				viewAs: { name: "sha" },
				viewAsFilter(player) {
					const max = player.storage.twchengbian_sha_max || 0;
					const used = player.storage.twchengbian_sha_used || 0;
					return player.hasCards("h") && used < max;
				},
				prompt: "将一张手牌当【杀】打出",
				async precontent(event, trigger, player) {
					player.storage.twchengbian_sha_used = (player.storage.twchengbian_sha_used || 0) + 1;
				},
				check(card) {
					return 1 / Math.max(0.1, get.value(card));
				},
				ai: {
					skillTagFilter(player) {
						const max = player.storage.twchengbian_sha_max || 0;
						const used = player.storage.twchengbian_sha_used || 0;
						return used < max && player.hasCards("h");
					},
					respondSha: true,
				},
			},
		},
	},
};

export const translate = {
	tw_sxrm_liubei: "TW疑刘备",
	tw_sxrm_liubei_prefix: "TW|疑",
	twchengbian: "乘变",
	twchengbian_info: "准备阶段和结束阶段，你可以摸一张牌并与一名角色延时拼点，然后视为对其使用一张【决斗】，直到此【决斗】结算结束，此【决斗】结算过程中各限X次（X为各自手牌数的一半，向下取整），当你或目标角色需要打出【杀】响应此【决斗】时，可以将一张手牌当【杀】打出。结算后公开结果，拼点赢的角色将手牌摸至体力上限。你的拼点牌点数+X（X为当前游戏轮数且至多为4）。",
};

export const characterTitle = {
	tw_sxrm_liubei: "潜隐波涛",
};
