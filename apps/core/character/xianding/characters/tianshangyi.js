import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tianshangyi: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["dcposuo", "dcxiaoren"],
	},
};

export const skill = {
	//田尚衣
	dcposuo: {
		onChooseToUse(event) {
			if (!game.online && !event.dcposuo_cards) {
				const player = event.player;
				const evtx = event.getParent("phaseUse");
				let suits = lib.suit.slice(0).reverse();
				suits = suits.filter(suit => !player.getStorage("dcposuo_suits").includes(suit) && player.countCards("hs", card => get.suit(card, player) === suit));
				if (
					!suits.length ||
					player.getHistory("sourceDamage", evt => {
						return evt.player !== player && evt.getParent("phaseUse") === evtx;
					}).length
				) {
					event.set("dcposuo_cards", undefined);
				} else {
					const list = [];
					const cards = Array.from(ui.cardPile.childNodes);
					cards.addArray(Array.from(ui.discardPile.childNodes));
					game.countPlayer(current => cards.addArray(current.getCards("hejxs")));
					for (const name of lib.inpile) {
						if (!get.tag({ name: name }, "damage") || get.type(new lib.element.VCard({ name: name })) === "delay") {
							continue;
						}
						let same = cards.filter(card => get.name(card, false) === name && !get.natureList(card, false).length);
						if (same.length) {
							for (const suit of suits) {
								if (same.some(card => get.suit(card, false) === suit)) {
									list.push([suit, "", name, undefined, suit]);
								}
							}
						}
						for (const nature of lib.inpile_nature) {
							same = cards.filter(card => get.name(card, false) === name && get.is.sameNature(get.natureList(card, false), nature));
							if (same.length) {
								for (const suit of suits) {
									if (same.some(card => get.suit(card, false) === suit)) {
										list.push([suit, "", name, nature, suit]);
									}
								}
							}
						}
					}
					event.set("dcposuo_cards", list);
				}
			}
		},
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			return event.dcposuo_cards && event.dcposuo_cards.length;
		},
		chooseButton: {
			dialog(event, player) {
				return ui.create.dialog("婆娑", [event.dcposuo_cards, "vcard"], "hidden");
			},
			check(button) {
				const player = _status.event.player;
				return player.getUseValue({ name: button.link[2], nature: button.link[3] });
			},
			backup(links, player) {
				return {
					suit: links[0][4],
					filterCard(card, player) {
						return get.suit(card, player) === lib.skill.dcposuo_backup.suit;
					},
					viewAs: {
						name: links[0][2],
						nature: links[0][3],
					},
					check(card) {
						return 6.5 - get.value(card);
					},
					log: false,
					async precontent(event, trigger, player) {
						player.logSkill("dcposuo");
						player.addTempSkill("dcposuo_suits", "phaseUseAfter");
						player.markAuto("dcposuo_suits", [get.suit(event.result.cards[0])]);
					},
				};
			},
			prompt(links, player) {
				const suit = links[0][4];
				const name = links[0][2];
				const nature = links[0][3];
				return `将一张${get.translation(suit)}牌当作${get.translation(nature) || ""}${get.translation(name)}使用`;
			},
		},
		ai: {
			order: 10,
			result: { player: 1 },
		},
		subSkill: {
			suits: {
				charlotte: true,
				onremove: true,
			},
		},
	},
	dcxiaoren: {
		audio: 2,
		trigger: { source: "damageSource" },
		usable: 1,
		check: (event, player) => {
			const rev = game.countPlayer(i => i.isDamaged() && get.attitude(_status.event.player, i) > 0);
			if (!event.player.isIn() || game.countPlayer() < 2) {
				return rev;
			}
			if (get.damageEffect(event.player.getPrevious(), player, _status.event.player) > -rev) {
				return true;
			}
			return get.damageEffect(event.player.getNext(), player, _status.event.player) > -rev;
		},
		async content(event, trigger, player) {
			player.addTempSkill("dcxiaoren_dying");
			let currentTarget = trigger.player;
			let frequent = false;
			while (true) {
				const judgeResult = await player.judge().forResult();
				if (judgeResult.color === "red") {
					const result = await player
						.chooseTarget({
							prompt: "绡刃：是否令一名角色回复1点体力（若回满则额外摸一张牌）？",
							ai: target => {
								const recoverEffect = get.recoverEffect(target, player, player);
								if (target.getDamagedHp() <= 1) {
									return recoverEffect + get.effect(target, { name: "draw" }, target, player);
								}
								return recoverEffect;
							},
						})
						.forResult();
					if (!result?.bool || !result.targets?.length) {
						break;
					}
					const recoverTarget = result.targets[0];
					player.line(recoverTarget);
					await recoverTarget.recover();
					if (recoverTarget.isHealthy()) {
						await recoverTarget.draw();
					}
					break;
				}
				if (judgeResult.color !== "black" || game.countPlayer() < 2) {
					break;
				}
				const targets = [...new Set([currentTarget.getPrevious(), currentTarget.getNext()])];
				let damageTarget = targets[0];
				if (targets.length > 1) {
					const result = await player
						.chooseTarget({
							prompt: "绡刃：对其中一名角色造成1点伤害",
							filterTarget: (_card, _player, target) => get.event().targets.includes(target),
							forced: true,
							ai: target => get.damageEffect(target, player, player),
						})
						.set("targets", targets)
						.forResult();
					if (!result?.bool || !result.targets?.length) {
						break;
					}
					damageTarget = result.targets[0];
				}
				if (!damageTarget) {
					break;
				}
				currentTarget = damageTarget;
				player.line(damageTarget);
				await damageTarget.damage({ nocard: true });
				if (player.storage.dcxiaoren_dying || get.is.blocked(event.name, player)) {
					break;
				}
				if (frequent) {
					continue;
				}
				const shouldContinue = lib.skill.dcxiaoren.check({ player: damageTarget }, player);
				const result = await player
					.chooseBool({
						prompt: "绡刃：是否再次进行判定并执行对应效果直到未能执行此项或有角色进入濒死状态？",
						ai: () => get.event().shouldContinue,
					})
					.set("shouldContinue", shouldContinue)
					.forResult();
				if (!result?.bool) {
					break;
				}
				frequent = true;
			}
			player.removeSkill("dcxiaoren_dying");
		},
		subSkill: {
			dying: {
				init: player => {
					delete player.storage.dcxiaoren_dying;
				},
				onremove: player => {
					delete player.storage.dcxiaoren_dying;
				},
				trigger: { global: "dying" },
				forced: true,
				popup: false,
				charlotte: true,
				async content(event, trigger, player) {
					player.storage.dcxiaoren_dying = true;
				},
			},
		},
	},
};

export const translate = {
	tianshangyi: "田尚衣",
	dcposuo: "婆娑",
	dcposuo_info: "出牌阶段，若你本阶段未对其他角色造成过伤害，则你可以将一张你本阶段未以此法使用过的花色的手牌当作任意一张存在于游戏的同花色伤害牌使用。",
	dcxiaoren: "绡刃",
	dcxiaoren_info: "每回合限一次，当你造成伤害后，你可以进行判定，若结果为：红色，你可以令一名角色回复1点体力，然后若其满体力，其摸一张牌；黑色，你对受伤角色的上家或下家造成1点伤害，然后你可以重复此流程直到未能执行此项或有角色进入濒死状态。",
	"#dcposuo1": "绯纱婆娑起，佳人笑靥红。",
	"#dcposuo2": "红烛映俏影，一舞影斑斓。",
	"#dcxiaoren1": "红绡举腕重，明眸最溺人。",
	"#dcxiaoren2": "飘然回雪轻，言然游龙惊。",
	"#tianshangyi:die": "红梅待百花，魏宫无春风……",
};

export const characterTitle = {
	tianshangyi: "婀娜盈珠袖",
};

export const characterIntro = {
	tianshangyi: "田尚衣，一作陈尚衣，魏文帝曹丕宫中著名宫人。能歌善舞，一时冠绝于世，私以为比之汉宫飞燕也不遑多让。",
};

export const rank = "am";

export const rarity = "rare";
