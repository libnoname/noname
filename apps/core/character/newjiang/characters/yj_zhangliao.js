import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yj_zhangliao: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["weifeng"],
	},
};

export const skill = {
	weifeng: {
		audio: 2,
		trigger: { player: "useCardAfter" },
		forced: true,
		filter(event, player) {
			if (!event.targets?.some(target => target !== player && !target.storage.weifeng2)) {
				return false;
			}
			const evt = event.getParent("phaseUse");
			if (evt?.player !== player) {
				return false;
			}
			if (!get.tag(event.card, "damage")) {
				return false;
			}
			if (!["basic", "trick"].includes(get.type(event.card))) {
				return false;
			}
			return player.getHistory("useCard", ev => ev.getParent("phaseUse") === evt && get.tag(ev.card, "damage") && ["basic", "trick"].includes(get.type(ev.card))).indexOf(event) === 0 && game.hasPlayer(current => current !== player && !current.storage.weifeng2 && event.targets.includes(current));
		},
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget({
					prompt: `威风：请选择一个目标，令其获得一个【惧(${get.translation(trigger.card.name)})】标记`,
					filterTarget(_card, player, target) {
						return player !== target && !target.storage.weifeng2 && _status.event.getTrigger().targets.includes(target);
					},
					forced: true,
					ai(target) {
						return -get.attitude(_status.event.player, target);
					},
				})
				.forResult();
			if (!result.bool || !result.targets?.length) {
				return;
			}
			const target = result.targets[0];
			target.storage.weifeng2 = trigger.card.name;
			player.line(target, "green");
			game.log(target, "获得了一个", `#g【惧(${get.translation(trigger.card.name)})】`, "标记");
			target.markSkill("weifeng2");
			player.addSkill("weifeng3");
		},
	},
	weifeng2: {
		intro: {
			content: "当前“惧”标记名称：$",
			onunmark(storage, player) {
				if (!player.storage.weifeng2) {
					return;
				}
				game.log(player, "移去了一个", `#g【惧(${get.translation(player.storage.weifeng2)})】`, "标记");
				delete player.storage.weifeng2;
			},
		},
		marktext: "惧",
	},
	weifeng3: {
		trigger: {
			global: "damageBegin3",
			player: ["phaseZhunbeiBegin", "dieBegin"],
		},
		forced: true,
		popup: false,
		sourceSkill: "weifeng",
		filter(event, player) {
			if (event.name !== "damage") {
				return true;
			}
			return event.player !== player && typeof event.player.storage.weifeng2 === "string";
		},
		async content(event, trigger, player) {
			if (trigger.name !== "damage") {
				for (const current of game.filterPlayer(current => current.storage.weifeng2)) {
					current.unmarkSkill("weifeng2");
				}
				player.removeSkill("weifeng3");
				return;
			}
			player.logSkill("weifeng", trigger.player);
			let gainEvent;
			if (trigger.card && trigger.card.name === trigger.player.storage.weifeng2) {
				trigger.num++;
			} else if (trigger.player.countGainableCards(player, "he") > 0) {
				gainEvent = player.gainPlayerCard({
					target: trigger.player,
					position: "he",
					forced: true,
				});
			}
			trigger.player.unmarkSkill("weifeng2");
			if (gainEvent) {
				await gainEvent;
			}
		},
	},
};

export const translate = {
	yj_zhangliao: "☆张辽",
	yj_zhangliao_prefix: "☆",
	weifeng: "威风",
	weifeng2: "威风",
	weifeng3: "威风",
	weifeng_info: "锁定技，当你于出牌阶段内使用第一张伤害性基本牌或普通锦囊牌后，你令此牌的一名没有“惧”的其他目标角色获得一枚名称为此牌牌名的“惧”。有“惧”的角色受到伤害时，其移去“惧”，然后若造成伤害的牌名称和“惧”：相同，此伤害+1；不同，你获得该角色的一张牌。准备阶段开始时或你死亡时，你移去场上的所有“惧”。",
	"#weifeng1": "广散惧义，尽泄敌之斗志。",
	"#weifeng2": "哼哼，若尔等惧我，自当卷甲以降！",
	"#yj_zhangliao:die": "惑于女子而尽失战机，庸主误我啊……",
};

export const characterTitle = {
	yj_zhangliao: "蹈锋饮血",
};

export const rank = "c";

export const rarity = "junk";
