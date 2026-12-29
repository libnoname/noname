import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_pangtong: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["ollianhuan", "olniepan"],
	},
};

export const skill = {
	ollianhuan: {
		audio: "xinlianhuan",
		audioname: ["ol_pangtong"],
		hiddenCard: (player, name) => {
			return name == "tiesuo" && player.hasCard(card => get.suit(card) == "club", "she");
		},
		filter(event, player) {
			if (!player.hasCard(card => get.suit(card) == "club", "she")) {
				return false;
			}
			return event.type == "phase" || event.filterCard({ name: "tiesuo" }, player, event);
		},
		position: "hes",
		inherit: "lianhuan",
		group: "ollianhuan_add",
		subSkill: {
			add: {
				audio: "xinlianhuan",
				audioname: ["ol_pangtong"],
				trigger: { player: "useCard2" },
				filter(event, player) {
					if (event.card.name != "tiesuo") {
						return false;
					}
					var info = get.info(event.card);
					if (info.allowMultiple == false) {
						return false;
					}
					if (event.targets && !info.multitarget) {
						if (
							game.hasPlayer(current => {
								return !event.targets.includes(current) && lib.filter.targetEnabled2(event.card, player, current);
							})
						) {
							return true;
						}
					}
					return false;
				},
				charlotte: true,
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					const result = await player
						.chooseTarget({
							prompt: get.prompt("ollianhuan"),
							filterTarget(card, player, target) {
								const event = get.event();
								return !event.sourcex.includes(target) && lib.filter.targetEnabled2(event.card, player, target);
							},
						})
						.set("prompt2", `为${get.translation(trigger.card)}额外指定一个目标`)
						.set("sourcex", trigger.targets)
						.set("ai", function (target) {
							var player = _status.event.player;
							return get.effect(target, _status.event.card, player, player);
						})
						.set("card", trigger.card)
						.forResult();
					if (result?.bool && result.targets) {
						if (!event.isMine() && !event.isOnline()) {
							await game.delayex();
						}
						const targets = result.targets;
						player.logSkill("ollianhuan_add", targets);
						trigger.targets.addArray(targets);
						game.log(targets, "也成为了", trigger.card, "的目标");
					}
				},
			},
		},
	},
	olniepan: {
		audio: 2,
		enable: "chooseToUse",
		skillAnimation: true,
		limited: true,
		animationColor: "orange",
		filter(event, player) {
			if (event.type == "dying") {
				if (player != event.dying) {
					return false;
				}
				return true;
			}
			return false;
		},
		async content(event, trigger, player) {
			// step 0
			player.awakenSkill(event.name);
			player.storage.olniepan = true;
			await player.discard(player.getCards("hej"));
			// step 1
			await player.link(false);
			// step 2
			await player.turnOver(false);
			// step 3
			await player.draw(3);
			// step 4
			if (player.hp < 3) {
				await player.recover(3 - player.hp);
			}
			// step 5
			const result = await player
				.chooseControl("bazhen", "olhuoji", "olkanpo")
				.set("prompt", "选择获得一个技能")
				.set("ai", () => {
					let player = get.event().player,
						threaten = get.threaten(player);
					if (!player.hasEmptySlot(2)) {
						return "olhuoji";
					}
					if (threaten < 0.8) {
						return "olkanpo";
					}
					if (threaten < 1.6) {
						return "bazhen";
					}
					return ["olhuoji", "bazhen"].randomGet();
				})
				.forResult();
			// step 6
			player.addSkills(result.control);
		},
		derivation: ["bazhen", "olhuoji", "olkanpo"],
		ai: {
			order: 1,
			skillTagFilter(player, tag, target) {
				if (player != target || player.storage.olniepan) {
					return false;
				}
			},
			save: true,
			result: {
				player(player) {
					if (player.hp <= 0) {
						return 10;
					}
					if (player.hp <= 2 && player.countCards("he") <= 1) {
						return 10;
					}
					return 0;
				},
			},
			threaten(player, target) {
				if (!target.storage.olniepan) {
					return 0.6;
				}
			},
		},
	},
};

export const translate = {
	ol_pangtong: "界庞统",
	ol_pangtong_prefix: "界",
	olniepan: "涅槃",
	olniepan_info: `限定技，当你处于濒死状态时，你可以弃置你区域内的所有牌并复原你的武将牌，然后摸三张牌并将体力回复至3点。然后你选择获得以下技能中的一个：${get.poptip("bazhen")}/${get.poptip("olhuoji")}/${get.poptip("olkanpo")}。`,
	ollianhuan: "连环",
	ollianhuan_info: "你可以将一张♣牌当【铁索连环】使用或重铸。你使用【铁索连环】选择目标后，可以给此牌增加一个目标。",
	"#olniepan1": "烈火脱胎，涅槃重生。",
	"#olniepan2": "破而后立，方有大成。",
	"#ol_pangtong:die": "骥飞羽落，坡道归尘……",
	"#xinlianhuan_ol_pangtong1": "连环之策，攻敌之计。",
	"#xinlianhuan_ol_pangtong2": "锁链连舟，困步难行。",
	"#bazhen_ol_pangtong1": "八卦四象，阴阳运转。",
	"#bazhen_ol_pangtong2": "离火艮山，皆随我用。",
	"#rehuoji_ol_pangtong1": "火烧赤壁，曹贼必败。",
	"#rehuoji_ol_pangtong2": "火计诱敌，江水助势。",
	"#rekanpo_ol_pangtong1": "这些小伎俩，逃不出我的眼睛！",
	"#rekanpo_ol_pangtong2": "卧龙之才，吾也略懂。",
};

export const characterTitle = {
	ol_pangtong: "凤雏高翔",
};

export const rank = "bp";

export const rarity = "rare";
