import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	pot_weiyan: {
		hp: 4,
		sex: "male",
		group: "shu",
		skills: ["potzhongao", "potzhuangshi", "potyinzhan"],
	},
};

export const skill = {
	//势魏延
	potzhongao: {
		audio: 5,
		dutySkill: true,
		derivation: ["potkuanggu", "potkuanggu_pot_weiyan_achieve", "kunfen"],
		group: ["potzhongao_start", "potzhongao_achieve", "potzhongao_fail"],
		subSkill: {
			start: {
				audio: "potzhongao1.mp3",
				trigger: {
					global: "phaseBefore",
					player: "enterGame",
				},
				filter(event, player) {
					return event.name != "phase" || game.phaseNumber == 0;
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					await player.addSkills("potkuanggu");
				},
			},
			achieve: {
				audio: ["potzhongao2.mp3", "potzhongao3.mp3"],
				trigger: {
					source: "dieAfter",
				},
				forced: true,
				locked: false,
				skillAnimation: true,
				animationColor: "fire",
				async content(event, trigger, player) {
					player.awakenSkill(event.name.slice(0, -8));
					game.log(player, "成功完成使命");
					player.changeSkin("potzhongao", "pot_weiyan_achieve");
					game.broadcastAll(() => {
						_status.tempMusic = "effect_yinzhanBGM";
						game.playBackgroundMusic();
					});
					player.setStorage("potkuanggu", 1);
					const num1 = player.countMark("potzhuangshi_limit"),
						num2 = player.countMark("potzhuangshi_directHit");
					if (num2 > 0) {
						await player.draw();
					}
					if (num1 > 0) {
						if (!player.isDamaged()) {
							await player.draw();
						} else {
							await player.recover();
						}
					}
				},
			},
			fail: {
				audio: ["potzhongao4.mp3", "potzhongao5.mp3"],
				trigger: {
					player: ["dying", "phaseUseBegin"],
				},
				filter(event, player) {
					return event.name == "dying" || !event.usedZhuangshi;
				},
				lastDo: true,
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					player.awakenSkill(event.name.slice(0, -5));
					game.log(player, "使命失败");
					player.changeSkin("potzhongao", "pot_weiyan_fail");
					game.broadcastAll(() => {
						_status.tempMusic = "effect_tuishouBGM";
						game.playBackgroundMusic();
					});
					await player.changeSkills(["kunfen"], ["potzhuangshi"]);
				},
			},
		},
	},
	potzhuangshi: {
		audio: 2,
		audioname: ["pot_weiyan_achieve"],
		trigger: {
			player: "phaseUseBegin",
		},
		async cost(event, trigger, player) {
			const { bool: bool1, cards } = await player
				.chooseToDiscard(get.prompt(event.skill), [1, Infinity], "h", "allowChooseAll")
				.set("prompt2", "弃置任意张手牌，令你此阶段使用的前等量张牌无距离限制且不可被响应")
				.set("ai", card => {
					const player = get.player();
					let num = Math.floor(player.countCards("h") / 2);
					if (!game.hasPlayer(current => get.attitude(player, current) < 0)) {
						num = 1;
					}
					if (ui.selected.cards.length < num && card.name != "du") {
						if (get.tag(card, "damage")) {
							return 0.1 - ui.selected.cards.length;
						}
						return 7 - get.value(card);
					}
					return 0;
				})
				.set("chooseonly", true)
				.forResult();
			if (bool1 && cards.length) {
				game.broadcastAll(cards => {
					cards.forEach(card => card.addGaintag("potzhuangshi_tag"));
				}, cards);
			}
			const { bool: bool2, numbers } = await player
				.chooseNumbers(get.prompt(event.skill), [
					{
						prompt: "失去任意点体力值，令你此阶段使用的前等量张牌不计入次数限制",
						min: 1,
						max: player.getHp(),
					},
				])
				.set("processAI", () => {
					const player = get.player();
					if (player.hp < 2 || !game.hasPlayer(current => get.attitude(player, current) < 0)) {
						return false;
					}
					let num = Math.min(Math.floor(player.countCards("h") / 2), player.hp - 1);
					return [num];
				})
				.forResult();
			event.result = {
				bool: bool1 || bool2,
				cards: cards,
				cost_data: numbers,
			};
			player.removeGaintag("potzhuangshi_tag");
		},
		async content(event, trigger, player) {
			trigger.set("usedZhuangshi", true);
			const { cards, cost_data: numbers } = event;
			if (cards) {
				const number = cards.length;
				player.addTempSkill("potzhuangshi_directHit", "phaseChange");
				player.addMark("potzhuangshi_directHit", number, false);
				player.addTip("potzhuangshi_directHit", `不可响应 ${number}`);
			}
			if (numbers) {
				const number = numbers[0];
				player.addTempSkill("potzhuangshi_limit", "phaseChange");
				player.addMark("potzhuangshi_limit", number, false);
				player.addTip("potzhuangshi_limit", `不计次数 ${number}`);
			}
			if (cards) {
				await player.modedDiscard(cards);
			}
			if (numbers) {
				const number = numbers[0];
				await player.loseHp(number);
			}
		},
		onremove(player) {
			player.removeSkill("potzhuangshi_directHit");
			player.removeSkill("potzhuangshi_limit");
		},
		subSkill: {
			limit: {
				trigger: {
					player: "useCard0",
				},
				charlotte: true,
				filter(event, player) {
					return player.hasMark("potzhuangshi_limit");
				},
				forced: true,
				popup: false,
				firstDo: true,
				async content(event, trigger, player) {
					if (trigger.addCount !== false) {
						trigger.addCount = false;
						const stat = player.getStat().card,
							name = trigger.card.name;
						if (typeof stat[name] == "number") {
							stat[name]--;
						}
					}
					player.removeMark("potzhuangshi_limit", 1, false);
					const num = player.countMark("potzhuangshi_limit");
					if (num > 0) {
						player.addTip("potzhuangshi_limit", `不计次数 ${num}`);
					} else {
						player.removeTip("potzhuangshi_limit");
					}
				},
				onremove(player, skill) {
					player.clearMark(skill, false);
					player.removeTip(skill);
				},
				ai: {
					presha: true,
					skillTagFilter(player, tag, arg) {
						if (!player.hasMark("potzhuangshi_limit")) {
							return false;
						}
					},
				},
			},
			directHit: {
				trigger: {
					player: "useCard0",
				},
				charlotte: true,
				filter(event, player) {
					return player.hasMark("potzhuangshi_directHit");
				},
				forced: true,
				popup: false,
				firstDo: true,
				async content(event, trigger, player) {
					trigger.directHit.addArray(game.players);
					player.removeMark("potzhuangshi_directHit", 1, false);
					const num = player.countMark("potzhuangshi_directHit");
					if (num > 0) {
						player.addTip("potzhuangshi_directHit", `不可响应 ${num}`);
					} else {
						player.removeTip("potzhuangshi_directHit");
					}
				},
				onremove(player, skill) {
					player.clearMark(skill, false);
					player.removeTip(skill);
				},
				mod: {
					targetInRange(card, player) {
						if (player.hasMark("potzhuangshi_directHit")) {
							return true;
						}
					},
				},
			},
		},
	},
	potyinzhan: {
		audio: 3,
		audioname: ["pot_weiyan_achieve", "pot_weiyan_fail"],
		trigger: {
			source: "damageBegin1",
		},
		forced: true,
		filter(event, player) {
			if (event.card?.name != "sha") {
				return false;
			}
			const target = event.player;
			if (player.hp <= target.hp || player.countCards("h") <= target.countCards("h")) {
				return true;
			}
			return false;
		},
		logTarget: "player",
		popup: false,
		logAudio: (player, indexedData) => "potyinzhan" + (lib.skill.potyinzhan.audioname.includes(player.skin.name) ? "_" + player.skin.name : "") + (indexedData ? indexedData : get.rand(1, 2)) + ".mp3",
		async content(event, trigger, player) {
			const target = trigger.player,
				bool1 = target.hp >= player.hp,
				bool2 = target.countCards("h") >= player.countCards("h");
			player.logSkill("potyinzhan", null, null, null, [player, bool1 && bool2 ? 3 : get.rand(1, 2)]);
			if (bool1) {
				trigger.num++;
			}
			if (bool2) {
				if (bool1) {
					player.popup("乘势", "fire");
				}
				player
					.when("useCardAfter")
					.filter(evt => evt == trigger.getParent(2))
					.step(async (event, trigger, player) => {
						let result;
						if (target.isIn() && target.countDiscardableCards(player, "he")) {
							result = await player.discardPlayerCard(target, "he", true).forResult();
						}
						if (bool1) {
							await player.recover();
							if (result?.cards?.length) {
								await player.gain(result.cards.filterInD("od"), "gain2");
							}
						}
					});
			}
		},
	},
	potkuanggu: {
		audio: 2,
		audioname: ["pot_weiyan_fail"],
		audioname2: {
			pot_weiyan_achieve: "potkuanggu_pot_weiyan_achieve",
		},
		trigger: {
			source: "damageSource",
		},
		filter(event, player) {
			return event.checkKuanggu && event.num > 0;
		},
		frequent: true,
		popup: false,
		logAudio: (player, indexedData) => "potkuanggu" + (lib.skill.potkuanggu.audioname.includes(player.skin.name) ? "_" + player.skin.name : "") + (indexedData ? indexedData : get.rand(1, 2)) + ".mp3",
		logAudio2: {
			pot_weiyan_achieve: (player, indexedData) => "potkuanggu_pot_weiyan_achieve" + (indexedData ? indexedData : get.rand(1, 2)) + ".mp3",
		},
		async cost(event, trigger, player) {
			let choice,
				list = ["draw_card"],
				choiceList = ["选项一：回复1点体力", "选项二：摸一张牌"];
			if (player.getStorage(event.skill, 0) && player.countCards("he")) {
				list.push("背水！");
				choiceList.push("背水：弃置一张牌并令你本阶段使用【杀】的次数+1");
			}
			if (player.isDamaged()) {
				list.unshift("recover_hp");
			} else {
				choiceList[0] = `<span class = 'transparent'>${choiceList[0]}</span>`;
			}
			if (list.length == 1) {
				event.result = await player.chooseBool(get.prompt(event.skill), "摸一张牌").set("frequentSkill", event.skill).forResult();
				event.result.cost_data = "draw_card";
			} else {
				list.push("cancel2");
				if (
					player.isDamaged() &&
					get.recoverEffect(player) > 0 &&
					player.countCards("hs", function (card) {
						return card.name == "sha" && player.hasValueTarget(card);
					}) >= player.getCardUsable("sha")
				) {
					if (player.countCards("he") > 1 && list.includes("背水！")) {
						choice = "背水！";
					} else {
						choice = "recover_hp";
					}
				} else {
					choice = "draw_card";
				}
				const { control } = await player
					.chooseControl(list)
					.set("prompt", get.prompt(event.skill))
					.set("choiceList", choiceList)
					.set("displayIndex", false)
					.set("choice", choice)
					.set("ai", () => {
						return get.event().choice;
					})
					.forResult();
				event.result = {
					bool: control != "cancel2",
					cost_data: control,
				};
			}
		},
		async content(event, trigger, player) {
			const result = event.cost_data;
			if (result == "背水！" && player.skin.name === "pot_weiyan_achieve") {
				player.logSkill("potkuanggu", null, null, null, [player, get.rand(3, 4)]);
			} else {
				player.logSkill("potkuanggu", null, null, null, [player]);
			}

			if (result == "recover_hp" || result == "背水！") {
				await player.recover();
			}
			if (result == "draw_card" || result == "背水！") {
				await player.draw();
			}
			if (result == "背水！" && player.countCards("he")) {
				await player.chooseToDiscard("he", true);
				player.addTempSkill("potkuanggu_effect", "phaseChange");
				player.addMark("potkuanggu_effect", 1, false);
			}
		},
		subSkill: {
			pot_weiyan_achieve: {
				audio: 4,
			},
			effect: {
				charlotte: true,
				onremove: true,
				mod: {
					cardUsable(card, player, num) {
						if (player.countMark("potkuanggu_effect") && card.name == "sha") {
							return num + player.countMark("potkuanggu_effect");
						}
					},
				},
			},
		},
	},
	kunfen_pot_weiyan: { audio: 2 },
};

export const translate = {
	pot_weiyan: "势魏延",
	pot_weiyan_prefix: "势",
	potzhongao: "忠傲",
	potzhongao_info: `使命技，①游戏开始时，你获得${get.poptip("potkuanggu")}。②成功：你杀死一名角色后，升级${get.poptip("potkuanggu")}为${get.poptip("potkuanggu_pot_weiyan_achieve")}，然后若你本阶段使用的牌数：小于因${get.poptip("potzhuangshi")}弃置的牌数，摸一张牌；小于因${get.poptip("potzhuangshi")}失去的体力值，回复1点体力（体力值已满则改为摸一张牌）。③失败：你进入濒死，或你未于出牌阶段开始时执行${get.poptip("potzhuangshi")}，失去${get.poptip("potzhuangshi")}并获得${get.poptip("kunfen")}。`,
	potzhuangshi: "壮誓",
	potzhuangshi_info: "出牌阶段开始时，你可以执行任意项：1.弃置任意张手牌，令你此阶段使用的前等量张牌无距离限制且不可被响应；2.失去任意点体力，令你此阶段使用的前等量张牌不计入次数限制。",
	potzhuangshi_tag: "已选择弃置",
	potyinzhan: "饮战",
	potyinzhan_info: `锁定技，你使用【杀】对一名角色造成伤害时，若：1.你的体力值小于等于其，此伤害+1；2.你的手牌数小于等于其，你于此【杀】结算结束后弃置其一张牌；${get.poptip("rule_chengshi")}：你回复1点体力，获得其弃置的牌。`,
	potkuanggu: "狂骨",
	potkuanggu_info: "你对距离1以内的一名角色造成伤害后，可以选择一项：1.回复1点体力；2.摸一张牌。",
	potkuanggu_pot_weiyan_achieve: "狂骨·二级",
	potkuanggu_pot_weiyan_achieve_info: `你对距离1以内的一名角色造成伤害后，可以选择一项：1.回复1点体力；2.摸一张牌；3.${get.poptip("rule_beishui")}：弃置一张牌并令你此阶段使用【杀】的次数+1。`,
	"#potzhongao1": "主公有延助力，何忧汉室难兴！",
	"#potzhongao2": "此番斩将得胜，只是连捷之始！",
	"#potzhongao3": "此身搏杀不懈，只为成主公之业！",
	"#potzhongao4": "一时得失何须挂怀，自有再建功业之机！",
	"#potzhongao5": "吾身无需担忧，诸位还需奋进！",
	"#potkuanggu1": "曹贼吾犬，我有何惧哉？",
	"#potkuanggu2": "我尚未全力一搏，又试问谁能阻挡？",
	"#potzhuangshi1": "若魏寇将十万之众，延当为主公尽歼！",
	"#potzhuangshi2": "纵曹贼举天下进犯，延亦可勠力拒退！",
	"#potyinzhan1": "征战沙场，实乃平生快事！",
	"#potyinzhan2": "为主破敌，如鱼饮水！",
	"#potyinzhan3": "魏文长在此，尔辈何敢乃尔！",
	"#kunfen_pot_weiyan1": "身承主公深信，岂可为小错所扰！",
	"#kunfen_pot_weiyan2": "前路既艰，更需倍道而行！",
	"#pot_weiyan:die": "止为大汉献身，纵死又有何恨？",
	"#potkuanggu_pot_weiyan_achieve1": "饮罢贼血，看我再立功绩！",
	"#potkuanggu_pot_weiyan_achieve2": "与我为敌，是汝等最大的不幸！",
	"#potkuanggu_pot_weiyan_achieve3": "贼寇尚未尽戮，我岂会还营！",
	"#potkuanggu_pot_weiyan_achieve4": "可还有强敌，能让我浅尝一败！",
	"#potkuanggu_pot_weiyan_fail1": "趁此番小胜，再图一雪前耻！",
	"#potkuanggu_pot_weiyan_fail2": "我自当率军击贼，岂可为断后之将！",
	"#potzhuangshi_pot_weiyan_achieve1": "丞相无需多虑，我定能亲身立功！",
	"#potzhuangshi_pot_weiyan_achieve2": "夏侯楙怯而无谋，有何计议之需！",
	"#potyinzhan_pot_weiyan_achieve1": "既遇我魏延，休再妄想生还！",
	"#potyinzhan_pot_weiyan_achieve2": "敢阻我锋芒，自是要丢盔弃甲！",
	"#potyinzhan_pot_weiyan_achieve3": "强敌我斩，坚甲我摧！",
	"#potyinzhan_pot_weiyan_fail1": "宁战死沙场，绝不弃甲而降！",
	"#potyinzhan_pot_weiyan_fail2": "纵士少兵疲，亦可杀出重围！",
	"#potyinzhan_pot_weiyan_fail3": "战事何计兵将多寡，但看心怀之气！",
	"#pot_weiyan_achieve:die": "战死沙场固为快事，且待来生看大汉兴复！",
	"#pot_weiyan_fail:die": "不怨小人构陷，只恨主公雄志未成……",
};

export const dynamicTranslate = {
	potkuanggu(player) {
		if (player.getStorage("potkuanggu", 0)) {
			return lib.translate["potkuanggu_pot_weiyan_achieve_info"];
		}
		return lib.translate["potkuanggu_info"];
	},
};

export const characterTitle = {
	pot_weiyan: "矜忠跨万山",
};

export const rank = "a";

export const rarity = "epic";
