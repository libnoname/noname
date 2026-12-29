import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ca_fanchou: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["caxingwei", "caqianmu"],
	},
};

export const skill = {
	//长安樊稠
	caxingwei: {
		audio: "xinfu_xingluan",
		trigger: {
			player: "gainAfter",
			global: "loseAsyncAfter",
		},
		frequent: true,
		filter(event, player) {
			return event.getg(player).some(i => get.owner(i) === player && get.color(i, player) === "red");
		},
		async content(event, trigger, player) {
			const cards = trigger.getg(player).filter(i => get.owner(i) === player && get.color(i, player) === "red");
			await player.showCards(cards, `${get.translation(player)}发动了【兴威】`);
			await player.draw(cards.length, "nodelay");
		},
		subfrequent: ["gain"],
		group: "caxingwei_gain",
		subSkill: {
			gain: {
				trigger: {
					player: ["phaseZhunbeiBegin", "damageEnd"],
				},
				prompt2: "获得弃牌堆里的一张红色牌",
				frequent: true,
				async content(event, trigger, player) {
					const card = get.discardPile(card => get.color(card, false) === "red");
					if (card) {
						await player.gain(card, "gain2");
					}
				},
			},
		},
	},
	caqianmu: {
		enable: ["chooseToUse", "chooseToRespond"],
		filter(event, player) {
			if (!player.countCards("hse")) {
				return false;
			}
			for (const i of lib.inpile) {
				const type = get.type2(i);
				if (!event.filterCard(get.autoViewAs({ name: i }, "unsure"), player, event)) {
					continue;
				}
				if (!player.countCards("hes", { suit: type === "basic" ? "diamond" : "heart" })) {
					continue;
				}
				if (["basic", "trick"].includes(type) && !player.getStorage("caqianmu_used").includes(type)) {
					return true;
				}
			}
			return false;
		},
		chooseButton: {
			dialog(event, player) {
				const list = [];
				for (const name of lib.inpile) {
					if (!event.filterCard(get.autoViewAs({ name: name }, "unsure"), player, event)) {
						continue;
					}
					const type = get.type2(name);
					if (!["basic", "trick"].includes(type)) {
						continue;
					}
					if (!player.countCards("hes", { suit: type === "basic" ? "diamond" : "heart" })) {
						continue;
					}
					if (player.getStorage("caqianmu_used").includes(type)) {
						continue;
					}
					if (name === "sha") {
						list.push([type, "", "sha"]);
						for (const nature of lib.inpile_nature) {
							if (event.filterCard(get.autoViewAs({ name, nature }, "unsure"), player, event)) {
								list.push([type, "", "sha", nature]);
							}
						}
					} else {
						list.push([type, "", name]);
					}
				}
				return ui.create.dialog("浅目", [list, "vcard"]);
			},
			check(button) {
				if (_status.event.getParent().type !== "phase") {
					return 1;
				}
				const player = _status.event.player;
				if (["wugu", "zhulu_card", "yiyi", "lulitongxin", "lianjunshengyan", "diaohulishan"].includes(button.link[2])) {
					return 0;
				}
				return player.getUseValue({
					name: button.link[2],
					nature: button.link[3],
				});
			},
			backup(links, player) {
				return {
					filterCard(card, player) {
						return get.suit(card, player) === (links[0][0] === "basic" ? "diamond" : "heart");
					},
					audio: "caqianmu",
					popname: true,
					check(card) {
						return 8 - get.value(card);
					},
					position: "hse",
					viewAs: { name: links[0][2], nature: links[0][3] },
					async precontent(event, trigger, player) {
						player.addTempSkill("caqianmu_used");
						player.markAuto("caqianmu_used", get.type2(event.result.card));
						player.showCards(event.result.cards);
					},
				};
			},
			prompt(links, player) {
				const suit = links[0][0] === "basic" ? "diamond" : "heart";
				return `将一张${get.translation(suit)}牌当做${get.translation(links[0][3]) || ""}${get.translation(links[0][2])}使用或打出`;
			},
		},
		hiddenCard(player, name) {
			if (!lib.inpile.includes(name)) {
				return false;
			}
			const type = get.type2(name);
			const suit = type === "basic" ? "diamond" : "heart";
			return (type === "basic" || type === "trick") && !player.getStorage("caqianmu_used").includes(type) && player.countCards("she", { suit: suit });
		},
		ai: {
			fireAttack: true,
			respondSha: true,
			respondShan: true,
			skillTagFilter(player) {
				if (player.getStorage("caqianmu_used").includes("basic") || !player.countCards("she", { suit: "diamond" })) {
					return false;
				}
			},
			order: 1,
			result: {
				player(player) {
					if (_status.event.dying) {
						return get.attitude(player, _status.event.dying);
					}
					return 1;
				},
			},
		},
		subSkill: {
			used: {
				onremove: true,
				charlotte: true,
			},
			backup: {},
		},
	},
};

export const translate = {
	ca_fanchou: "长安樊稠",
	ca_fanchou_prefix: "长安",
	caxingwei: "兴威",
	caxingwei_info: "你获得红色牌时，可以展示此牌并摸一张牌；准备阶段或你受到伤害后，你可以获得弃牌堆里的一张红色牌。",
	caqianmu: "浅目",
	caqianmu_info: "每回合每项各限一次，你可以展示并将一张♦/♥牌当作一张基本牌/锦囊牌使用或打出。",
};

export const characterTitle = {
	ca_fanchou: "攻占长安",
};

export const rank = "bm";

export const rarity = "rare";
