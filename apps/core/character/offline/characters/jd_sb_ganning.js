import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jd_sb_ganning: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["jdqixi", "jdfenwei"],
		dieAudios: ["sb_ganning"],
	},
};

export const skill = {
	//九鼎-甘宁
	jdqixi: {
		audio: "sbqixi",
		inherit: "sbqixi",
		filterCard(card) {
			return lib.suit.includes(get.suit(card));
		},
		check(card) {
			return 7 - get.value(card);
		},
		position: "h",
		lose: false,
		discard: false,
		async content(event, trigger, player) {
			const target = event.target;
			const suits = lib.suit.slice().reverse();
			let num = 0;
			while (suits.length > 0) {
				const { control } = await target
					.chooseControl(suits)
					.set("prompt", `奇袭：猜测${get.translation(player)}选择的牌的花色`)
					.set("ai", () => {
						const player = _status.event.getParent().player;
						const controls = _status.event.controls;
						if (player.countCards("h") <= 3 && controls.includes("diamond") && Math.random() < 0.3) {
							return "diamond";
						}
						return controls.randomGet();
					})
					.forResult();
				if (control) {
					target.chat(`我猜是${get.translation(control)}！`);
					game.log(target, "猜测为", `#y${control}`);
					if (!event.isMine() && !event.isOnline()) {
						await game.delayx();
					}
					if (get.suit(event.cards[0]) !== control) {
						player.chat("猜错了！");
						game.log(target, "猜测", "#y错误");
						suits.remove(control);
						num++;
						continue;
					} else {
						player.chat(num === 0 ? "这么准？" : "猜对了！");
						game.log(target, "猜测", "#g正确");
						const card = event.cards[0];
						if (get.owner(card) === player && get.position(card) === "h") {
							await player.showCards([card], `${get.translation(player)}选择的手牌`);
							if (lib.filter.cardDiscardable(card, player)) {
								await player.discard([card]);
							}
						}
						if (num > 0 && target.countDiscardableCards(player, "hej")) {
							player.line(target);
							player.discardPlayerCard(target, num, true, "hej");
						}
						break;
					}
				} else {
					break;
				}
			}
		},
	},
	jdfenwei: {
		limited: true,
		audio: "sbfenwei",
		trigger: { global: "useCardToPlayered" },
		filter(event, player) {
			if (!event.isFirstTarget || get.type(event.card) !== "trick") {
				return false;
			}
			return event.targets.length >= 2;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt(event.skill), `令${get.translation(trigger.card)}对任意名角色无效`, [1, trigger.targets.length], (card, player, target) => get.event().targets.includes(target))
				.set("ai", target => {
					const player = get.player();
					const trigger = get.event().getTrigger();
					return -get.effect(target, trigger.card, trigger.player, player);
				})
				.set("targets", trigger.targets)
				.forResult();
		},
		skillAnimation: true,
		animationColor: "wood",
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			trigger.getParent().excluded.addArray(event.targets);
			if (event.targets.includes(player)) {
				player.addTempSkill("jdfenwei_qixi");
			}
		},
		ai: { expose: 0.2 },
		subSkill: {
			qixi: {
				charlotte: true,
				trigger: { global: "phaseEnd" },
				async cost(event, trigger, player) {
					const result = await player
						.chooseCardTarget({
							prompt: get.prompt("jdqixi"),
							prompt2: lib.translate.jdqixi_info.slice("出牌阶段限一次，你可以".length),
							filterCard: lib.skill.jdqixi.filterCard,
							filterTarget: lib.skill.jdqixi.filterTarget,
							position: lib.skill.jdqixi.position,
							ai1: lib.skill.jdqixi.check,
							ai2: target => {
								const player = get.player();
								return get.effect(target, "twyuanhu", player, player);
							},
						})
						.forResult();
					event.result = result;
					if (result.bool) {
						event.result.cost_data = result;
					}
				},
				popup: false,
				async content(event, trigger, player) {
					const result = event.cost_data;
					result.skill = "jdqixi";
					player.useResult(result, event);
				},
			},
		},
	},
};

export const translate = {
	jd_sb_ganning: "九鼎甘宁",
	jd_sb_ganning_prefix: "九鼎",
	jdqixi: "奇袭",
	jdqixi_info: `出牌阶段限一次，你可以选择一张手牌，然后令一名其他角色声明一个此次未以此法声明过的花色，若此牌的花色与其声明的花色：不同，你令其重复此流程；相同，你展示并弃置选择的牌，然后弃置其区域内的X-1张牌（X为其于本次流程中选择花色的次数）。`,
	jdfenwei: "奋威",
	jdfenwei_info: `限定技，当一名角色使用普通锦囊牌指定第一个目标后，若此牌目标数不小于2，则你可以令此牌对任意名角色无效，若你选择了自己，则你可以于本回合结束时发动${get.poptip("jdqixi")}。`,
};

export const characterTitle = {
	jd_sb_ganning: "龙生九子",
};

export const rank = "b";

export const rarity = "rare";
