import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_wangshuang: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["yiyong", "shanxie"],
	},
};

export const skill = {
	//王双
	yiyong: {
		audio: 2,
		trigger: { player: "damageEnd" },
		filter(event, player) {
			return event.card && event.card.name === "sha" && event.source && event.source.isIn() && player !== event.source && event.cards.filterInD().length > 0 && player.getEquips(1).length > 0;
		},
		check(event, player) {
			const card = {
				name: "sha",
				cards: event.cards.filterInD(),
			};
			const target = event.source;
			return !player.canUse(card, target, false) || get.effect(target, card, player, player) > 0;
		},
		async content(event, trigger, player) {
			const cards = trigger.cards.filterInD();
			await player.gain({
				cards,
				animate: "gain2",
			});
			const target = trigger.source;
			const handcards = player.getCards("h");
			if (!target || !target.isIn() || handcards.length < cards.length || !cards.every(card => handcards.includes(card)) || !player.canUse({ name: "sha", cards }, target, false)) {
				return;
			}
			const useCardEvent = player.useCard({
				card: get.autoViewAs({ name: "sha" }),
				cards,
				targets: [target],
				addCount: false,
			});
			if (!target.getEquips(1).length) {
				useCardEvent.baseDamage = 2;
			}
			await useCardEvent;
		},
	},
	shanxie: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		async content(event, trigger, player) {
			const card = get.cardPile2(card => get.subtype(card) === "equip1");
			if (card) {
				await player.gain({
					cards: [card],
					animate: "gain2",
				});
				return;
			}
			const targets = game.filterPlayer(current => current.getEquips(1).length > 0);
			if (!targets.length) {
				return;
			}
			const target = targets.randomGet();
			await player.gain({
				cards: target.getEquips(1),
				source: target,
				animate: "give",
				bySelf: true,
			});
		},
		ai: {
			order: 9,
			result: { player: 1 },
		},
		group: ["shanxie_exclude", "shanxie_shan"],
		subSkill: {
			exclude: {
				trigger: { global: "useCard" },
				forced: true,
				locked: false,
				filter(event, player) {
					if (event.card.name !== "shan" || event.getParent(2)?.player !== player) {
						return false;
					}
					const num = get.number(event.card);
					return typeof num !== "number" || num <= player.getAttackRange() * 2;
				},
				logTarget: "player",
				async content(event, trigger, player) {
					trigger.all_excluded = true;
				},
				sub: true,
			},
			shan: {
				trigger: { player: "useCardToPlayered" },
				filter(event, player) {
					return event.target.isAlive() && event.card.name === "sha";
				},
				silent: true,
				async content(event, trigger, player) {
					trigger.target.addTempSkill("shanxie_banned");
					trigger.target.storage.shanxie_banned = {
						card: trigger.card,
						num: player.getAttackRange() * 2,
					};
				},
				sub: true,
			},
			banned: {
				init(player) {
					player.storage.shanxie_banned = {};
				},
				onremove(player) {
					delete player.storage.shanxie_banned;
				},
				trigger: { global: "useCardEnd" },
				filter(event, player) {
					return event.card === player.storage.shanxie_banned.card;
				},
				silent: true,
				async content(event, trigger, player) {
					player.removeSkill("shanxie_banned");
				},
				ai: {
					effect: {
						player(card, player, target) {
							if (get.name(card) === "shan") {
								const num = get.number(card);
								if (!num || num <= player.storage.shanxie_banned.num) {
									return "zeroplayertarget";
								}
							}
						},
					},
				},
			},
		},
	},
};

export const translate = {
	sp_wangshuang_prefix: "手杀",
	sp_wangshuang: "手杀王双",
	yiyong: "异勇",
	yiyong_info: "当你受到其他角色造成的渠道为【杀】的伤害后，若你的装备区内有武器牌，则你可以获得此【杀】对应的所有实体牌，然后将这些牌当做【杀】对伤害来源使用（无距离限制）。若其装备区内没有武器牌，则此伤害+1。",
	shanxie: "擅械",
	shanxie_info: "①出牌阶段限一次，你可从牌堆中获得一张武器牌。若牌堆中没有武器牌，则你改为随机获得一名角色装备区内的一张武器牌。②当其他角色使用【闪】响应你使用的【杀】时，若此【闪】没有点数或点数不大于你攻击范围的二倍，则你令此【闪】无效。",
	shanxie_info_old: "①出牌阶段限一次，你可选择一项：⒈从牌堆中获得一张武器牌。⒉获得一名其他角色装备区内的一张武器牌并使用，然后其将一张手牌当做【杀】对你使用。②当其他角色使用【闪】响应你使用的【杀】时，若此【闪】没有点数或点数不大于你攻击范围的二倍，则你令此【闪】无效。",
	"#yiyong1": "这么着急回营？哼！那我就送你一程！",
	"#yiyong2": "你的兵器，本大爷还给你！哈哈哈哈！",
	"#shanxie1": "快快取我兵器，与我上阵杀敌！",
	"#shanxie2": "哈哈！还是自己的兵器用着趁手！",
	"#sp_wangshuang:die": "啊？速回主营！啊！",
};

export const characterTitle = {
	sp_wangshuang: "边城猛兵",
};

export const rank = "b";

export const rarity = "epic";
