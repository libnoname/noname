import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_liuli: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["stdfuli", "stddehua"],
	},
};

export const skill = {
	//刘理
	stdfuli: {
		audio: "dcfuli",
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.countCards("h");
		},
		manualConfirm: true,
		async content(event, trigger, player) {
			const func = async function (target) {
				await target.showHandcards();
				const hs = target.getDiscardableCards(target, "h", card => get.tag(card, "damage") && get.type(card) != "delay");
				if (hs.length) {
					await target.discard(hs);
				}
				if (target != player && target.isDamaged()) {
					await target.recover();
				}
			};
			await func(player);
			if (game.hasPlayer(target => target != player)) {
				const result = await player
					.chooseTarget(`抚黎：令一名其他角色展示所有手牌并弃置其中的所有伤害类牌（没有则不弃）并回复1体力`, true, (card, player, target) => {
						return player != target && target.countCards("h");
					})
					.set("ai", target => get.recoverEffect(target, get.player(), get.player()))
					.forResult();
				if (result?.targets?.length) {
					const [target] = result.targets;
					player.line(target);
					await func(target);
				}
			}
		},
		ai: {
			order: 1,
			result: {
				player(player, target) {
					if (game.hasPlayer(target => get.recoverEffect(target, player, player) > 0)) {
						return 1;
					}
					return 0;
				},
			},
		},
	},
	stddehua: {
		audio: "dcdehua",
		trigger: { global: "phaseEnd" },
		filter(event, player) {
			return player.getHistory("lose").reduce((list, evt) => list.addArray(evt.cards), []).length == 2;
		},
		async cost(event, trigger, player) {
			const list = get.inpileVCardList(info => {
				if (info[0] != "basic") {
					return false;
				}
				return player.hasUseTarget(get.autoViewAs({ name: info[2], nature: info[3], isCard: true }));
			});
			if (list.length) {
				const result = await player
					.chooseButton([get.prompt2(event.skill), [list, "vcard"]])
					.set("ai", button => get.player().getUseValue(get.autoViewAs({ name: button.link[2], nature: button.link[3], isCard: true })))
					.forResult();
				if (result?.links?.length) {
					event.result = {
						bool: true,
						cost_data: result.links[0],
					};
				}
			}
		},
		async content(event, trigger, player) {
			const link = event.cost_data;
			const card = get.autoViewAs({ name: link[2], nature: link[3], isCard: true });
			await player.chooseUseTarget(card, true);
		},
	},
};

export const translate = {
	std_liuli: "标刘理",
	std_liuli_prefix: "标",
	stdfuli: "抚黎",
	stdfuli_info: "出牌阶段限一次，你可以展示所有手牌并弃置其中的所有伤害类牌（没有则不弃），然后令一名其他角色重复此流程并回复1体力。",
	stddehua: "德化",
	stddehua_info: "你失去仅两张牌的回合结束时，你可以视为使用一张基本牌。",
};

export const rank = "bm";

export const rarity = "rare";
