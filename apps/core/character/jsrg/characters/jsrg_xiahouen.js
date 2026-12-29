import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_xiahouen: {
		sex: "male",
		group: "wei",
		hp: 4,
		names: "夏侯|恩",
		skills: ["jsrghujian", "jsrgshili"],
		img: "image/character/tw_xiahouen.jpg",
		dieAudios: ["tw_xiahouen"],
	},
};

export const skill = {
	//夏侯恩
	jsrghujian: {
		audio: "twfujian",
		trigger: {
			global: "phaseEnd",
		},
		filter(event, player) {
			if (!Array.from(ui.discardPile.childNodes).some(i => i.name == "chixueqingfeng")) {
				return false;
			}
			return game.hasGlobalHistory("everything", evt => ["useCard", "respond"].includes(evt.name) && evt.player.isIn());
		},
		popup: false,
		forced: true,
		locked: false,
		group: "jsrghujian_begin",
		async content(event, trigger, player) {
			const cards = Array.from(ui.discardPile.childNodes).filter(i => i.name == "chixueqingfeng");
			if (!cards.length) {
				return;
			}
			const history = _status.globalHistory;
			let target = null;
			for (let i = history.length - 1; i >= 0 && !target; i--) {
				const evts = history[i]["everything"];
				for (let j = evts.length - 1; j >= 0; j--) {
					const evt = evts[j];
					if (!["useCard", "respond"].includes(evt.name)) {
						continue;
					}
					target = evt.player;
					break;
				}
			}
			if (!target || !target.isIn()) {
				return;
			}

			const result = await target
				.chooseBool({
					prompt: `是否响应${get.translation(player)}的【护剑】？`,
					prompt2: "获得弃牌堆里的【赤血青锋】。",
				})
				.forResult();
			// step 1
			if (result.bool) {
				player.logSkill("jsrghujian");
				player.line(target);
				await target.gain({
					cards,
					animate: "gain2",
				});
			}
		},
		subSkill: {
			begin: {
				audio: "twfujian",
				trigger: {
					global: "phaseBefore",
					player: "enterGame",
				},
				forced: true,
				locked: false,
				filter(event, player) {
					return event.name != "phase" || game.phaseNumber == 0;
				},
				async content(event, trigger, player) {
					await player.gain({
						cards: [game.createCard2("chixueqingfeng", "spade", 6)],
						animate: "gain2",
					});
				},
			},
		},
	},
	jsrgshili: {
		audio: "twjianwei",
		enable: "phaseUse",
		usable: 1,
		viewAs: {
			name: "juedou",
		},
		filterCard: { type: "equip" },
		position: "hs",
		viewAsFilter(player) {
			return player.hasCard({ type: "equip" }, "hs");
		},
		check(card) {
			return (get.name(card, false) == "chixueqingfeng" ? 20 : 12) - _status.event.player.getUseValue(card);
		},
		ai: {
			order: 0.001,
		},
	},
};

export const translate = {
	jsrg_xiahouen: "转夏侯恩",
	jsrg_xiahouen_prefix: "转",
	jsrghujian: "护剑",
	jsrghujian_info: "①游戏开始时，你从游戏外获得一张【赤血青锋】。②一名角色的回合结束时，此回合最后一名使用或打出牌的角色可以获得弃牌堆中的【赤血青锋】。",
	jsrgshili: "恃力",
	jsrgshili_info: "出牌阶段限一次。你可以将一张手牌中的装备牌当【决斗】使用。",
};

export const characterTitle = {
	jsrg_xiahouen: "背剑之将",
};

export const rank = "c";

export const rarity = "rare";
