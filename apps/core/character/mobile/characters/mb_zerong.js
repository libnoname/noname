import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	mb_zerong: {
		sex: "male",
		hp: 4,
		group: "qun",
		skills: ["mbfutu", "mbjingtu", "mbjiebian"],
	},
};

export const skill = {
	//笮融
	mbfutu: {
		audio: 8,
		logAudio: (event, player, name, target, costResult) => {
			if (costResult.cost_data.length > 1) {
				return ["mbfutu5.mp3", "mbfutu6.mp3"];
			}
			return (costResult.cost_data.includes("black") ? [1, 2] : [3, 4]).map(i => `mbfutu${i}.mp3`);
		},
		trigger: {
			global: "phaseEnd",
		},
		filter(event, player) {
			return ["damage", "recover"].some(name => get.info("mbfutu")?.isMax(player, name));
		},
		isMax(player, name) {
			let count = current => {
				let history = _status.globalHistory?.[_status.globalHistory.length - 1]?.everything,
					count = 0;
				if (!history?.length) {
					return count;
				}
				for (let evt of history) {
					if (evt._cancelled || evt.name != name) {
						continue;
					}
					if (evt?.source != current || typeof evt.num != "number") {
						continue;
					}
					count += evt.num;
				}
				return count;
			};
			return count(player) >= 1 && !game.hasPlayer(current => count(current) > count(player));
		},
		marktext: "业",
		intro: {
			name: "业",
			name2: "业",
			content: "expansion",
			markcount: "expansion",
		},
		async cost(event, trigger, player) {
			let list = ["damage", "recover"].filter(name => get.info(event.skill)?.isMax(player, name)),
				map = {
					damage: "black",
					recover: "red",
				};
			list = list.map(i => map[i]);
			event.result = {
				bool: true,
				cost_data: list,
			};
			/*event.result = await player
				.chooseBool(get.prompt(event.skill))
				.set("prompt2", `将牌堆顶首张${list.map(i => get.translation(i)).join("和")}牌置于武将牌上，称为“业”`)
				.forResult();
			event.result.cost_data = list;*/
		},
		async content(event, trigger, player) {
			const colors = event.cost_data,
				cards = [];
			for (let color of colors) {
				const card = get.cardPile2(card => get.color(card) == color);
				if (card) {
					cards.push(card);
				}
			}
			if (cards?.length) {
				const next = player.addToExpansion(cards, "gain2");
				next.gaintag.add(event.name);
				await next;
			}
		},
		group: "mbfutu_defend",
		subSkill: {
			defend: {
				trigger: {
					player: "damageBegin3",
				},
				audio: "mbfutu",
				logAudio: () => [7, 8].map(i => `mbfutu${i}.mp3`),
				filter(event, player) {
					return player.hasExpansions("mbfutu");
				},
				async cost(event, trigger, player) {
					const { bool, links } = await player
						.chooseButton([`###${get.prompt("mbfutu")}###弃置一张业并防止此伤害`, player.getExpansions("mbfutu")])
						.set("eff", get.damageEffect(player, trigger.source, player))
						.set("ai", button => {
							const { player, eff } = get.event();
							if (eff >= 0) {
								return 0;
							}
							return player.getExpansions("mbfutu")?.filter(card => {
								return get.color(card) == get.color(button.link);
							})?.length;
						})
						.forResult();
					event.result = {
						bool: bool,
						cards: links,
					};
				},
				async content(event, trigger, player) {
					await player.loseToDiscardpile(event.cards);
					trigger.cancel();
				},
			},
		},
	},
	mbjingtu: {
		audio: 6,
		enable: "phaseUse",
		limited: true,
		skillAnimation: true,
		animationColor: "gray",
		filter(event, player) {
			return player.countExpansions("mbfutu") > 0;
		},
		chooseButton: {
			dialog(event, player) {
				const list = [
					["red", "获得所有黑色“业”，然后对一名角色造成等量伤害"],
					["black", "获得所有红色“业”，然后令一名角色增加等量点体力上限并回复等量体力"],
					["all", "背水！同时执行两项"],
				];
				return ui.create.dialog("净土：选择一项", [list, "textbutton"], "hidden");
			},
			filter(button) {
				const player = get.player(),
					{ link } = button,
					count = color => player.countCards("x", card => card.hasGaintag("mbfutu") && get.color(card) != color);
				if (link != "all") {
					return count(link) > 0;
				}
				return count("red") > 0 && count("red") == count("black");
			},
			check(button) {
				switch (button.link) {
					case "black":
						return 5;
					case "red":
						return 10;
					case "all":
						return 15;
				}
			},
			backup(links, player) {
				return {
					audio: "mbjingtu",
					logAudio: (event, player) => {
						const choice = get.info("mbjingtu_backup")?.choice;
						switch (choice) {
							case "red":
								return ["mbjingtu1.mp3", "mbjingtu2.mp3"];
							case "black":
								return ["mbjingtu3.mp3", "mbjingtu4.mp3"];
							default:
								return ["mbjingtu5.mp3", "mbjingtu6.mp3"];
						}
					},
					choice: links[0],
					skillAnimation: true,
					animationColor: "gray",
					async content(event, trigger, player) {
						player.awakenSkill("mbjingtu");
						const choice = get.info(event.name)?.choice;
						const cards = player.getCards("x", card => card.hasGaintag("mbfutu") && get.color(card) != choice);
						if (!cards?.length) {
							return;
						}
						await player.gain(cards, "gain2");
						player.changeSkin({ characterName: "mb_zerong" }, `mb_zerong_${choice == "all" ? choice : choice == "red" ? "black" : "red"}`);
						const count = color => cards?.filter(card => get.color(card) == color)?.length,
							black = count("black"),
							red = count("red");
						if (choice != "black" && black > 0) {
							const result = await player
								.chooseTarget(`净土：对一名角色造成${black}点伤害`, true)
								.set("ai", target => {
									const player = get.player();
									return get.damageEffect(target, player, player);
								})
								.forResult();
							if (result.bool) {
								const target = result.targets[0];
								player.line(target, "green");
								await target.damage(player, black);
							}
						}
						if (choice != "red" && red > 0) {
							const result = await player
								.chooseTarget(`净土：令一名角色增加${red}点体力上限并恢复${red}点体力`, true)
								.set("ai", target => {
									const player = get.player();
									return get.recoverEffect(target, player, player);
								})
								.forResult();
							if (result.bool) {
								const target = result.targets[0];
								player.line(target, "green");
								await target.gainMaxHp(red);
								await target.recover(player, red);
							}
						}
						await player.changeSkills(["mbfozong"], ["mbfutu"]);
						const colors = cards
							.slice(0)
							.map(i => get.color(i))
							.toUniqued();
						player.markAuto("mbfozong", colors);
					},
				};
			},
			prompt(links, player) {
				const map = {
					red: "获得所有黑色“业”，然后对一名角色造成等量伤害",
					black: "获得所有红色“业”，然后令一名角色增加等量点体力上限并回复等量体力",
					all: "获得所有“业”，然后依次执行：1.对一名角色造成黑色“业”数点伤害；2.令一名角色增加红色“业”数点体力上限并回复等量体力",
				};
				return map[links[0]];
			},
		},
		derivation: "mbfozong",
		ai: {
			combo: "mbfutu",
			order: 3,
			result: {
				player(player) {
					const count = color => player.countCards("x", card => card.hasGaintag("mbfutu") && get.color(card) == color);
					if (count("red") > 1 && count("red") == count("black")) {
						return 1;
					}
					if (player.hp < 2 && count("red") > 1) {
						return 1;
					}
					return 0;
				},
			},
		},
		subSkill: {
			backup: {},
		},
	},
	mbjiebian: {
		audio: 2,
		trigger: {
			global: "phaseUseEnd",
		},
		filter(event, player) {
			if (
				game.hasPlayer2(
					current =>
						current.getHistory("damage", evt => {
							return evt.getParent(event.name) == event;
						}).length > 0,
					true
				)
			) {
				return false;
			}
			return game.hasPlayer(current => {
				if (current != _status.currentPhase && !current.isMinHp()) {
					return false;
				}
				return player.canCompare(current, player.hasExpansions("mbfutu"));
			});
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill))
				.set("filterTarget", (card, player, target) => {
					if (target != _status.currentPhase && !target.isMinHp()) {
						return false;
					}
					return player.canCompare(target, player.hasExpansions("mbfutu"));
				})
				.set("ai", target => {
					const player = get.player(),
						eff1 = get.damageEffect(target, player, player),
						eff2 = get.recoverEffect(target, player, player);
					if (target.countCards("h") > 2) {
						return Math.max(eff1, eff2);
					}
					return eff1;
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			player.addTempSkill("mbjiebian_fake");
			const cards = game.createFakeCards(player.getExpansions("mbfutu"));
			player.directgains(cards, null, "mbjiebian");
			const result = await player.chooseToCompare(target).set("mbjiebian", true).set("position", "hs").forResult();
			if (result.tie || result.winner != player) {
				return;
			}
			const winner = result.winner,
				loser = winner == player ? target : player;
			const result2 = await winner
				.chooseButton(
					[
						"劫辩：选择一项",
						[
							[
								["damage", `对${get.translation(loser)}造成1点伤害`],
								["recover", `令${get.translation(loser)}恢复1点体力并摸一张牌，然后获得其至多两张牌`],
							],
							"textbutton",
						],
					],
					true
				)
				.set("ai", button => {
					const { player, loser } = get.event(),
						{ link } = button;
					return get[`${link}Effect`](loser, player, player);
				})
				.set("loser", loser)
				.forResult();
			if (result2?.bool) {
				if (result2?.links[0] == "damage") {
					await loser.damage(winner);
				} else {
					if (loser.isDamaged()) {
						await loser.recover(winner);
					}
					await loser.draw();
					await winner.gainPlayerCard(loser, "he", [1, 2], true);
				}
			}
		},
		subSkill: {
			fake: {
				charlotte: true,
				trigger: {
					global: ["chooseCardOLBegin", "chooseCardOLEnd"],
				},
				filter(event, player) {
					return event.type == "compare" && !event.directresult && event.getParent().mbjiebian;
				},
				forced: true,
				popup: false,
				firstDo: true,
				async content(event, trigger, player) {
					if (event.triggername == "chooseCardOLBegin") {
						//牌的检测也得重写，毕竟都选到s区域去了
						trigger._set.push(["position", "hs"]);
						const originalFilter = trigger.filterCard;
						trigger._set.push([
							"filterCard",
							function (card) {
								if (typeof originalFilter === "function" && !originalFilter(card)) {
									return false;
								}
								if (get.position(card) == "s") {
									return card.hasGaintag("mbjiebian");
								}
								return true;
							},
						]);
					} else {
						const cards = player.getCards("s", card => card.hasGaintag("mbjiebian"));
						if (cards?.length) {
							game.deleteFakeCards(cards);
						}
						if (!trigger.result[trigger.targets.indexOf(player)].skill) {
							const card = trigger.result[trigger.targets.indexOf(player)].cards[0],
								precard = player.getExpansions("mbfutu").find(cardx => cardx.cardid == card._cardid);
							if (precard) {
								trigger.result[trigger.targets.indexOf(player)].cards = [precard];
							}
						}
					}
				},
			},
		},
	},
	mbfozong: {
		audio: 6,
		logAudio: (event, player) => {
			const list = player.getStorage("mbfozong");
			let audios = list.length > 1 ? [5, 6] : list.includes("red") ? [3, 4] : [1, 2];
			return `mbfozong${audios[["recover", "damage"].indexOf(event.name)]}.mp3`;
		},
		forced: true,
		onremove: true,
		trigger: {
			global: ["damageBegin1", "recoverBegin"],
		},
		filter(event, player) {
			const list = player.getStorage("mbfozong");
			let evt = event.getParent("useCard", true),
				card = event.card;
			if (evt?.player != player || !card || evt.card != card) {
				return false;
			}
			return (
				list?.includes(get.color(card, player)) &&
				player.hasHistory("lose", evtx => {
					const evt2 = evtx.relatedEvent || evtx.getParent();
					return evtx.hs?.length && evt2 == evt;
				})
			);
		},
		async content(event, trigger, player) {
			trigger.num++;
		},
		mod: {
			ignoredHandcard(card, player) {
				const list = player.getStorage("mbfozong");
				if (list?.includes(get.color(card, player))) {
					return true;
				}
			},
			cardDiscardable(card, player, name) {
				const list = player.getStorage("mbfozong");
				if (name == "phaseDiscard" && list?.includes(get.color(card, player))) {
					return false;
				}
			},
		},
		ai: {
			combo: "mbjingtu",
		},
	},
};

export const translate = {
	mb_zerong: "手杀笮融",
	mb_zerong_prefix: "手杀",
	mbfutu: "浮图",
	mbfutu_info: "①一名角色的回合结束时，若你本回合造成的伤害值/令任意角色回复的体力值为全场最高，你将牌堆顶首张黑色/红色牌置于武将牌上，称为“业”。②你受到伤害时，可以弃置一张“业”并防止此伤害。",
	mbjingtu: "净土",
	mbjingtu_info: `限定技，出牌阶段，你可选择一项：1.获得所有黑色“业”并对一名角色造成等量伤害；2.获得所有红色“业”，令一名角色增加等量点体力上限并恢复等量体力；3.${get.poptip("rule_beishui")}，两种颜色的“业”数量相同。然后你失去${get.poptip("mbfutu")}并获得${get.poptip("mbfozong")}。`,
	mbjiebian: "劫辩",
	mbjiebian_info: "一名角色的出牌阶段结束时，若本阶段没有角色受到过伤害，你可与当前回合角色或体力值最低的角色拼点（你因此拼点时可以使用“业”进行拼点），若你赢，你选择一项：1.对没赢的角色造成1点伤害；2.令没赢的角色恢复1点体力并摸一张牌，然后获得其至多两张牌。",
	mbfozong: "佛宗",
	mbfozong_info: `锁定技，与你因${get.poptip("mbjingtu")}获得的牌颜色相同的手牌不计入手牌上限，造成的伤害值和恢复值+1。`,
	"#mbfutu1": "未度有情令得度，已度之者使成佛。",
	"#mbfutu2": "愿我得佛清净声，法音普及无边界。",
	"#mbfutu3": "慈悲为怀，普度众生。",
	"#mbfutu4": "我不入地狱，谁入地狱？",
	"#mbfutu5": "莫道世无因果，远近已在己身。",
	"#mbfutu6": "欲界无边烦恼，西天无挂无碍。",
	"#mbfutu7": "身口意业净，智慧乐多闻。",
	"#mbfutu8": "多欲为苦本，知足即富乐。",
	"#mbjingtu1": "拔诸勤苦生死根本，速成无上正等正觉。",
	"#mbjingtu2": "当信佛经语深，当信积善得福。",
	"#mbjingtu3": "钵器自然在前，饮食自然盈满。",
	"#mbjingtu4": "思衣得衣，思食得食，一切唯心造。",
	"#mbjingtu5": "众生速至宝刹，噤声闻吾妙音。",
	"#mbjingtu6": "以己为灯，清除自证。",
	"#mbjiebian1": "世事无常，因果不昧。",
	"#mbjiebian2": "常运慈心拨有情，度尽无边苦众生。",
	"#mbfozong1": "世尊割肉饲鹰，而吾舍身渡人。",
	"#mbfozong2": "诸恶莫作，众善奉行。",
	"#mbfozong3": "善恶报应，祸福相承，素来无谁代者。",
	"#mbfozong4": "信我法者，即可见佛。",
	"#mbfozong5": "而今现身说法，愿汝等皆得三昧。",
	"#mbfozong6": "离欲解脱，是为极乐。",
	"#mb_zerong:die": " 众生不悟，迷之者多！",
};

export const dynamicTranslate = {
	mbfozong(player) {
		const list = player.getStorage("mbfozong");
		if (!list?.length) {
			return lib.translate["mbfozong"];
		}
		const colors = list?.map(i => get.translation(i))?.join("和");
		return `锁定技，你的${colors}手牌不计入手牌上限，造成的伤害值和恢复值+1。`;
	},
};

export const characterTitle = {
	mb_zerong: "持宗事魔",
};

export const rank = "a";

export const rarity = "epic";
