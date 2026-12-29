import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_sb_chengpu: {
		sex: "male",
		group: "wu",
		hp: 5,
		skills: ["dcsbjianwei", "dcsbjuzhan"],
	},
};

export const skill = {
	//谋程普
	dcsbjianwei: {
		audio: 2,
		forced: true,
		trigger: { global: "gameDrawBegin" },
		async content(event, trigger, player) {
			const me = player;
			const numx = trigger.num;
			const sum = (typeof numx === "function" ? numx(player) : numx) + 4;
			trigger.num = player => {
				const num = player === me ? sum : typeof numx === "function" ? numx(player) : numx;
				return num;
			};
		},
		group: "dcsbjianwei_draw",
		subSkill: {
			draw: {
				forced: true,
				trigger: { player: "phaseDrawBegin2" },
				filter(event, player) {
					return player.countCards("h") < 2;
				},
				async content(event, trigger, player) {
					trigger.num += 4;
				},
			},
		},
	},
	dcsbjuzhan: {
		audio: 2,
		trigger: {
			player: "useCardToPlayered",
			global: "useCardAfter",
		},
		usable: 1,
		filter(event, player, name) {
			const card = event.card;
			if (get.name(card) !== "sha" && get.type(card) !== "trick") {
				return false;
			}
			if (name === "useCardToPlayered") {
				return event.isFirstTarget && player.countCards("h") >= player.getHp() && player.hasDiscardableCards(player, "h");
			} else {
				if (!event.targets?.includes(player) || event.player === player) {
					return false;
				}
				return player.countCards("h") <= player.getHp() && player.hasCards("h");
			}
		},
		logTarget(event, player, name) {
			return name == "useCardAfter" ? event.player : player;
		},
		async cost(event, trigger, player) {
			if (event.triggername === "useCardToPlayered") {
				event.result = await player
					.chooseToDiscard({
						prompt: get.prompt(event.skill),
						prompt2: `弃置一张手牌，令${get.translation(trigger.card)}额外结算一次`,
						position: "h",
						chooseonly: true,
						ai: card => {
							const player = get.player();
							const triggerx = get.event().triggerx;
							if (triggerx.card.name === "tiesuo") {
								return -1;
							}
							if (["shunshou", "guohe"].includes(triggerx.card.name) && (triggerx.targets[0].countCards("he") <= 1 || get.attitude(player, triggerx.targets[0]) > 0)) {
								return -1;
							}
							if (get.effect(triggerx.targets[0], triggerx.card, player, player)) {
								return -1;
							}
							return 6 - get.value(card, player);
						},
					})
					.set("triggerx", trigger)
					.forResult();
			} else {
				event.result = await player
					.chooseCard({
						prompt: get.prompt(event.skill),
						prompt2: `将一张手牌当${trigger.card.nature ? get.translation(trigger.card.nature) : ""}【${get.translation(trigger.card.name)}】对${get.translation(trigger.player)}使用`,
						position: "h",
						filterCard(card, player) {
							const trigger = get.event().triggerx;
							const cardx = get.autoViewAs({ name: trigger.card.name, nature: trigger.card.nature, cards: [card] }, [card]);
							const info = get.info(cardx);
							if (info.multicheck && !info.multicheck(cardx, player)) return false;
							if (!lib.filter.cardEnabled(cardx, player)) return false;
							const mod2 = game.checkMod(card, player, "unchanged", "cardEnabled2", player);
							if (mod2 !== "unchanged" && !mod2) return false;
							return lib.filter.targetEnabled2(cardx, player, trigger.player);
						},
						ai: card => {
							const player = get.player();
							const triggerx = get.event().triggerx;
							const cardx = get.autoViewAs({ name: triggerx.card.name, nature: triggerx.card.nature, cards: [card] }, [card]);
							return get.effect(triggerx.player, cardx, player, player);
						},
					})
					.set("triggerx", trigger)
					.forResult();
			}
		},
		async content(event, trigger, player) {
			const {
				cards,
				targets: [target],
			} = event;
			if (event.triggername === "useCardToPlayered") {
				await player.discard(cards);
				trigger.getParent().effectCount++;
				game.log(`${get.translation(player)}令${get.translation(trigger.card)}额外结算一次`);
			} else {
				const card = get.autoViewAs({ name: trigger.card.name, nature: trigger.card.nature, cards }, cards);
				if (!lib.filter.targetEnabled2(card, player, target)) return;
				await player.useCard({ card, cards, targets: [target], addCount: false });
			}
		},
	},
};

export const translate = {
	dc_sb_chengpu: "新杀谋程普",
	dc_sb_chengpu_prefix: "新杀谋",
	dcsbjianwei: "坚卫",
	dcsbjianwei_info: "锁定技，你的起始手牌数+4；摸牌阶段，若你手牌数小于2，你多摸四张牌。",
	dcsbjuzhan: "举战",
	dcsbjuzhan_info: "每回合限一次，①你使用【杀】或普通锦囊牌指定目标后，若你的手牌数不小于体力值，你可以弃置一张手牌令此牌额外结算一次；②其他角色对你使用的【杀】或普通锦囊牌结算完成后，若你的手牌数不大于体力值，你可以将一张手牌当同样的牌对该角色使用。",
	"#dcsbjianwei1": "半生厮杀，多少雄城易主！",
	"#dcsbjianwei2": "城无分巨羸，俱是江东门户。",
	"#dcsbjuzhan1": "江东子弟，岂有畏敌之人！",
	"#dcsbjuzhan2": "两军交锋，唯勇者得胜！",
	"#dc_sb_chengpu:die": "身虽老，战不休！",
};

export const characterTitle = {
	dc_sb_chengpu: "平江定乱",
};

export const rank = "ap";

export const rarity = "legend";
