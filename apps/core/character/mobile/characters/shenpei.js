import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	shenpei: {
		sex: "male",
		group: "qun",
		hp: 2,
		maxHp: 3,
		skills: ["shouye", "liezhi"],
	},
};

export const skill = {
	shouye: {
		audio: 2,
		trigger: { target: "useCardToTargeted" },
		filter(event, player) {
			return event.player != player && event.targets.length == 1;
		},
		check(event, player) {
			if (event.player == game.me || event.player.isOnline()) {
				return get.attitude(player, event.player) < 0;
			}
			return get.effect(player, event.card, event.player, player) < 0;
		},
		usable: 1,
		logTarget: "player",
		async content(event, trigger, player) {
			const result = await player.chooseToDuiben(trigger.player).forResult();
			if (result?.bool) {
				player.addTempSkill(event.name + "_after");
				player.markAuto(event.name + "_after", [trigger.getParent()]);
				trigger.getParent().excluded.add(player);
			}
		},
		subSkill: {
			after: {
				charlotte: true,
				onremove: true,
				trigger: { global: "cardsDiscardEnd" },
				filter(event, player) {
					if (!event.cards.filterInD("d").length) return false;
					const evt = event.getParent();
					if (evt.name != "orderingDiscard") return false;
					const evtx = evt.relatedEvent || evt.getParent();
					return evtx.player.hasHistory("useCard", evtxx => {
						return evtx.getParent() == (evtxx.relatedEvent || evtxx.getParent()) && player.getStorage("shouye_after").includes(evtxx);
					});
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					const evt = trigger.getParent();
					const evtx = evt.relatedEvent || evt.getParent();
					player.unmarkAuto(event.name, [evtx]);
					if (!player.getStorage(event.name).length) {
						player.removeSkill(event.name);
					}
					const cards = trigger.cards.filterInD("d");
					if (cards.length) {
						await player.gain(cards, "gain2", "log");
					}
				},
			},
		},
	},
	liezhi: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return game.hasPlayer(current => current != player && current.hasDiscardableCards(player, "hej"));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt(event.skill), "弃置至多两名其他角色区域内的各一张牌", [1, 2], (card, player, target) => {
					return target != player && target.hasDiscardableCards(player, "hej");
				})
				.set("ai", target => {
					const player = _status.event.player;
					return get.effect(target, { name: "guohe_copy" }, player, player);
				})
				.forResult();
		},
		logAudio: () => 1,
		async content(event, trigger, player) {
			for (const target of event.targets.sortBySeat()) {
				await player.discardPlayerCard(target, "hej", true);
			}
		},
		group: "liezhi_damage",
		subSkill: {
			damage: {
				audio: "liezhi",
				trigger: { player: "damage" },
				forced: true,
				locked: false,
				logAudio: () => "liezhi2.mp3",
				async content(event, trigger, player) {
					player.tempBanSkill("liezhi", { player: "phaseJieshuBegin" });
				},
			},
		},
	},
};

export const translate = {
	shenpei: "审配",
	shouye: "守邺",
	shouye_info: "每回合限一次。当你成为其他角色使用牌的唯一目标后，你可以与其进行【对策】。若你赢，则此牌对你无效，且你于此牌进入弃牌堆时获得其对应的所有实体牌。",
	liezhi: "烈直",
	liezhi_info: "准备阶段，你可以依次弃置至多两名其他角色区域内的各一张牌。当你受到伤害时，此技能失效直至你的下个结束阶段。",
	"#shouye1": "敌军攻势渐怠，还望诸位依策坚守。",
	"#shouye2": "袁幽州不日便至，当行策建功以报之。",
	"#liezhi1": "只恨箭支太少，不能射杀汝等！",
	"#liezhi2": "身陨事小，秉节事大。",
	"#shenpei:die": "吾君在北，但求面北而亡！",
};

export const characterTitle = {
	shenpei: "正南义北",
};

export const characterIntro = {
	shenpei: "审配（？－204年），字正南，魏郡阴安（今河北清丰北）人。为人正直， 袁绍领冀州，审配被委以腹心之任，并总幕府。河北平定，袁绍以审配、逢纪统军事，审配恃其强盛，力主与曹操决战。曾率领弓弩手大破曹军于官渡。官渡战败，审配二子被俘，反因此受谮见疑，幸得逢纪力保。袁绍病死，审配等矫诏立袁尚为嗣，导致兄弟相争，被曹操各个击破。曹操围邺，审配死守数月，终城破被擒，拒不投降，慷慨受死。",
};

export const rank = "b";

export const rarity = "rare";
