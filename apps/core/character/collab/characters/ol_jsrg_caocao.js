import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_jsrg_caocao: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["oldingxi", "olnengchen", "olhuojie"],
	},
};

export const skill = {
	//汉曹操
	//江山如故二代目
	oldingxi: {
		audio: 2,
		trigger: { global: "cardsDiscardAfter" },
		filter(event, player) {
			if (
				!player.getPrevious() ||
				!event.cards.filterInD("d").some(card => {
					return get.is.damageCard(card) && player.canUse(card, player.getPrevious());
				})
			) {
				return false;
			}
			const evt = event.getParent();
			if (evt.name != "orderingDiscard") {
				return false;
			}
			const evtx = evt.relatedEvent || evt.getParent();
			return player.hasHistory("useCard", evtxx => {
				if (evtxx.getParent().name === "oldingxi") {
					return false;
				}
				return evtx.getParent() == (evtxx.relatedEvent || evtxx.getParent()) && get.is.damageCard(evtxx.card);
			});
		},
		async cost(event, trigger, player) {
			const target = player.getPrevious();
			const cards = trigger.cards.filterInD("d").filter(card => get.is.damageCard(card));
			event.result = await player
				.chooseButton([get.prompt2(event.skill, target), cards])
				.set("filterButton", button => {
					const player = get.player(),
						target = get.event().target;
					return player.canUse(button.link, target);
				})
				.set("target", target)
				.set("ai", button => {
					const player = get.player(),
						target = get.event().target;
					return get.effect(target, button.link, player, player);
				})
				.forResult();
			if (event.result.bool) {
				event.result.cards = event.result.links;
			}
		},
		logTarget(event, player) {
			return player.getPrevious();
		},
		async content(event, trigger, player) {
			player.$gain2(event.cards, false);
			await game.delayx();
			const useCardEvent = player.useCard(event.cards[0], event.targets[0], false);
			await useCardEvent;
			const cards = useCardEvent.cards.filterInD("d");
			if (cards.length) {
				const next = player.addToExpansion(cards, "gain2");
				next.gaintag.add("oldingxi");
				await next;
			}
		},
		intro: {
			content: "expansion",
			markcount: "expansion",
		},
		onremove(player, skill) {
			const cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile(cards);
			}
		},
		group: "oldingxi_biyue",
		subSkill: {
			biyue: {
				audio: "oldingxi",
				trigger: { player: "phaseJieshuBegin" },
				forced: true,
				locked: false,
				filter(event, player) {
					return player.countExpansions("oldingxi") > 0;
				},
				async content(event, trigger, player) {
					await player.draw(player.countExpansions("oldingxi"));
				},
			},
		},
	},
	olnengchen: {
		audio: 2,
		trigger: { player: "damageEnd" },
		filter(event, player) {
			return event.card && player.getExpansions("oldingxi").some(card => card.name === event.card.name);
		},
		forced: true,
		async content(event, trigger, player) {
			const cards = player.getExpansions("oldingxi").filter(card => card.name === trigger.card.name);
			const card = cards.randomGet();
			if (card) {
				await player.gain(card, player, "give");
			}
		},
		ai: { combo: "oldingxi" },
	},
	olhuojie: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		filter(event, player) {
			return player.countExpansions("oldingxi") > game.players.length + game.dead.length;
		},
		forced: true,
		async content(event, trigger, player) {
			let num = player.getExpansions("oldingxi").length;
			while (num > 0) {
				num--;
				const next = player.executeDelayCardEffect("shandian");
				await next;
				if (player.hasHistory("damage", evt => evt.getParent(2) == next)) {
					const cards = player.getExpansions("oldingxi");
					if (cards.length) {
						await player.gain(cards, player, "give");
					}
					break;
				}
			}
		},
		ai: {
			combo: "oldingxi",
			neg: true,
		},
	},
};

export const translate = {
	ol_jsrg_caocao: "汉曹操",
	ol_jsrg_caocao_prefix: "汉",
	oldingxi: "定西",
	oldingxi_info: "当你不因此技能使用的伤害牌进入弃牌堆后，你可以对上家使用其中一张伤害牌，然后将使用的牌置于武将牌上。结束阶段，你摸X张牌（X为你的“定西”牌数）。",
	olnengchen: "能臣",
	olnengchen_info: "锁定技，当你受到牌造成的伤害后，若你拥有与此牌牌名相同的“定西”牌，则你随机获得其中一张。",
	olhuojie: "祸结",
	olhuojie_info: "锁定技，出牌阶段开始时，若X大于游戏人数，则你进行X次【闪电】判定直到以此法受到伤害（X为你的“定西”牌数）；然后若你因此受到了伤害，则你获得所有“定西”牌。",
	"#oldingxi1": "今天，我曹操誓要踏平祁连山！",
	"#oldingxi2": "饮马瀚海，封狼居胥，大丈夫当如此！",
	"#olnengchen1": "当今四海升平，可为治世之能臣。",
	"#olnengchen2": "为大汉江山鞠躬尽瘁，臣死犹生。",
	"#olhuojie1": "国虽大，忘战必危，好战必亡。",
	"#olhuojie2": "这穷兵黩武的罪，让我一人受便可。",
	"#ol_jsrg_caocao:die": "此征西将军曹侯之墓……",
};

export const characterTitle = {
	ol_jsrg_caocao: "汉征西将军",
};

export const rank = "bp";

export const rarity = "epic";
