import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	feiyi: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["mjshengxi", "fyjianyu"],
	},
};

export const skill = {
	mjshengxi: {
		audio: "shengxi",
		audioname: ["feiyi"],
		trigger: { player: "phaseJieshuBegin" },
		direct: true,
		filter(event, player) {
			return player.hasHistory("useCard") && !player.hasHistory("sourceDamage");
		},
		async content(event, trigger, player) {
			const list = get.zhinangs();
			const { bool, links } = await player
				.chooseButton({
					createDialog: [`###${get.prompt("mjshengxi")}###获得一张智囊或摸一张牌`, [list, "vcard"], [["摸一张牌", "取消"], "tdnodes"]],
					forced: true,
					ai(card) {
						if (card.link[2]) {
							if (!get.cardPile2(cardx => cardx.name === card.link[2])) {
								return 0;
							}
							return (Math.random() + 1.5) * get.value({ name: card.link[2] }, _status.event.player);
						}
						if (card.link === "摸一张牌") {
							return 1;
						}
						return 0;
					},
				})
				.forResult();
			if (!bool || !links?.length || links[0] === "取消") {
				return;
			}
			player.logSkill("mjshengxi");
			if (links[0] === "摸一张牌") {
				await player.draw();
				return;
			}
			const card = get.cardPile2(card => card.name === links[0][2]);
			if (card) {
				await player.gain({
					cards: [card],
					animate: "gain2",
				});
			}
		},
		group: "mjshengxi_zhunbei",
		subfrequent: ["zhunbei"],
		subSkill: {
			zhunbei: {
				audio: "shengxi",
				audioname: ["feiyi"],
				trigger: { player: "phaseZhunbeiBegin" },
				frequent: true,
				prompt2: "从游戏外或牌堆中获得一张【调剂盐梅】",
				async content(event, trigger, player) {
					if (!_status.tiaojiyanmei_suits || _status.tiaojiyanmei_suits.length > 0) {
						if (!lib.inpile.includes("tiaojiyanmei")) {
							lib.inpile.add("tiaojiyanmei");
						}
						if (!_status.tiaojiyanmei_suits) {
							_status.tiaojiyanmei_suits = lib.suit.slice(0);
						}
						await player.gain(game.createCard2("tiaojiyanmei", _status.tiaojiyanmei_suits.randomRemove(), 6), "gain2");
						return;
					}
					const card = get.cardPile2(card => card.name === "tiaojiyanmei");
					if (card) {
						await player.gain({
							cards: [card],
							animate: "gain2",
						});
					}
				},
			},
		},
	},
	mjkuanji: {
		audio: "fyjianyu",
		usable: 1,
		trigger: {
			player: "loseAfter",
			global: "loseAsyncAfter",
		},
		filter(event, player) {
			if (event.type !== "discard") {
				return false;
			}
			const evt = event.getl(player);
			return evt?.cards2?.filterInD("d").length > 0 && game.hasPlayer(current => player !== current);
		},
		async cost(event, trigger, player) {
			const cards = trigger.getl(player).cards2;
			const { links } = await player
				.chooseButton(["宽济：是否将一张牌交给一名其他角色？", cards.filterInD("d")])
				.set("ai", button => {
					const player = get.player();
					if (game.hasPlayer(current => current !== player && get.attitude(player, current) > 0)) {
						return Math.abs(get.value(button.link, "raw")) + 1;
					}
					return -get.value(button.link, "raw");
				})
				.forResult();
			if (!links?.length) {
				return;
			}
			const card = links[0];
			event.card = card;
			const { bool, targets } = await player
				.chooseTarget(`将${get.translation(card)}交给一名其他角色并摸一张牌`, lib.filter.notMe, true)
				.set("ai", target => {
					const evt = _status.event.getParent();
					return get.attitude(evt.player, target) * get.value(evt.card, target) * (target.hasSkillTag("nogain") ? 0.1 : 1);
				})
				.forResult();
			event.result = {
				bool: bool,
				targets: targets,
				cost_data: card,
			};
		},
		async content(event, trigger, player) {
			await event.targets[0].gain(event.cost_data, "gain2");
			await player.draw();
		},
	},
	fyjianyu: {
		initSkill(skill) {
			if (!lib.skill[skill]) {
				lib.skill[skill] = {
					marktext: "喻",
					intro: {
						markcount: () => 1,
						content: "指定另一名有“喻”的角色为目标时，其摸一张牌",
					},
				};
				lib.translate[skill] = "谏喻";
				lib.translate[`${skill}_bg`] = "喻";
			}
		},
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			return game.countPlayer(current => !current.hasMark(`fyjianyu_${player.playerid}`)) > 1;
		},
		round: 1,
		filterTarget(card, player, target) {
			return !target.hasMark(`fyjianyu_${player.playerid}`);
		},
		selectTarget: 2,
		async content(event, trigger, player) {
			const target = event.target;
			const skill = `fyjianyu_${player.playerid}`;
			game.broadcastAll(lib.skill.fyjianyu.initSkill, skill);
			player.addTempSkill("fyjianyu_draw", { player: "phaseBegin" });
			target.addMark(skill, 1);
		},
		ai: {
			order: 0.1,
			result: {
				target(player, target) {
					if (!ui.selected.targets.length) {
						return target === player ? 1 : 0;
					}
					if (get.attitude(player, target) < 0) {
						return -1.6 * (1 + target.countCards("h", card => target.hasValueTarget(card) && get.effect(player, card, target, target) > 0) * Math.sqrt(target.countCards("h")));
					}
					return 0.3 * (1 + target.countCards("h", card => target.hasValueTarget(card) && get.effect(player, card, target, target) > 0) * Math.sqrt(target.countCards("h")));
				},
			},
		},
		subSkill: {
			draw: {
				audio: "fyjianyu",
				charlotte: true,
				trigger: { global: "useCardToPlayer" },
				filter(event, player) {
					if (!event.player.isPhaseUsing()) {
						return false;
					}
					return event.player !== event.target && event.player.hasMark(`fyjianyu_${player.playerid}`) && event.target.hasMark(`fyjianyu_${player.playerid}`) && event.target.isIn();
				},
				forced: true,
				logTarget: "target",
				async content(event, trigger, player) {
					await trigger.target.draw();
				},
				onremove(player) {
					game.countPlayer(current => {
						let num = current.countMark(`fyjianyu_${player.playerid}`);
						if (num) {
							current.removeMark(`fyjianyu_${player.playerid}`);
						}
					});
				},
			},
		},
	},
};

export const translate = {
	feiyi: "手杀费祎",
	feiyi_prefix: "手杀",
	fyjianyu: "谏喻",
	fyjianyu_info: "每轮限一次。出牌阶段，你可选择两名角色，令这些角色获得“喻”直到你的下回合开始。当一名有“喻”的角色A于其出牌阶段内使用牌指定另一名有“喻”的角色B为目标时，你令B摸一张牌。",
	mjshengxi: "生息",
	mjshengxi_info: `准备阶段，你可以获得一张${get.poptip("tiaojiyanmei")}；结束阶段，若你本回合使用过牌且未造成伤害，则你可以获得一张${get.poptip("rule_zhinang")}或摸一张牌。`,
	mjkuanji: "宽济",
	mjkuanji_info: "每回合限一次。当你因弃置而失去牌后，你可令一名其他角色获得其中的一张牌，然后你摸一张牌。",
	"#fyjianyu1": "功以才成，业由才广，弃才不用，非长计也。",
	"#fyjianyu2": "舍此不任而防后患，是备风波而废舟楫也。",
	"#feiyi:die": "臣请告陛下，宦权日盛，必乱社稷也……",
};

export const characterTitle = {
	feiyi: "洞世权相",
};

export const characterIntro = {
	feiyi: "费祎（？～253年2月），字文伟，江夏鄳县（今河南省罗山县）人，三国时期蜀汉名臣，与诸葛亮、蒋琬、董允并称为蜀汉四相。深得诸葛亮器重，屡次出使东吴，孙权、诸葛恪、羊茞等人以辞锋刁难，而费祎据理以答，辞义兼备，始终不为所屈。孙权非常惊异于他的才能，加以礼遇。北伐时为中护军，又转为司马。当时魏延与杨仪不和，经常争论，费祎常为二人谏喻，两相匡护，以尽其用。诸葛亮死后，初为后军师，再为尚书令，官至大将军，封成乡侯。费祎主政时，与姜维北伐的主张相左，执行休养生息的政策，为蜀汉的发展尽心竭力。费祎性格谦恭真诚，颇为廉洁，家无余财。后为魏降将郭循（一作郭脩）行刺身死。葬于今广元市昭化古城城西。",
};

export const rank = "bm";

export const rarity = "junk";
