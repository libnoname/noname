import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_liuye: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["dcpoyuan", "dchuace"],
	},
};

export const skill = {
	//刘晔
	dcpoyuan: {
		audio: 2,
		trigger: {
			global: "phaseBefore",
			player: ["phaseBegin", "enterGame"],
		},
		frequent: true,
		filter(event, player, name) {
			if (name === "phaseBefore" && game.phaseNumber > 0) {
				return false;
			}
			if (player.getEquip("pilitoushiche")) {
				return game.hasPlayer(current => current !== player && current.hasDiscardableCards(player, "he"));
			}
			return player.hasEquipableSlot(5);
		},
		async cost(event, trigger, player) {
			if (player.getEquip("pilitoushiche")) {
				const result = await player
					.chooseTarget({
						prompt: get.prompt(event.skill),
						prompt2: "弃置一名其他角色的至多两张牌",
						filterTarget: (_card, player, target) => target !== player && target.hasDiscardableCards(player, "he"),
						ai: target => {
							const cards = target.getDiscardableCards(player, "he");
							let attitude = get.attitude(player, target);
							if (attitude < 0 && target.hasSkillTag("noe")) {
								attitude /= 2;
							}
							let positiveCards = [];
							let negativeCards = [];
							for (const card of cards) {
								if (get.value(card, target) > 0) {
									positiveCards.push(card);
								} else {
									negativeCards.push(card);
								}
							}
							positiveCards = positiveCards.sort((a, b) => get.value(b, target) - get.value(a, target)).slice(0, 2);
							negativeCards = negativeCards.sort((a, b) => get.value(b, target) - get.value(a, target)).slice(0, 2);
							let positiveEffect = 0;
							let negativeEffect = 0;
							for (const card of positiveCards) {
								positiveEffect += get.value(card, target);
							}
							for (const card of negativeCards) {
								if (get.position(card) === "e") {
									negativeEffect += 1 - get.value(card, target);
								}
							}
							return -attitude * Math.max(positiveEffect, negativeEffect);
						},
					})
					.forResult();
				event.result = {
					...result,
					cost_data: "discard",
				};
				return;
			}
			const result = await player
				.chooseBool({
					prompt: get.prompt(event.skill),
					prompt2: "装备一张【霹雳投石车】",
					ai: () => true,
					frequentSkill: event.skill,
				})
				.forResult();
			event.result = {
				...result,
				cost_data: "equip",
			};
		},
		async content(event, trigger, player) {
			if (event.cost_data === "discard") {
				await player.discardPlayerCard({
					target: event.targets[0],
					forced: true,
					position: "he",
					selectButton: [1, 2],
				});
				return;
			}
			const card = game.createCard("pilitoushiche", "diamond", 9);
			player.$gain2(card);
			await game.delayx();
			await player.equip(card);
		},
	},
	dchuace: {
		audio: 2,
		audioname: ["ol_re_nianshou"],
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return event.dchuace && event.dchuace.length > 0 && player.countCards("hs") > 0;
		},
		onChooseToUse(event) {
			if (game.online || event.dchuace) {
				return;
			}
			const list = lib.inpile.filter(i => {
				return get.type(i) === "trick" && lib.filter.filterCard({ name: i }, event.player, event);
			});
			if (!list.length) {
				event.set("dchuace", list);
				return;
			}
			const history = _status.globalHistory;
			let stop = false;
			for (let i = history.length - 1; i >= 0; i--) {
				const evt = history[i];
				if (!stop) {
					if (evt.isRound) {
						stop = true;
					}
					continue;
				} else {
					for (const j of evt.useCard) {
						list.remove(j.card.name);
					}
					if (evt.isRound) {
						break;
					}
				}
			}
			event.set("dchuace", list);
		},
		chooseButton: {
			dialog(event, player) {
				return ui.create.dialog("画策", [event.dchuace, "vcard"], "hidden");
			},
			check(button) {
				const player = _status.event.player;
				const card = { name: button.link[2] };
				return player.getUseValue(card);
			},
			backup(links, player) {
				return {
					audio: "dchuace",
					audioname: ["ol_re_nianshou"],
					viewAs: { name: links[0][2] },
					ai1: card => 7 - get.value(card),
					filterCard: true,
					position: "hs",
					popname: true,
				};
			},
			prompt(links, player) {
				return `将一张手牌当做【${get.translation(links[0][2])}】使用`;
			},
		},
		ai: {
			order: 6,
			result: { player: 1 },
		},
		subSkill: { backup: {} },
	},
	pilitoushiche: {
		trigger: { player: ["useCard", "respond"] },
		forced: true,
		equipSkill: true,
		filter(event, player) {
			return get.type(event.card) === "basic";
		},
		async content(event, trigger, player) {
			if (player === _status.currentPhase) {
				trigger.baseDamage++;
			} else {
				player.draw();
			}
		},
		mod: {
			targetInRange(card, player) {
				if (get.type(card) === "basic" && player === _status.currentPhase) {
					return true;
				}
			},
		},
	},
};

export const translate = {
	dc_liuye: "刘晔",
	dcpoyuan: "破垣",
	dcpoyuan_info: `游戏开始时或回合开始时，若你的装备区内：没有${get.poptip("pilitoushiche")}，则你可以将一张${get.poptip("pilitoushiche")}置入装备区；有${get.poptip("pilitoushiche")}，则你可以弃置一名其他角色至多两张牌。`,
	dchuace: "画策",
	dchuace_info: "出牌阶段限一次。你可以将一张手牌当做上一轮内未被使用过的普通锦囊牌使用。",
	pilitoushiche: "霹雳投石车",
	pilitoushiche_info: "锁定技。①你于回合内使用基本牌无距离限制，且当你于回合内使用基本牌时，你令此牌的牌面数值+1。②当你于回合外使用或打出基本牌时，你摸一张牌。③当此牌离开你的装备区时，销毁之。",
	"#dcpoyuan1": "砲石飞空，坚垣难存。",
	"#dcpoyuan2": "声若霹雳，人马俱摧。",
	"#dchuace1": "筹画所料，无有不中。",
	"#dchuace2": "献策破敌，所谋皆应。",
	"#dc_liuye:die": "功名富贵，到头来，不过黄土一抔……",
};

export const characterTitle = {
	dc_liuye: "佐世之才",
};

export const rank = "c";

export const rarity = "junk";
