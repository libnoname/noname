import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zhangqiying: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["xinfu_falu", "xinfu_dianhua", "zhenyi"],
	},
};

export const skill = {
	xinfu_falu: {
		audio: 2,
		trigger: {
			player: ["loseAfter", "enterGame"],
			global: ["loseAsyncAfter", "phaseBefore"],
		},
		filter(event, player) {
			if (event.name.indexOf("lose") != 0) {
				return event.name != "phase" || game.phaseNumber == 0;
			}
			if (event.type != "discard" || event.getlx === false) {
				return false;
			}
			var evt = event.getl(player);
			for (var i = 0; i < evt.cards2.length; i++) {
				if (!player.hasMark("xinfu_falu_" + get.suit(evt.cards2[i]))) {
					return true;
				}
			}
			return false;
		},
		forced: true,
		async content(event, trigger, player) {
			if (trigger.name.indexOf("lose") !== 0) {
				for (const suit of lib.suit) {
					if (!player.hasMark(`xinfu_falu_${suit}`)) {
						player.addMark(`xinfu_falu_${suit}`);
					}
				}
				return;
			}
			const evt = trigger.getl(player);
			for (const card of evt.cards2) {
				const suit = get.suit(card);
				if (!player.hasMark(`xinfu_falu_${suit}`)) {
					player.addMark(`xinfu_falu_${suit}`);
				}
			}
		},
		ai: {
			combo: ["xinfu_dianhua", "zhenyi"],
			threaten(player, target) {
				//用不了this.combo，获取effect时ai被单独提出来this就丢失了（恼）
				return 1 + ["xinfu_dianhua", "zhenyi"].filter(skill => target.hasSkill(skill)).length;
			},
		},
		subSkill: {
			spade: {
				marktext: "♠︎️",
				intro: {
					name: "紫薇",
					content: "mark",
				},
			},
			heart: {
				marktext: "♥︎️",
				intro: {
					name: "玉清",
					content: "mark",
				},
			},
			club: {
				marktext: "♣︎️",
				intro: {
					name: "后土",
					content: "mark",
				},
			},
			diamond: {
				marktext: "♦︎",
				intro: {
					name: "勾陈",
					content: "mark",
				},
			},
		},
	},
	xinfu_dianhua: {
		audio: 2,
		trigger: { player: ["phaseZhunbeiBegin", "phaseJieshuBegin"] },
		filter(event, player) {
			return lib.suit.some(suit => player.hasMark(`xinfu_falu_${suit}`));
		},
		frequent: true,
		async content(event, trigger, player) {
			const num = lib.suit.filter(suit => player.hasMark(`xinfu_falu_${suit}`)).length;
			await player.chooseToGuanxing(num).set("prompt", "点化：点击或拖动将牌移动到牌堆顶或牌堆底");
		},
		ai: { combo: "xinfu_falu" },
	},
	xinfu_zhenyi: { audio: 2 },
	zhenyi: {
		audio: "xinfu_zhenyi",
		trigger: { player: "damageEnd" },
		filter(event, player) {
			return event.hasNature() && player.hasMark("xinfu_falu_diamond");
		},
		prompt2: "失去「勾陈♦」标记，从牌堆中随机获得每种类型的牌各一张",
		async content(event, trigger, player) {
			player.clearMark("xinfu_falu_diamond");
			let [gains, types] = [[], []];
			while (types.length < 3) {
				let card = get.cardPile2(card => !types.includes(get.type2(card)));
				if (card) {
					gains.push(card);
					types.push(get.type2(card));
				} else {
					break;
				}
			}
			if (gains.length > 0) {
				await player.gain(gains, "gain2");
			}
		},
		ai: {
			combo: "xinfu_falu",
			maixie: true,
			effect: {
				target(card, player, target) {
					if (get.tag(card, "damage") && (game.hasNature(card) || (card.name === "sha" && player.hasSkill("zhuque_skill")))) {
						if (!target.hasMark("xinfu_falu_heart") || player.hasSkillTag("jueqing", false, target)) {
							return;
						}
						let num = 1;
						if (get.attitude(player, target) > 0) {
							if (player.needsToDiscard()) {
								num = 0.7;
							} else {
								num = 0.5;
							}
						}
						if (target.hp >= 4) {
							return [1, num * 2];
						}
						if (target.hp == 3) {
							return [1, num * 1.5];
						}
						if (target.hp == 2) {
							return [1, num * 0.5];
						}
					}
				},
			},
		},
		group: ["zhenyi_spade", "zhenyi_club", "zhenyi_heart"],
		subSkill: {
			spade: {
				audio: "xinfu_zhenyi",
				trigger: { global: "judge" },
				filter(event, player) {
					return player.hasMark("xinfu_falu_spade");
				},
				async cost(event, trigger, player) {
					const str = `${get.translation(trigger.player)}的${trigger.judgestr || ""}判定为${get.translation(trigger.player.judging[0])}，是否发动【真仪】，失去「紫薇♠」标记并修改判定结果？`;
					const { control } = await player
						.chooseControl("黑桃5", "红桃5", "cancel2")
						.set("prompt", get.prompt(event.skill))
						.set("prompt2", str)
						.set("judging", trigger.player.judging[0])
						.set("ai", () => {
							const { player, judging } = get.event();
							const trigger = get.event().getTrigger();
							const results = trigger.judge({ name: judging.name, suit: "spade", number: 5 }) - trigger.judge(judging);
							const resulth = trigger.judge({ name: judging.name, suit: "heart", number: 5 }) - trigger.judge(judging);
							const attitude = get.attitude(player, trigger.player);
							if (attitude == 0 || (resulth == 0 && results == 0)) {
								return "cancel2";
							}
							if (attitude > 0) {
								if (results > 0) {
									return resulth > results ? "红桃5" : "黑桃5";
								} else if (resulth > 0) {
									return "红桃5";
								}
								return "cancel2";
							} else {
								if (results < 0) {
									return resulth < results ? "红桃5" : "黑桃5";
								} else if (resulth < 0) {
									return "红桃5";
								}
								return "cancel2";
							}
						})
						.forResult();
					event.result = {
						bool: control && control !== "cancel2",
						cost_data: control,
					};
				},
				logTarget: "player",
				async content(event, trigger, player) {
					player.clearMark("xinfu_falu_spade");
					player.popup(event.cost_data);
					const control = event.cost_data.startsWith("黑桃") ? "spade" : "heart";
					game.log(player, "将判定结果改为了", `#y${get.translation(control)}5`);
					trigger.fixedResult = {
						suit: control,
						color: get.color({ suit: control }),
						number: 5,
					};
				},
				ai: {
					expose: 0.5,
					rejudge: true,
					tag: { rejudge: 1 },
				},
			},
			club: {
				audio: "xinfu_zhenyi",
				enable: "chooseToUse",
				viewAsFilter(player) {
					if (player == _status.currentPhase) {
						return false;
					}
					return player.hasMark("xinfu_falu_club") && player.countCards("hes") > 0;
				},
				filterCard: true,
				position: "hes",
				viewAs: { name: "tao" },
				prompt: "失去「后土♣」标记，将一张牌当作【桃】使用",
				check(card) {
					return 15 - get.value(card);
				},
				log: false,
				async precontent(event, trigger, player) {
					player.logSkill("zhenyi_club");
					player.clearMark("xinfu_falu_club");
				},
			},
			heart: {
				audio: "xinfu_zhenyi",
				trigger: { source: "damageBegin1" },
				filter(event, player) {
					return player.hasMark("xinfu_falu_heart");
				},
				check(event, player) {
					if (get.attitude(player, event.player) >= 0) {
						return false;
					}
					return !event.player.hasSkillTag("filterDamage", null, {
						player: player,
						card: event.card,
					});
				},
				prompt2(event) {
					return "失去「玉清♥」标记，令即将对" + get.translation(event.player) + "造成的伤害+1";
				},
				logTarget: "player",
				async content(event, trigger, player) {
					player.clearMark("xinfu_falu_heart");
					trigger.num++;
				},
			},
		},
	},
};

export const translate = {
	xinfu_falu: "法箓",
	xinfu_falu_info: "锁定技。①游戏开始时，你获得「紫薇」「后土」「玉清」「勾陈」标记。②当你的牌因弃置而进入弃牌堆后，你根据这些牌的花色获得对应的未拥有的标记：黑桃，「紫薇」；梅花，「后土」；红桃，「玉清」；方块，「勾陈」。",
	xinfu_dianhua: "点化",
	xinfu_dianhua_info: "准备阶段或结束阶段，你可以观看牌堆顶的X张牌（X为你的「紫薇」「后土」「玉清」「勾陈」标记数的总和）。若如此做，你将这些牌以任意顺序放回牌堆顶或牌堆底。",
	zhenyi: "真仪",
	zhenyi_info: "你可以在以下时机弃置相应的标记来发动以下效果：一名角色的判定牌生效前，你可以失去「紫薇」标记，将判定结果改为红桃5或黑桃5；你的回合外，你可以失去「后土」标记，将一张牌当【桃】使用；当你造成伤害时，你可以失去「玉清」标记，令此伤害+1；当你受到属性伤害后，你可以失去「勾陈」标记，从牌堆中随机获得三种类型的牌各一张。",
};

export const characterTitle = {
	zhangqiying: "禳祷西东",
};

export const rank = "b";

export const rarity = "epic";
