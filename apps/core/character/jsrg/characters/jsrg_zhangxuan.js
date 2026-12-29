import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_zhangxuan: {
		sex: "female",
		group: "wu",
		hp: 4,
		skills: ["jsrgtongli", "jsrgshezang"],
		dieAudios: ["zhangxuan"],
	},
};

export const skill = {
	//张嫙
	jsrgtongli: {
		audio: "tongli",
		trigger: { player: "useCardToPlayered" },
		filter(event, player) {
			if (!event.isFirstTarget) {
				return false;
			}
			const type = get.type(event.card);
			if (type != "basic" && type != "trick") {
				return false;
			}
			const hs = player.getCards("h");
			if (!hs.length) {
				return false;
			}
			const evt = event.getParent("phaseUse");
			if (!evt || evt.player != player) {
				return false;
			}
			const num1 = player.getHistory("useCard", evtx => {
				return evtx.getParent("phaseUse") == evt;
			}).length;
			if (hs.length < num1) {
				return false;
			}
			const list = [];
			for (const i of hs) {
				list.add(get.suit(i, player));
			}
			return list.length == num1;
		},
		prompt2(event, player) {
			let str = "展示所有手牌，额外结算一次";
			if (event.card.name == "sha" && game.hasNature(event.card)) {
				str += get.translation(event.card.nature);
			}
			return str + "【" + get.translation(event.card.name) + "】";
		},
		check(event, player) {
			return !get.tag(event.card, "norepeat");
		},
		async content(event, trigger, player) {
			await player.showHandcards();
			trigger.getParent().effectCount++;
		},
	},
	jsrgshezang: {
		audio: "shezang",
		round: 1,
		trigger: { global: "dying" },
		frequent: true,
		filter(event, player) {
			return event.player == player || player == _status.currentPhase;
		},
		async content(event, trigger, player) {
			const cards = get.cards(4);
			game.cardsGotoOrdering(cards);
			const videoId = lib.status.videoId++;
			game.broadcastAll(
				(player, id, cards) => {
					let str = "奢葬";
					if (player == game.me && !_status.auto) {
						str += "：获得任意张花色各不相同的牌";
					}
					const dialog = ui.create.dialog(str, cards);
					dialog.videoId = id;
				},
				player,
				videoId,
				cards
			);
			const time = get.utc();
			game.addVideo("showCards", player, ["奢葬", get.cardsInfo(cards)]);
			game.addVideo("delay", null, 2);
			const list = [];
			for (const i of cards) {
				list.add(get.suit(i, false));
			}
			const next = player.chooseButton([1, list.length]);
			next.set("dialog", event.videoId);
			next.set("filterButton", function (button) {
				for (let i = 0; i < ui.selected.buttons.length; i++) {
					if (get.suit(ui.selected.buttons[i].link) == get.suit(button.link)) {
						return false;
					}
				}
				return true;
			});
			next.set("ai", function (button) {
				return get.value(button.link, _status.event.player);
			});
			const result = await next.forResult();
			if (result.bool && result.links?.length) {
				const time2 = 1000 - (get.utc() - time);
				if (time2 > 0) {
					await game.delay(0, time2);
				}
				game.broadcastAll("closeDialog", videoId);
				await player.gain(result.links, "gain2");
			}
		},
	},
};

export const translate = {
	jsrg_zhangxuan: "合张嫙",
	jsrg_zhangxuan_prefix: "合",
	jsrgtongli: "同礼",
	jsrgtongli_info: "当你于出牌阶段内使用基本牌或普通锦囊牌指定第一个目标后，若你手牌中的花色数和你于本阶段内使用过的牌数相等，则你可以展示所有手牌，令此牌额外结算一次。",
	jsrgshezang: "奢葬",
	jsrgshezang_info: "每轮限一次。当你或你回合内的其他角色进入濒死状态时，你可以亮出牌堆顶的四张牌，获得其中任意张花色各不相同的牌。",
};

export const characterTitle = {
	jsrg_zhangxuan: "玉宇嫁蔷",
};

export const rank = "bp";

export const rarity = "rare";
