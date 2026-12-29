import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sb_caocao: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["sbjianxiong", "sbqingzheng", "sbhujia"],
		isZhugong: true,
	},
};

export const skill = {
	//曹操
	sbjianxiong: {
		audio: 2,
		trigger: { player: "damageEnd" },
		frequent: true,
		group: "sbjianxiong_mark",
		filter(event, player) {
			return (get.itemtype(event.cards) === "cards" && event.cards.some(i => get.position(i, true) === "o")) || 3 - player.countMark("sbjianxiong") > 0;
		},
		prompt2(event, player) {
			const gain = get.itemtype(event.cards) === "cards" && event.cards.some(i => get.position(i, true) === "o");
			const draw = 3 - player.countMark("sbjianxiong");
			let str = "";
			if (gain) {
				str += `获得${get.translation(event.cards)}`;
			}
			if (gain && draw > 0) {
				str += "并";
			}
			if (draw > 0) {
				str += `摸${get.cnNumber(3 - player.countMark("sbjianxiong"))}张牌`;
			}
			if (player.countMark("sbjianxiong")) {
				str += "，然后可以弃1枚“治世”";
			}
			return str;
		},
		async content(event, trigger, player) {
			const { cards } = trigger;
			if (get.itemtype(cards) === "cards" && cards.someInD()) {
				await player.gain({ cards: cards.filterInD(), animate: "gain2" });
			}
			const num = player.countMark(event.name);
			if (3 - num > 0) {
				await player.draw({ num: 3 - num, nodelay: true });
			}
			if (num) {
				const result = await player
					.chooseBool({ prompt: "奸雄：是否弃1枚“治世”？" })
					.set("ai", () => {
						const player = _status.event.player;
						const current = _status.currentPhase;
						if (get.distance(current, player, "absolute") > 3 && player.hp <= 2) {
							return true;
						}
						return false;
					})
					.forResult();
				if (result.bool) {
					player.removeMark(event.name, 1);
				}
			}
		},
		ai: {
			maixie: true,
			maixie_hp: true,
			effect: {
				target(card, player, target) {
					if (player.hasSkillTag("jueqing", false, target)) {
						return [1, -1];
					}
					if (get.tag(card, "damage") && player !== target) {
						let cards = card.cards;
						const evt = _status.event;
						if (evt.player === target && card.name === "damage" && evt.getParent().type === "card") {
							cards = evt.getParent().cards.filterInD();
						}
						if (target.hp <= 1) {
							return;
						}
						if (get.itemtype(cards) !== "cards") {
							return;
						}
						for (const i of cards) {
							if (get.name(i, target) === "tao") {
								return [1, 4.5];
							}
						}
						if (get.value(cards, target) >= 7 + target.getDamagedHp()) {
							return [1, 2];
						}
						return [1, 0.55 + 0.05 * Math.max(0, 1 - target.countMark("sbjianxiong"))];
					}
				},
			},
		},
		marktext: "治",
		intro: {
			name: "治世",
			name2: "治世",
			content: "mark",
		},
		subSkill: {
			mark: {
				audio: "sbjianxiong",
				trigger: { global: "phaseBefore", player: "enterGame" },
				forced: true,
				filter(event, player) {
					return event.name !== "phase" || game.phaseNumber === 0;
				},
				async content(event, trigger, player) {
					const map = {};
					const list = [];
					for (let i = 1; i <= 2; i++) {
						const cn = get.cnNumber(i, true);
						map[cn] = i;
						list.push(cn);
					}
					list.push("cancel2");
					const result = await player
						.chooseControl({ controls: list, ai: () => get.cnNumber(2, true) })
						.set("prompt", "奸雄：获得任意枚“治世”标记")
						.forResult();
					if (result.control !== "cancel2") {
						player.addMark("sbjianxiong", map[result.control]);
					}
				},
			},
		},
	},
	sbqingzheng: {
		audio: 2,
		inherit: "mbcmqingzheng",
		persevereSkill: false,
		ai: { combo: "sbjianxiong" },
	},
	sbhujia: {
		audio: 2,
		trigger: { player: "damageBegin4" },
		zhuSkill: true,
		direct: true,
		filter(event, player) {
			return !player.hasSkill("sbhujia_used") && game.hasPlayer(current => current !== player && current.group === "wei" && player.hasZhuSkill("sbhujia", current));
		},
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget({
					prompt: get.prompt("sbhujia"),
					prompt2: `将${get.translation(trigger.source)}即将对你造成的${trigger.num}点伤害转移给一名其他魏势力角色`,
					filterTarget: (card, player, target) => target !== player && target.group === "wei" && player.hasZhuSkill("sbhujia", target),
					ai: target => {
						const player = _status.event.player;
						const evt = _status.event.getTrigger();
						return get.damageEffect(target, evt.source, player, evt.nature) - _status.event.eff;
					},
				})
				.set("eff", get.damageEffect(player, trigger.source, player, trigger.nature))
				.forResult();
			if (!result.bool) {
				return;
			}
			const target = result.targets[0];
			player.logSkill("sbhujia", target);
			player.addTempSkill("sbhujia_used", "roundStart");
			trigger.cancel();
			if (trigger.source) {
				await target.damage({
					source: trigger.source,
					nature: trigger.nature,
					num: trigger.num,
					card: trigger.card,
					cards: trigger.cards,
				});
				return;
			}
			await target.damage({
				nosource: true,
				nature: trigger.nature,
				num: trigger.num,
				card: trigger.card,
				cards: trigger.cards,
			});
		},
		ai: {
			maixie_defend: true,
			effect: {
				target(card, player, target) {
					if (player.hasSkillTag("jueqing", false, target)) {
						return;
					}
					if (get.tag(card, "damage") && !target.hasSkill("sbhujia_used") && game.hasPlayer(current => current !== target && current.group === "wei" && target.hasZhuSkill("sbhujia", current))) {
						return 0.8;
					}
				},
			},
			threaten(player, target) {
				if (target.countCards("h") === 0) {
					return 2;
				}
			},
		},
		subSkill: {
			used: { charlotte: true },
		},
	},
};

export const translate = {
	sb_caocao_prefix: "谋",
	sb_caocao: "谋曹操",
	sbjianxiong: "奸雄",
	sbjianxiong_info: "①游戏开始时，你可获得至多2枚“治世”标记。②当你受到伤害后，你可获得伤害牌，摸3-X张牌（X为“治世”数），然后你可弃1枚“治世”。",
	sbqingzheng: "清正",
	sbqingzheng_info: `出牌阶段开始时，你可以弃置3-X种花色的所有手牌（X为“治世”数），并观看一名有手牌的其他角色的手牌，你弃置其中一种花色的所有牌。若其被弃置的牌数小于你以此法弃置的牌数，你对其造成1点伤害。然后若X小于2且你拥有技能${get.poptip("sbjianxiong")}，你可以获得1枚“治世”。`,
	sbhujia: "护驾",
	sbhujia_info: "主公技，每轮限一次。当你受到伤害时，你可以将此伤害转移给一名其他魏势力角色。",
	"#sbjianxiong1": "古今英雄盛世，尽赴沧海东流。",
	"#sbjianxiong2": "骖六龙行御九州，行四海路下八邦！",
	"#sbqingzheng1": "立威行严法，肃佞正国纲！",
	"#sbqingzheng2": "悬杖分五色，治法扬清名。",
	"#sbhujia1": "虎贲三千，堪当敌万余！",
	"#sbhujia2": "壮士八百，足护卫吾身！",
	"#sb_caocao:die": "狐死归首丘，故乡安可忘……",
};

export const characterTitle = {
	sb_caocao: "魏武大帝",
};

export const rank = "b";

export const rarity = "rare";
