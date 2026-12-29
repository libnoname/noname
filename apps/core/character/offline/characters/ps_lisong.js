import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ps_lisong: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["pskuiji", "pschangshi"],
		dieAudios: ["shichangshi"],
	},
};

export const skill = {
	// 栗嵩
	pskuiji: {
		audio: "scskuiji",
		inherit: "scskuiji",
		async content(event, trigger, player) {
			const { target } = event;
			if (!target.countCards("h")) {
				return;
			}
			event.list1 = [];
			event.list2 = [];
			const dialog = [];
			if (player.countCards("h")) {
				dialog.addArray(["你的手牌", player.getCards("h")]);
			}
			if (target.countCards("h")) {
				dialog.addArray([get.translation(target) + "的手牌", target.getCards("h")]);
			}
			const next = player.chooseButton(4, dialog);
			next.set("target", target);
			next.set("ai", button => {
				const { player, target } = get.event();
				const ps = [];
				const ts = [];
				for (let i = 0; i < ui.selected.buttons.length; i++) {
					const card = ui.selected.buttons[i].link;
					if (target.getCards("h").includes(card)) {
						ts.push(card);
					} else {
						ps.push(card);
					}
				}
				const card = button.link;
				const owner = get.owner(card);
				const val = get.value(card) || 1;
				if (owner == target) {
					return 2 * val;
				}
				return 7 - val;
			});
			next.set("filterButton", button => {
				if (get.owner(button.link) && !lib.filter.canBeDiscarded(button.link, get.owner(button.link), get.player())) {
					return false;
				}
				for (let i = 0; i < ui.selected.buttons.length; i++) {
					if (get.suit(button.link) == get.suit(ui.selected.buttons[i].link)) {
						return false;
					}
				}
				return true;
			});
			const result = await next.forResult();
			if (result?.bool && result?.links?.length) {
				for (const link of result.links) {
					if (get.owner(link) == player) {
						event.list1.push(link);
					} else {
						event.list2.push(link);
					}
				}
				if (event.list1.length && event.list2.length) {
					await game
						.loseAsync({
							lose_list: [
								[player, event.list1],
								[target, event.list2],
							],
							discarder: player,
						})
						.setContent("discardMultiple");
				} else if (event.list2.length) {
					await target.discard(event.list2);
				} else {
					await player.discard(event.list1);
				}
				if (event.list1.length != event.list2.length) {
					const list = [player, target];
					if (event.list1.length < event.list2.length) {
						list.reverse();
					}
					await list[0].loseHp();
					await list[1].addTempSkills("rechouhai", "roundEnd");
				}
			}
		},
		derivation: "rechouhai",
	},
};

export const translate = {
	ps_lisong: "蛇栗嵩",
	ps_lisong_prefix: "蛇",
	pskuiji: "窥机",
	pskuiji_info: `出牌阶段限一次。你可以观看一名其他角色的手牌，然后你可以弃置你与其的共计四张花色各不相同的手牌。若如此做，因此弃置牌数较多/较少的角色失去1点体力/获得${get.poptip("rechouhai")}直到本轮结束。`,
};

export const characterTitle = {
	ps_lisong: "令指天元",
};

export const rank = "c";

export const rarity = "rare";
