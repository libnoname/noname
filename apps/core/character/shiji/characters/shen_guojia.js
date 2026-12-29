import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	shen_guojia: {
		sex: "male",
		group: "shen",
		hp: 3,
		skills: ["reshuishi", "stianyi", "resghuishi"],
		groupInGuozhan: "wei",
	},
};

export const skill = {
	reshuishi: {
		audio: "shuishi",
		enable: "phaseUse",
		usable: 1,
		frequent: true,
		manualConfirm: true,
		filter(event, player) {
			return player.maxHp < 10;
		},
		async content(event, trigger, player) {
			event.cards = [];
			event.suits = [];
			event.again = true;
			while (event.again) {
				event.again = false;
				await player
					.judge(result => {
						let evt = _status.event.getParent("reshuishi");
						if (evt && evt.suits && evt.suits.includes(get.suit(result))) {
							return 0;
						}
						return 1;
					})
					.set("callback", lib.skill.reshuishi.callback)
					.set("judge2", result => result.bool);
			}
			const cards = event.cards.filterInD();
			if (!cards.length) {
				return;
			}
			const result = await player
				.chooseTarget(`将${get.translation(cards)}交给一名角色`, true)
				.set("ai", target => {
					let player = _status.event.player;
					let att = get.attitude(player, target);
					if (att <= 0) {
						return att;
					}
					if (target.countCards("h") + _status.event.num >= _status.event.max) {
						att /= 3;
					}
					if (target.hasSkillTag("nogain")) {
						att /= 10;
					}
					return att;
				})
				.set("num", cards.length)
				.set(
					"max",
					game.filterPlayer().reduce((num, i) => Math.max(num, i.countCards("h")), 0)
				)
				.forResult();
			if (!result.bool) {
				return;
			}
			const target = result.targets[0];
			event.target = target;
			player.line(target, "green");
			await target.gain(cards, "gain2").set("giver", player);
			if (target.isMaxHandcard()) {
				await player.loseMaxHp();
			}
		},
		async callback(event, trigger, player) {
			const evt = event.getParent(2);
			event.getParent().orderingCards.remove(event.judgeResult.card);
			evt.cards.push(event.judgeResult.card);
			if (!event.getParent().result.bool || player.maxHp >= 10) {
				return;
			}
			evt.suits.push(event.getParent().result.suit);
			await player.gainMaxHp();
			const result = await player.chooseBool("是否继续发动【慧识】？").set("frequentSkill", "reshuishi").forResult();
			if (result.bool) {
				event.getParent(2).again = true;
			}
		},
		ai: {
			order: 15,
			result: {
				player: 1,
			},
		},
	},
	shuishi: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.maxHp < 10;
		},
		filterTarget: true,
		async content(event, trigger, player) {
			const { target } = event;
			while (true) {
				let result = await target.draw().forResult();
				if (!result.bool || !Array.isArray(result.cards) || result.cards.length !== 1 || get.itemtype(result.cards[0]) !== "card") {
					return;
				}

				const card = result.cards[0];
				const suit = get.suit(card);
				const hs = target.getCards("h");
				if (hs.some(cardx => cardx !== card && get.suit(cardx, target) === suit)) {
					await player.loseMaxHp();
					await target.showHandcards();
					return;
				}

				await player.gainMaxHp();
				if (player.maxHp >= 10) {
					return;
				}

				result = await player.chooseBool("是否继续发动【慧识】？").forResult();
				if (!result.bool) {
					return;
				}
			}
		},
		ai: {
			order: 0.5,
			result: {
				target: 0.2,
				player(player, target) {
					let list = [];
					let hs = target.getCards("h");
					for (const i of hs) {
						list.add(get.suit(i, target));
					}
					if (list.length === 0) {
						return 0;
					}
					if (list.length === 1) {
						return player.maxHp > 2 ? 0 : -2;
					}
					if (list.length === 2) {
						return player.maxHp > 3 ? 0 : -2;
					}
					return -2;
				},
			},
		},
	},
	stianyi: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		forced: true,
		juexingji: true,
		skillAnimation: true,
		animationColor: "gray",
		filter(event, player) {
			return !game.hasPlayer(current => current.getAllHistory("damage").length === 0);
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.gainMaxHp(2);
			await player.recover();

			const next = player.chooseTarget(true, "令一名角色获得技能〖佐幸〗");
			next.set("ai", target => get.attitude(_status.event.player, target));

			const result = await next.forResult();
			if (result.bool) {
				const target = result.targets[0];
				player.line(target, "green");
				target.storage.zuoxing = player;
				await target.addSkills("zuoxing");
			}
		},
		derivation: "zuoxing",
	},
	zuoxing: {
		audio: 3,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			let target = player.storage.zuoxing;
			if (!target || !target.isIn() || target.maxHp < 2) {
				return false;
			}
			for (const i of lib.inpile) {
				if (get.type(i) === "trick" && event.filterCard({ name: i, isCard: true }, player, event)) {
					return true;
				}
			}
			return false;
		},
		chooseButton: {
			dialog(event, player) {
				let list = [];
				for (const i of lib.inpile) {
					if (get.type(i) === "trick" && event.filterCard({ name: i, isCard: true }, player, event)) {
						list.push(["锦囊", "", i]);
					}
				}
				return ui.create.dialog("佐幸", [list, "vcard"]);
			},
			check(button) {
				return _status.event.player.getUseValue({ name: button.link[2], isCard: true });
			},
			backup(links, player) {
				return {
					viewAs: {
						name: links[0][2],
						isCard: true,
					},
					filterCard: () => false,
					selectCard: -1,
					popname: true,
					log: false,
					async precontent(event, trigger, player) {
						player.logSkill("zuoxing");
						const target = player.storage.zuoxing;
						await target.loseMaxHp();
					},
				};
			},
			prompt(links, player) {
				return `请选择${get.translation(links[0][2])}的目标`;
			},
		},
		ai: { order: 1, result: { player: 1 } },
	},
	resghuishi: {
		onChooseToUse(event) {
			event.targetprompt2.add(target => {
				if (event.skill !== "resghuishi" || !target.classList.contains("selectable")) {
					return;
				}
				if (
					event.player.maxHp >= game.players.length &&
					target.getSkills(null, false, false).some(skill => {
						const info = get.info(skill);
						return info?.juexingji && !target.awakenedSkills.includes(skill);
					})
				) {
					return "觉醒";
				}
				return "摸牌";
			});
		},
		audio: "sghuishi",
		enable: "phaseUse",
		filterTarget: true,
		limited: true,
		skillAnimation: true,
		animationColor: "water",
		prompt() {
			const player = get.player();
			if (player.maxHp >= game.players.length) {
				return "选择一名角色。若其拥有未发动过的觉醒技，则你解除其中一个觉醒技的发动限制；否则其摸四张牌。然后你减2点体力上限。";
			}
			return "令一名角色摸四张牌，然后你减2点体力上限。";
		},
		async content(event, trigger, player) {
			const { target } = event;
			player.awakenSkill(event.name);
			const list = target.getSkills(null, false, false).filter(skill => {
				const info = get.info(skill);
				return info?.juexingji && !target.awakenedSkills.includes(skill);
			});
			if (player.maxHp >= game.players.length && list.length > 0) {
				const result =
					list.length === 1
						? { bool: true, links: list }
						: await player
								.chooseButton([`辉逝：选择一个觉醒技，令${get.translation(target)}可无视条件发动该技能`, [list, "skill"]], true)
								.set("displayIndex", false)
								.forResult();
				if (result?.bool && result.links?.length) {
					const [skill] = result.links;
					target.storage.resghuishi_mark = skill;
					target.markSkill("resghuishi_mark");
					const info = get.info(skill);
					if (info.filter && !info.charlotte && !info.resghuishi_filter) {
						info.resghuishi_filter = info.filter;
						info.filter = (event, player, ...args) => {
							if (player.storage.resghuishi_mark) {
								return true;
							}
							return info.resghuishi_filter(event, player, ...args);
						};
					}
				}
			} else {
				await target.draw(4);
			}
			await player.loseMaxHp(2);
		},
		ai: {
			order: 0.1,
			expose: 0.2,
			result: {
				target(player, target) {
					if ((target !== player && player.hasUnknown()) || player.maxHp < (player.getDamagedHp() > 1 ? 5 : 6)) {
						return 0;
					}
					if (target === player && player.hasSkill("resghuishi") && game.hasPlayer(current => current.getAllHistory("damage").length === 0)) {
						return 4;
					}
					let list = target.getSkills(null, false, false).filter(skill => {
						let info = lib.skill[skill];
						return info && info.juexingji && !target.awakenedSkills.includes(skill);
					});
					if (list.length || target.hasJudge("lebu") || target.hasSkillTag("nogain")) {
						return 0;
					}
					return 4;
				},
			},
		},
		subSkill: { mark: { charlotte: true, intro: { content: "发动【$】时无视条件" } } },
	},
	sghuishi: {
		onChooseToUse(event) {
			event.targetprompt2.add(target => {
				if (event.skill !== "sghuishi" || !target.classList.contains("selectable")) {
					return;
				}
				if (
					target.getSkills(null, false, false).some(skill => {
						const info = get.info(skill);
						return info?.juexingji && !target.awakenedSkills.includes(skill);
					})
				) {
					return "觉醒";
				}
				return "摸牌";
			});
		},
		audio: 2,
		enable: "phaseUse",
		limited: true,
		skillAnimation: true,
		animationColor: "water",
		filterTarget: lib.filter.notMe,
		async content(event, trigger, player) {
			const { target } = event;
			player.awakenSkill(event.name);
			const list = target.getSkills(null, false, false).filter(skill => {
				const info = get.info(skill);
				return info?.juexingji && !target.awakenedSkills.includes(skill);
			});
			if (list.length) {
				target.addMark(event.name, 1, false);
				for (const skill of list) {
					const info = get.info(skill);
					if (info.filter && !info.charlotte && !info.sghuishi_filter) {
						info.sghuishi_filter = info.filter;
						info.filter = (event, player, ...args) => {
							if (player.hasMark("sghuishi")) {
								return true;
							}
							return info.sghuishi_filter(event, player, ...args);
						};
					}
				}
			} else {
				await target.draw(4);
			}
			await player.loseMaxHp(2);
		},
		intro: { content: "发动非Charlotte觉醒技时无视条件" },
		ai: {
			order: 0.1,
			expose: 0.2,
			result: {
				target(player, target) {
					if (player.hasUnknown() || player.maxHp < 5) {
						return 0;
					}
					let list = target.getSkills(null, false, false).filter(skill => {
						let info = lib.skill[skill];
						return info && info.juexingji;
					});
					if (list.length || target.hasJudge("lebu") || target.hasSkillTag("nogain")) {
						return 0;
					}
					return 4;
				},
			},
		},
	},
};

export const translate = {
	shen_guojia: "神郭嘉",
	shen_guojia_prefix: "神",
	shuishi: "慧识",
	shuishi_info: "出牌阶段限一次，若你的体力上限小于10，则你可选择一名角色。你令其摸一张牌，若其以此法得到的牌：与该角色的其他手牌花色均不相同，则你加1点体力上限，若你的体力上限小于10，则你可以重复此流程；否则你减1点体力上限，且其展示所有手牌。",
	stianyi: "天翊",
	stianyi_info: `觉醒技，准备阶段，若场上的所有存活角色均于本局游戏内受到过伤害，则你加2点体力上限并回复1点体力，然后令一名角色获得技能${get.poptip("zuoxing")}。`,
	zuoxing: "佐幸",
	zuoxing_info: `出牌阶段限一次，若令你获得${get.poptip("zuoxing")}的角色存活且体力上限大于1，则你可以令其减1点体力上限，并视为使用一张普通锦囊牌。`,
	sghuishi: "辉逝",
	sghuishi_info: "限定技，出牌阶段，你可以选择一名其他角色：若其有未发动过的觉醒技，则你令其发动这些觉醒技时无视原有条件；否则其摸四张牌。然后你减2点体力上限。",
	reshuishi: "慧识",
	reshuishi_info: "出牌阶段限一次。若你的体力上限小于10，你可进行判定牌不置入弃牌堆的判定。若判定结果与本次发动技能时的其他判定结果的花色均不相同且你的体力上限小于10，则你加1点体力上限，且可以重复此流程。然后你将所有位于处理区的判定牌交给一名角色。若其手牌数为全场最多，则你减1点体力上限。",
	resghuishi: "辉逝",
	resghuishi_info: "限定技，出牌阶段，你可选择一名角色。若你的体力上限不小于存活人数且其有未发动的觉醒技，则你令其中一个技能无视发动条件；否则其摸四张牌。然后你减2点体力上限。",
	"#shuishi1": "聪以知远，明以察微。",
	"#shuishi2": "见微知著，识人心志。",
	"#stianyi1": "天命靡常，惟德是辅。",
	"#stianyi2": "可成吾志者，必此人也！",
	"#sghuishi1": "丧家之犬，主公实不足虑也。",
	"#sghuishi2": "时势兼备，主公复有何忧？",
	"#zuoxing1": "以聪虑难，悉咨于上。",
	"#zuoxing2": "身计国谋，不可两遂。",
	"#zuoxing3": "奉孝不才，愿献勤心。",
	"#shen_guojia:die": "可叹桢干命也迂……",
};

export const characterTitle = {
	shen_guojia: "星月奇佐",
};

export const rank = "ap";

export const rarity = "legend";
