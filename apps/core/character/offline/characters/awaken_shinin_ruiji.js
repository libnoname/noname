import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	awaken_shinin_ruiji: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["shinin_shengcai", "shinin_guanghui"],
		names: "芮|null",
		isUnseen: true,
	},
};

export const skill = {
	shinin_shengcai: {
		enable: "phaseUse",
		filterCard: true,
		position: "hs",
		selectCard() {
			const player = get.player();
			return [1, player.countMark("ruiji_moli")];
		},
		filter(event, player) {
			return player.countMark("ruiji_moli") && player.countCards("hs");
		},
		viewAs: {
			name: "sha",
			storage: {
				shinin_shengcai: true,
			},
		},
		check(card) {
			if (ui.selected.cards.length) {
				return 0;
			}
			return 15 - get.value(card);
		},
		async precontent(event, trigger, player) {
			const evt = event.getParent(),
				num = event.result.cards.length || 0;
			player
				.when("useCard")
				.filter(event => event.getParent() == evt)
				.step(async (event, trigger, player) => {
					trigger.baseDamage ??= 1;
					trigger.baseDamage += num;
					player.removeMark("ruiji_moli", num, false);
					game.log(player, `消耗了${num}点`, "<span style='color: #d69dc8ff'>魔力</span>");
				});
			evt.addCount = false;
		},
		locked: true,
		mod: {
			cardUsable(card, player) {
				if (card?.storage?.shinin_shengcai) {
					return Infinity;
				}
			},
			targetInRange(card, player) {
				if (card?.storage?.shinin_shengcai) {
					return true;
				}
			},
		},
	},
	shinin_guanghui: {
		forced: true,
		trigger: {
			global: ["useCard", "damageBegin1"],
		},
		filter(event, player) {
			if (event.name == "useCard") {
				return get.nameList(event.player).some(name => {
					return name.startsWith("awaken_shinin_");
				});
			}
			if (!event.source?.isIn() || player.countMark("ruiji_moli") >= 5) {
				return false;
			}
			const getTitles = current => {
				return get
					.nameList(current)
					.map(name => get.characterTitle(name))
					.filter(title => title.length)
					.toUniqued();
			};
			return getTitles(event.source).containsSome(...getTitles(player));
		},
		logTarget(event, player) {
			if (event.name == "useCard") {
				return event?.player;
			}
			return event?.source;
		},
		async content(event, trigger, player) {
			if (trigger.name == "damage") {
				player.addMark("ruiji_moli", 1, false);
				game.log(player, "获得了", 1, "点", "<span style='color: #d69dc8ff'>魔力</span>");
				return;
			}
			const targets = game.filterPlayer(current => {
				return get.nameList(current).every(name => {
					return !name.startsWith("awaken_shinin_");
				});
			});
			if (targets.length) {
				trigger.directHit.addArray(targets);
			}
		},
	},
};

export const translate = {
	awaken_shinin_ruiji: "闪耀战姬芮姬",
	awaken_shinin_ruiji_prefix: "闪耀战姬",
	shinin_shengcai: "圣裁",
	shinin_shengcai_info: "出牌阶段，你可消耗任意点魔力，将等量张手牌当无距离次数限制的【杀】使用，你以此法使用【杀】造成的伤害+X（X为消耗的魔力数）。",
	shinin_guanghui: "光辉",
	shinin_guanghui_info: "锁定技，所有变身状态的角色使用牌不能被非变身状态的角色响应；称号与你相同的角色造成伤害时，你获得1点魔力。",
};

export const characterTitle = {
	awaken_shinin_ruiji: "闪耀战姬",
};

export const characterIntro = {
	awaken_shinin_ruiji: "在闪耀战姬中。芮姬为五姊妹之五为年纪最小者，掌控光之魔法之力，性格活泼、坚韧、可爱。",
};
