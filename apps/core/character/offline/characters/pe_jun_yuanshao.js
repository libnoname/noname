import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	pe_jun_yuanshao: {
		sex: "male",
		group: "qun",
		hp: 4,
		isZhugong: true,
		skills: ["jun_hefa", "xueyi"],
		dieAudios: ["ol_sb_yuanshao"],
	},
};

export const skill = {
	//君袁绍
	jun_hefa: {
		audio: "olsbhetao",
		enable: "phaseUse",
		usable: 1,
		viewAs: {
			name: "sha",
			storage: {
				hefa: true,
			},
		},
		viewAsFilter(player) {
			return player.countCards("hs") > 0;
		},
		selectCard() {
			return [1, Infinity];
		},
		selectTarget() {
			const card = get.card();
			const player = get.player();
			if (card === undefined) {
				return;
			}
			const range = [1, Math.max(1, ui.selected.cards.length)];
			game.checkMod(card, player, range, "selectTarget", player);
			return range;
		},
		complexCard: true,
		filterCard: true,
		filterOk() {
			if (!ui.selected.targets.length) {
				return false;
			}
			const card = get.card();
			const player = get.player();
			if (card === undefined) {
				return;
			}
			const range = [1, Math.max(1, ui.selected.cards.length)];
			game.checkMod(card, player, range, "selectTarget", player);
			if ((range[0] <= ui.selected.targets.length && range[1] >= ui.selected.targets.length) || range[0] === -1) {
				return true;
			}
			return false;
		},
		check(card) {
			const player = _status.event.player;
			const cardx = get.autoViewAs({ name: "sha" }, ui.selected.cards.concat(card));
			if (game.countPlayer(current => (_status.event.filterTarget || lib.filter.filterTarget)(cardx, player, current) && get.effect_use(current, cardx, player, player) > 0) <= ui.selected.cards.length) {
				return 0;
			}
			return 7 - get.value(card);
		},
		position: "hs",
		onuse(links, player) {
			_status.event.addCount = false;
		},
		ai: {
			order: () => get.order({ name: "sha" }) - 0.1,
		},
		locked: false,
		group: "jun_hefa_draw",
		subSkill: {
			draw: {
				trigger: {
					source: "damageSource",
				},
				filter(event, player) {
					return event?.card?.storage?.hefa && player.countCards("h") < player.maxHp;
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					await player.drawTo(player.maxHp);
				},
			},
		},
		mod: {
			cardUsable(card, player, num) {
				if (card.storage?.hefa) {
					return Infinity;
				}
			},
			targetInRange(card, player, num) {
				if (card.storage?.hefa) {
					return true;
				}
			},
		},
	},
};

export const translate = {
	pe_jun_yuanshao: "君袁绍",
	pe_jun_yuanshao_prefix: "君",
	jun_hefa: "合伐",
	jun_hefa_info: "出牌阶段限一次，你可以将任意张手牌当无距离次数限制的【杀】对等量名角色使用；此【杀】造成伤害后，你将手牌补至体力上限。",
};

export const characterTitle = {
	pe_jun_yuanshao: "讨伐奸佞",
};

export const rank = "a";

export const rarity = "epic";
