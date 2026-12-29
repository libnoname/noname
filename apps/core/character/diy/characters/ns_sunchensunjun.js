import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ns_sunchensunjun: {
		sex: "male",
		group: "wu",
		hp: 5,
		skills: ["nsxianhai", "nsxingchu"],
		names: "孙|綝-孙|峻",
	},
};

export const skill = {
	nsxianhai: {
		trigger: { global: "damageSource" },
		filter(event, player) {
			return event.source && event.source != player && event.source.isIn() && event.source == _status.currentPhase && (event.source.getStat("damage") || 0) > (player.getLastStat("damage") || 0) && !player.hasSkill("nsxianhai_round");
		},
		check(event, player) {
			return player.maxHp > 1 && get.attitude(player, event.source) < -4;
		},
		logTarget: "source",
		async content(event, trigger, player) {
			let result;

			// step 0
			player.addTempSkill("nsxianhai_round", "roundStart");
			await player.loseMaxHp();

			const slotSet = new Set();
			for (const slot of [1, 2, 3, 4, 5]) {
				if (trigger.source.hasEnabledSlot(slot)) {
					slotSet.add(slot === 3 || slot === 4 ? "equip3_4" : `equip${slot}`);
				}
			}
			const list = Array.from(slotSet);

			if (list.length) {
				result = await player
					.chooseControl(list)
					.set("prompt", "选择废除" + get.translation(trigger.source) + "的一种装备栏")
					.set("ai", () => {
						const target = _status.event.getTrigger().source;
						if (list.includes("equip6") && target.getEquip("equip3") && target.getEquip("equip4")) {
							return "equip6";
						}
						if (list.includes("equip2") && target.getEquip(2) && get.value(target.getEquip(2), target) > 0) {
							return "equip2";
						}
						if (list.includes("equip5") && target.getEquip(5) && get.value(target.getEquip(5), target) > 0) {
							return "equip5";
						}
						return 0;
					})
					.forResult();

				// step 1
				if (result.control !== "equip3_4") {
					trigger.source.disableEquip(result.control);
				} else {
					trigger.source.disableEquip(3, 4);
				}
			}

			// step 2
			if (player.awakenedSkills.includes("nsxingchu")) {
				const next = game.createEvent("nsxianhai_clear");
				event.next.remove(next);
				event.getParent("phase").after.push(next);
				next.player = player;
				next.setContent(async (event, trigger, player) => {
					player.restoreSkill("nsxingchu");
				});
			}

			// step 3
			if (trigger.source) {
				const hs = trigger.source.getCards("h", "shan");
				if (hs.length) {
					await trigger.source.discard(hs);
				}
			}
		},
	},
	nsxianhai_round: { charlotte: true },
	nsxingchu: {
		trigger: { global: "die" },
		forceDie: true,
		filter(event, player) {
			return player == event.player || player == event.source;
		},
		limited: true,
		skillAnimation: true,
		animationColor: "wood",
		direct: true,
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget(get.prompt2("nsxingchu"))
				.set("ai", function (target) {
					return get.attitude(_status.event.player, target);
				})
				.set("forceDie", true)
				.forResult();
			if (result.bool) {
				const target = result.targets[0];
				player.logSkill("nsxingchu", target);
				player.awakenSkill(event.name);
				const he = trigger.player.getCards("he");
				if (he.length) {
					await target.gain(he, trigger.player, "giveAuto", "bySelf");
				}
				await target.gainMaxHp();
			}
		},
	},
};

export const translate = {
	ns_sunchensunjun: "孙綝孙峻",
	nsxianhai: "险害",
	nsxianhai_info: `每轮限一次，当一名其他角色于回合内造成伤害后，若其此回合内造成过的伤害总和大于你上一回合内造成的伤害总和，则你可以减1点体力上限，令其废除一种装备栏并弃置手牌中所有的【闪】。若${get.poptip("nsxingchu")}已发动，此回合结束后视为该限定技未发动过。`,
	nsxingchu: "兴黜",
	nsxingchu_info: "限定技，当你杀死一名角色/你死亡时，你可以令一名角色获得其/你的所有牌并增加1点体力上限。",
};

export const characterTitle = {
	ns_sunchensunjun: "#gVenusjeu",
};

export const rank = "b";

export const rarity = "epic";
