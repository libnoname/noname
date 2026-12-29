import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jx_guanyu: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["jxwusheng", "jsrgguanjue", "nuzhan"],
	},
};

export const skill = {
	jxwusheng: {
		mod: {
			targetInRange(card) {
				if (get.suit(card) === "diamond" && card.name === "sha") {
					return true;
				}
			},
		},
		locked: false,
		audio: "wusheng",
		enable: ["chooseToUse", "chooseToRespond"],
		filter(event, player) {
			return get
				.inpileVCardList(info => {
					const name = info[2];
					if (info[3]) {
						return false;
					}
					if (name !== "sha" && name !== "jiu") {
						return false;
					}
					return get.type(name) === "basic";
				})
				.some(card => player.hasCard(cardx => get.color(cardx, player) === "red" && event.filterCard({ name: card[2], nature: card[3], cards: [cardx] }, player, event), "hes"));
		},
		chooseButton: {
			dialog(event, player) {
				const list = get
					.inpileVCardList(info => {
						const name = info[2];
						if (info[3]) {
							return false;
						}
						if (name !== "sha" && name !== "jiu") {
							return false;
						}
						return get.type(name) === "basic";
					})
					.filter(card => player.hasCard(cardx => get.color(cardx, player) === "red" && event.filterCard({ name: card[2], nature: card[3], cards: [cardx] }, player, event), "hes"));
				return ui.create.dialog("武圣", [list, "vcard"]);
			},
			filter(button, player) {
				return _status.event.getParent().filterCard({ name: button.link[2], nature: button.link[3] }, player, _status.event.getParent());
			},
			check(button) {
				if (_status.event.getParent().type !== "phase") {
					return 1;
				}
				const player = get.event().player;
				const value = player.getUseValue({ name: button.link[2], nature: button.link[3] });
				return value;
			},
			backup(links, player) {
				return {
					audio: "wusheng",
					filterCard(card, player) {
						return get.color(card, player) === "red";
					},
					popname: true,
					check(card) {
						return 6 - get.value(card);
					},
					position: "hse",
					viewAs: { name: links[0][2], nature: links[0][3] },
				};
			},
			prompt(links, player) {
				return `将一张牌当作${get.translation(links[0][3]) || ""}【${get.translation(links[0][2])}】使用或打出`;
			},
		},
		hiddenCard(player, name) {
			if (name !== "jiu") {
				return false;
			}
			return player.hasCards("hes", { color: "red" });
		},
		ai: {
			skillTagFilter(player) {
				if (!player.hasCards("hes", { color: "red" })) {
					return false;
				}
			},
			respondSha: true,
		},
		subSkill: { backup: {} },
	},
};

export const translate = {
	jx_guanyu: "荆关羽",
	jx_guanyu_prefix: "荆",
	jxwusheng: "武圣",
	jxwusheng_info: "你可以将一张红色牌当【杀】或【酒】使用或打出；你使用♦【杀】无距离限制。",
};

export const characterTitle = {
	jx_guanyu: "美髯公",
};

export const rank = "am";

export const rarity = "epic";
