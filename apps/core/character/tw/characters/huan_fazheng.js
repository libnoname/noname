import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	huan_fazheng: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["twanshu", "twtongce"],
	},
};

export const skill = {
	//幻法正
	twanshu: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return game.hasPlayer(current => get.info("twanshu").filterTarget(null, player, current));
		},
		filterTarget(card, player, target) {
			return target.hasCards("hej");
		},
		async content(event, trigger, player) {
			const target = event.target;
			if (!target.hasCards("hej")) return;
			let result;
			result = await player
				.discardPlayerCard({
					prompt: `暗疏：请弃置${get.translation(target)}至多两个区域内的各一张牌`,
					target,
					position: "hej",
					filterButton(button, player) {
						if (!ui.selected.buttons?.length) return true;
						return get.position(button.link) != get.position(ui.selected.buttons[0].link);
					},
					forced: true,
					selectButton: [1, 2],
				})
				.set("target", target)
				.forResult();
			if (result?.bool && result.links?.length) {
				const cards = result.links;
				await target.modedDiscard({ cards, discarder: player });
				const bool = game.hasPlayer(current => current != player && current != target);
				result = bool
					? await player
							.chooseTarget({
								prompt: `暗疏：将${get.translation(cards)}交给一名角色`,
								filterTarget(card, player, target) {
									return target != get.event().target;
								},
								forced: true,
								ai(target) {
									return get.attitude(target, get.player());
								},
							})
							.set("target", target)
							.forResult()
					: { bool: true, targets: [player] };
				if (result?.bool && result.targets?.length) {
					const targetx = result.targets[0];
					player.line(targetx);
					await targetx.gain({ cards, animate: "giveAuto", gaintag: ["twanshu_tag"], source: player });
					targetx.addSkill("twanshu_tag");
				}
			}
		},
		subSkill: {
			tag: {
				charlotte: true,
				onremove(player, skill) {
					player.removeGaintag(skill);
				},
				silent: true,
				mod: {
					cardUsable(card) {
						if (get.number(card) === "unsure" || card.cards?.some(card => card.hasGaintag("twanshu_tag"))) {
							return Infinity;
						}
					},
				},
				trigger: {
					player: ["useCardAfter", "useCard"],
				},
				filter(event, player, name) {
					const evtx = name == "useCard" ? event : event.getParent();
					if (
						!player.hasHistory("lose", evt => {
							if (evt.getParent(name == "useCard" ? 1 : 2) !== evtx) {
								return false;
							}
							return Object.values(evt.gaintag_map).flat().includes("twanshu_tag");
						})
					) {
						return false;
					}
					if (name == "useCard") {
						return event.addCount != false && get.is.damageCard(event.card);
					}
					return !get.is.damageCard(event.card);
				},
				async content(event, trigger, player) {
					if (event.triggername == "useCard") {
						trigger.addCount = false;
						const stat = player.getStat().card,
							name = trigger.card.name;
						if (typeof stat[name] === "number") {
							stat[name]--;
						}
					} else {
						await player.draw();
					}
				},
			},
		},
		ai: {
			order: 9,
			result: {
				player: 1,
				target(player, target) {
					return get.effect(target, { name: "guohe_copy" }, player, player) > 0;
				},
			},
		},
	},
	twtongce: {
		audio: 2,
		derivation: "twyishi",
		forced: true,
		locked: false,
		trigger: {
			player: "enterGame",
			global: "phaseBefore",
		},
		filter(event, player) {
			return event.name != "phase" || game.phaseNumber == 0;
		},
		async content(event, trigger, player) {
			await player.addSkills("twyishi");
			const result = await player
				.chooseTarget({
					prompt: `通策：你可令一名其他角色交给你一张牌并获得${get.poptip("twyishi")}`,
					filterTarget: lib.filter.notMe,
					ai(target) {
						return get.attitude(get.player(), target) > 0;
					},
				})
				.forResult();
			if (result?.bool && result.targets?.length) {
				const target = result.targets[0];
				player.line(target);
				if (target.hasGainableCards(player, "he")) {
					await target.chooseToGive({ forced: true, position: "he", target: player });
				}
				await target.addSkills("twyishi");
			}
		},
	},
	twyishi: {
		audio: 2,
		zhuanhuanji: true,
		marktext: "☯",
		mark: true,
		intro: {
			content(storage, player) {
				if (!storage) {
					return `转换技，每回合限一次，当你的体力值变化后，你可弃置X张牌并回复1点体力（X为你已损失体力值）`;
				}
				return `转换技，每回合限一次，当你的体力值变化后，你可对自己造成1点伤害并摸X+1张牌（X为你已损失体力值）`;
			},
		},
		trigger: { player: "changeHpAfter" },
		usable: 1,
		filter(event, player) {
			const storage = player.storage.twyishi,
				num = player.getDamagedHp();
			return storage || (player.countDiscardableCards(player, "he") >= num && num > 0);
		},
		async cost(event, trigger, player) {
			const storage = player.storage.twyishi,
				num = player.getDamagedHp();
			if (!storage) {
				event.result = await player
					.chooseToDiscard({
						prompt: get.prompt(event.skill),
						prompt2: `弃置${num}张牌并回复1点体力`,
						selectCard: num,
						position: "he",
						ai(card) {
							return 6 - get.value(card);
						},
						chooseonly: true,
					})
					.forResult();
			} else {
				event.result = await player
					.chooseBool({
						prompt: get.prompt(event.skill),
						prompt2: `对自己造成1点伤害并摸已损失体力值+1张牌`,
						ai() {
							const player = get.player();
							return get.damageEffect(player, player, player) + get.effect(player, { name: "draw" }, player, player) * num > 0;
						},
					})
					.set("num", num + 1)
					.forResult();
			}
		},
		async content(event, trigger, player) {
			const storage = player.storage.twyishi;
			player.changeZhuanhuanji(event.name);
			if (!storage) {
				await player.modedDiscard({ cards: event.cards });
				await player.recover();
			} else {
				await player.damage({ source: player, num: 1 });
				const num = player.getDamagedHp() + 1;
				await player.draw({ num });
			}
		},
	},
};

export const translate = {
	huan_fazheng: "幻法正",
	huan_fazheng_prefix: "幻",
	twanshu: "暗疏",
	twanshu_info: "出牌阶段限一次，你可弃置一名角色至多两个区域内的各一张牌，然后将这些牌交给另一名角色，该角色使用其中的：①非伤害牌结算后摸一张牌；②伤害类牌无次数限制。",
	twtongce: "通策",
	twtongce_info: `游戏开始时，你获得技能${get.poptip("twyishi")}，然后你可令一名其他角色交给你一张牌并获得${get.poptip("twyishi")}。`,
	twyishi: "弈势",
	twyishi_info: "转换技，每回合限一次，当你的体力值变化后，阳：你可弃置X张牌并回复1点体力；阴：你可对自己造成1点伤害并摸X+1张牌（X为你已损失体力值）。",
};

export const dynamicTranslate = {
	twyishi(player, skill) {
		const bool = player.storage[skill];
		let yang = "你可弃置X张牌并回复1点体力",
			yin = "你可对自己造成1点伤害并摸X+1张牌";
		if (bool) {
			yin = `<span class="bluetext">${yin}</span>`;
		} else {
			yang = `<span class="firetext">${yang}</span>`;
		}
		const start = "转换技，每回合限一次，当你的体力值变化后，",
			end = "（X为你已损失体力值）。";
		return `${start}阳：${yang}；阴：${yin}${end}`;
	},
};

export const characterTitle = {
	huan_fazheng: "如虎添翼",
};

export const characterIntro = {
	huan_fazheng: "刘璋麾下怀才不遇的谋士，孙策西征之际敏锐察觉刘璋已无力守住基业、刘备又势弱难依，遂暗中与吴军通款，献上蜀中地图与守备情报加速刘璋败亡，孙策赏识其才予以重用，此后成为孙策谋士团重要一员，为平定益州与后续治理出谋划策，终得一展抱负，却也背负了“背主”的争议。",
};

export const rank = "am";

export const rarity = "epic";
