import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	shiyi: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["dccuichuan", "dczhengxu"],
	},
};

export const skill = {
	//是仪
	dccuichuan: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterTarget: true,
		filterCard: true,
		derivation: "dczuojian",
		filter(event, player) {
			return player.hasCards("h");
		},
		async content(event, trigger, player) {
			const { target } = event;
			const num = target.countCards("e");
			const subtypes = [];
			for (let i = 1; i < 7; i++) {
				if (target.hasEmptySlot(i)) {
					subtypes.push(`equip${i}`);
				}
			}
			subtypes.randomSort();
			for (const subtype of subtypes) {
				const card = get.cardPile2(card => get.subtype(card) === subtype, "random");
				if (!card || !target.canUse(card, target)) {
					continue;
				}
				await target.chooseUseTarget({ card, forced: true, nopopup: true });
				break;
			}
			const numx = target.countCards("e");
			if (numx > 0) {
				await player.draw(numx);
			}
			await game.delayx();
			if (target.countCards("e") !== 4 || num === 4) {
				return;
			}
			player.trySkillAnimate("dccuichuan_animate", "dccuichuan_animate", player.checkShow("dccuichuan"));
			await player.changeSkills(["dczuojian"], ["dccuichuan"]);
			target.insertPhase();
			await game.delayx();
		},
		subSkill: {
			animate: {
				audio: "dccuichuan",
				skillAnimation: true,
				animationColor: "wood",
			},
		},
		ai: {
			order: 7,
			result: {
				target(player, target) {
					if (target.countCards("e") === 3) {
						return 2;
					}
					return 1;
				},
				player(player, target) {
					if (target.countCards("e") === 3) {
						return 0.5;
					}
					return target.countCards("e") + 1;
				},
			},
		},
	},
	dczhengxu: {
		audio: 2,
		group: ["dczhengxu_lose", "dczhengxu_damage"],
		subSkill: {
			lose: {
				audio: "dczhengxu",
				trigger: {
					player: "loseAfter",
					global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
				},
				prompt2(event, player) {
					return `当你失去牌后，若你本回合受到过伤害，你可以摸等量的牌（${get.cnNumber(event.getl(player).cards2.length)}张）`;
				},
				check: () => true,
				filter(event, player) {
					if (event.name === "gain" && event.player === player) {
						return false;
					}
					if (!player.getHistory("damage").length || player.hasHistory("useSkill", evt => evt.skill === "dczhengxu_lose")) {
						return false;
					}
					const evt = event.getl(player);
					return evt && evt.cards2 && evt.cards2.length > 0;
				},
				async content(event, trigger, player) {
					await player.draw(trigger.getl(player).cards2.length);
				},
				ai: {
					effect: {
						target: (card, player, target) => {
							if ((get.tag(card, "lose") || get.tag(card, "discard")) && target.getHistory("damage").length && !target.hasHistory("useSkill", evt => evt.skill === "dczhengxu_lose")) {
								return [1, 1];
							}
						},
					},
				},
			},
			damage: {
				audio: "dczhengxu",
				trigger: {
					player: "damageBegin4",
				},
				prompt2: "当你受到伤害时，若你本回合失去过牌，你可以防止之",
				check: () => true,
				filter(event, player) {
					return player.hasHistory("lose", evt => evt.cards2 && evt.cards2.length) && !player.hasHistory("useSkill", evt => evt.skill === "dczhengxu_damage");
				},
				async content(event, trigger, player) {
					trigger.cancel();
				},
				ai: {
					effect: {
						target: (card, player, target) => {
							if (player.hasSkillTag("jueqing", false, target) || !get.tag(card, "damage")) {
								return;
							}
							if (target.hasHistory("useSkill", evt => evt.skill === "dczhengxu_damage") || !target.hasHistory("lose", evt => evt.cards2 && evt.cards2.length)) {
								return;
							}
							if (get.attitude(player, target) >= 0) {
								return "zeroplayertarget";
							}
							let num = 0;
							let shas = player.getCardUsable("sha");
							const hs = player.getCards("hs", i => {
								if (i === card || (card.cards && card.cards.includes(i)) || !get.tag(i, "damage") || !player.canUse(i, target)) {
									return false;
								}
								if (get.name(i) === "sha") {
									num++;
									return false;
								}
								return true;
							});
							if (card.name === "sha") {
								shas--;
							}
							num = Math.min(num, shas);
							num += hs.length;
							if (!num) {
								return "zeroplayertarget";
							}
							num = 1 - 2 / 3 / num;
							return [num, 0, num, 0];
						},
					},
				},
			},
		},
	},
	dczuojian: {
		audio: 2,
		trigger: { player: "phaseUseEnd" },
		filter(event, player) {
			return (
				player.getHistory("useCard", evt => {
					const phaseUseEvent = evt.getParent("phaseUse");
					return phaseUseEvent === event;
				}).length >= player.hp
			);
		},
		async cost(event, trigger, player) {
			const choices = [];
			const choiceList = ["令装备区牌数多于你的角色各摸一张牌", "令装备区牌数少于你的角色各弃置一张手牌"];
			const num = player.countCards("e");
			const drawTargets = [];
			const discardTargets = [];
			let drawEffect = 0;
			let discardEffect = 0;
			for (const target of game.filterPlayer()) {
				if (target.countCards("e") > num) {
					drawTargets.push(target);
					drawEffect += get.attitude(player, target);
				}
				if (target.countCards("e") < num) {
					discardTargets.push(target);
					discardEffect -= get.attitude(player, target);
				}
			}
			if (drawTargets.length) {
				choices.push("选项一");
				choiceList[0] += `（${get.translation(drawTargets)}）`;
			} else {
				choiceList[0] = `<span style="opacity:0.5; ">${choiceList[0]}</span>`;
			}
			if (discardTargets.length) {
				choices.push("选项二");
				choiceList[1] += `（${get.translation(discardTargets)}）`;
			} else {
				choiceList[1] = `<span style="opacity:0.5; ">${choiceList[1]}</span>`;
			}
			if (!choices.length) {
				event.result = { bool: false };
				return;
			}

			const result = await player
				.chooseControl({
					controls: [...choices, "cancel2"],
					prompt: get.prompt("dczuojian"),
					choiceList,
					ai: () => {
						const controls = _status.event.controls;
						const choice = _status.event.choice;
						if (!controls.includes("选项一") || (controls.includes("选项二") && choice === 1)) {
							return "选项二";
						}
						return "选项一";
					},
				})
				.set("choice", drawEffect <= 0 && discardEffect <= 0 ? "cancel2" : drawEffect > -discardEffect ? 0 : 1)
				.forResult();
			const targets = result.control === "选项一" ? drawTargets : result.control === "选项二" ? discardTargets : [];
			event.result = {
				bool: targets.length > 0,
				targets,
				cost_data: result.control,
			};
		},
		async content(event, trigger, player) {
			if (event.cost_data === "选项一") {
				await game.asyncDraw(event.targets, 1);
			} else {
				for (const target of event.targets) {
					await player.discardPlayerCard({
						target,
						position: "h",
						forced: true,
					});
				}
			}
		},
	},
};

export const translate = {
	shiyi: "是仪",
	dccuichuan: "榱椽",
	dccuichuan_info: `出牌阶段限一次。你可以弃置一张手牌并选择一名角色，其随机使用牌堆里一张其空置装备栏对应副类别且其能对其使用的装备牌，你摸X张牌（X为其装备区里的牌数）。然后若其装备区里的牌数增加至四张，你失去${get.poptip("dccuichuan")}，获得${get.poptip("dczuojian")}，且令其于此回合结束后进行一个额外回合。`,
	dczhengxu: "正序",
	dczhengxu_info: "每回合每项限一次。①当你受到伤害时，若你本回合失去过牌，你可以防止此伤害。②当你失去牌后，若你本回合受到过伤害，你可以摸等量的牌。",
	dczuojian: "佐谏",
	dczuojian_info: "出牌阶段结束时，若你于此阶段使用过的牌数不小于体力值，你可以选择一项：1.令装备区牌数多于你的角色各摸一张牌；2.弃置装备区牌数少于你的角色各一张手牌。",
	"#dccuichuan1": "老臣在，必不使吴垒倾颓。",
	"#dccuichuan2": "舍老朽之躯，擎广厦之柱。",
	"#dczhengxu1": "陛下怜子无序，此取祸之道。",
	"#dczhengxu2": "古语有云，上尊而下卑。",
	"#shiyi:die": "吾故后，务从省约……",
	"#dczuojian1": "关羽者，刘备之枭将，宜除之。",
	"#dczuojian2": "主公虽非赵简子，然某可为周舍。",
};

export const characterTitle = {
	shiyi: "清恪贞佐",
};

export const characterIntro = {
	shiyi: "是仪（生卒年不详），本名氏仪，字子羽，北海郡营陵县（今山东昌乐）人，三国时期吴国官员。仕东汉、东吴两朝，早年曾在本县营陵县及本郡北海郡任官，后在东吴历任骑都尉、忠义校尉、裨将军、偏将军、侍中、中执法、尚书仆射等官。先封都亭侯，后进封都乡侯。年八十一岁时病逝，死前要求节葬。",
};

export const rank = "b";

export const rarity = "epic";
