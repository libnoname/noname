import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	pot_heqi: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["potshanxi", "potqizhou"],
	},
};

export const skill = {
	//势贺齐
	potshanxi: {
		init(player, skill) {
			game.addGlobalSkill("potshanxi_tag");
		},
		audio: 4,
		enable: "phaseUse",
		filter(event, player) {
			return player.hasCards("h", card => card.hasGaintag("potshanxi_tag"));
		},
		filterTarget(card, player, target) {
			return !player.getStorage("potshanxi_used").includes(target) && player.canUse(card, target);
		},
		filterCard(card) {
			return card.hasGaintag("potshanxi_tag");
		},
		position: "h",
		check(card) {
			return 114514 - get.value(card);
		},
		viewAs: { name: "juedou" },
		async precontent(event, trigger, player) {
			const target = event.result.targets[0];
			player.addTempSkill("potshanxi_used", "phaseAnyAfter");
			player.markAuto("potshanxi_used", [target]);
		},
		ai: {
			combo: "potqizhou",
			order() {
				return get.order({ name: "juedou" }) + 0.5;
			},
		},
		subSkill: {
			used: { charlotte: true, onremove: true },
			tag: {
				charlotte: true,
				silent: true,
				popup: false,
				mod: {
					aiOrder(player, card, num) {
						if (get.itemtype(card) == "card" && card.hasGaintag("potshanxi_tag")) {
							return num + 0.1;
						}
					},
					aiValue(player, card, num) {
						if (get.itemtype(card) == "card" && card.hasGaintag("potshanxi_tag")) {
							return num / 114514;
						}
					},
					aiUseful() {
						return lib.skill.potshanxi_tag.mod.aiValue.apply(this, arguments);
					},
				},
				trigger: { global: "phaseEnd" },
				filter(event, player) {
					return player.hasCards("h", card => card.hasGaintag("potshanxi_tag"));
				},
				async content(event, trigger, player) {
					const cards = player.getCards("h", card => card.hasGaintag("potshanxi_tag"));
					if (cards.length) {
						await player.loseToDiscardpile({ cards });
					}
				},
			},
		},
	},
	potqizhou: {
		audio: 2,
		init(player, skill) {
			game.addGlobalSkill("potshanxi_tag");
		},
		trigger: {
			player: ["addJudgeAfter", "equipAfter"],
		},
		filter(event, player) {
			return game.hasPlayer(current => current.hasCards("h"));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt(event.skill),
					prompt2: `将一名角色的一张手牌标记为应机牌`,
					filterTarget(card, player, target) {
						return target.hasCards("h");
					},
					ai(target) {
						const player = get.player();
						return get.effect(target, { name: "guohe_copy", position: "h" }, player, player) * (target.countCards("h") - target.countCards("h", card => card.hasGaintag("potshanxi_tag")));
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const result = await player
				.choosePlayerCard({
					prompt: `将${get.translation(target)}的一张手牌标记为应机牌`,
					target,
					forced: true,
					position: "h",
					ai(button) {
						const { player, target } = get.event();
						if (player == target && button.link.name == "sha") {
							return 1;
						}
						return 1 + Math.random();
					},
				})
				.set("target", target)
				.forResult();
			if (result?.bool && result.links?.length) {
				const cards = result.links;
				target.addGaintag(cards, "potshanxi_tag");
				if (get.name(cards[0]) == "sha") {
					player
						.when({ player: "potqizhouAfter" })
						.filter(evt => evt != event)
						.step(async (event, trigger, player) => {
							await player.draw({ num: 2, gaintag: ["potshanxi_tag"] });
						});
				}
			}
		},
		group: "potqizhou_draw",
		subSkill: {
			draw: {
				audio: "potqizhou",
				forced: true,
				locked: false,
				trigger: { player: "phaseDrawBegin2" },
				filter(event, player) {
					return !event.numFixed;
				},
				async content(event, trigger, player) {
					await player.draw({ num: 2, gaintag: ["potshanxi_tag"] });
				},
			},
		},
	},
};

export const translate = {
	pot_heqi: "势贺齐",
	pot_heqi_prefix: "势",
	potshanxi: "闪袭",
	potshanxi_tag: "应机",
	potshanxi_info: `出牌阶段每名角色限一次，你可将一张${get.poptip({
		id: "potshanxi_yingji",
		name: "应机牌",
		info: "每回合结束时，所有角色手牌中的应机牌会被置入弃牌堆。",
		type: "character",
	})}当【决斗】使用。`,
	potqizhou: "绮胄",
	potqizhou_info: `当有牌进入你的场上后，你可将一名角色的一张手牌标记为${get.poptip("potshanxi_yingji")}，若此牌为【杀】，你下次发动此技能后摸两张${get.poptip("potshanxi_yingji")}。摸牌阶段，你额外摸两张${get.poptip("potshanxi_yingji")}。`,
	"#potshanxi1": "我军兵动如风，出之必伏山越！",
	"#potshanxi2": "疾如雷霆之威，刃卷秋霜之寒！",
	"#potshanxi3": "山中风疾，我军兵厉，问尔何不归服？",
	"#potshanxi4": "山越民丁散漫，遇我何以称军？",
	"#potqizhou1": "军勇何足道哉？器善方为精兵！",
	"#potqizhou2": "要说军容绮靡，天下唯我一人！",
	"#pot_heqi:die": "至尊若不持重，必要再遭祸败啊… ",
};

export const characterTitle = {
	pot_heqi: "青銮云耸",
};

export const rank = "bm";

export const rarity = "rare";
