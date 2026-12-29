import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	clan_wanglun: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["clanqiuxin", "clanjianyuan", "clanzhongliu"],
		clans: ["太原王氏"],
		groupBorder: "jin",
	},
};

export const skill = {
	//族王沦
	clanqiuxin: {
		audio: 2,
		enable: "phaseUse",
		filterTarget: lib.filter.notMe,
		usable: 1,
		async content(event, trigger, player) {
			const { target } = event;
			const str = get.translation(player);
			const result = await target
				.chooseControl()
				.set("choiceList", [str + "下次对你使用【杀】后，其可以视为对你使用任意普通锦囊牌", str + "下次对你使用任意普通锦囊牌后，其可以视为对你使用【杀】"])
				.set("ai", function () {
					const target = _status.event.player;
					const player = _status.event.target;
					let num1 = get.effect(target, get.autoViewAs({ name: "sha" }, []), player, player);
					if (!player.canUse(get.autoViewAs({ name: "sha" }, []), target)) {
						num1 = 0;
					}
					let num2 = 0;
					for (const name of lib.inpile) {
						if (get.type(name) != "trick") {
							continue;
						}
						if (!player.canUse(get.autoViewAs({ name: name }, []), target)) {
							continue;
						}
						const eff = get.effect(target, get.autoViewAs({ name: name }, []), player, player);
						if (num2 < eff) {
							num2 = eff;
						}
					}
					return num1 >= num2 ? 1 : 0;
				})
				.set("target", player)
				.forResult();

			player.addSkill("clanqiuxin_effect");
			if (!player.getStorage("clanqiuxin_effect").some(list => list[0] == target && list[1] == result.index)) {
				player.markAuto("clanqiuxin_effect", [[target, result.index]]);
			}
		},
		ai: {
			order: 9,
			result: {
				target(player, target) {
					var cards = player.getCards("hs", card => {
						if (get.name(card, player) != "sha" && get.type(card, null, player) != "trick") {
							return false;
						}
						return player.hasValueTarget(card);
					});
					if (cards.some(card => player.canUse(card, target) && get.effect(target, card, player, player) > 0)) {
						var att = get.attitude(player, target);
						if (att > 0) {
							return 9;
						}
						if (att < 0) {
							return -6;
						}
						return 0;
					} else {
						var att = get.attitude(player, target);
						if (att < 0) {
							return -3;
						}
						if (att > 0) {
							return 1;
						}
						return 2;
					}
				},
			},
		},
		subSkill: {
			effect: {
				charlotte: true,
				onremove: true,
				intro: {
					content(storage, player) {
						var infos = [];
						for (var i = 0; i < storage.length; i++) {
							var list = storage[i];
							var strx = ["【杀】", "任意普通锦囊牌"];
							if (list[1]) {
								strx.reverse();
							}
							infos.add("<li>对" + get.translation(list[0]) + "使用" + strx[0] + "后，可以视为对其使用" + strx[1]);
						}
						return infos.join("<br>");
					},
				},
				trigger: { player: "useCardAfter" },
				filter(event, player) {
					if (!event.targets || !event.targets.length) {
						return false;
					}
					if (event.card.name == "sha") {
						return event.targets.some(target => {
							return player.getStorage("clanqiuxin_effect").some(list => list[0] == target && list[1] == 0);
						});
					}
					if (get.type(event.card) == "trick") {
						return event.targets.some(target => {
							return player.getStorage("clanqiuxin_effect").some(list => list[0] == target && list[1] == 1);
						});
					}
					return false;
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					let matchedList;
					if (trigger.card.name == "sha") {
						matchedList = player.getStorage("clanqiuxin_effect").filter(item => trigger.targets.includes(item[0]) && item[1] == 0);
					}
					if (get.type(trigger.card) == "trick") {
						matchedList = player.getStorage("clanqiuxin_effect").filter(item => trigger.targets.includes(item[0]) && item[1] == 1);
					}
					player.unmarkAuto("clanqiuxin_effect", matchedList);
					const targets = matchedList.map(item => item[0]);
					for (const target of targets) {
						event.target = target;
						const options = [];
						const nameFilter = trigger.card.name == "sha" ? name => get.type(name) == "trick" : name => name == "sha";
						for (const name of lib.inpile) {
							if (name != "sha" && get.type(name) != "trick") {
								continue;
							}
							if (!nameFilter(name)) {
								continue;
							}
							if (!player.canUse(get.autoViewAs({ name: name }, []), target)) {
								continue;
							}
							options.push([get.translation(get.type(name)), "", name]);
						}
						if (!options.length) {
							continue;
						}
						const result = await player
							.chooseButton({
								createDialog: ["求心：你可以视为对" + get.translation(target) + "使用一张牌", [options, "vcard"]],
							})
							.set("ai", function (button) {
								const player = _status.event.player;
								const target = _status.event.target;
								return get.effect(
									target,
									{
										name: button.link[2],
										nature: button.link[3],
									},
									player,
									player
								);
							})
							.set("target", target)
							.forResult();
						if (result.bool) {
							const card = get.autoViewAs({
								name: result.links?.[0][2],
								nature: result.links?.[0][3],
							});
							await player.useCard({
								card,
								targets: [target],
								addCount: false,
							});
						}
					}
					if (!player.getStorage("clanqiuxin_effect").length) {
						player.removeSkill("clanqiuxin_effect");
					}
				},
			},
		},
	},
	clanjianyuan: {
		inherit: "clanchenya",
		filter(event, player) {
			if (event.type != "player") {
				return false;
			}
			var skill = get.sourceSkillFor(event);
			var info = get.info(skill);
			if (info.charlotte) {
				return false;
			}
			var translation = get.skillInfoTranslation(skill, event.player);
			if (!translation) {
				return false;
			}
			var match = get.plainText(translation).match(/“?出牌阶段限一次/g);
			if (!match || match.every(value => value != "出牌阶段限一次") || !event.player.countCards("he")) {
				return false;
			}
			for (var phase of lib.phaseName) {
				var evt = event.getParent(phase);
				if (evt && evt.name == phase) {
					if (event.player.getHistory("useCard", evtx => evtx.getParent(phase) == evt).length) {
						return true;
					}
				}
			}
			return false;
		},
		async content(event, trigger, player) {
			let num = 0;
			for (const phase of lib.phaseName) {
				const evt = trigger.getParent(phase);
				if (evt && evt.name == phase) {
					num += trigger.player.getHistory("useCard", evtx => evtx.getParent(phase) == evt).length;
				}
			}

			const result = await trigger.player
				.chooseCard("是否重铸任意张牌名字数为" + num + "的牌？", [1, Infinity], "he", (card, player) => _status.event.cards.includes(card) && player.canRecast(card), "allowChooseAll")
				.set("ai", card => {
					const val = get.value(card);
					return 6 - val;
				})
				.set(
					"cards",
					trigger.player.getCards("he", card => {
						return get.cardNameLength(card) == num;
					})
				)
				.forResult();

			if (result.bool) {
				await trigger.player.recast(result.cards);
			}
		},
	},
};

export const translate = {
	clan_wanglun_prefix: "族",
	clan_wanglun: "族王沦",
	clanqiuxin: "求心",
	clanqiuxin_info: "出牌阶段限一次，你可以令一名其他角色选择一项：当你对其使用的下一张〔1.【杀】；2.普通锦囊牌〕结算结束后，你可以视为对其使用一张〔1.普通锦囊牌；2.【杀】〕。",
	clanjianyuan: "简远",
	clanjianyuan_info: "当一名角色发动“出牌阶段限一次”的技能后，你可以令其重铸任意张牌名字数为X的牌（X为其本阶段的使用牌数）。",
	"#clanqiuxin1": "此生所求者，顺心意尔。",
	"#clanqiuxin2": "羡孔丘知天命之岁，叹吾生之不达。",
	"#clanjianyuan1": "我视天地为三，其为众妙之门。",
	"#clanjianyuan2": "昔年孔明有言，宁静方能致远。",
	"#clan_wanglun:die": "人间多锦绣，奈何我云不喜……",
	"#clanzhongliu_clan_wanglun1": "上善若水，中流而引全局。",
	"#clanzhongliu_clan_wanglun2": "泽物无声，此真名士风流。",
};

export const characterTitle = {
	clan_wanglun: "半缘修道",
};

export const rank = "c";

export const rarity = "rare";
