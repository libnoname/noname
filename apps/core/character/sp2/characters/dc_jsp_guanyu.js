import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_jsp_guanyu: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["new_rewusheng", "dcdanji"],
		dieAudios: ["jsp_guanyu"],
		tempname: ["jsp_guanyu"],
	},
};

export const skill = {
	//魏关羽
	dcdanji: {
		audio: "danji",
		skillAnimation: true,
		animationColor: "water",
		trigger: { player: "phaseZhunbeiBegin" },
		forced: true,
		juexingji: true,
		derivation: ["mashu", "dcnuchen"],
		filter(event, player) {
			return player.countCards("hej") > player.getHp();
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.loseMaxHp();
			const num = player.maxHp - player.hp;
			if (num) {
				await player.recover(num);
				await player.draw(num);
			}
			await player.addSkills(["mashu", "dcnuchen"]);
		},
		ai: {
			maixie: true,
			skillTagFilter: (player, tag, arg) => {
				if (tag === "maixie") {
					return player.hp >= 2 && !player.storage.dcdanji && !player.hasSkill("dcnuchen") && player.countCards("h") === player.hp;
				}
			},
			effect: {
				target: (card, player, target) => {
					let hs = target.countCards("h");
					if (target.hp < 3 || target.storage.dcdanji || target.hasSkill("dcnuchen") || hs > target.hp + 1) {
						return;
					}
					if (get.tag(card, "draw")) {
						return 1.6;
					}
					if (get.tag(card, "lose") || get.tag(card, "discard")) {
						return [1, -0.8];
					}
					if (hs === target.hp && get.tag(card, "damage")) {
						return [1, target.hp / 3];
					}
					if (hs > target.hp && target.hp > 3 && (card.name === "shan" || card.name === "wuxie")) {
						return "zeroplayertarget";
					}
				},
			},
		},
	},
	dcnuchen: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterTarget(card, player, target) {
			return target.hasCards("h") && target !== player;
		},
		async content(event, trigger, player) {
			const { target } = event;
			const result = await player
				.choosePlayerCard({
					target,
					forced: true,
					position: "h",
				})
				.forResult();
			if (!result.bool || !result.cards?.length) {
				return;
			}
			const card = result.cards[0];
			await player.showCards(card, `${get.translation(player)}对${get.translation(target)}发动了【怒嗔】`);
			const suit = get.suit(card);
			const str = get.translation(suit);
			const num = (() => {
				const eff = get.damageEffect(target, player, player);
				if (eff <= 0) {
					return 0;
				}
				if (get.attitude(player, target) > 0) {
					return 1;
				}
				const cards = target.getCards("h", { suit });
				if (cards.length > 2 || get.value(cards) >= 6) {
					return 0;
				}
				if (!player.hasSkillTag("jueqing", false, target) && target.hasSkillTag("filterDamage", null, { player })) {
					return 1;
				}
				return Infinity;
			})();
			const result2 = await player
				.chooseToDiscard({
					prompt: `怒嗔：是否弃置至少一张${str}牌？`,
					prompt2: `若如此做，你对其造成等量伤害；或点击“取消”，获得其所有${str}手牌`,
					position: "he",
					filterCard: { suit },
					selectCard: [1, Infinity],
					allowChooseAll: true,
					ai: card => {
						if (ui.selected.cards.length >= _status.event.num) {
							return 0;
						}
						return 6 - get.value(card);
					},
				})
				.set("num", num)
				.forResult();
			if (result2.bool && result2.cards?.length) {
				await target.damage({ num: result2.cards.length, nocard: true });
				return;
			}
			const cards = target.getCards("h", { suit });
			if (cards.length) {
				await player.gain({ cards, source: target, animate: "giveAuto", bySelf: true });
			}
		},
		ai: {
			expose: 0.4,
			order: 10,
			result: {
				target(player, target) {
					return -Math.sqrt(target.countCards("h"));
				},
			},
		},
	},
};

export const translate = {
	dc_jsp_guanyu: "新杀SP关羽",
	dc_jsp_guanyu_prefix: "新杀SP",
	dcdanji: "单骑",
	dcdanji_info: `觉醒技，准备阶段，若你区域内的牌数大于体力值，你减1点体力上限，将体力回复至体力上限并摸等量张牌，然后获得${get.poptip("mashu")}和${get.poptip("dcnuchen")}。`,
	dcnuchen: "怒嗔",
	dcnuchen_info: "出牌阶段限一次。你可以展示一名其他角色的一张手牌，然后选择一项：1.弃置任意张该花色的牌，对其造成等量伤害；2.获得该角色手牌中所有此花色的牌。",
	"#dcnuchen1": "触关某之逆鳞者，杀无赦！",
	"#dcnuchen2": "天下碌碌之辈，安敢小觑关某？！",
	"#wusheng_dc_jsp_guanyu1": "以义传魂，以武入圣！",
	"#wusheng_dc_jsp_guanyu2": "义击逆流，武安黎庶。",
};

export const characterTitle = {
	dc_jsp_guanyu: "汉寿亭侯",
};

export const rank = "bp";

export const rarity = "rare";
