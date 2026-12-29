import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	shen_xunyu: {
		sex: "male",
		group: "shen",
		hp: 3,
		skills: ["tianzuo", "lingce", "dinghan"],
		groupInGuozhan: "wei",
		clans: ["颍川荀氏"],
	},
};

export const skill = {
	tianzuo: {
		audio: 2,
		trigger: {
			global: "phaseBefore",
			player: "enterGame",
		},
		forced: true,
		filter(event, player) {
			return (event.name !== "phase" || game.phaseNumber === 0) && !lib.inpile.includes("qizhengxiangsheng");
		},
		async content(event, trigger, player) {
			game.addGlobalSkill("tianzuo_global");
			const cards = [];
			for (let i = 2; i < 10; i++) {
				cards.push(game.createCard2("qizhengxiangsheng", i % 2 ? "club" : "spade", i));
			}
			game.broadcastAll(() => void lib.inpile.add("qizhengxiangsheng"));
			game.cardsGotoPile(cards, () => ui.cardPile.childNodes[get.rand(0, ui.cardPile.childNodes.length - 1)]);
		},
		group: "tianzuo_remove",
		subSkill: {
			remove: {
				audio: "tianzuo",
				trigger: { target: "useCardToBefore" },
				forced: true,
				priority: 15,
				filter(event, player) {
					return event.card && event.card.name === "qizhengxiangsheng";
				},
				async content(event, trigger, player) {
					trigger.cancel();
				},
				ai: {
					effect: {
						target(card, player, target) {
							if (card && card.name === "qizhengxiangsheng") {
								return "zeroplayertarget";
							}
						},
					},
				},
			},
			global: {
				trigger: { player: "useCardToPlayered" },
				forced: true,
				popup: false,
				filter(event, player) {
					return event.card.name === "qizhengxiangsheng";
				},
				async content(event, trigger, player) {
					const target = trigger.target;
					event.target = target;
					let result = await player
						.chooseControl("奇兵", "正兵")
						.set("prompt", `请选择${get.translation(target)}的标记`)
						.set(
							"choice",
							(() => {
								let e1 = 1.5 * get.sgn(get.damageEffect(target, player, target));
								let e2 = 0;
								if (target.countGainableCards(player, "h") > 0 && !target.hasSkillTag("noh")) {
									e2 = -1;
								}
								let es = target.getGainableCards(player, "e");
								if (es.length) {
									e2 = Math.min(
										e2,
										(() => {
											let max = 0;
											for (const i of es) {
												max = Math.max(max, get.value(i, target));
											}
											return -max / 4;
										})()
									);
								}
								if (Math.abs(e1 - e2) <= 0.3) {
									return Math.random() < 0.5 ? "奇兵" : "正兵";
								}
								if (e1 < e2) {
									return "奇兵";
								}
								return "正兵";
							})()
						)
						.set("ai", () => _status.event.choice)
						.forResult();

					let map = trigger.getParent().customArgs;
					let id = target.playerid;
					if (!map[id]) {
						map[id] = {};
					}
					map[id].qizheng_name = result.control;
				},
			},
			rewrite: {
				audio: "tianzuo",
				trigger: { global: "useCardToTargeted" },
				filter(event, player) {
					return event.card.name === "qizhengxiangsheng";
				},
				logTarget: "target",
				prompt2: "观看其手牌并修改“奇正相生”标记",
				async content(event, trigger, player) {
					let target = trigger.target;
					event.target = target;
					if (player !== target && target.countCards("h") > 0) {
						await player.viewHandcards(target);
					}
					let result = await player
						.chooseControl("奇兵", "正兵")
						.set("prompt", `请选择${get.translation(target)}的标记`)
						.set(
							"choice",
							(() => {
								let shas = target.getCards("h", "sha");
								let shans = target.getCards("h", "shan");
								let e1 = 1.5 * get.sgn(get.damageEffect(target, player, target));
								let e2 = 0;
								if (target.countGainableCards(player, "h") > 0 && !target.hasSkillTag("noh")) {
									e2 = -1;
								}
								let es = target.getGainableCards(player, "e");
								if (es.length) {
									e2 = Math.min(
										e2,
										(() => {
											let max = 0;
											for (const i of es) {
												max = Math.max(max, get.value(i, target));
											}
											return -max / 4;
										})()
									);
								}
								if (get.attitude(player, target) > 0) {
									if (shas.length >= Math.max(1, shans.length)) {
										return "奇兵";
									}
									if (shans.length > shas.length) {
										return "正兵";
									}
									return e1 > e2 ? "奇兵" : "正兵";
								}
								if (shas.length) {
									e1 = -0.5;
								}
								if (shans.length) {
									e2 = -0.7;
								}
								if (Math.abs(e1 - e2) <= 0.3) {
									return Math.random() < 0.5 ? "奇兵" : "正兵";
								}
								let rand = Math.random();
								if (e1 < e2) {
									return rand < 0.1 ? "奇兵" : "正兵";
								}
								return rand < 0.1 ? "正兵" : "奇兵";
							})()
						)
						.set("ai", () => _status.event.choice)
						.forResult();

					let map = trigger.getParent().customArgs;
					let id = target.playerid;
					if (!map[id]) {
						map[id] = {};
					}
					map[id].qizheng_name = result.control;
					map[id].qizheng_aibuff = get.attitude(player, target) > 0;
				},
			},
		},
	},
	lingce: {
		audio: 2,
		init: player => {
			game.addGlobalSkill("lingce_global");
		},
		trigger: { global: "useCard" },
		forced: true,
		filter(event, player) {
			if (!event.card.isCard || !event.cards || event.cards.length !== 1) {
				return false;
			}
			return event.card.name === "qizhengxiangsheng" || get.zhinangs().includes(event.card.name) || player.getStorage("dinghan").includes(event.card.name);
		},
		async content(event, trigger, player) {
			await player.draw();
		},
		subSkill: {
			global: {
				ai: {
					effect: {
						player_use(card, player, target) {
							if (typeof card !== "object") {
								return;
							}
							let num = 0;
							let nohave = true;
							game.countPlayer(i => {
								if (i.hasSkill("lingce", null, null, false)) {
									nohave = false;
									if (
										i.isIn() &&
										lib.skill.lingce.filter(
											{
												card: card,
												cards: card.cards ? card.cards : [card],
											},
											i
										)
									) {
										num += get.sgnAttitude(player, i);
									}
								}
							}, true);
							if (nohave) {
								game.removeGlobalSkill("lingce_global");
							} else {
								return [1, 0.8 * num];
							}
						},
					},
				},
			},
		},
	},
	dinghan: {
		audio: 2,
		trigger: {
			target: "useCardToTarget",
			player: "addJudgeBefore",
		},
		forced: true,
		locked: false,
		filter(event, player) {
			if (event.name === "useCardToTarget" && get.type(event.card, null, false) !== "trick") {
				return false;
			}
			return !player.getStorage("dinghan").includes(event.card.name);
		},
		async content(event, trigger, player) {
			player.markAuto("dinghan", [trigger.card.name]);
			if (trigger.name === "addJudge") {
				trigger.cancel();
				if (trigger.card?.cards?.length) {
					const map = new Map();
					const targets = [];
					for (const card of trigger.card.cards) {
						const owner = get.owner(card);
						if (owner) {
							targets.add(owner);
							map.set(owner, (map.get(owner) ?? []).concat([card]));
						}
					}
					if (targets.length) {
						await game
							.loseAsync({
								map: map,
								targets: targets,
								cards: trigger.card.cards,
							})
							.setContent(async (event, trigger, player) => {
								const { map, targets, cards } = event;
								for (const target of targets) {
									const lose = map.get(target);
									const next = target.lose(lose, ui.discardPile);
									next.getlx = false;
									await next;
								}
								game.log(cards, "进入了弃牌堆");
							});
					}
				}
			} else {
				trigger.targets.remove(player);
				trigger.getParent().triggeredTargets2.remove(player);
				trigger.untrigger();
			}
		},
		onremove: true,
		intro: { content: "已记录牌名：$" },
		group: "dinghan_add",
		subSkill: {
			add: {
				trigger: { player: "phaseBegin" },
				direct: true,
				async content(event, trigger, player) {
					let dialog = [get.prompt("dinghan")];
					let list1 = player.getStorage("dinghan");
					let list2 = lib.inpile.filter(i => get.type2(i, false) === "trick" && !list1.includes(i));
					if (list1.length) {
						dialog.push('<div class="text center">已记录</div>');
						dialog.push([list1, "vcard"]);
					}
					if (list2.length) {
						dialog.push('<div class="text center">未记录</div>');
						dialog.push([list2, "vcard"]);
					}
					let result = await player
						.chooseButton(dialog)
						.set("ai", button => {
							let player = _status.event.player;
							let name = button.link[2];
							if (player.getStorage("dinghan").includes(name)) {
								return -get.effect(player, { name: name }, player, player);
							}
							return get.effect(player, { name: name }, player, player) * (1 + player.countCards("hs", name));
						})
						.forResult();
					if (result.bool) {
						player.logSkill("dinghan");
						let name = result.links[0][2];
						if (player.getStorage("dinghan").includes(name)) {
							player.unmarkAuto("dinghan", [name]);
							game.log(player, "从定汉记录中移除了", `#y${get.translation(name)}`);
						} else {
							player.markAuto("dinghan", [name]);
							game.log(player, "向定汉记录中添加了", `#y${get.translation(name)}`);
						}
						await game.delayx();
					}
				},
			},
		},
	},
};

export const translate = {
	shen_xunyu: "神荀彧",
	shen_xunyu_prefix: "神",
	tianzuo: "天佐",
	tianzuo_info: `锁定技。①游戏开始时，你将八张${get.poptip("qizhengxiangsheng")}加入牌堆。②${get.poptip("qizhengxiangsheng")}对你无效。`,
	lingce: "灵策",
	lingce_info: `锁定技，当有${get.poptip("qizhengxiangsheng")}或${get.poptip("rule_zhinang")}或〖定汉①〗记录过的锦囊牌被使用时，若此牌不为转化牌且对应实体牌数量为1，则你摸一张牌。`,
	dinghan: "定汉",
	dinghan_info: "①当你成为未记录过的普通锦囊牌的目标时，或有未记录过的延时锦囊牌进入你的判定区时，你记录此牌名并取消之。②回合开始时，你可在〖定汉①〗的记录中添加或减少一种锦囊牌的牌名。",
	"#tianzuo1": "此时进之多弊，守之多利，愿主公熟虑。",
	"#tianzuo2": "主公若不时定，待四方生心，则无及矣。",
	"#lingce1": "绍士卒虽众，其实难用，必无为也。",
	"#lingce2": "袁军不过一盘砂砾，主公用奇则散。",
	"#dinghan1": "杀身有地，报国有时。",
	"#dinghan2": "益国之事，虽死弗避。",
	"#shen_xunyu:die": "宁鸣而死，不默而生……",
};

export const characterTitle = {
	shen_xunyu: "洞心先识",
};

export const rank = "a";

export const rarity = "legend";
