import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	lord_goblin: {
		sex: "male",
		group: "devil",
		hp: 6,
		skills: ["goblin_yibao", "goblin_rulin", "goblin_kuangbao", "goblin_feisheng"],
		names: "null|null",
	},
};

export const skill = {
	//KiraKira⭐DokiDoki
	//哥布林
	goblin_yibao: {
		forced: true,
		trigger: {
			player: "damageEnd",
			source: "damageSource",
		},
		filter(event, player) {
			return event.player?.isIn();
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const target = event.targets[0];
			await target.draw(3);
			if (trigger.source !== player) {
				return;
			}
			let list = [];
			for (let i = 1; i <= 5; i++) {
				const slot = `equip${i}`;
				if (target.hasEnabledSlot(slot)) {
					list.push(slot);
				}
			}
			if (get.is.mountCombined()) {
				if (list.includes("equip3") || list.includes("equip4")) {
					list.push("equip3_4");
				}
				list.remove("equip3", "equip4");
			}
			if (list.length) {
				const slot = list.randomGet();
				if (slot === "equip3_4") {
					await target.disableEquip(["equip3", "equip4"]);
				} else {
					await target.disableEquip([slot]);
				}
			}
			const num = Math.min(2, target.countGainableCards(player, "h"));
			if (num > 0 && target != player) {
				await player.gainPlayerCard(target, "h", num, "visible");
			}
		},
	},
	goblin_rulin: {
		forced: true,
		trigger: {
			source: "damageBegin4",
		},
		filter(event, player) {
			return event.num >= event.player.hp;
		},
		async content(event, trigger, player) {
			const num = trigger.num;
			trigger.cancel();
			await trigger.player.loseMaxHp();
			await player.gainMaxHp();
			await player.recover(num);
		},
	},
	goblin_kuangbao: {
		forced: true,
		trigger: {
			player: "damageBegin3",
			source: "damageBegin1",
		},
		filter(event, player) {
			if ([event.source, event.player].some(current => !current?.isIn())) {
				return false;
			}
			return event.source.countCards("h") > event.player.countCards("h");
		},
		async content(event, trigger, player) {
			trigger.num++;
			if (trigger.card) {
				const evt = trigger.getParent(evtx => evtx.name == "useCard" && evtx.card == trigger.card, true);
				if (evt && evt.addCount !== false) {
					evt.addCount = false;
					const stat = evt.player.getStat("card"),
						name = evt.card.name;
					if (typeof stat[name] == "number") {
						stat[name]--;
					}
				}
			}
		},
	},
	goblin_feisheng: {
		forced: true,
		trigger: {
			global: "phaseEnd",
		},
		filter(event, player) {
			let num = 0;
			player.getHistory("damage", evt => {
				num += evt.num;
			});
			return num > 1;
		},
		async content(event, trigger, player) {
			await player.loseMaxHp(2);
			player.insertPhase();
		},
	},
};

export const translate = {
	lord_goblin: "领主哥布林",
	lord_goblin_prefix: "领主",
	goblin_yibao: "疑暴",
	goblin_yibao_info: "锁定技，你造成或受到伤害后，令受伤角色摸三张牌；若你为伤害来源，随机废除受伤角色的一个装备栏，然后观看其手牌并获得其中两张牌。",
	goblin_rulin: "如麟",
	goblin_rulin_info: "锁定技，你对一名角色造成伤害时，若此伤害值不小于其体力值，防止之并减少其1点体力上限，然后你增加1点体力上限并回复1点体力。",
	goblin_kuangbao: "狂暴",
	goblin_kuangbao_info: "锁定技，你造成或受到伤害时，若伤害来源手牌数大于受伤角色此伤害+1，令造成伤害的牌不计入使用次数。",
	goblin_feisheng: "飞升",
	goblin_feisheng_info: "锁定技，一名角色的回合结束时，若你本回合受到了至少2点伤害，你减少2点体力上限并执行一个额外回合。",
};

export const characterTitle = {
	lord_goblin: "疑暴如麟",
};

export const characterIntro = {
	lord_goblin: "领主哥布林（哥布林大王），哥布林族的最高统治者，拥有无上的权威。通常从普通哥布林聚落中进化而来，个体体型较大，身体力量较强，使用更为强大的武器，还有一定领袖能力。",
};

export const rank = "s";

export const rarity = "legend";
