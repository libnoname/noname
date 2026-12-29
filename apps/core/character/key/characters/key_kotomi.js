import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_kotomi: {
		sex: "female",
		group: "key",
		hp: 3,
		skills: ["kotomi_qinji", "kotomi_chuanxiang"],
		names: "一之濑|琴美",
	},
};

export const skill = {
	//一之濑琴美
	kotomi_qinji: {
		trigger: { player: "phaseUseBegin" },
		filter(event, player) {
			return player.hasUseTarget("wanjian");
		},
		//chooseUseTarget也不好改 先放着
		direct: true,
		async content(event, trigger, player) {
			player.addTempSkill("kotomi_qinji2");
			const next = player.chooseUseTarget({ name: "wanjian", isCard: true }, get.prompt("kotomi_qinji"), "视为使用一张【万箭齐发】");
			next.logSkill = "kotomi_qinji";
			await next;
		},
	},
	kotomi_qinji2: {
		trigger: { source: "damageBefore" },
		forced: true,
		popup: false,
		filter(event, player) {
			return event.getParent().skill == "kotomi_qinji";
		},
		async content(event, trigger, player) {
			trigger.cancel();
			await trigger.player.loseHp(trigger.num);
		},
	},
	kotomi_chuanxiang: {
		global: "kotomi_chuanxiang2",
	},
	kotomi_chuanxiang2: {
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return !player.hasSkill("kotomi_chuanxiang") && player.countCards("e", lib.skill.kotomi_chuanxiang2.filterCard) > 0;
		},
		filterCard(card, player) {
			if (!player) {
				player = _status.event.player;
			}
			return game.hasPlayer(current => {
				return current != player && current.canEquip(card);
			});
		},
		position: "e",
		filterTarget(card, player, target) {
			return target != player && target.canEquip(ui.selected.cards[0]);
		},
		chessForceAll: true,
		check(card) {
			if (get.value(card) <= 0) {
				return 10;
			}
			let player = _status.event.player;
			if (
				game.hasPlayer(current => {
					return current.hasSkill("kotomi_chuanxiang") && get.attitude(player, current) > 0;
				})
			) {
				let subtype = get.subtype(card, false);
				if (
					player.countCards("hs", cardx => {
						return get.type(cardx) == "equip" && get.subtype(cardx, false) == subtype && player.canUse(cardx, player) && get.effect(player, cardx, player, player) > 0;
					})
				) {
					return 8;
				}
				return 7 / Math.max(1, get.value(card));
			}
			return 0;
		},
		promptfunc() {
			let players = game.filterPlayer(current => {
				return current.hasSkill("kotomi_chuanxiang");
			});
			return "将一张装备牌传给其他角色，然后令" + get.translation(players) + "摸一张牌。若传给该角色，则其改为摸两张牌。";
		},
		prepare: "give",
		discard: false,
		lose: false,
		async content(event, trigger, player) {
			const { target, cards } = event;
			await target.equip(cards[0]);
			const list = game.filterPlayer(current => current.hasSkill("kotomi_chuanxiang"));
			await game.asyncDraw(list, targetx => (targetx == target ? 2 : 1));
			await game.delayx();
		},
		ai: {
			order: 8,
			result: {
				target(player, target) {
					let card = ui.selected.cards[0];
					if (!card) {
						return 0;
					}
					let eff = get.effect(target, card, player, target);
					if (target.hasSkill("kotomi_chuanxiang")) {
						eff++;
					}
					return eff;
				},
			},
		},
	},
};

export const translate = {
	key_kotomi: "一之濑琴美",
	kotomi_qinji: "琴击",
	kotomi_qinji_info: "出牌阶段开始时，你可视为使用【万箭齐发】。你以此法使用【万箭齐发】造成的伤害视为失去体力。",
	kotomi_chuanxiang: "传箱",
	kotomi_chuanxiang2: "传箱",
	kotomi_chuanxiang_info: "其他角色的出牌阶段限一次，其可以将装备区内的一张牌移动到另一名角色的装备区内，然后你摸一张牌。若你是目标角色，则你改为摸两张牌。",
};

export const rank = "am";

export const rarity = "epic";
