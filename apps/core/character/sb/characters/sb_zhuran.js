import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sb_zhuran: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["sbzhenwei", "sbheyuan"],
	},
};

export const skill = {
	//谋朱然
	sbzhenwei: {
		audio: 2,
		chooseToDiscard(player, source, target, eventId) {
			const next = player.chooseToDiscard({
				prompt: "镇围：是否弃置任意张牌",
				selectCard: [1, Infinity],
				position: "he",
				chooseonly: true,
			});
			next.set("ai", card => {
				const { sourcex, targetx, player } = get.event();
				if (!targetx.hasCards("he") || (get.attitude(player, sourcex) < 0 && player != targetx)) {
					return 0;
				}
				if (get.attitude(sourcex, targetx) > 0 || ui.selected.cards?.length >= Math.min(3, targetx.countCards("he"))) {
					return 0;
				}
				if (player == targetx && player.countCards("he") < 3) {
					return 0;
				}
				return 5.5 - get.value(card);
			});
			next.set("sourcex", source);
			next.set("targetx", target);
			next.set("id", eventId);
			next.set("_global_waiting", true);
			return next;
		},
		enable: "phaseUse",
		usable: 1,
		filterTarget: lib.filter.notMe,
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			const others = player.getStorage(event.name).filter(i => ![player, target].includes(i));
			const map = await game.chooseAnyOL([player, target, ...others], get.info(event.name).chooseToDiscard, [player, target]).forResult();
			const cards1 = [];
			const cards2 = [];
			let n = 0;
			for (const targetx of Array.from(map.keys()).sortBySeat()) {
				const result = map.get(targetx);
				if (result?.bool && result.cards?.length) {
					const { cards } = result;
					await targetx.modedDiscard(cards);
					if (targetx === target) {
						cards2.push(...cards);
					} else {
						if (targetx === player) {
							const storage = player.getStorage(`${event.name}_last`, []);
							n = cards.length;
							player.setStorage(`${event.name}_last`, storage);
						}
						cards1.push(...cards);
					}
				}
			}
			const storage = player.getStorage(`${event.name}_last`, []);
			storage[0] = n;
			player.setStorage(`${event.name}_last`, storage);
			let num = 0;
			["suit", "length", "type2"].forEach(method => {
				let num1;
				let num2;
				if (method === "length") {
					num1 = cards1.length;
					num2 = cards2.length;
				} else {
					num1 = cards1.map(card => get[method](card)).unique().length;
					num2 = cards2.map(card => get[method](card)).unique().length;
				}
				if (num1 >= num2) {
					num++;
				}
			});
			if (num > 0) {
				const result = await player
					.chooseButton({
						createDialog: [
							`镇围：执行至多${num}项`,
							[
								[
									["hujia", "获得1点护甲"],
									["draw", "摸四张牌"],
									["damage", `对${get.translation(target)}造成1点伤害`],
								],
								"textbutton",
							],
						],
						selectButton: [1, num],
					})
					.set("targetx", target)
					.set("ai", button => {
						const { targetx, player } = get.event();
						switch (button.link) {
							case "damage":
								return get.damageEffect(targetx, player, player);
							case "draw":
								return get.effect(player, { name: "draw" }, player, player) * 4;
							case "hujia":
								return 1;
						}
					})
					.forResult();
				if (result?.bool && result.links?.length) {
					const { links } = result;
					const storage = player.getStorage(`${event.name}_last`, []);
					const list = ["hujia", "draw", "damage"];
					links.sort((a, b) => list.indexOf(a) - list.indexOf(b));
					const map = get.info(event.name).map;
					for (const link of links) {
						const func = map[link][2];
						storage[1] = link;
						player.setStorage(`${event.name}_last`, storage);
						if (link === "damage") {
							await func(target);
						} else {
							await func(player);
						}
					}
				}
			}
		},
		map: {
			damage: ["对其造成1点伤害", (player, target) => get.damageEffect(target, player, player), player => player.damage()],
			draw: ["摸四张牌", (player, target) => get.effect(target, { name: "draw" }, player, player), player => player.draw(4)],
			hujia: ["获得1点护甲", (player, target) => get.recoverEffect(target, player, player), player => player.changeHujia(1, void 0, true)],
		},
		ai: {
			order: 6,
			result: {
				target: -1,
			},
		},
		intro: {
			content: "$与你合势而击之",
		},
	},
	sbheyuan: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		filter(event, player) {
			const storage = player.getStorage("sbzhenwei_last", []);
			const num = storage[0] || 0;
			return player.countCards("he") > num && storage?.[1];
		},
		async cost(event, trigger, player) {
			const storage = player.getStorage("sbzhenwei_last", []);
			const map = get.info("sbzhenwei").map;
			event.result = await player
				.chooseCardTarget({
					prompt: `${get.prompt2(event.skill)}<br><span class=bluetext>上次弃牌数：${storage[0] || 0}<br>最后执行选项：${map[storage[1]]?.[0] || "无"}</span>`,
					filterTarget: (card, player, target) => {
						return true;
					},
					filterCard: lib.filter.cardDiscardable,
					selectCard: storage[0] || 0,
					position: "he",
					ai1(card) {
						return 7 - get.value(card);
					},
					ai2(target) {
						const { map, player } = get.event();
						const storage = player.getStorage("sbzhenwei_last", []);
						const num = storage[0] || 0;
						const choice = storage[1];
						let eff = 1;
						if (choice) {
							eff = map[choice][1](player, target);
						}
						if (!num || (num < 3 && player.hasCard(card => 6 - get.value(card), "he"))) {
							return eff;
						}
						return 0;
					},
				})
				.set("map", map)
				.forResult();
		},
		async content(event, trigger, player) {
			const {
				cards,
				targets: [target],
			} = event;
			player.markAuto(event.name, target);
			const storage = player.getStorage("sbzhenwei_last", []);
			await player.discard({ cards });
			player.markAuto("sbzhenwei", target);
			const map = get.info("sbzhenwei").map;
			const choice = storage[1];
			if (choice) {
				await map[choice][2](target);
			}
		},
		ai: { combo: "sbzhenwei" },
	},
};

export const translate = {
	sb_zhuran: "谋朱然",
	sb_zhuran_prefix: "谋",
	sbzhenwei: "镇围",
	sbzhenwei_info: "出牌阶段限一次，你可以选择一名其他角色，与其同时选择是否弃置任意张牌。然后你可以选择至多X项执行（X为你弃置牌对比其弃置牌不小于的条件数：1.牌数；2.花色数；3.类别数）：1.获得1点护甲；2.摸四张牌；3.对其造成1点伤害。",
	sbheyuan: "合援",
	sbheyuan_info: `结束阶段，你可以选择一名角色并弃置X张牌（X为你上次发动${get.poptip("sbzhenwei")}时弃置的牌数），令其执行${get.poptip("sbzhenwei")}最后执行的一项，且此后你对除其以外的角色发动${get.poptip("sbzhenwei")}时，该角色可以同时弃置牌（这些牌在“镇围”比较条件时算作你弃置的牌）。`,
	"#sbzhenwei1": "吾刃未折，家国不堕！",
	"#sbzhenwei2": "纵魏军百万，难撼吾寸土！",
	"#sbheyuan1": "扼守涿乡要道，休教刘备西遁。",
	"#sbheyuan2": "昔擒关羽于临沮，今当缚刘备于夷陵。",
	"#sb_zhuran:die": "粮尽杀马，马尽食革，但有死无降耳。",
};

export const characterTitle = {
	//sb_chentai: "",
	sb_zhuran: "临危胆定",
};

export const rank = "bp";

export const rarity = "rare";
