import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ns_caimao: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["nsdingzhou"],
	},
};

export const skill = {
	nsdingzhou: {
		enable: "phaseUse",
		usable: 1,
		filterTarget(card, player, target) {
			return target != player && target.countCards("hej") > 0;
		},
		async content(event, trigger, player) {
			const { target } = event;
			let result;
			let cards = target.getCards("hej");

			if (get.isLuckyStar(player)) {
				const cardx = ui.cardPile.firstChild;
				if (cardx) {
					const color = get.color(cardx);
					const cardsx = cards.filter(i => get.color(i) == color);
					if (cardsx.length > 0) {
						cards = cardsx;
					}
				}
			}

			const card = cards.randomGet();
			event.card = card;
			await player.gain(card, target, "giveAuto", "bySelf");
			result = await player.draw().forResult();

			if (Array.isArray(result?.cards) && get.color(card) != get.color(result.cards[0])) {
				await player.loseHp();
			}
		},
		ai: {
			order: 7,
			result: { target: -1 },
		},
	},
	//比原版更令人难以吐槽的神孙权
	junkyuheng: {
		audio: "yuheng",
		trigger: { player: "phaseBegin" },
		forced: true,
		keepSkill: true,
		filter(event, player) {
			return player.hasCard(function (card) {
				return lib.filter.cardDiscardable(card, player, "junkyuheng");
			}, "he");
		},
		async content(event, trigger, player) {
			let result;

			const suits = new Set();
			for (const card of player.iterableGetCards("he")) {
				const suit = get.suit(card, player);
				suits.add(suit);
			}
			const num = suits.size;

			result = await player
				.chooseToDiscard({
					forced: true,
					position: "he",
					complexCard: true,
					selectCard: [1, num],
					filterCard(card, player) {
						if (!ui.selected.cards.length) {
							return true;
						}
						const suit = get.suit(card, player);
						for (const selectedCard of ui.selected.cards) {
							if (get.suit(selectedCard, player) == suit) {
								return false;
							}
						}
						return true;
					},
					ai(card) {
						if (!player.hasValueTarget(card)) {
							return 5;
						}
						return 5 - get.value(card);
					},
				})
				.forResult();

			if (result.bool) {
				const skills = lib.skill.junkyuheng.derivation.randomGets(result.cards.length);
				await player.addAdditionalSkills("junkyuheng", skills, true);
			}
		},
		group: "junkyuheng_remove",
		derivation: ["olbingyi", "shenxing", "xiashu", "old_anxu", "rezhiheng", "xinanguo", "lanjiang", "xinfu_guanwei", "dimeng", "xindiaodu", "xingxue", "jiexun", "olhongyuan", "xinfu_youdi", "bizheng"],
		subSkill: {
			remove: {
				audio: "yuheng",
				trigger: { player: "phaseEnd" },
				forced: true,
				filter(event, player) {
					return player.additionalSkills.junkyuheng && player.additionalSkills.junkyuheng.length > 0;
				},
				async content(event, trigger, player) {
					const skillslength = player.additionalSkills.junkyuheng.length;
					await player.removeAdditionalSkills("junkyuheng");
					await player.draw(skillslength);
				},
			},
		},
	},
	junkdili: {
		audio: "dili",
		trigger: { player: "changeSkillsAfter" },
		forced: true,
		juexingji: true,
		skillAnimation: true,
		animationColor: "wood",
		filter(event, player) {
			if (!event.addSkill.length) {
				return false;
			}
			var skills = player.getSkills(null, false, false).filter(function (i) {
				var info = get.info(i);
				return info && !info.charlotte;
			});
			return skills.length > player.maxHp;
		},
		async content(event, trigger, player) {
			let result;

			player.awakenSkill(event.name);
			await player.loseMaxHp();

			const skills = player.getSkills(null, false, false).filter(skill => {
				if (skill === "junkdili") {
					return false;
				}
				const info = get.info(skill);
				return info && !info.charlotte;
			});

			result = await player
				.chooseButton(["请选择失去任意个技能", [skills, "skill"]])
				.set("forced", true)
				.set("selectButton", [1, skills.length])
				.set("skills", skills)
				.set("ai", button => {
					const skill = button.link;
					const skillList = _status.event.skills.slice(0);
					skillList.removeArray(["xinanguo", "lanjiang", "rezhiheng", "junkyuheng"]);

					switch (ui.selected.buttons.length) {
						case 0: {
							if (skillList.includes(skill)) {
								return 2;
							}
							if (skill === "junkyuheng") {
								return 1;
							}
							return Math.random();
						}
						case 1: {
							if (skillList.length < 2) {
								return 0;
							}
							if (skillList.includes(skill)) {
								return 2;
							}
							if (skill === "junkyuheng") {
								return 1;
							}
							return 0;
						}
						case 2: {
							if (skillList.includes(skill)) {
								return 2;
							}
							if (skill === "junkyuheng") {
								return 1;
							}
							return 0;
						}
						default: {
							return 0;
						}
					}
				})
				.forResult();

			let removeCount = skills.length;
			if (result.bool) {
				const removedSkills = result.links.slice(0);
				removeCount = removedSkills.length;
				await player.removeSkills(removedSkills);
			}

			const derivation = lib.skill.junkdili.derivation;
			const list = derivation.slice(0, Math.min(removeCount, derivation.length));
			await player.addSkills(list);
		},
		ai: {
			combo: "junkyuheng",
		},
		derivation: ["junkshengzhi", "junkquandao", "junkchigang"],
	},
	junkshengzhi: {
		audio: "dili_shengzhi",
		trigger: { player: ["logSkill", "useSkillAfter"] },
		forced: true,
		filter(event, player) {
			if (event.type != "player") {
				return false;
			}
			var skill = get.sourceSkillFor(event);
			if (get.is.locked(skill)) {
				return false;
			}
			var info = get.info(skill);
			return !info.charlotte;
		},
		async content(event, trigger, player) {
			player.addTempSkill("junkshengzhi_effect");
		},
		subSkill: {
			effect: {
				mod: {
					cardUsable: () => Infinity,
					targetInRange: () => true,
				},
				trigger: { player: "useCard1" },
				forced: true,
				charlotte: true,
				popup: false,
				firstDo: true,
				async content(event, trigger, player) {
					player.removeSkill(event.name);
					if (trigger.addCount !== false) {
						trigger.addCount = false;
						const stat = player.getStat().card;
						const name = trigger.card.name;
						if (typeof stat[name] == "number") {
							stat[name]--;
						}
					}
				},
				mark: true,
				intro: { content: "使用下一张牌无距离和次数限制" },
			},
		},
	},
	junkquandao: {
		audio: "dili_quandao",
		trigger: { player: "useCard" },
		forced: true,
		filter(event, player) {
			return event.card.name == "sha" || get.type(event.card, null, false) == "trick";
		},
		async content(event, trigger, player) {
			const cards1 = player.getCards("h", card => get.name(card) === "sha"),
				cards2 = player.getCards("h", card => get.type(card) === "trick");
			if (cards1.length !== cards2.length) {
				const num = cards1.length - cards2.length,
					cards = num > 0 ? cards1 : cards2;
				let i = 0;
				cards.forEach(card => {
					if (i < Math.abs(num) && lib.filter.cardDiscardable(card, player, "junkquandao")) {
						i++;
					}
				});
				if (i > 0) {
					await player.chooseToDiscard(i, true, `权道：请弃置${get.cnNumber(i)}张${num > 0 ? "杀" : "普通锦囊牌"}`, num > 0 ? card => get.name(card) === "sha" : card => get.type(card) === "trick");
				}
			}
			await player.draw();
		},
	},
	junkchigang: {
		audio: "dili_chigang",
		trigger: { player: "phaseChange" },
		forced: true,
		zhuanhuanji: true,
		mark: true,
		marktext: "☯",
		filter(event, player) {
			return event.phaseList[event.num].indexOf("phaseJudge") != -1;
		},
		async content(event, trigger, player) {
			player.changeZhuanhuanji(event.name);
			let phase = player.storage.junkchigang ? "phaseDraw" : "phaseUse";
			trigger.phaseList[trigger.num] = `${phase}|${event.name}`;
			game.delayx();
		},
		ai: {
			effect: {
				target(card, player, target) {
					if (get.type(card) == "delay") {
						return "zeroplayertarget";
					}
				},
			},
		},
		intro: {
			content(storage) {
				return "转换技，锁定技。判定阶段开始前，你取消此阶段。然后你获得一个额外的" + (storage ? "出牌阶段" : "摸牌阶段") + "。";
			},
		},
	},
};

export const translate = {
	ns_caimao: "蔡瑁",
	nsdingzhou: "定州",
	nsdingzhou_info: "出牌阶段限一次，你可以选择一名区域内有牌的其他角色。你随机获得其区域内的一张牌，然后摸一张牌。若你以此法获得了两张颜色不同的牌，则你失去1点体力。",
	junkyuheng: "驭衡",
	junkyuheng_info: '锁定技。①回合开始时，你须弃置任意张花色不同的牌，从<span style="font-family: yuanli">东吴命运线·改</span>中随机获得等量的技能。②回合结束时，你失去所有因〖驭衡①〗获得的技能，然后摸等量的牌。',
	junkdili: "帝力",
	junkdili_info: `觉醒技，当你获得技能后，若你拥有的技能数大于你的体力上限，则你减1点体力上限，选择失去任意个其他技能，然后获得以下技能中的前等量个：${get.poptip("junkshengzhi")}${get.poptip("junkquandao")}${get.poptip("junkchigang")}。`,
	junkshengzhi: "圣质",
	junkshengzhi_info: "锁定技，当你发动非锁定技后，你令你本回合使用的下一张牌无距离和次数限制。",
	junkquandao: "权道",
	junkquandao_info: "锁定技，当你使用【杀】或普通锦囊牌时，{若你手牌中的【杀】或普通锦囊牌的数量之差X不为0，则你弃置X张数量较多的一种牌}，然后你摸一张牌。",
	junkchigang: "持纲",
	junkchigang_info: "转换技，锁定技。判定阶段开始前，你取消此阶段。然后你获得一个额外的：阳，摸牌阶段；阴，出牌阶段。",
};

export const dynamicTranslate = {
	junkchigang(player) {
		if (player.storage.junkchigang) {
			return `转换技，锁定技。判定阶段开始前，你取消此阶段。然后你获得一个额外的：阳，摸牌阶段；<span class="bluetext">阴，出牌阶段。</span>`;
		}
		return `转换技，锁定技。判定阶段开始前，你取消此阶段。然后你获得一个额外的：<span class="bluetext">阳，摸牌阶段</span>；阴，出牌阶段。`;
	},
};

export const characterTitle = {
	ns_caimao: "#gP尔号玩家◆",
};

export const rank = "b";

export const rarity = "rare";
