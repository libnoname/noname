import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xushi: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["wengua", "fuzhu"],
		names: "徐|null",
	},
};

export const skill = {
	fuzhu: {
		audio: 2,
		trigger: {
			global: "phaseJieshuBegin",
		},
		filter(event, player) {
			return event.player !== player && event.player.hasSex("male") && ui.cardPile.childElementCount <= player.hp * 10;
		},
		check(event, player) {
			return get.attitude(player, event.player) < 0 && get.effect(event.player, { name: "sha" }, player, player) > 0;
		},
		logTarget: "player",
		skillAnimation: true,
		animationColor: "wood",
		onWash() {
			_status.event.getParent("fuzhu").washed = true;
			return "remove";
		},
		async content(event, trigger, player) {
			event.washed = false;
			lib.onwash.push(lib.skill.fuzhu.onWash);
			let total = game.players.length + game.dead.length;
			while (true) {
				total--;
				const card = get.cardPile2(card => {
					return card.name == "sha" && player.canUse(card, trigger.player, false);
				});
				if (card) {
					await player.useCard({
						card,
						targets: [trigger.player],
						addCount: false,
					});
				}
				if (!(total > 0 && !event.washed && ui.cardPile.childElementCount <= player.hp * 10 && trigger.player.isIn())) {
					break;
				}
			}
			lib.onwash.remove(lib.skill.fuzhu.onWash);
			game.washCard();
		},
		ai: {
			threaten: 1.5,
		},
	},
	wengua: {
		global: "wengua2",
		audio: 2,
	},
	wengua2: {
		audio: "wengua",
		enable: "phaseUse",
		filter(event, player) {
			return player.countCards("he") && game.hasPlayer(current => current.hasSkill("wengua") && !current.hasSkill("wengua3"));
		},
		log: false,
		delay: false,
		filterCard: true,
		discard: false,
		lose: false,
		position: "he",
		prompt() {
			const player = get.player();

			const targets = game.filterPlayer(current => current.hasSkill("wengua") && !current.hasSkill("wengua3"));
			if (targets.length === 1 && targets[0] === player) {
				return "将一张牌置于牌堆顶或牌堆底";
			}

			let str = `将一张牌交给${get.translation(targets)}`;
			if (targets.length > 1) {
				str += "中的一人";
			}

			return str;
		},
		check(card) {
			if (card.name == "sha") {
				return 5;
			}
			return 8 - get.value(card);
		},
		async content(event, trigger, player) {
			const { cards } = event;
			const targets = game.filterPlayer(current => current.hasSkill("wengua") && !current.hasSkill("wengua3"));

			let target;
			if (targets.length === 1) {
				target = targets[0];
			} else {
				const result = await player
					.chooseTarget({
						prompt: "选择【问卦】的目标",
						filterTarget(card, player, target) {
							const event = get.event();
							return event.list.includes(target);
						},
						ai(target) {
							const player = get.player();
							return get.attitude(player, target);
						},
					})
					.set("list", targets)
					.set("chessForceAll", true)
					.forResult();

				if (!result.bool || !result.targets.length) {
					return;
				}

				target = result.targets[0];
			}

			delete _status.noclearcountdown;
			game.stopCountChoose();
			if (!target) {
				return;
			}

			player.logSkill("wengua", target);
			target.addTempSkill("wengua3", "phaseUseEnd");
			const card = cards[0];
			if (target !== player) {
				await player.give(cards, target);
			}

			if (!target.getCards("he").includes(card)) {
				return;
			}

			const result = await target
				.chooseControlList({
					prompt: "问卦",
					list: [`将${get.translation(card)}置于牌堆顶`, `将${get.translation(card)}置于牌堆底`],
					forced: target === player,
					ai() {
						const { player, target } = get.event();
						if (get.attitude(target, player) < 0) {
							return 2;
						}
						return 1;
					},
				})
				.set("target", target)
				.forResult();

			const index = result.index;
			if (index >= 2) {
				return;
			}

			const next = target.lose(card, ui.cardPile);
			if (index == 0) {
				next.insert_card = true;
			}

			game.broadcastAll(player => {
				const cardx = ui.create.card();
				cardx.classList.add("infohidden");
				cardx.classList.add("infoflip");
				player.$throw(cardx, 1000, "nobroadcast");
			}, target);

			await next;

			await game.delay();

			if (index == 1) {
				game.log(target, "将得到的牌置于牌堆底");
				if (ui.cardPile.childElementCount === 1 || player === target) {
					await player.draw();
				} else {
					await game.asyncDraw([player, target], null, null);
				}
			} else if (index == 0) {
				game.log(target, "将获得的牌置于牌堆顶");
				if (ui.cardPile.childElementCount === 1 || player === target) {
					await player.draw("bottom");
				} else {
					await game.asyncDraw([player, target], null, null, true);
				}
			}
		},
		ai: {
			order: 2,
			threaten: 1.5,
			result: {
				player(player, target) {
					var target = game.findPlayer(function (current) {
						return current.hasSkill("wengua");
					});
					if (target) {
						return get.attitude(player, target);
					}
				},
			},
		},
	},
	wengua3: { charlotte: true },
};

export const translate = {
	xushi: "徐氏",
	wengua: "问卦",
	wengua2: "问卦",
	wengua_info: "其他角色/你的出牌阶段限一次，其可以交给你一张牌，(若当前回合角色为你，则跳过此步骤)，你可以将此牌/一张牌置于牌堆顶或牌堆底，然后你与其/你从另一端摸一张牌。",
	fuzhu: "伏诛",
	fuzhu_info: "一名男性角色的结束阶段，若牌堆剩余牌数不大于你体力值的十倍，则你可以依次对其使用牌堆中所有的【杀】（不能超过游戏人数），然后洗牌。",
	"#wengua1": "阴阳相生相克，万事周而复始。",
	"#wengua2": "卦不能佳，可须异日。",
	"#fuzhu1": "我连做梦都在等这一天呢。",
	"#fuzhu2": "既然来了，就别想走了。",
	"#xushi:die": "莫问前程凶吉，但求落幕无悔……",
};

export const characterTitle = {
	xushi: "节义双全",
};

export const characterIntro = {
	xushi: "徐氏，孙权之弟孙翊的妻子，著名烈女。孙翊的部下妫览、戴员买通家将边鸿将孙翊杀死，并将全部罪责推给边鸿，又谋杀了前来查问的太守孙河。徐夫人一面用美人计色诱妫览、戴员，令其放松警惕；一面对孙翊生前亲信孙高、傅婴说明真相并晓以大义，最终成功地在内室中将杀夫凶手妫览、戴员诛杀。",
};

export const rank = "b";

export const rarity = "rare";
