import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sunhong: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["olxianbi", "olzenrun"],
	},
};

export const skill = {
	//孙弘
	olxianbi: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterTarget(card, player, target) {
			return !player.getStorage("olzenrun").includes(target) && target.countCards("e") != player.countCards("h");
		},
		async content(event, trigger, player) {
			const del = event.target.countCards("e") - player.countCards("h");
			if (del == 0) {
				event.finish();
			} else if (del > 0) {
				await player.draw(Math.min(5, del));
			} else {
				const next = player.chooseToDiscard("险诐：弃置" + get.cnNumber(-del) + "张手牌", -del, "h", true, "allowChooseAll");
				player.addTempSkill("olxianbi_gain");
				await next;
			}
		},
		ai: {
			order: 5,
			result: {
				player(player, target) {
					return player.countCards("h", card => {
						return get.value(card) > 6;
					}) >= target.countCards("e")
						? 0
						: 1;
				},
			},
		},
		subSkill: {
			gain: {
				trigger: {
					player: "loseAfter",
				},
				filter(event, player) {
					return event.getParent(3).name == "olxianbi";
				},
				forced: true,
				charlotte: true,
				popup: false,
				async content(event, trigger, player) {
					const cards = [];
					const cards2 = trigger.cards;
					for (const cardx of cards2) {
						const type = get.type2(cardx, player);
						const card = get.discardPile(card => {
							return get.type2(card, false) === type && !cards2.includes(card) && !cards.includes(card);
						}, "random");
						if (card) {
							cards.push(card);
						}
					}
					if (cards.length) {
						player.gain({ cards, animate: "gain2" });
					}
				},
			},
		},
	},
	olzenrun: {
		audio: 2,
		trigger: { player: "drawBefore" },
		filter(event, player) {
			return (
				!player.hasSkill("olzenrun_used") &&
				game.hasPlayer(current => {
					return (
						!player.getStorage("olzenrun").includes(current) &&
						current != player &&
						current.hasCard(function (card) {
							return lib.filter.canBeGained(card, player, current);
						}, "he")
					);
				})
			);
		},
		direct: true,
		check(event, player) {
			return true;
		},
		async content(event, trigger, player) {
			let num = trigger.num;
			const result = await player
				.chooseTarget(get.prompt("olzenrun"), "改为获得一名其他角色" + get.cnNumber(num) + "张牌", (card, player, target) => {
					return (
						!player.getStorage("olzenrun").includes(target) &&
						target != player &&
						target.hasCard(function (card) {
							return lib.filter.canBeGained(card, player, target);
						}, "he")
					);
				})
				.set("ai", target => {
					return get.attitude(_status.event.player, target) / 5 + Math.random() + 2.5;
				})
				.forResult();
			if (result.bool) {
				const target = result.targets[0];
				event.target = target;
				player.logSkill("olzenrun", target);
				player.addTempSkill("olzenrun_used", ["phaseZhunbeiAfter", "phaseJudgeAfter", "phaseDrawAfter", "phaseUseAfter", "phaseDiscardAfter", "phaseJieshuAfter"]);
				trigger.cancel();
				const result2 = await player.gainPlayerCard(target, trigger.num, "he", true).forResult();
				if (result2.bool) {
					const cards = result2.cards;
					num = cards.length;
					event.num = num;
					const result3 = await target
						.chooseControl()
						.set("choiceList", ["摸" + get.cnNumber(num) + "张牌", "令其不能再对你发动〖险诐〗和〖谮润〗"])
						.set("prompt", get.translation(player) + "对你发动了【谮润】，请选择一项")
						.set("ai", () => {
							if (_status.event.bool) {
								return 0;
							}
							return 1;
						})
						.set("bool", get.attitude(target, player) > 0 || (num == 1 && Math.random() < 0.5) || num >= 2)
						.forResult();
					game.log(target, "选择了", "#y" + result3.control);
					if (result3.index == 0) {
						await target.draw(num);
					} else {
						player.markAuto("olzenrun", [target]);
					}
				} else {
					event.finish();
				}
			} else {
				event.finish();
			}
		},
		subSkill: {
			used: {
				charlotte: true,
			},
		},
	},
};

export const translate = {
	sunhong: "孙弘",
	olxianbi: "险诐",
	olxianbi_info: "出牌阶段限一次。你可以选择一名角色，然后将手牌摸至或弃置至等同于其装备区里的牌数（至多摸五张），且当你因此弃置一张牌后，你随机获得弃牌堆中的另一张类型相同的牌。",
	olzenrun: "谮润",
	olzenrun_info: `每阶段限一次。当你摸牌时，你可以改为获得一名其他角色等量的牌，然后其选择一项：1.摸等量的牌；2.令你本局游戏不能再对其发动${get.poptip("olxianbi")}和此技能。`,
	"#olxianbi1": "宦海如薄冰，求生逐富贵。",
	"#olxianbi2": "吾不欲为鱼肉，故为刀俎。",
	"#olzenrun1": "据图谋不轨，今奉诏索命。",
	"#olzenrun2": "休妄论芍陂之战，当诛之。",
	"#sunhong:die": "诸葛公何至于此……",
};

export const characterTitle = {
	sunhong: "谮诉构争",
};

export const characterIntro = {
	sunhong: "孙弘（？—252年），三国时期吴国大臣，扬州会稽（今浙江省绍兴市）人。官至吴国中书令、少傅。鲁王孙霸与太子孙和各植党羽，孙弘即依附孙霸。孙权病笃，而太子年少，于是以孙弘领少傅。孙权临终，召他与诸葛恪、孙峻等嘱以后事，孙弘与诸葛恪同为顾命大臣。孙权死后，孙弘因素来与诸葛恪不和，怕为所治，故而隐瞒了孙权的死讯，欲矫诏除掉诸葛恪，被孙峻告发。后诸葛恪请孙弘议事，于座中将其诛杀。",
};

export const rank = "b";

export const rarity = "rare";
