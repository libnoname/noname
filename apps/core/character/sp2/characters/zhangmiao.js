import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zhangmiao: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["mouni", "zongfan"],
	},
};

export const skill = {
	//张邈
	mouni: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		direct: true,
		filter(event, player) {
			return player.hasCards("h", "sha");
		},
		async content(event, trigger, player) {
			player.addSkill("mouni2");
			const result = await player
				.chooseTarget({
					prompt: get.prompt2("mouni"),
					filterTarget: lib.filter.notMe,
					ai: target => {
						const player = _status.event.player;
						const cards = player.getCards("h", "sha");
						if (
							get.attitude(player, target) >= 0 ||
							!player.canUse(cards[0], target, false) ||
							(!player.hasJudge("lebu") &&
								target.mayHaveShan(player, "use") &&
								!player.hasSkillTag(
									"directHit_ai",
									true,
									{
										target,
										card: cards[0],
									},
									true
								))
						) {
							return 0;
						}
						return get.effect(target, cards[0], player, player);
					},
				})
				.forResult();
			if (!result.bool) {
				return;
			}
			const target = result.targets[0];
			event.target = target;
			player.logSkill("mouni", target);
			let cards = player.getCards("h", "sha");
			while (!event.mouni_dying) {
				const hs = player.getCards("h");
				cards = cards.filter(
					card =>
						hs.includes(card) &&
						get.name(card, player) === "sha" &&
						player.canUse(
							{
								name: "sha",
								nature: get.nature(card, player),
								isCard: true,
								cards: [card],
							},
							target,
							false
						)
				);
				if (!cards.length) {
					break;
				}
				const card = cards.randomRemove(1)[0];
				await player.useCard({
					card,
					targets: [target],
					addCount: false,
				});
			}
			if (
				player.getHistory("useCard", evt => {
					return evt.getParent() === event && !player.getHistory("sourceDamage", evt2 => evt.card === evt2.card).length;
				}).length
			) {
				player.skip("phaseUse");
				player.skip("phaseDiscard");
			}
			player.removeSkill("mouni2");
		},
	},
	mouni2: {
		charlotte: true,
		trigger: { global: "dying" },
		forced: true,
		firstDo: true,
		popup: false,
		sourceSkill: "mouni",
		filter(event, player) {
			const evt = event.getParent("mouni");
			return evt && evt.player === player && evt.target === event.player;
		},
		async content(event, trigger, player) {
			trigger.getParent("mouni").mouni_dying = true;
		},
	},
	zongfan: {
		derivation: "zhangu",
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		juexingji: true,
		forced: true,
		skillAnimation: true,
		animationColor: "gray",
		filter(event, player) {
			return !player.getHistory("skipped").includes("phaseUse") && player.countHistory("useCard", evt => evt.getParent().name === "mouni") > 0;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const num = player.countCards("he");
			if (num > 0) {
				const result = await player
					.chooseCardTarget({
						prompt: "是否将任意张牌交给一名其他角色？",
						selectCard: [1, num],
						filterCard: true,
						filterTarget: lib.filter.notMe,
						position: "he",
						allowChooseAll: true,
						ai1(card) {
							if (card.name === "du") {
								return 10;
							}
							if (ui.selected.cards.length && ui.selected.cards[0].name === "du") {
								return 0;
							}
							if (ui.selected.cards.length > 4 || !game.hasPlayer(current => get.attitude(player, current) > 0 && !current.hasSkillTag("nogain"))) {
								return 0;
							}
							return 1 / Math.max(0.1, get.value(card));
						},
						ai2(target) {
							let att = get.attitude(player, target);
							if (ui.selected.cards[0].name === "du") {
								return -att;
							}
							if (target.hasSkillTag("nogain")) {
								att /= 6;
							}
							return att;
						},
					})
					.forResult();
				if (result.bool) {
					const cards = result.cards;
					const target = result.targets[0];
					const gainNum = Math.min(5, cards.length);
					await player.give(cards, target);
					await player.gainMaxHp(gainNum);
					await player.recover(gainNum);
				}
			}
			await player.changeSkills(["zhangu"], ["mouni"]);
		},
		ai: {
			combo: "mouni",
		},
	},
	zhangu: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		forced: true,
		filter(event, player) {
			return player.maxHp > 1 && (!player.hasCards("h") || !player.hasCards("e"));
		},
		async content(event, trigger, player) {
			const cards = [];
			const types = [];
			for (let i = 0; i < 3; i++) {
				const card = get.cardPile2(card => !cards.includes(card) && !types.includes(get.type2(card, false)));
				if (!card) {
					break;
				}
				cards.push(card);
				types.push(get.type2(card, false));
			}
			if (cards.length) {
				await player.gain({ cards, animate: "gain2" });
			}
			await player.loseMaxHp();
		},
	},
};

export const translate = {
	zhangmiao: "张邈",
	mouni: "谋逆",
	mouni_info: "准备阶段，你可对一名其他角色依次使用你手牌中所有的【杀】（若其进入了濒死状态，则终止此流程）。然后若这些【杀】中有未造成伤害的【杀】，则你跳过本回合的出牌阶段和弃牌阶段。",
	zongfan: "纵反",
	zongfan_info: `觉醒技，结束阶段，若你本回合内因${get.poptip("mouni")}使用过【杀】且未跳过本回合的出牌阶段，则你将任意张牌交给一名其他角色，然后加X点体力上限并回复X点体力（X为你以此法给出的牌数且至多为5）。最后失去${get.poptip("mouni")}并获得${get.poptip("zhangu")}。`,
	zhangu: "战孤",
	zhangu_info: "锁定技，准备阶段，若你的体力上限大于1且没有手牌/装备区内没有牌，则你减1点体力上限，然后从牌堆中获得三张类型不同的牌。",
	"#mouni1": "反制于人，不以鄙乎！",
	"#mouni2": "与诸君终为敌，吾欲先手。",
	"#zongfan1": "今天下未定，有能者皆可谋之！",
	"#zongfan2": "吾以千里之众，当四战之地，可反也！",
	"#zhangmiao:die": "独木终难支矣……",
	"#zhangu1": "孤军奋战，独破众将。",
	"#zhangu2": "雄狮搏兔，何须援乎？",
};

export const characterTitle = {
	zhangmiao: "苔岑往却",
};

export const characterIntro = {
	zhangmiao: "张邈（？－195年），字孟卓，东平寿张（今山东东平县）人。东汉大臣、名士，“八厨”之一。举孝廉出身，授骑都尉，出任陈留太守。参与讨伐董卓，参加汴水之战，归附于曹操。兴平元年（194年），趁着曹操讨伐徐州牧陶谦，联合陈宫发动叛乱，迎立吕布为兖州牧。受到曹操讨伐，兵败投奔徐州牧刘备。兴平二年，张邈向袁术借兵途中，被部下所杀。",
};

export const rank = "c";

export const rarity = "junk";
