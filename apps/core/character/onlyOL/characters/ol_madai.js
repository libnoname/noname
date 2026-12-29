import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_madai: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["mashu", "olqianxi"],
	},
};

export const skill = {
	//OL界马岱
	olqianxi: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		filter(event, player) {
			return player.countCards("he") > 0;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCard(get.prompt2(event.skill), "he")
				.set("ai", card => {
					const player = get.player();
					let value = 0;
					if (get.tag(card, "damage") && get.type(card) != "delay") {
						value += player.getUseValue(card);
					}
					value += get.color(card, player) == "red" ? 7 - get.value(card, player) : 6 - get.value(card, player);
					return value;
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const card = event.cards[0],
				color = get.color(card, player);
			await player.showCards(card, `${get.translation(player)}发动了〖${get.translation(event.name)}〗`);
			player.addTempSkill(event.name + "_damage");
			player.addGaintag(card, event.name + "_damage");
			const targets = game
				.filterPlayer(target => {
					return player != target && get.distance(player, target) == 1;
				})
				.sortBySeat();
			if (targets.length) {
				player.line(targets, "green");
				targets.forEach(target => {
					target.addTempSkill(event.name + "_effect");
					target.markAuto(event.name + "_effect", [color]);
				});
			}
		},
		ai: {
			directHit_ai: true,
			skillTagFilter(player, tag, arg) {
				if (tag !== "directHit_ai" || !arg.target.hasSkill("olqianxi_effect")) {
					return false;
				}
				if (arg.card.name == "sha") {
					return (
						arg.target.getStorage("olqianxi_effect").includes("red") &&
						(!arg.target.hasSkillTag(
							"freeShan",
							false,
							{
								player: player,
								card: arg.card,
								type: "use",
							},
							true
						) ||
							player.hasSkillTag("unequip", false, {
								name: arg.card ? arg.card.name : null,
								target: arg.target,
								card: arg.card,
							}) ||
							player.hasSkillTag("unequip_ai", false, {
								name: arg.card ? arg.card.name : null,
								target: arg.target,
								card: arg.card,
							}))
					);
				}
				return arg.target.getStorage("olqianxi_effect").includes("black");
			},
		},
		subSkill: {
			damage: {
				audio: "olqianxi",
				charlotte: true,
				forced: true,
				onremove(player, skill) {
					player.removeGaintag(skill);
				},
				trigger: { source: "damageBegin1" },
				filter(event, player) {
					return (
						event.card &&
						player.hasHistory("lose", evt => {
							return evt.getParent() == event.getParent("useCard") && Object.values(evt.gaintag_map).flat().includes("olqianxi_damage");
						})
					);
				},
				async content(event, trigger, player) {
					trigger.num++;
				},
				mod: {
					aiOrder(player, card, num) {
						if (get.itemtype(card) == "card" && card.hasGaintag("olqianxi_damage") && get.event().name == "chooseToUse") {
							return num + 0.5;
						}
					},
				},
			},
			effect: {
				charlotte: true,
				onremove: true,
				mod: {
					cardEnabled2(card, player) {
						if (player.getStorage("olqianxi_effect").includes(get.color(card, player)) && get.position(card) == "h") {
							return false;
						}
					},
				},
				intro: {
					markcount: () => 0,
					content(storage) {
						return "不能使用或打出" + get.translation(storage) + "的手牌";
					},
				},
			},
		},
	},
};

export const translate = {
	ol_madai: "OL界马岱",
	ol_madai_prefix: "OL界",
	olqianxi: "潜袭",
	olqianxi_info: "出牌阶段开始时，你可以展示一张牌，本回合距离为1的其他角色不能使用或打出与此牌颜色相同的手牌，且你本回合使用此牌造成的伤害+1。",
	"#olqianxi1": "藏锋弑血头上刀，须臾剑影斩麒麟！",
	"#olqianxi2": "长史为其外，余暗为其内，魏延足定！",
	"#ol_madai:die": "文…文长，君何兀自回头？",
};

export const characterTitle = {
	ol_madai: "临危受命",
};

export const rank = "bp";

export const rarity = "rare";
