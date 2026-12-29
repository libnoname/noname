import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	shangguanwaner: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["pecaishi", "peculv"],
		names: "上官|婉儿",
	},
};

export const skill = {
	//上官婉儿
	pecaishi: {
		audio: 2,
		enable: "chooseToUse",
		filter(event, player) {
			return player.hasCards("hes", card => {
				if (player.getStorage("pecaishi_used").includes(get.cardNameLength(card))) {
					return false;
				}
				return get.inpileVCardList(info => {
					if (!["basic", "trick"].includes(info[0])) {
						return false;
					}
					const cardx = get.autoViewAs({ name: info[2], nature: info[3] }, [card]);
					return get.cardNameLength(cardx) === get.cardNameLength(card) && event.filterCard(cardx, player, event);
				}).length;
			});
		},
		chooseButton: {
			dialog(event, player) {
				const list = get.inpileVCardList(info => {
					if (!["basic", "trick"].includes(info[0])) {
						return false;
					}
					return player.hasCards("hes", card => {
						if (player.getStorage("pecaishi_used").includes(get.cardNameLength(card))) {
							return false;
						}
						const cardx = get.autoViewAs({ name: info[2], nature: info[3] }, [card]);
						return get.cardNameLength(cardx) === get.cardNameLength(card) && event.filterCard(cardx, player, event);
					});
				});
				return ui.create.dialog("才诗", [list, "vcard"]);
			},
			filter(button, player) {
				return _status.event.getParent().filterCard(
					{
						name: button.link[2],
						nature: button.link[3],
					},
					player,
					_status.event.getParent()
				);
			},
			check(button) {
				if (_status.event.getParent().type !== "phase") {
					return 1;
				}
				const player = get.player();
				if (["wugu", "zhulu_card", "yiyi", "lulitongxin", "lianjunshengyan", "diaohulishan"].includes(button.link[2])) {
					return 0;
				}
				return player.getUseValue({
					name: button.link[2],
					nature: button.link[3],
				});
			},
			backup(links, player) {
				return {
					filterCard(card, player) {
						return get.cardNameLength(card) === get.cardNameLength(lib.skill.pecaishi_backup.name);
					},
					name: links[0][2],
					audio: "pecaishi",
					popname: true,
					check(card) {
						return 10 - get.value(card);
					},
					position: "hse",
					viewAs: {
						name: links[0][2],
						nature: links[0][3],
					},
					log: false,
					async precontent(event, trigger, player) {
						player.logSkill("pecaishi");
						player.addTempSkill("pecaishi_used");
						player.markAuto("pecaishi_used", [get.cardNameLength(event.result.card)]);
					},
				};
			},
			prompt(links, player) {
				return `将一张字数相同的牌当做${get.translation(links[0][3]) || ""}${get.translation(links[0][2])}使用`;
			},
		},
		hiddenCard(player, name) {
			if (!lib.inpile.includes(name)) {
				return false;
			}
			const type = get.type(name);
			return ["basic", "trick"].includes(type) && player.hasCards("hes", card => get.cardNameLength(card) === get.cardNameLength(name)) && !player.getStorage("pecaishi_used").includes(get.cardNameLength(name));
		},
		ai: {
			respondSha: true,
			respondShan: true,
			skillTagFilter(player, tag, arg) {
				if (arg === "respond") {
					return false;
				}
				const name = tag === "respondSha" ? "sha" : "shan";
				return lib.skill["pecaishi"].hiddenCard(player, name);
			},
			order: 9,
			result: {
				player(player) {
					if (_status.event.dying) {
						return get.attitude(player, _status.event.dying);
					}
					return 1;
				},
			},
		},
		subSkill: {
			backup: {},
			used: { charlotte: true, onremove: true, intro: { content: "本回合已使用过$点的牌" } },
		},
	},
	peculv: {
		audio: 2,
		forced: true,
		init(player, skill) {
			player.addSkill(`${skill}_mark`);
			game.addGlobalSkill(`${skill}_ai`);
		},
		onremove(player, skill) {
			player.removeSkill(`${skill}_mark`);
			game.countPlayer(current => {
				current.removeSkill(`${skill}_mark2`);
			});
			if (!game.hasPlayer(i => i.hasSkill(skill, null, null, false), true)) {
				game.removeGlobalSkill(`${skill}_ai`);
			}
		},
		trigger: { global: "useCard" },
		filter(event, player) {
			if (event.player !== _status.currentPhase) {
				return false;
			}
			const history = game.getAllGlobalHistory("useCard");
			const index = history.indexOf(event);
			if (index < 1) {
				return false;
			}
			const evt = history[index - 1];
			return get.cardNameLength(evt.card) === get.cardNameLength(event.card) || get.type2(evt.card) === get.type2(event.card);
		},
		async content(event, trigger, player) {
			await player.draw();
			trigger.player.addTempSkill(`${event.name}_mark2`);
			trigger.player.addMark(`${event.name}_mark2`, 1, false);
		},
		group: "peculv_effect",
		subSkill: {
			mark2: { charlotte: true, onremove: true, intro: { content: "本回合已触发过#次促律" } },
			ai: {
				mod: {
					aiOrder(player, card, num) {
						const history = game.getAllGlobalHistory("useCard");
						const index = history.length;
						if (index < 1) {
							return;
						}
						const evt = history[index - 1];
						if (
							get.itemtype(card) === "card" &&
							(get.type2(card) === get.type2(evt.card) || get.cardNameLength(card) === get.cardNameLength(evt.card)) &&
							game.hasPlayer(current => {
								return current.hasSkill("peculv") && get.attitude(player, current) > 0;
							})
						) {
							return num + 114514;
						}
					},
				},
				trigger: {
					player: "dieAfter",
				},
				filter: () => {
					return !game.hasPlayer(i => i.hasSkill("peculv", null, null, false), true);
				},
				silent: true,
				forceDie: true,
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					game.removeGlobalSkill(event.name);
				},
			},
			effect: {
				forced: true,
				trigger: { global: "phaseEnd" },
				filter(event, player) {
					let num = 0;
					game.countPlayer(current => {
						num += current.countHistory("useSkill", evt => evt.skill === "peculv");
					});
					return num >= 3;
				},
				logTarget: "player",
				async content(event, trigger, player) {
					const target = event.targets[0];
					await target.recover();
					await target.draw(2);
				},
			},
			mark: {
				charlotte: true,
				silent: true,
				init(player, skill) {
					const history = game.getAllGlobalHistory("useCard");
					const length = history.length;
					if (!length) {
						return;
					}
					const card = history[length - 1].card;
					player.storage[skill] = card;
					player.markSkill(skill);
					game.broadcastAll(
						(player, type) => {
							if (player.marks.peculv_mark) {
								player.marks.peculv_mark.firstChild.innerHTML = get.translation(type).slice(0, 1);
							}
						},
						player,
						get.type2(card)
					);
				},
				onremove(player, skill) {
					delete player.storage[skill];
				},
				intro: {
					markcount(storage, player) {
						return get.cardNameLength(storage);
					},
					content(storage, player) {
						let str = "";
						str += `<li>类型：${get.translation(get.type2(storage))}`;
						str += `<br><li>牌名字数：${get.cardNameLength(storage)}`;
						return str;
					},
				},
				trigger: { global: "useCard1" },
				async content(event, trigger, player) {
					lib.skill[event.name].init(player, event.name);
				},
			},
		},
	},
};

export const translate = {
	shangguanwaner: "上官婉儿",
	pecaishi: "才诗",
	pecaishi_info: "每回合每种字数限一次，你可以将一张牌当做任意字数相同的基本牌或普通锦囊牌使用。",
	peculv: "促律",
	peculv_info: "锁定技，每名角色于其回合内使用牌时，若与上一张被使用的牌名字数或类型相同，你摸一张牌；其回合结束时，若此技能发动过至少三次，其回复1点体力并摸两张牌。",
};

export const characterTitle = {
	shangguanwaner: "天性韶警",
};

export const characterIntro = {
	shangguanwaner: "上官婉儿（664年－710年7月21日），复姓上官，小字婉儿，陕州陕县（今河南三门峡）人。 唐代著名女官、诗人、政治家，有“巾帼宰相”之名。上官婉儿出身官宦世家，祖父上官仪为唐初宰相，因替高宗起草废后诏书得罪武则天，全家获罪，尚在襁褓中的婉儿随母郑氏没入掖庭为奴。婉儿天性聪慧，善文章，明习吏事，十四岁时为武则天召见，当场命题作文，须臾而成，且文意通畅、词藻优美，武则天大悦，遂免其奴婢身份，命其掌管宫中诏命，自此参与机要，政务表奏多出其手。中宗复位后，上官婉儿深得信任，专掌制诏，进拜婕妤，其母郑氏亦封沛国夫人。景龙年间，婉儿开府置属官，品秩同三品，朝中文士竞相投其门下，她也以诗文引领当时文坛风气，与李峤、崔融、苏味道等并称“文章四友”，曾代朝臣赋诗和作，传世名篇颇多。然婉儿身处宫廷权力漩涡，先后周旋于武氏、韦氏之间。景龙四年（710年），唐中宗驾崩，韦后欲效武则天称帝，婉儿草拟遗诏时，虽暗引相王李旦辅政以自保，然六月二十日，临淄王李隆基发动唐隆政变，率军入宫诛杀韦后及其党羽，婉儿执烛率宫人迎接，并出示其与太平公主所拟遗诏以示投诚，然李隆基以其“此婢妖淫，渎乱宫闱”为由，下令斩于旗下，时年四十七岁。开元初年，唐玄宗虽杀婉儿，却惜其才华，令宰相张说编录其诗文，成《上官昭容集》二十卷传世。两《唐书》有传，称其“聪明善属文，明习吏事，则天时每进文章，则天称善”。",
};

export const rank = "b";

export const rarity = "rare";
