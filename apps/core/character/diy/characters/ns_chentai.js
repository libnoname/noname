import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ns_chentai: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["nsweiyuan", "nsjuxian"],
		clans: ["颍川陈氏"],
	},
};

export const skill = {
	nsweiyuan: {
		trigger: { player: "useCardToTargeted" },
		direct: true,
		filter(event, player) {
			return (
				player != event.target &&
				event.targets &&
				event.targets.length == 1 &&
				event.target.isIn() &&
				player.isPhaseUsing() &&
				!player.hasSkill("nsweiyuan2") &&
				game.hasPlayer(function (current) {
					return current != player && current != event.target;
				})
			);
		},
		async content(event, trigger, player) {
			let result;

			// step 0
			result = await player
				.chooseTarget(get.prompt2("nsweiyuan"), (card, player, target) => {
					return target != player && target != _status.event.getTrigger().target;
				})
				.set("ai", target => {
					return Math.max(Math.random(), get.attitude(player, target));
				})
				.forResult();

			// step 1
			if (!result.bool) {
				return;
			}

			player.addTempSkill("nsweiyuan2", "phaseUseAfter");
			const target = result.targets[0];
			event.target = target;
			player.logSkill("nsweiyuan", target);

			result = await target
				.chooseCard("he", "交给" + get.translation(trigger.target) + "一张牌并受到1点伤害，或令" + get.translation(player) + "摸一张牌且可以重复使用牌")
				.set("ai", card => {
					if (_status.event.goon) {
						return Math.random();
					}
					return 0;
				})
				.set(
					"goon",
					(() => {
						if (get.attitude(target, player) > 0) {
							return false;
						}
						return Math.random() > 0.5;
					})()
				)
				.forResult();

			// step 2
			if (result.bool) {
				await target.gain(result.cards, trigger.target);
				await target.damage();
			} else {
				player.addTempSkill("nsweiyuan_use");
				await player.draw();
			}
		},
	},
	nsweiyuan2: { charlotte: true },
	nsweiyuan_use_backup: {},
	nsweiyuan_use: {
		enable: "phaseUse",
		charlotte: true,
		sourceSkill: "nsweiyuan",
		mod: {
			cardUsable() {
				if (_status.event.skill == "nsweiyuan_use_backup") {
					return Infinity;
				}
			},
			targetInRange() {
				if (_status.event.skill == "nsweiyuan_use_backup") {
					return true;
				}
			},
		},
		onChooseToUse(event) {
			if (game.online || event.type != "phase") {
				return;
			}
			var list = [];
			event.player.getHistory("useCard", function (evt) {
				var name = evt.card.name;
				var type = get.type(name);
				if (type != "basic" && type != "trick") {
					return;
				}
				if (name == "sha") {
					var nature = evt.card.nature;
					switch (nature) {
						case "fire":
							name = "huosha";
							break;
						case "thunder":
							name = "leisha";
							break;
						case "kami":
							name = "kamisha";
							break;
						case "ice":
							name = "icesha";
							break;
					}
				}
				list.add(type + "咕咕" + name);
			});
			event.set("nsweiyuan_list", list);
		},
		filter(event, player) {
			return player.countCards("h") > 0 && event.nsweiyuan_list && event.nsweiyuan_list.length > 0;
		},
		chooseButton: {
			dialog(event, player) {
				return ui.create.dialog("围援", [
					event.nsweiyuan_list.map(function (i) {
						return i.split("咕");
					}),
					"vcard",
				]);
			},
			filter(button, player) {
				return lib.filter.cardEnabled(
					{
						name: button.link[2],
						nature: button.link[3],
					},
					player
				);
			},
			check(button) {
				return _status.event.player.getUseValue(
					{
						name: button.link[2],
						nature: button.link[3],
					},
					false
				);
			},
			backup(links, player) {
				return {
					popname: true,
					position: "h",
					filterCard: true,
					ai1(card) {
						return 7 - get.value(card);
					},
					viewAs: {
						name: links[0][2],
						nature: links[0][3],
					},
					onuse(links, player) {
						player.removeSkill("nsweiyuan_use");
					},
				};
			},
			prompt(links, player) {
				return "将一张手牌当做" + get.translation(links[0][3] || "") + get.translation(links[0][2]) + "使用";
			},
		},
		ai: {
			order: 1,
			result: {
				player: 1,
			},
		},
	},
	nsjuxian: {
		trigger: { player: "damageBegin2" },
		filter(event, player) {
			return !player.hasSkill("nsjuxian2");
		},
		check(event, player) {
			if (player.countCards("h") + 2 >= player.maxHp) {
				return !event.source || !event.source.countCards("he") || get.attitude(player, event.source) > 0;
			}
			return true;
		},
		async content(event, trigger, player) {
			player.addSkill("nsjuxian2");
			await player.draw(2);
			const target = trigger.source;
			if (player.countCards("h") >= player.maxHp && target && target.countCards("he")) {
				player.line(target, "green");
				await target.chooseToDiscard("he", true);
			}
		},
	},
	nsjuxian2: {
		trigger: { player: "phaseDrawBefore" },
		forced: true,
		charlotte: true,
		sourceSkill: "nsjuxian",
		async content(event, trigger, player) {
			player.removeSkill("nsjuxian2");
			trigger.cancel();
			game.log(player, "跳过了", "#y摸牌阶段");
		},
	},
};

export const translate = {
	ns_chentai: "陈泰",
	nsweiyuan: "围援",
	nsweiyuan_use: "围援",
	nsweiyuan_use_backup: "围援",
	nsweiyuan_info: "出牌阶段限一次，当你使用牌指定其他角色A为唯一目标后，你可以令一名除该角色外的其他角色B选择一项：①交给A一张牌：然后你对B造成1点伤害；②你摸一张牌，且可以将一张手牌当做本回合使用过的一张基本牌/普通锦囊牌使用（无次数距离限制）。",
	nsjuxian: "据险",
	nsjuxian2: "据险",
	nsjuxian_info: `当你受到伤害时，你可以摸两张并跳过下一个摸牌阶段，且在此之前不能再次发动此技能。然后若你的手牌数不小于体力上限，则伤害来源弃置一张牌。`,
};

export const characterTitle = {
	ns_chentai: "#g荀彧III荀文若",
};

export const rank = "bp";

export const rarity = "epic";
