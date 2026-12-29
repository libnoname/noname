import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yj_caocao: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["yjxiandao", "yjsancai", "yjyibing"],
	},
};

export const skill = {
	//群曹操
	yjxiandao: {
		trigger: { player: "giftAccepted" },
		usable: 1,
		forced: true,
		locked: false,
		filter: (event, player) => event.target !== player && event.target.isIn(),
		logTarget: "target",
		async content(event, trigger, player) {
			const target = trigger.target;
			const card = trigger.card;
			target.markAuto("yjxiandao_block", [get.suit(card, false)]);
			target.addTempSkill("yjxiandao_block");
			const type = get.type(card);
			if (type === "trick") {
				await player.draw(2);
				return;
			}
			if (type !== "equip") {
				return;
			}
			if (target.hasGainableCards(player, "he", cardx => cardx !== card)) {
				await player
					.gainPlayerCard({
						target,
						position: "he",
						forced: true,
						filterButton: button => button.link !== _status.event.card,
					})
					.set("card", card);
			}
			if (get.subtype(card, false) === "equip1") {
				await target.damage();
			}
		},
		subSkill: {
			block: {
				charlotte: true,
				onremove: true,
				mod: {
					cardEnabled(card, player) {
						if (player.getStorage("yjxiandao_block").includes(get.suit(card))) {
							return false;
						}
					},
					cardRespondable(card, player) {
						if (player.getStorage("yjxiandao_block").includes(get.suit(card))) {
							return false;
						}
					},
					cardSavable(card, player) {
						if (player.getStorage("yjxiandao_block").includes(get.suit(card))) {
							return false;
						}
					},
				},
				mark: true,
				intro: { content: "不能使用或打出$牌" },
			},
		},
	},
	yjsancai: {
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.hasCards("h");
		},
		async content(event, trigger, player) {
			await player.showHandcards();
			const hs = player.getCards("h");
			if (hs.length > 1) {
				const type = get.type2(hs[0], player);
				for (const card of hs.slice(1)) {
					if (get.type(card) !== type) {
						return;
					}
				}
			}
			const result = await player
				.chooseCardTarget({
					prompt: "是否赠予一张手牌？",
					filterCard: true,
					filterTarget: lib.filter.notMe,
				})
				.forResult();
			if (!result.bool) {
				return;
			}
			const target = result.targets[0];
			player.line(target, "green");
			await player.gift(result.cards, target);
		},
		ai: {
			combo: "yixiandao",
		},
	},
	yjyibing: {
		trigger: {
			player: "gainAfter",
			global: "loseAsyncAfter",
		},
		direct: true,
		filter(event, player) {
			if (event.getParent().name === "gift") {
				return false;
			}
			if (event.getParent("yjyibing").player === player) {
				return false;
			}
			const phaseDrawEvent = event.getParent("phaseDraw");
			const handCards = player.getCards("h");
			const cards = event.getg(player);
			return (
				cards.length > 0 &&
				(!phaseDrawEvent || phaseDrawEvent.player !== player) &&
				cards.every(card => handCards.includes(card) && game.checkMod(card, player, "unchanged", "cardEnabled2", player) !== false) &&
				player.hasUseTarget(
					{
						name: "sha",
						cards: event.cards,
					},
					false
				)
			);
		},
		async content(event, trigger, player) {
			const cards = trigger.getg(player);
			await player
				.chooseUseTarget({
					prompt: get.prompt("yjyibing"),
					prompt2: `将${get.translation(cards)}当做【杀】使用`,
					card: { name: "sha" },
					cards,
					addCount: false,
					nodistance: true,
				})
				.set("logSkill", "yjyibing");
		},
	},
};

export const translate = {
	//用间
	yj_caocao: "用间曹操",
	yj_caocao_prefix: "用间",
	yjxiandao: "献刀",
	yjxiandao_info: "每回合限一次。当你赠予其他角色一张牌后，你令其不能使用或打出与本次赠予移动的牌A花色相同的牌直到回合结束。然后若牌A：为锦囊牌，你摸两张牌。为装备牌，你获得其一张不为A的牌。为武器牌，你对其造成1点伤害。",
	yjsancai: "散财",
	yjsancai_info: "出牌阶段限一次，你可以展示所有手牌。若这些牌的类别均相同，则你可以赠予一名其他角色一张手牌。",
	yjyibing: "义兵",
	yjyibing_info: `当你不因赠予且不因此技能的嵌套结算而于摸牌阶段外得到牌时，你可以将此次得到的所有牌当做【杀】使用（无距离限制且不计入使用次数）。`,
};

export const characterTitle = {
	yj_caocao: "谯水击蛟",
};

export const rank = "bm";

export const rarity = "rare";
