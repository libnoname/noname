import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_sunohara: {
		sex: "double",
		group: "key",
		hp: 3,
		hujia: 2,
		skills: ["sunohara_chengshuang", "sunohara_tiaoyin", "sunohara_jianren"],
		names: "春原|阳平-春原|芽衣",
	},
};

export const skill = {
	//春原阳平&春原芽衣
	sunohara_chengshuang: {
		trigger: {
			global: "phaseBefore",
			player: "enterGame",
		},
		group: "sunohara_chengshuang_phase",
		forced: true,
		filter(event, player) {
			return event.name != "phase" || game.phaseNumber == 0;
		},
		async content(event, trigger, player) {
			const evt = event.getParent("phase");
			if (evt && evt.player == player) {
				evt.sunohara_chengshuang = true;
			}
			const result = await player.chooseControl("male", "female").set("prompt", "成双：请选择自己的性别").forResult();
			const sex = result.control;
			game.broadcastAll(
				(player, sex) => {
					player.sex = sex;
					if (player.marks && player.marks.sunohara_chengshuang) {
						player.marks.sunohara_chengshuang.firstChild.innerHTML = sex == "male" ? "♂" : "♀";
					}
				},
				player,
				sex
			);
			game.log(player, "将性别变更为", "#g" + get.translation(sex) + "性");
		},
		mark: true,
		intro: {
			content(storage, player) {
				if (player.sex == "unknown" || player.sex == "double") {
					return "当前性别未确定";
				}
				return "当前性别：" + get.translation(player.sex);
			},
		},
		ai: {
			combo: "sunohara_jianren",
		},
	},
	sunohara_chengshuang_phase: {
		trigger: {
			player: "phaseBegin",
		},
		filter(event, player) {
			if (event.sunohara_chengshuang) {
				return false;
			}
			return game.phaseNumber > 1;
		},
		prompt2(event, player) {
			if (player.sex == "unknown" || player.sex == "double") {
				return "选择自己的性别";
			}
			return "将自己的性别变更为" + (player.sex == "male" ? "女性" : "男性");
		},
		async content(event, trigger, player) {
			let sex;
			if (player.sex == "unknown" || player.sex == "double") {
				const result = await player.chooseControl("male", "female").set("prompt", "成双：请选择自己的性别").forResult();
				sex = result.control;
			} else {
				sex = player.sex == "male" ? "female" : "male";
			}
			game.broadcastAll(
				(player, sex) => {
					player.sex = sex;
					if (player.marks && player.marks.sunohara_chengshuang) {
						player.marks.sunohara_chengshuang.firstChild.innerHTML = sex == "male" ? "♂" : "♀";
					}
				},
				player,
				sex
			);
			game.log(player, "将性别变更为", "#g" + get.translation(sex) + "性");
		},
	},
	sunohara_tiaoyin: {
		enable: "phaseUse",
		usable: 1,
		filterTarget(card, player, target) {
			return target != player && target.countGainableCards(player, "hej") > 0;
		},
		selectCard: [1, 4],
		filterCard(card) {
			for (let i = 0; i < ui.selected.cards.length; i++) {
				if (get.suit(ui.selected.cards[i]) == get.suit(card)) {
					return false;
				}
			}
			return true;
		},
		complexSelect: true,
		complexCard: true,
		complexTarget: true,
		selectTarget() {
			return [ui.selected.cards.length, ui.selected.cards.length];
		},
		line: { color: [239, 204, 96] },
		async content(event, trigger, player) {
			const { target } = event;
			if (target.countGainableCards(player, "hej") <= 0) {
				return;
			}
			await player.gainPlayerCard(target, "hej", "visible");
		},
		async contentAfter(event, trigger, player) {
			const { targets } = event;
			for (const target of targets) {
				if (target.differentSexFrom(player)) {
					await player.loseHp();
					return;
				}
			}
		},
		ai: {
			order: 6,
			result: {
				target(player, target) {
					return lib.card.shunshou.ai.result.target.apply(this, arguments);
				},
				player(player, target) {
					if (target.sameSexAs(player)) {
						return 0;
					}
					for (let i = 0; i < ui.selected.targets.length; i++) {
						if (ui.selected.targets[i].differentSexFrom(player)) {
							return 0;
						}
					}
					return get.attitude(player, target) < 0 && target.countCards("h", "tao") > 0 ? 1 : -2;
				},
			},
		},
	},
	sunohara_jianren: {
		trigger: { player: "damageEnd" },
		line: { color: [145, 149, 179] },
		async cost(event, trigger, player) {
			const num = !trigger.source || trigger.source.isDead() || trigger.source.differentSexFrom(player) ? 3 : 1;
			event.result = await player
				.chooseTarget(get.prompt(event.skill), "令一名角色摸" + get.cnNumber(num) + "张牌。")
				.set("ai", target => {
					const player = get.player();
					const att = get.attitude(player, target);
					if (att <= 0) {
						return 0;
					}
					if (target.hasSkillTag("nogain") && target != _status.currentPhase) {
						return 0.1;
					}
					return att / (1 + 0.1 * target.countCards("h"));
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const num = !trigger.source || trigger.source.isDead() || trigger.source.differentSexFrom(player) ? 3 : 1;
			target.draw(num);
		},
	},
};

export const translate = {
	key_sunohara: "春原阳平&春原芽衣",
	key_sunohara_ab: "阳平芽衣",
	//你不能对稻荷和多鲁基发动〖飞燕〗
	sunohara_chengshuang: "成双",
	sunohara_chengshuang_phase: "成双",
	sunohara_chengshuang_info: "锁定技，游戏开始时，你选择你的性别。回合开始时，你可以切换你的性别。",
	sunohara_tiaoyin: "挑引",
	sunohara_tiaoyin_info: "出牌阶段限一次，你可以弃置任意张花色各不相同的手牌，然后获得等量角色区域内的各一张牌。若你以此法获得了异性角色区域内的牌，则你失去1点体力。",
	sunohara_jianren: "坚忍",
	sunohara_jianren_info: "当你受到伤害后，你可以令一名角色摸一张牌。若伤害无来源或来源与你性别不同，则改为摸三张牌。",
};

export const rank = "a";

export const rarity = "epic";
