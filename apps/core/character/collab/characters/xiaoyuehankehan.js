import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xiaoyuehankehan: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["dctongliao", "dcwudao"],
		dieAudios: ["3"],
		names: "null|null",
	},
};

export const skill = {
	//小约翰可汗
	dctongliao: {
		audio: 3,
		trigger: { player: "phaseDrawAfter" },
		direct: true,
		locked: false,
		filter(event, player) {
			return player.countCards("h") > 0;
		},
		async content(event, trigger, player) {
			const result = await player
				.chooseCard("h", get.prompt("dctongliao"), "选择一张牌标记为“通辽”", function (card, player) {
					if (card.hasGaintag("dctongliao")) {
						return false;
					}
					var num = get.number(card, player);
					return !player.hasCard(card2 => {
						return card != card2 && get.number(card2, player) < num;
					});
				})
				.set("ai", function (card) {
					var player = _status.event.player;
					return 1 + Math.max(0, player.getUseValue(card, null, true));
				})
				.forResult();
			if (result.bool) {
				await player.logSkill("dctongliao");
				player.addGaintag(result.cards, "dctongliao");
				await game.delayx();
			}
		},
		mod: {
			aiOrder(player, card, num) {
				if (get.itemtype(card) == "card" && card.hasGaintag("dctongliao")) {
					return num + 0.6;
				}
			},
		},
		group: "dctongliao_draw",
		subSkill: {
			draw: {
				audio: "dctongliao",
				trigger: {
					player: ["loseAfter"],
					global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
				},
				filter(event, player) {
					var evt = event.getl(player);
					if (!evt || !evt.hs || !evt.hs.length) {
						return false;
					}
					if (event.name == "lose") {
						for (var i in event.gaintag_map) {
							if (event.gaintag_map[i].includes("dctongliao")) {
								return true;
							}
						}
						return false;
					}
					return player.hasHistory("lose", function (evt) {
						if (event != evt.getParent()) {
							return false;
						}
						for (var i in evt.gaintag_map) {
							if (evt.gaintag_map[i].includes("dctongliao")) {
								return true;
							}
						}
						return false;
					});
				},
				forced: true,
				async content(event, trigger, player) {
					let num = 0;
					const cards = trigger.getl(player).hs;
					const ids = [];
					if (trigger.name === "lose") {
						for (const key of Object.keys(trigger.gaintag_map)) {
							if (trigger.gaintag_map[key].includes("dctongliao")) {
								ids.push(key);
							}
						}
					} else {
						player.getHistory("lose", evt => {
							if (trigger != evt.getParent()) {
								return false;
							}
							for (const key of Object.keys(evt.gaintag_map)) {
								if (evt.gaintag_map[key].includes("dctongliao")) {
									ids.push(key);
								}
							}
						});
					}
					for (const card of cards) {
						if (ids.includes(card.cardid)) {
							num += get.number(card, player);
						}
					}
					if (num > 0) {
						await player.draw(num);
					}
				},
			},
		},
	},
	dcwudao: {
		audio: 3,
		trigger: { player: "useCardAfter" },
		frequent: true,
		filter(event, player) {
			if (player.getStorage("dcwudao_effect").includes(get.type2(event.card, false))) {
				return false;
			}
			var history = player.getHistory("useCard"),
				index = history.indexOf(event);
			if (index < 1) {
				return false;
			}
			var evt = history[index - 1];
			return get.type2(event.card, false) == get.type2(evt.card, false);
		},
		prompt2(event) {
			return "令你本回合使用" + get.translation(get.type2(event.card, false)) + "牌时不可被响应且伤害+1";
		},
		async content(event, trigger, player) {
			player.addTempSkill("dcwudao_effect");
			player.markAuto("dcwudao_effect", [get.type2(trigger.card, false)]);
		},
		subSkill: {
			effect: {
				trigger: { player: "useCard" },
				forced: true,
				popup: false,
				onremove: true,
				filter(event, player) {
					return player.getStorage("dcwudao_effect").includes(get.type2(event.card, false));
				},
				async content(event, trigger, player) {
					if (get.tag(trigger.card, "damage") > 0) {
						trigger.baseDamage++;
					}
					trigger.directHit.addArray(game.filterPlayer());
				},
				intro: { content: "已经悟到了$牌" },
				ai: {
					directHit_ai: true,
					skillTagFilter(player, tag, arg) {
						if (arg && arg.card && player.getStorage("dcwudao_effect").includes(get.type2(arg.card))) {
							return true;
						}
						return false;
					},
				},
			},
		},
	},
};

export const translate = {
	xiaoyuehankehan: "小约翰可汗",
	dctongliao: "通辽",
	dctongliao_info: "①摸牌阶段结束时，你可以选择一张点数最小的手牌，将此牌标记为“通辽”。②当你失去一张具有“通辽”标签的牌时，你摸X张牌（X为此牌点数）。",
	dcwudao: "悟道",
	dcwudao_info: "当你使用牌结算结束后，若你本回合使用的上一张牌与此牌类型相同，则你可以于本回合内获得如下效果：当你于回合内使用该类型的牌时，你令此牌不可被响应且伤害值基数+1。",
	"#dctongliao1": "发动偷袭。",
	"#dctongliao2": "不够心狠手辣，怎配江山如画。",
	"#dctongliao3": "必须出重拳，而且是物理意义上的出重拳。",
	"#dcwudao1": "众所周知，能力越大，能力也就越大。",
	"#dcwudao2": "龙争虎斗彼岸花，约翰给你一个家。",
	"#dcwudao3": "唯一能够打破命运牢笼的，只有我们自己。",
	"#xiaoyuehankehan1:die": "留得青山在，老天爷饿不死瞎家雀。",
	"#xiaoyuehankehan2:die": "人的肉体必然会泯灭，但精神会永远存在。",
	"#xiaoyuehankehan3:die": "我闭上眼睛就是天黑~~",
};

export const characterTitle = {
	xiaoyuehankehan: "硬核狠人",
};

export const characterIntro = {
	xiaoyuehankehan: '小约翰可汗，知乎答主，<style type="text/css">#xiaoyuehankehan_bilibili:link, #xiaoyuehankehan_bilibili:visited {color:white;}</style><a id="xiaoyuehankehan_bilibili" href="https://space.bilibili.com/23947287" target="_blank">bilibili知识区up主</a>，其视频以介绍冷门国家和名人为主，因其视频极具特色的幽默风格而知名。代表作包括《奇葩小国》系列和《硬核狠人》系列。昵称里的“小约翰”来源于《纸牌屋》里的主角弗朗西斯·厄克特的外号Little John。家乡在内蒙古通辽市，在《奇葩小国》系列视频中，介绍小国面积和人口时，常用通辽市的面积和人口作为计量单位，后简化为T。1T=6万平方公里或287万人（如：阿富汗面积约为64万平方公里，超过10T）。此梗成为该系列视频的特色之一，可汗也因此被称为“通辽可汗”。',
};

export const rank = "b";

export const rarity = "rare";
