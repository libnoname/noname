import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zj_zhaotong: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["zj_yizan", "zj_shuge"],
	},
};

export const skill = {
	//赵统赵广
	zj_yizan: {
		audio: "yizan_respond_shan",
		enable: ["chooseToUse", "chooseToRespond"],
		hiddenCard(player, name) {
			if (get.type(name) !== "basic") {
				return false;
			}
			return player.countCards("esh") > 1;
		},
		filter(event, player) {
			if (player.countCards("hes") < 2) {
				return false;
			}
			for (const name of lib.inpile) {
				if (get.type(name) !== "basic") {
					continue;
				}
				if (event.filterCard(get.autoViewAs({ name }, "unsure"), player, event)) {
					return true;
				}
				if (name === "sha") {
					for (const nature of lib.inpile_nature) {
						if (event.filterCard(get.autoViewAs({ name, nature }, "unsure"), player, event)) {
							return true;
						}
					}
				}
			}
			return false;
		},
		chooseButton: {
			dialog(event, player) {
				const list = get.inpileVCardList(info => {
					if (info[0] !== "basic") {
						return false;
					}
					const card = get.autoViewAs({ name: info[2], nature: info[3] }, "unsure");
					return event.filterCard(card, player, event);
				});
				return ui.create.dialog("翊赞", [list, "vcard"], "hidden");
			},
			check(button) {
				const player = _status.event.player;
				const card = { name: button.link[2], nature: button.link[3] };
				if (_status.event.getParent().type !== "phase" || game.hasPlayer(current => player.canUse(card, current) && get.effect(current, card, player, player) > 0)) {
					switch (button.link[2]) {
						case "tao":
						case "shan":
							return 5;
						case "jiu": {
							if (player.countCards("hes") > 2) {
								return 3;
							}
							return 0;
						}
						case "sha":
							if (button.link[3] === "fire") {
								return 2.95;
							} else if (button.link[3] === "thunder" || button.link[3] === "ice") {
								return 2.92;
							}
							return 2.9;
					}
				}
				return 0;
			},
			backup(links, player) {
				return {
					audio: "zj_yizan",
					filterCard: true,
					selectCard: 2,
					check(card) {
						return 6 - get.value(card);
					},
					viewAs: { name: links[0][2], nature: links[0][3] },
					async precontent(event) {
						event.result.skill = "zj_yizan";
					},
					position: "hes",
					popname: true,
				};
			},
			prompt(links, player) {
				return `将两张牌当做${get.translation(links[0][3] || "")}${get.translation(links[0][2])}使用或打出`;
			},
		},
		ai: {
			order() {
				const player = _status.event.player;
				const event = _status.event;
				if (event.filterCard({ name: "jiu" }, player, event) && get.effect(player, { name: "jiu" }) > 0 && player.countCards("hes") > 2) {
					return 3.3;
				}
				return 3.1;
			},
			skillTagFilter(player, tag, arg) {
				if (tag === "fireAttack") {
					return true;
				}
				if (player.countCards("hes") < 2) {
					return false;
				}
			},
			result: {
				player: 1,
			},
			respondSha: true,
			respondShan: true,
			fireAttack: true,
		},
	},
	zj_shuge: {
		trigger: {
			global: "phaseEnd",
		},
		filter(event, player) {
			if (!player.hasHistory("useSkill", evt => evt.skill === "zj_yizan")) {
				return false;
			}
			return game.hasPlayer(current => current.group === "shu");
		},
		async cost(event, trigger, player) {
			const num = player.getHistory("useSkill", evt => evt.skill === "zj_yizan").length;
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), [1, num], (card, player, target) => target.group === "shu")
				.set("ai", target => {
					const player = get.player();
					return get.effect(target, { name: "draw" }, player, player);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			await game.asyncDraw(event.targets);
		},
	},
};

export const translate = {
	zj_zhaotong: "赵统",
	zj_yizan: "翊赞",
	zj_yizan_info: "你可以将两张牌当作一张基本牌使用或打出。",
	zj_shuge: "戍阁",
	zj_shuge_info: `一名角色的回合结束时，你可以令X名蜀势力角色各摸一张牌（X为你本回合发动${get.poptip("zj_yizan")}的次数）。`,
};

export const characterTitle = {
	zj_zhaotong: "戍边驻阁",
};

export const rank = "bp";

export const rarity = "rare";
