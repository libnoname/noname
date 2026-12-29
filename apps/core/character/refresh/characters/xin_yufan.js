import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xin_yufan: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["xinzhiyan", "xinzongxuan"],
	},
};

export const skill = {
	//虞翻
	xinzongxuan: {
		audio: 2,
		trigger: {
			player: "loseAfter",
			global: "loseAsyncAfter",
		},
		filter(event, player) {
			if (event.type != "discard") {
				return false;
			}
			var evt = event.getl(player);
			if (!evt || !evt.cards2) {
				return false;
			}
			for (var i = 0; i < evt.cards2.length; i++) {
				if (get.position(evt.cards2[i]) == "d") {
					return true;
				}
			}
			return false;
		},
		check(trigger, player) {
			if (trigger.getParent(3).name == "phaseDiscard") {
				return true;
			}
			if (
				!game.hasPlayer(function (current) {
					return current != player && get.attitude(player, current) > 0 && !current.hasSkillTag("nogain");
				})
			) {
				return false;
			}
			var cards = trigger.getl(player).cards2;
			for (var i = 0; i < cards.length; i++) {
				if (get.position(cards[i], true) == "d" && get.type2(cards[i], false) == "trick") {
					return true;
				}
			}
			return false;
		},
		async content(event, trigger, player) {
			const cards = [],
				cards2 = trigger.getl(player).cards2;
			cards.push(...cards2.filter(card => get.position(card, true) == "d"));
			const result = await player
				.chooseToMove("纵玄：将任意张牌置于牌堆顶（左边的牌更接近牌堆顶）", true, "allowChooseAll")
				.set("list", [["本次弃置的牌（请将要给出的锦囊牌留在这里）", cards], ["牌堆顶"]])
				.set("filterOk", function (moved) {
					if (moved[0].length == 1 && get.type2(moved[0][0], false) == "trick") {
						return true;
					}
					return moved[1].length > 0;
				})
				.set("processAI", function (list) {
					const cards = list[0][1].slice(0),
						player = _status.event.player;
					let result = [[], []];
					if (
						game.hasPlayer(function (current) {
							return current != player && get.attitude(player, current) > 0 && !current.hasSkillTag("nogain");
						})
					) {
						var max_val = 0;
						var max_card = false;
						for (var i of cards) {
							if (get.type2(i, false) == "trick") {
								var val = get.value(i, "raw");
								if (val > max_val) {
									max_card = i;
									max_val = val;
								}
							}
						}
						if (max_card) {
							result[0].push(max_card);
							cards.remove(max_card);
						}
					}
					if (cards.length) {
						var max_val = 0;
						var max_card = false;
						var equip = game.hasPlayer(function (current) {
							return current.isDamaged() && get.recoverEffect(current, player, player) > 0;
						});
						for (var i of cards) {
							var val = get.value(i);
							var type = get.type2(i, false);
							if (type == "basic") {
								val += 3;
							}
							if (type == "equip" && equip) {
								val += 9;
							}
							if (max_val == 0 || val > max_val) {
								max_card = i;
								max_val = val;
							}
						}
						if (max_card) {
							result[1].push(max_card);
							cards.remove(max_card);
						}
						result[0].addArray(cards);
					}
					return result;
				})
				.forResult();
			if (result.bool) {
				const cards = result.moved[1].slice(0);
				if (cards?.length) {
					cards.reverse();
					game.log(player, "将", cards, "置于牌堆顶");
					await game.cardsGotoPile(cards, "insert");
				}
				const list = result.moved[0].filter(function (i) {
					return get.type2(i, false) == "trick";
				});
				if (!list.length || !game.hasPlayer(current => current != player)) {
					return;
				}
				const result2 = await player
					.chooseButtonTarget({
						createDialog: ["纵玄：是否将一张锦囊牌交给一名其他角色？", list],
						filterButton: true,
						filterTarget: lib.filter.notMe,
						ai1(button) {
							if (_status.event.goon) {
								return Math.max(0.1, get.value(button.link, "raw"));
							}
							return 0;
						},
						forced: !result.moved[1].length,
						goon: game.hasPlayer(function (current) {
							return current != player && get.attitude(player, current) > 0 && !current.hasSkillTag("nogain");
						}),
						ai2(target) {
							const card = ui.selected.buttons[0].link,
								player = get.player();
							let eff = Math.max(0.1, get.value(card, target)) * get.attitude(player, target);
							if (target.hasSkill("nogain")) {
								eff /= 10;
							}
							return eff;
						},
					})
					.forResult();
				if (result2.bool && result2.links?.length && result2.targets?.length) {
					const {
						links: cards,
						targets: [target],
					} = result2;
					player.line(target, "green");
					await target.gain(cards, "gain2");
				}
			}
		},
	},
	xinzhiyan: {
		audio: "zhiyan",
		audioname: ["re_yufan", "xin_yufan"],
		audioname2: { gexuan: "zhiyan_gexuan" },
		trigger: { player: "phaseJieshuBegin" },
		direct: true,
		async content(event, trigger, player) {
			let result = await player
				.chooseTarget(get.prompt("zhiyan"), "令一名角色摸一张牌并展示之。若为基本牌则你摸一张牌；若为装备牌，则其回复1点体力")
				.set("ai", function (target) {
					return get.attitude(_status.event.player, target) * (target.isDamaged() ? 2 : 1);
				})
				.forResult();
			if (!result.bool) {
				return;
			}

			var target = result.targets[0];
			player.logSkill("xinzhiyan", result.targets);
			var needRecover = false;
			result = await target.draw("visible").forResult();

			var card = result?.cards?.[0];
			if (get.type(card) == "basic") {
				player.draw();
			}

			if (get.type(card) == "equip") {
				if (target.getCards("h").includes(card) && target.hasUseTarget(card)) {
					target.chooseUseTarget(card, true, "nopopup");
					game.delay();
				}
				needRecover = true;
			}

			if (needRecover) {
				target.recover();
			}
		},
		ai: {
			expose: 0.2,
			threaten: 1.2,
		},
	},
};

export const translate = {
	xin_yufan: "界虞翻",
	xin_yufan_prefix: "界",
	xinzongxuan: "纵玄",
	xinzongxuan_info: "当你的牌因弃置而进入弃牌堆后，你可将其中的任意张牌置于牌堆顶。若剩余的牌中有锦囊牌，则你可以令一名其他角色获得其中的一张。",
	xinzhiyan: "直言",
	xinzhiyan_info: "结束阶段开始时，你可令一名角色摸一张牌（正面朝上移动）。若此牌为基本牌，则你摸一张牌。若此牌为装备牌，则其回复1点体力并使用此装备牌。",
	"#xinzongxuan1": "天命所定，乃天数之法。",
	"#xinzongxuan2": "因果循坏，已有定数。",
	"#xin_yufan:die": "若听谏言，何至如此……",
	"#zhiyan_xin_yufan1": "此事，臣有一言要讲。",
	"#zhiyan_xin_yufan2": "还望将军听我一言。",
};

export const characterTitle = {
	xin_yufan: "狂直之士",
};

export const rank = "bp";

export const rarity = "rare";
