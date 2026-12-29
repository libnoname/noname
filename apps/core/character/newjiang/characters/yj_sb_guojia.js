import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yj_sb_guojia: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["xianmou", "lunshi"],
	},
};

export const skill = {
	//新谋郭嘉
	xianmou: {
		mark: true,
		marktext: "☯",
		zhuanhuanji(player, skill) {
			player.storage[skill] = !player.storage[skill];
			player.changeSkin({ characterName: "yj_sb_guojia" }, "yj_sb_guojia" + (player.storage[skill] ? "_shadow" : ""));
		},
		intro: {
			content(storage) {
				if (!storage) {
					return "你失去过牌的回合结束时，你可以观看牌堆顶五张牌并获得至多X张牌，若未全部获得观看的牌则获得〖遗计〗直到再发动此项（X为你本回合失去牌数）";
				}
				return "你失去过牌的回合结束时，你可以观看一名角色手牌并弃置其至多X张牌，若其没有手牌则你进行一次【闪电】判定（X为你本回合失去牌数）";
			},
		},
		audio: 2,
		audioname: ["yj_sb_guojia_shadow"],
		trigger: {
			global: "phaseEnd",
		},
		filter(event, player) {
			return player.getHistory("lose", evt => evt.cards2 && evt.cards2.length).length;
		},
		getNum(player) {
			let num = 0;
			player.getHistory("lose", evt => {
				if (evt.cards2) {
					num += evt.cards2.length;
				}
			});
			return num;
		},
		async cost(event, trigger, player) {
			const num = get.info(event.skill)?.getNum(player);
			if (player.storage[event.skill]) {
				event.result = await player
					.chooseTarget({
						prompt: get.prompt(event.skill),
						prompt2: `观看一名角色手牌并弃置其至多${num}张牌`,
						filterTarget(_card, _player, target) {
							return target.hasCards("h");
						},
						ai(target) {
							const player = get.player();
							return get.effect(target, { name: "guohe_copy2" }, player, player);
						},
					})
					.forResult();
			} else {
				event.result = await player
					.chooseBool({
						prompt: get.prompt(event.skill),
						prompt2: `观看牌堆顶五张牌并获得至多${num}张牌`,
					})
					.forResult();
			}
			event.result.cost_data = num;
		},
		async content(event, trigger, player) {
			const num = event.cost_data;
			player.changeZhuanhuanji(event.name);
			if (player.storage[event.name]) {
				await player.addAdditionalSkills(event.name, []);
				const cards = get.cards(5);
				if (!cards.length) {
					return;
				}
				await game.cardsGotoOrdering(cards);
				const result = await player
					.chooseButton({
						createDialog: [`是否获得至多${num}张牌？`, cards],
						selectButton: [1, num],
						ai(button) {
							const { total } = get.event();
							const value = get.value(button.link);
							if (ui.selected.buttons.length + 1 >= total && value < 6) {
								return 0;
							}
							return value;
						},
					})
					.set("total", cards.length)
					.forResult();
				if (result?.bool && result.links?.length) {
					await player.gain({
						cards: result.links,
						animate: "gain2",
					});
					cards.removeArray(result.links);
				}
				if (cards.length) {
					await game.cardsGotoPile(cards.reverse(), "insert");
					await player.addAdditionalSkills(event.name, get.info(event.name)?.derivation);
				}
			} else {
				const target = event.targets[0];
				await player
					.discardPlayerCard({
						target,
						position: "he",
						prompt: `是否弃置${get.translation(target)}至多${num}张牌？`,
						selectButton: [1, num],
						visible: true,
						ai(button) {
							const { player, target, targetHs } = get.event();
							const attitude = get.attitude(player, target);
							const value = get.value(button.link, target);
							const selectedHandCount = ui.selected.buttons.filter(selected => get.position(selected.link) === "h").length;
							const willEmpty = get.position(button.link) === "h" && selectedHandCount + 1 >= targetHs;
							if (attitude > 0) {
								return willEmpty ? 0 : -value;
							}
							if (willEmpty && player.getHp() <= 3 && value < 5) {
								return 0;
							}
							return value;
						},
					})
					.set("targetHs", target.countCards("h"));
				if (target.countCards("h") === 0) {
					await player.executeDelayCardEffect("shandian");
				}
			}
		},
		derivation: "new_reyiji",
		group: "xianmou_change",
		subSkill: {
			change: {
				audio: "xianmou",
				audioname: ["yj_sb_guojia_shadow"],
				trigger: {
					global: "phaseBefore",
					player: "enterGame",
				},
				filter(event, player) {
					return event.name != "phase" || game.phaseNumber == 0;
				},
				prompt2(event, player) {
					return "切换【先谋】为状态" + (player.storage.xianmou ? "阳" : "阴");
				},
				check: () => Math.random() > 0.5,
				async content(event, trigger, player) {
					player.changeZhuanhuanji("xianmou");
				},
			},
		},
	},
	lunshi: {
		audio: 2,
		audioname: ["yj_sb_guojia_shadow"],
		position: "hs",
		enable: "chooseToUse",
		filterCard: true,
		viewAs: {
			name: "wuxie",
		},
		viewAsFilter(player) {
			if (!player.countCards("hs")) {
				return false;
			}
			return player.countCards("h", { color: "black" }) === player.countCards("h", { color: "red" });
		},
		prompt: "将一张手牌当无懈可击使用",
		check(card) {
			return 8 - get.value(card);
		},
		group: "lunshi_nowuxie",
		subSkill: {
			nowuxie: {
				trigger: {
					player: "useCard",
				},
				forced: true,
				locked: false,
				popup: false,
				filter(event, player) {
					return event.card.name == "wuxie" && event.skill == "lunshi";
				},
				async content(event, trigger, player) {
					trigger.directHit.addArray(game.players);
				},
			},
		},
	},
};

export const translate = {
	yj_sb_guojia: "新杀谋郭嘉",
	yj_sb_guojia_prefix: "新杀谋",
	xianmou: "先谋",
	xianmou_info: `转换技，①游戏开始时，你可以转换此技能状态；②你失去过牌的回合结束时，你可以：阳，观看牌堆顶五张牌并获得至多X张牌，若未全部获得观看的牌则获得${get.poptip("new_reyiji")}直到再发动此项；阴，观看一名角色手牌并弃置其至多X张牌，若其没有手牌则你进行一次【闪电】判定。（X为你本回合失去牌数）。`,
	lunshi: "论势",
	lunshi_info: "若你两种颜色的手牌数相同，你可以将一张手牌当作不可被响应的【无懈可击】使用。",
	"#xianmou1": "绸缪于未雨，手握胜机，雨落何妨高歌？",
	"#xianmou2": "此帆济沧海，彼岸日边，任他风雨飘摇。",
	"#lunshi1": "曹公济天下大难，必定霸王之业。",
	"#lunshi2": "智者审于良主，袁公未知用人之机。",
	"#yj_sb_guojia:die": "生如夏花，死亦何憾？",
	"#xianmou_yj_sb_guojia_shadow1": "嘉不受此劫，安能以凡人之躯窥得天机？",
	"#xianmou_yj_sb_guojia_shadow2": "九州为觞，风雨为酿，谁与我共饮此杯？",
	"#lunshi_yj_sb_guojia_shadow1": "公有此十胜，败绍非难事尔。",
	"#lunshi_yj_sb_guojia_shadow2": "嘉窃料之，绍有十败，公有十胜。",
	"#yj_sb_guojia_shadow:die": "江湖路远，诸君，某先行一步。",
	"#reyiji_yj_sb_guojia1": "算无遗策，方能决胜于千里。",
	"#reyiji_yj_sb_guojia2": "吾身虽殒，然智计长存。",
};

export const dynamicTranslate = {
	xianmou(player) {
		const bool = player.storage.xianmou;
		let yang = `观看牌堆顶五张牌并获得至多X张牌，若未全部获得观看的牌则获得${get.poptip("new_reyiji")}直到再发动此项`,
			yin = "观看一名角色手牌并弃置其至多X张牌，若其没有手牌则你进行一次【闪电】判定";
		if (bool) {
			yin = `<span class='bluetext'>${yin}</span>`;
		} else {
			yang = `<span class='firetext'>${yang}</span>`;
		}
		let start = "转换技，①游戏开始时，你可以转换此技能状态；②你失去过牌的回合结束时，你可以：",
			end = "（X为你本回合失去牌数）。";
		return `${start}阳：${yang}；阴：${yin}${end}`;
	},
};

export const characterTitle = {
	yj_sb_guojia: "翼谋奇佐",
};

export const rank = "am";

export const rarity = "epic";
