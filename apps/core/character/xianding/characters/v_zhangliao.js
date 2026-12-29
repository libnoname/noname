import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	v_zhangliao: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["dcyuxi", "dcporong"],
	},
};

export const skill = {
	//威张辽
	dcyuxi: {
		audio: 2,
		trigger: {
			source: "damageBegin3",
			player: "damageBegin4",
		},
		frequent: true,
		async content(event, trigger, player) {
			player.addSkill(`${event.name}_effect`);
			await player.draw({ gaintag: [event.name] });
		},
		subSkill: {
			effect: {
				inherit: "nocount",
				filter(event, player) {
					return (
						event.addCount !== false &&
						player.hasHistory("lose", evt => {
							return (evt.relatedEvent || evt.getParent()) === event && evt.hs.length && Object.values(evt.gaintag_map).flat().includes("dcyuxi");
						})
					);
				},
				mod: {
					cardUsable(card) {
						if (get.number(card) === "unsure" || card.cards?.some(card => card.hasGaintag("dcyuxi"))) {
							return Infinity;
						}
					},
				},
			},
		},
	},
	dcporong: {
		audio: 2,
		comboSkill: true,
		mod: {
			aiOrder(player, card, num) {
				if (typeof card === "object") {
					const evt = lib.skill.dcjianying.getLastUsed(player);
					if (evt?.card && get.is.damageCard(evt.card) && !evt.dcporong && get.name(card, player) === "sha") {
						return num + 10;
					}
				}
			},
		},
		trigger: { player: "useCard" },
		filter(event, player) {
			if (event.card.name !== "sha") {
				return false;
			}
			const evt = lib.skill.dcjianying.getLastUsed(player, event);
			if (!evt || !evt.card || evt.dcporong) {
				return false;
			}
			return get.is.damageCard(evt.card);
		},
		locked: false,
		logTarget(event, player) {
			return event.targets.sortBySeat();
		},
		check(event, player) {
			if (event.targets.reduce((sum, target) => sum + get.effect(target, event.card, player, player), 0) > 0) {
				return true;
			}
			const targets = event.targets.map(target => [target, target.getNext(), target.getPrevious()].filter(current => current !== player && current.countGainableCards(player, "h"))).flat();
			return targets.reduce((sum, target) => sum + get.effect(target, { name: "shunshou_copy2" }, player, player), 0) > 0;
		},
		async content(event, trigger, player) {
			const { targets, name } = event;
			trigger.set(name, true);
			//game.log(trigger.card, "不可被响应");
			//trigger.directHit.addArray(game.filterPlayer());
			for (const target of targets) {
				const targetsx = [target, target.getNext(), target.getPrevious()].filter(current => current !== player && current.countGainableCards(player, "h")).sortBySeat();
				if (targetsx.length) {
					await player.gainMultiple(targetsx);
				}
			}
			trigger.effectCount++;
		},
		init(player, skill) {
			player.addSkill(`${skill}_mark`);
		},
		onremove(player, skill) {
			player.removeSkill(`${skill}_mark`);
		},
		ai: {
			directHit_ai: true,
			skillTagFilter(player, tag, arg) {
				if (!arg?.card || get.name(arg.card) !== "sha") {
					return;
				}
				const evt = lib.skill.dcjianying.getLastUsed(player);
				return evt?.card && get.is.damageCard(evt.card) && !evt.dcporong;
			},
		},
		subSkill: {
			mark: {
				init(player, skill) {
					const evt = lib.skill.dcjianying.getLastUsed(player);
					if (evt?.card && get.is.damageCard(evt.card) && !evt.dcporong) {
						player.addTip(skill, "破戎 可连击");
					}
				},
				onremove(player, skill) {
					player.removeTip(skill);
				},
				charlotte: true,
				trigger: { player: ["useCard1", "useCardAfter"] },
				forced: true,
				popup: false,
				firstDo: true,
				async content(event, trigger, player) {
					if (event.triggername === "useCard1") {
						if (get.is.damageCard(trigger.card)) {
							player.addTip(event.name, "破戎 可连击");
						} else {
							player.removeTip(event.name);
						}
					} else if (trigger.dcporong) {
						player.removeTip(event.name);
					}
				},
			},
		},
	},
};

export const translate = {
	v_zhangliao: "威张辽",
	v_zhangliao_prefix: "威",
	dcyuxi: "驭袭",
	dcyuxi_info: "当你造成或受到伤害时，你可以摸一张牌。你使用以此法获得的牌无次数限制。",
	dcporong: "破戎",
	dcporong_info: "连招技（伤害牌 + 【杀】），你可以获得目标角色与其相邻角色的各一张手牌，且此牌额外结算一次。",
	"#dcyuxi1": "任他千军来，我只一枪去！",
	"#dcyuxi2": "长枪雪恨，斩尽胡马！",
	"#dcporong1": "胡未灭，家何为！",
	"#dcporong2": "诸君且听，这雁门虎啸！",
	"#v_zhangliao:die": "血染战袍，虽死犹荣，此心无憾。",
};

export const characterTitle = {
	v_zhangliao: "威锐镇西风",
};

export const rank = "bp";

export const rarity = "rare";
