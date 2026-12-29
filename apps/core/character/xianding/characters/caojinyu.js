import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	caojinyu: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["yuqi", "shanshen", "xianjing"],
	},
};

export const skill = {
	//曹金玉
	yuqi: {
		audio: 2,
		trigger: { global: "damageEnd" },
		getInfo(player) {
			if (!player.storage.yuqi) {
				player.storage.yuqi = [0, 3, 1, 1];
			}
			return player.storage.yuqi;
		},
		usable: 2,
		filter(event, player) {
			const list = lib.skill.yuqi.getInfo(player);
			return event.player.isIn() && get.distance(player, event.player) <= list[0];
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const list = lib.skill.yuqi.getInfo(player);
			const {
				targets: [target],
			} = event;
			const cards = get.cards(list[1], true);
			await game.cardsGotoOrdering(cards);
			const next = player.chooseToMove_new(true, "隅泣");
			next.set("list", [
				["牌堆顶的牌", cards],
				[[`交给${get.translation(target)}<div class="text center">至少一张${list[2] > 1 ? `<br>至多${get.cnNumber(list[2])}张` : ""}</div>`], [`交给自己<div class="text center">至多${get.cnNumber(list[3])}张</div>`]],
			]);
			next.set("filterMove", (from, to, moved) => {
				const info = lib.skill.yuqi.getInfo(_status.event.player);
				if (to === 1) {
					return moved[1].length < info[2];
				}
				if (to === 2) {
					return moved[2].length < info[3];
				}
				return true;
			});
			next.set("processAI", list => {
				const cards = list[0][1].slice(0).sort((a, b) => {
					return get.value(b, "raw") - get.value(a, "raw");
				});
				const player = _status.event.player;
				const target = _status.event.getTrigger().player;
				const info = lib.skill.yuqi.getInfo(_status.event.player);
				const cards1 = cards.splice(0, Math.min(info[3], cards.length - 1));
				let card2;
				if (get.attitude(player, target) > 0) {
					card2 = cards.shift();
				} else {
					card2 = cards.pop();
				}
				return [cards, [card2], cards1];
			});
			next.set("filterOk", moved => {
				return moved[1].length > 0;
			});
			const result = await next.forResult();
			if (result.bool) {
				const moved = result.moved;
				cards.removeArray(moved[1]);
				cards.removeArray(moved[2]);
				if (cards.length) {
					await game.cardsGotoPile(cards.slice().reverse(), "insert");
				}
				const list = [[target, moved[1]]];
				if (moved[2].length) {
					list.push([player, moved[2]]);
				}
				await game
					.loseAsync({
						gain_list: list,
						giver: player,
						animate: "draw",
					})
					.setContent("gaincardMultiple");
			}
		},
		mark: true,
		intro: {
			content(storage, player) {
				const info = lib.skill.yuqi.getInfo(player);
				return `<div class="text center"><span class=thundertext>蓝色：${info[0]}</span>　<span class=firetext>红色：${info[1]}</span><br><span class=greentext>绿色：${info[2]}</span>　<span class=yellowtext>黄色：${info[3]}</span></div>`;
			},
		},
		ai: {
			threaten: 8.8,
		},
		init(player, skill) {
			const list = lib.skill.yuqi.getInfo(player);
			player.addTip(skill, `${get.translation(skill)} ${list.slice().join(" ")}`);
		},
		onremove: (player, skill) => player.removeTip(skill),
	},
	shanshen: {
		audio: 2,
		trigger: { global: "die" },
		async cost(event, trigger, player) {
			const bool = !player.hasAllHistory("sourceDamage", evt => {
				return evt.player === trigger.player;
			});
			const list = get.info("yuqi").getInfo(player);
			const result = await player
				.chooseControl(`<span class=thundertext>蓝色(${list[0]})</span>`, `<span class=firetext>红色(${list[1]})</span>`, `<span class=greentext>绿色(${list[2]})</span>`, `<span class=yellowtext>黄色(${list[3]})</span>`, "cancel2")
				.set("prompt", get.prompt(event.skill))
				.set("prompt2", `令〖隅泣〗中的一个数字+2${bool ? "并回复1点体力" : ""}`)
				.set("ai", () => {
					const player = _status.event.player;
					const info = lib.skill.yuqi.getInfo(player);
					if (
						info[0] < info[3] &&
						game.countPlayer(current => {
							return get.distance(player, current) <= info[0];
						}) < Math.min(3, game.countPlayer())
					) {
						return 0;
					}
					if (info[3] < info[1] - 1) {
						return 3;
					}
					if (info[1] < 5) {
						return 1;
					}
					if (
						info[0] < 5 &&
						game.hasPlayer(current => {
							return current !== player && get.distance(player, current) > info[0];
						})
					) {
						return 0;
					}
					return 2;
				})
				.forResult();
			if (result.control !== "cancel2") {
				event.result = {
					bool: true,
					cost_data: [result.control, result.index],
				};
			}
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const {
				targets,
				cost_data: [control, index],
			} = event;
			const name = "yuqi";
			const list = get.info(name).getInfo(player);
			list[index] = Math.min(5, list[index] + 2);
			game.log(player, "将", control, "数字改为", `#y${list[index]}`);
			player.markSkill(name);
			get.info(name).init(player, name);
			if (
				!player.hasAllHistory("sourceDamage", evt => {
					return evt.player === targets[0];
				})
			) {
				await player.recover();
			}
		},
		ai: {
			combo: "yuqi",
		},
	},
	xianjing: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		async cost(event, trigger, player) {
			const list = get.info("yuqi").getInfo(player);
			const result = await player
				.chooseControl(`<span class=thundertext>蓝色(${list[0]})</span>`, `<span class=firetext>红色(${list[1]})</span>`, `<span class=greentext>绿色(${list[2]})</span>`, `<span class=yellowtext>黄色(${list[3]})</span>`, "cancel2")
				.set("prompt", get.prompt(event.skill))
				.set("prompt2", "令〖隅泣〗中的一个数字+1")
				.set("ai", () => {
					const player = _status.event.player;
					const info = lib.skill.yuqi.getInfo(player);
					if (
						info[0] < info[3] &&
						game.countPlayer(current => {
							return get.distance(player, current) <= info[0];
						}) < Math.min(3, game.countPlayer())
					) {
						return 0;
					}
					if (info[3] < info[1] - 1) {
						return 3;
					}
					if (info[1] < 5) {
						return 1;
					}
					if (
						info[0] < 5 &&
						game.hasPlayer(current => {
							return current !== player && get.distance(player, current) > info[0];
						})
					) {
						return 0;
					}
					return 2;
				})
				.forResult();
			if (result.control !== "cancel2") {
				event.result = {
					bool: true,
					cost_data: [result.control, result.index],
				};
			}
		},
		async content(event, trigger, player) {
			const {
				cost_data: [control, index],
			} = event;
			const name = "yuqi";
			const list = get.info(name).getInfo(player);
			list[index] = Math.min(5, list[index] + 1);
			game.log(player, "将", control, "数字改为", `#y${list[index]}`);
			player.markSkill(name);
			get.info(name).init(player, name);
			if (player.isDamaged()) {
				return;
			}
			const result = await player
				.chooseControl(`<span class=thundertext>蓝色(${list[0]})</span>`, `<span class=firetext>红色(${list[1]})</span>`, `<span class=greentext>绿色(${list[2]})</span>`, `<span class=yellowtext>黄色(${list[3]})</span>`, "cancel2")
				.set("prompt", get.prompt(event.skill))
				.set("prompt2", "令〖隅泣〗中的一个数字+1")
				.set("ai", () => {
					const player = _status.event.player;
					const info = lib.skill.yuqi.getInfo(player);
					if (
						info[0] < info[3] &&
						game.countPlayer(current => {
							return get.distance(player, current) <= info[0];
						}) < Math.min(3, game.countPlayer())
					) {
						return 0;
					}
					if (info[3] < info[1] - 1) {
						return 3;
					}
					if (info[1] < 5) {
						return 1;
					}
					if (
						info[0] < 5 &&
						game.hasPlayer(current => {
							return current !== player && get.distance(player, current) > info[0];
						})
					) {
						return 0;
					}
					return 2;
				})
				.forResult();
			if (result.control !== "cancel2") {
				const { control, index } = result;
				list[index] = Math.min(5, list[index] + 1);
				game.log(player, "将", control, "数字改为", `#y${list[index]}`);
				player.markSkill(name);
				get.info(name).init(player, name);
			}
		},
		ai: {
			combo: "yuqi",
		},
	},
};

export const translate = {
	caojinyu: "曹金玉",
	yuqi: "隅泣",
	yuqi_info: "每回合限两次。当有角色受到伤害后，若你至其的距离不大于<span class=thundertext>0</span>，则你可以观看牌堆顶的<span class=firetext>3</span>张牌。你将其中至多<span class=greentext>1</span>张牌交给受伤角色，然后可以获得剩余牌中的至多<span class=yellowtext>1</span>张牌，并将其余牌以原顺序放回牌堆顶。（所有具有颜色的数字至多为5）",
	shanshen: "善身",
	shanshen_info: `当有角色死亡时，你可令你的${get.poptip("yuqi")}中的一个具有颜色的数字+2。然后若你未对该角色造成过伤害，则你回复1点体力。`,
	xianjing: "娴静",
	xianjing_info: `准备阶段，你可令你的${get.poptip("yuqi")}中的一个具有颜色的数字+1。若你的体力值等于体力上限，则你可以重复一次此流程。`,
	"#yuqi1": "孤影独泣，困于隅角。",
	"#yuqi2": "向隅而泣，黯然伤感。",
	"#shanshen1": "好善为德，坚守本心。",
	"#shanshen2": "洁身自爱，独善其身。",
	"#xianjing1": "文静娴丽，举止柔美。",
	"#xianjing2": "娴静淡雅，温婉穆穆。",
	"#caojinyu:die": "平叔之情，吾岂不明……",
};

export const dynamicTranslate = {
	yuqi(player) {
		var info = lib.skill.yuqi.getInfo(player);
		return "每回合限两次。当有角色受到伤害后，若你至其的距离不大于<span class=thundertext>" + info[0] + "</span>，则你可以观看牌堆顶的<span class=firetext>" + info[1] + "</span>张牌。你将其中至多<span class=greentext>" + info[2] + "</span>张牌交给受伤角色，然后可以获得剩余牌中的至多<span class=yellowtext>" + info[3] + "</span>张牌，并将其余牌以原顺序放回牌堆顶。（所有具有颜色的数字至多为5）。";
	},
};

export const characterTitle = {
	caojinyu: "金乡公主",
};

export const characterIntro = {
	caojinyu: "金乡公主，本姓曹氏，名字不详，沛国谯县（今安徽省亳州市）人。魏武帝曹操的女儿，母为杜夫人。适婚的时候，嫁给曹操的养子何晏。高平陵之变，何晏作为大将军曹爽的党羽，遭到太傅司马懿处死。在何晏母亲尹夫人苦苦哀求下，何晏的儿子得以保全。",
};

export const rank = "am";

export const rarity = "rare";
