import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sb_lvmeng: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["sbkeji", "sbdujiang"],
	},
};

export const skill = {
	//吕蒙
	sbkeji: {
		audio: 2,
		enable: "phaseUse",
		filterCard: true,
		selectCard() {
			const player = _status.event.player;
			const list = player.getStorage("sbkeji_used");
			if (list.includes("discard")) {
				return [0, 0];
			}
			if (list.includes("losehp")) {
				return [1, 1];
			}
			return [0, 1];
		},
		locked: false,
		usable: 2,
		prompt(event) {
			const player = _status.event.player;
			const discard = player.getStorage("sbkeji_used").includes("discard");
			const losehp = player.getStorage("sbkeji_used").includes("losehp");
			const options = [];
			if (!discard) {
				options.push("弃置一张手牌并获得1点护甲");
			}
			if (!losehp) {
				options.push("点击“确定”失去1点体力并获得2点护甲");
			}
			return `出牌阶段${player.storage.sbkeji ? "" : "各"}限一次。你可以${options.join("，或")}`;
		},
		filter(event, player) {
			return (player.getStat("skill").sbkeji || 0) < (player.storage.sbkeji ? 1 : 2);
		},
		check(card) {
			const player = _status.event.player;
			if (player.hp === 1 && player.canSave(player) && player.hujia <= 3) {
				return 0;
			}
			return 6 - get.value(card);
		},
		async content(event, trigger, player) {
			const { cards } = event;
			player.addTempSkill("sbkeji_used", "phaseUseAfter");
			if (cards.length) {
				const changeHujiaEvent = player.changeHujia(1, null, true);
				player.markAuto("sbkeji_used", "discard");
				await changeHujiaEvent;
				return;
			}
			await player.loseHp();
			const changeHujiaEvent = player.changeHujia(2, null, true);
			player.markAuto("sbkeji_used", "losehp");
			await changeHujiaEvent;
		},
		mod: {
			maxHandcard(player, num) {
				return num + player.hujia;
			},
			cardEnabled(card, player) {
				if (player !== _status.event.dying && card.name === "tao") {
					return false;
				}
			},
			cardSavable(card, player) {
				if (player !== _status.event.dying && card.name === "tao") {
					return false;
				}
			},
		},
		ai: {
			order: 1,
			result: {
				player(player, target) {
					if (player.hujia >= 5) {
						return 0;
					}
					if (player.hp === 1 && !player.canSave(player) && !player.hasCard(card => lib.filter.cardDiscardable(card, player, "sbkeji") && get.value(card) < 6, "h")) {
						return 0;
					}
					return 1;
				},
			},
		},
		subSkill: {
			used: { charlotte: true, onremove: true },
		},
	},
	sbdujiang: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		derivation: "sbduojing",
		juexingji: true,
		forced: true,
		skillAnimation: true,
		animationColor: "wood",
		filter(event, player) {
			return player.hujia >= 3;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const addSkillsEvent = player.addSkills("sbduojing");
			player.storage.sbkeji = true;
			await addSkillsEvent;
		},
		ai: {
			combo: "sbkeji",
		},
	},
	sbduojing: {
		audio: 2,
		trigger: { player: "useCardToPlayer" },
		filter(event, player) {
			return player.hujia > 0 && event.card.name === "sha";
		},
		check(event, player) {
			return (
				(get.attitude(player, event.target) <= 0 && event.target.countGainableCards(player, "h") > 0) ||
				(player.getCardUsable("sha") === 0 &&
					player.countCards("hs", card => {
						if (get.name(card) !== "sha") {
							return false;
						}
						return player.hasValueTarget(card, true, true);
					}) > 0)
			);
		},
		logTarget: "target",
		async content(event, trigger, player) {
			await player.changeHujia(-1);
			trigger.card.storage ??= {};
			trigger.card.storage.sbduojing = true;
			const { target } = trigger;
			if (target.countGainableCards(player, "h") > 0) {
				await player.gainPlayerCard({ target, position: "h", forced: true });
			}
			player.addTempSkill("sbduojing_add", "phaseUseAfter");
			player.addMark("sbduojing_add", 1, false);
		},
		subSkill: {
			add: {
				charlotte: true,
				marktext: "夺",
				onremove: true,
				intro: { content: "本阶段使用杀次数上限+$" },
				mod: {
					cardUsable(card, player, num) {
						if (card.name === "sha") {
							return num + player.countMark("sbduojing_add");
						}
					},
				},
			},
		},
		ai: {
			unequip: true,
			unequip_ai: true,
			skillTagFilter(player, tag, arg) {
				if (tag === "unequip" && !arg?.card?.storage?.sbduojing) {
					return false;
				}
				if (tag === "unequip_ai" && (!arg || arg.name !== "sha" || player.hujia <= 0)) {
					return false;
				}
			},
		},
	},
};

export const translate = {
	sb_lvmeng_prefix: "谋",
	sb_lvmeng: "谋吕蒙",
	sbkeji: "克己",
	sbkeji_info: "①出牌阶段各限一次。你可以选择一项：1.弃置一张手牌，然后获得1点护甲；2.失去1点体力，然后获得2点护甲。②你的手牌上限+X（X为你的护甲数）。③若你不为正在结算濒死流程的角色，你不能使用【桃】。",
	sbdujiang: "渡江",
	sbdujiang_info: `觉醒技，准备阶段，若你的护甲数不少于3，你获得${get.poptip("sbduojing")}，修改〖克己①〗为“出牌阶段限一次”。`,
	sbduojing: "夺荆",
	sbduojing_info: "当你使用【杀】指定目标时，你可以失去1点护甲。然后令此【杀】无视防具，你获得目标角色一张手牌，本回合使用【杀】的次数上限+1。",
	"#sbkeji1": "事事克己，步步虚心！",
	"#sbkeji2": "勤学潜习，始觉自新！",
	"#sbdujiang1": "大军渡江，昼夜驰上！",
	"#sbdujiang2": "白衣摇橹，昼夜兼行！",
	"#sb_lvmeng:die": "义封胆略过人，主公可任之……",
	"#sbduojing1": "快舟轻甲，速袭其后！",
	"#sbduojing2": "复取荆州，尽在掌握！",
};

export const dynamicTranslate = {
	sbkeji(player) {
		return "①出牌阶段" + (player.storage.sbkeji ? "" : "各") + "限一次。你可以选择一项：1.弃置一张手牌，然后获得1点护甲；2.失去1点体力，然后获得2点护甲。②你的手牌上限+X（X为你的护甲数）。③若你不为正在结算濒死流程的角色，你不能使用【桃】。";
	},
};

export const characterTitle = {
	sb_lvmeng: "苍江一笠",
};

export const rank = "a";

export const rarity = "legend";
