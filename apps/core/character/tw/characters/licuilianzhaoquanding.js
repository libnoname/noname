import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	licuilianzhaoquanding: {
		sex: "double",
		group: "shu",
		hp: 3,
		skills: ["twciyin", "twchenglong"],
		names: "李|翠莲-赵|全定",
	},
};

export const skill = {
	//李赵
	twciyin: {
		audio: 2,
		global: "beOfOneHeart",
		oneHeart: true,
		trigger: {
			global: "phaseZhunbeiBegin",
		},
		filter(event, player) {
			const target = event.player;
			return player == target || player.getStorage("beOfOneHeartWith").includes(target);
		},
		async content(event, trigger, player) {
			const num = Math.min(trigger.player.getHp() * 2, 10);
			const cards = get.cards(num, true);
			await player.showCards(cards);
			const gain = cards.filter(card => ["heart", "spade"].includes(get.suit(card)));
			if (!gain.length) {
				return;
			}
			const { links } = await player.chooseButton(["慈荫：你可以将其中任意张黑桃/红桃牌置于武将牌上", gain], [1, Infinity], "allowChooseAll").set("ai", get.buttonValue).forResult();
			if (!links || !links.length) {
				return;
			}
			const next = player.addToExpansion(links);
			next.gaintag.add("twciyin");
			await next;
		},
		marktext: "荫",
		intro: {
			content: "expansion",
			markcount: "expansion",
		},
		onremove(player, skill) {
			const cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile(cards);
			}
		},
		group: "twciyin_heart",
		subSkill: {
			heart: {
				audio: "twciyin",
				trigger: {
					player: "addToExpansionAfter",
				},
				filter(event, player) {
					if (!event.gaintag.includes("twciyin")) {
						return false;
					}
					const history = game.getAllGlobalHistory("everything", evt => evt.name == "twciyin_heart" && evt.player == player);
					const limit = history.map(evt => evt.cost_data).flat();
					return !limit.includes("选项一") || (!limit.includes("选项二") && player.countCards("h") < player.maxHp);
				},
				getIndex(event, player) {
					const history = game.getAllGlobalHistory("everything", evt => evt.name == "twciyin_heart" && evt.player == player);
					const limit = history.map(evt => evt.cost_data).flat();
					return Math.floor(player.getExpansions("twciyin").length / 3) - limit.length;
				},
				async cost(event, trigger, player) {
					const history = game.getAllGlobalHistory("everything", evt => evt.name == "twciyin_heart" && evt.player == player);
					const limit = history.map(evt => evt.cost_data).flat();
					const choices = [];
					const choiceList = ["增加1点体力上限并回复1点体力", "将手牌摸至体力上限"];
					if (!limit.includes("选项一")) {
						choices.push("选项一");
					} else {
						choiceList[0] = '<span style="opacity:0.5;">' + choiceList[0] + "</span>";
					}
					if (!limit.includes("选项二") && player.countCards("h") < player.maxHp) {
						choices.push("选项二");
					} else {
						choiceList[1] = '<span style="opacity:0.5;">' + choiceList[1] + "</span>";
					}
					const control =
						choices.length == 1
							? choices[0]
							: (
									await player
										.chooseControl(choices)
										.set("prompt", get.prompt(event.skill))
										.set("choiceList", choiceList)
										.set("ai", () => {
											const player = get.player(),
												num = player.maxHp - player.countCards("h");
											return get.recoverEffect(player, player, player) > get.effect(player, { name: "draw" }, player, player) * num ? "选项一" : "选项二";
										})
										.forResult()
								).control;
					event.result = {
						bool: true,
						cost_data: [control],
					};
				},
				async content(event, trigger, player) {
					if (event.cost_data.includes("选项一")) {
						await player.gainMaxHp();
						await player.recover();
					}
					if (event.cost_data.includes("选项二")) {
						await player.drawTo(player.maxHp);
					}
				},
			},
		},
	},
	twchenglong: {
		audio: 2,
		trigger: { global: "phaseJieshuBegin" },
		forced: true,
		juexingji: true,
		skillAnimation: true,
		animationColor: "gray",
		filter(event, player) {
			return (
				game
					.getAllGlobalHistory("everything", evt => evt.name == "twciyin_heart" && evt.player == player)
					.map(evt => evt.cost_data)
					.flat().length == 2
			);
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const cards = player.getExpansions("twciyin");
			if (cards.length) {
				await player.gain(cards, "gain2");
			}
			await player.removeSkills("twciyin");
			let list = [];
			if (_status.characterlist) {
				for (const name of _status.characterlist) {
					if (["shu", "qun"].includes(lib.character[name][1])) {
						list.push(name);
					}
				}
			} else if (_status.connectMode) {
				list = get.charactersOL(name => !["shu", "qun"].includes(lib.character[name][1]));
			} else {
				list = get.gainableCharacters(info => ["shu", "qun"].includes(info[1]));
			}
			for (const current of game.players.concat(game.dead)) {
				list.removeArray(get.nameList(current));
			}
			const filter = skill => {
				const translation = get.skillInfoTranslation(skill, player);
				if (!translation.length) {
					return false;
				}
				const info = get.info(skill);
				return info && !info.zhuSkill && !info.limited && !info.juexingji && !info.hiddenSkill && !info.charlotte && !info.dutySkill && ["【杀】", "【闪】"].some(str => get.plainText(translation).includes(str));
			};
			list = list.filter(name => (lib.character[name][3] || []).some(filter));
			if (!list.length) {
				return;
			}
			const skillList = {};
			list = list.randomGets(4);
			for (const name of list) {
				skillList[name] = (lib.character[name][3] || []).filter(filter).flat();
			}
			if (Object.values(skillList).length) {
				const result = await player
					.chooseButton({
						createDialog: [
							[
								[[`成龙：获得其中至多两个技能`], "addNewRow"],
								[
									list,
									(item, type, position, noclick, node) => {
										node = ui.create.button(item, "character", position, true);
										lib.setIntro(node);
										return node;
									},
								],
								[
									[
										Object.values(skillList)
											.flat()
											.map(skill => [skill, get.translation(skill)]),
										"tdnodes",
									],
								],
								[
									dialog => {
										dialog.style.setProperty("top", get.is.phoneLayout() ? "20%" : "25%", "important");
									},
									"handle",
								],
							],
						],
						forced: true,
						selectButton: [1, 2],
						ai(button) {
							const { link } = button;
							const info = get.info(link);
							if (info?.ai?.neg || info?.ai?.halfneg) {
								return 0;
							}
							return 1 + Math.random();
						},
					})
					.forResult();
				if (result?.links?.length) {
					await player.addSkills(result.links);
				}
			}
		},
		ai: { combo: "twciyin" },
	},
	beOfOneHeart: {
		trigger: { player: "phaseBegin" },
		filter(event, player) {
			if (!game.hasPlayer(current => current !== player)) {
				return false;
			}
			return player.getSkills().some(skill => {
				const info = get.info(skill);
				if (!info || !info.oneHeart) {
					return false;
				}
				return true;
			});
		},
		forced: true,
		ruleSkill: true,
		async content(event, trigger, player) {
			const beOfOneHeartLimit = player.storage.beOfOneHeartLimit || 1;
			const { targets } = await player
				.chooseTarget("请选择你的“同心”角色", lib.filter.notMe, [1, beOfOneHeartLimit])
				.set("ai", function (target) {
					const aiCheck = lib.skill.beOfOneHeart.aiCheck.slice();
					let eff = 0;
					while (aiCheck.length) {
						const func = aiCheck.shift();
						if (typeof func !== "function") {
							continue;
						}
						eff += func.apply(this, arguments);
					}
					return eff;
				})
				.forResult();
			if (!targets || !targets.length) {
				return;
			}
			player.line(targets, "green");
			game.log(player, "选择了", targets, "作为自己的同心角色");
			player.setStorage("beOfOneHeartWith", targets);
			player.markSkill("beOfOneHeart");
			player
				.when({ player: "phaseBegin" }, false)
				.assign({ firstDo: true })
				.step(async () => {
					delete player.storage.beOfOneHeartWith;
					player.unmarkSkill("beOfOneHeart");
				})
				.finish();
			await game.delayx();
		},
		marktext: "❤",
		aiCheck: [
			target => {
				return get.attitude(get.player(), target);
			},
		],
		intro: {
			name: "同心",
			content(_, player) {
				return `当前同心角色：${get.translation(player.getStorage("beOfOneHeartWith"))}`;
			},
		},
	},
};

export const translate = {
	licuilianzhaoquanding: "李翠莲赵全定",
	twciyin: "慈荫",
	twciyin_info: `①你或${get.poptip("rule_tongxin")}角色的准备阶段，你可以亮出牌堆顶X张牌，然后将其中任意张♠或♥牌置于武将牌上，称为“荫”，然后将其余牌放回牌堆顶（X为当前回合角色的体力值的两倍，且至多为10）。②你每获得三张“荫”后，你选择本局游戏未选择的一项：1.增加1点体力上限并回复1点体力；2.将手牌补至体力上限。`,
	twchenglong: "成龙",
	twchenglong_info: `觉醒技，一名角色的结束阶段，若你已经执行过${get.poptip("twciyin")}所有选项，你获得武将牌上的所有“荫”并失去${get.poptip("twciyin")}，然后你从四张蜀势力或群势力武将牌中选择至多两个技能描述中含【杀】或【闪】的技能获得之。`,
	"#twciyin1": "虽为纤弱之身，亦当为吾儿遮风挡雨。",
	"#twciyin2": "纵有狼虎于前，定保吾儿平安。",
	"#twchenglong1": "这次，换孩儿来保护母亲！",
	"#twchenglong2": "儿虽年幼，亦当立丈夫之志！",
	"#licuilianzhaoquanding:die": "李翠莲：吾儿，前路坎坷，为母恐不能再行……<br>全定：母亲，母亲！（哭泣声）",
};

export const characterTitle = {
	licuilianzhaoquanding: "望子成龙",
};

export const characterIntro = {
	licuilianzhaoquanding: "李翠莲，是河北梆子《青釭剑》里赵云的妻子，性情贤惠，小家碧玉。剧中赵云长坂大战后又去阻挡追兵，结果与刘备失散，来到西川，遇到了翠莲，二人一见钟情，不久成婚。后赵云出发去找队伍，留下青釭剑作记认。李夫人在等待中生下一子，取名全定。十八年后刘备进了西川，全定带着青釭剑去认父亲，谁知赵云正与诸葛亮打赌，为了不输掉这个赌赵云不认这两母子，后来全定斩将立功，在诸葛亮与众将的劝说下，终于赵云夫妻相认，父子团圆。",
};

export const rank = "b";

export const rarity = "rare";
