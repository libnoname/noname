import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_sunyi: {
		sex: "male",
		group: "wu",
		hp: 5,
		skills: ["syjiqiao", "syxiongyi"],
	},
};

export const skill = {
	//孙翊
	syjiqiao: {
		audio: 2,
		frequent: true,
		trigger: { player: "phaseUseBegin" },
		async content(event, trigger, player) {
			const cards = get.cards(player.maxHp);
			cards.sort((a, b) => get.color(b).length - get.color(a).length);
			player.addToExpansion({
				cards,
				animate: "gain2",
				gaintag: ["syjiqiao"],
			});
			player.addTempSkill("syjiqiao_gain", "phaseUseAfter");
		},
		onremove(player, skill) {
			const cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile({ cards });
			}
		},
		intro: {
			content: "expansion",
			markcount: "expansion",
		},
		subSkill: {
			gain: {
				audio: "syjiqiao",
				trigger: { player: "useCardAfter" },
				charlotte: true,
				forced: true,
				filter(event, player) {
					return player.hasCard(card => card.hasGaintag("syjiqiao"), "x");
				},
				async content(event, trigger, player) {
					const cards = player.getExpansions("syjiqiao");
					const dialog = ["激峭：选择获得一张牌"];
					const reds = [];
					const blacks = [];
					for (const card of cards) {
						(get.color(card) === "red" ? reds : blacks).push(card);
					}
					if (reds.length) {
						dialog.push('<div class="text center">红色牌</div>');
						dialog.push(reds);
					}
					if (blacks.length) {
						dialog.push('<div class="text center">黑色牌</div>');
						dialog.push(blacks);
					}
					const result = await player
						.chooseButton({
							createDialog: dialog,
							forced: true,
							ai(button) {
								const player = _status.event.player;
								const color = get.color(button.link);
								const cards = player.getExpansions("syjiqiao");
								const num1 = cards.filter(card => get.color(card) === color).length;
								const num2 = cards.length - num1;
								return num1 >= num2 ? get.value(button.link) : 0;
							},
						})
						.forResult();
					if (!result.bool) {
						return;
					}
					await player.gain({
						cards: result.links,
						animate: "gain2",
					});
					const map = { red: 0, black: 0 };
					const expansionCards = player.getExpansions("syjiqiao");
					for (const card of expansionCards) {
						const color = get.color(card, false);
						if (map[color] !== undefined) {
							map[color]++;
						}
					}
					if (map.red === map.black) {
						await player.recover();
					} else {
						await player.loseHp();
					}
				},
				onremove(player) {
					const cards = player.getExpansions("syjiqiao");
					if (cards.length) {
						player.loseToDiscardpile({ cards });
					}
				},
			},
		},
	},
	syxiongyi: {
		audio: 2,
		skillAnimation: true,
		animationColor: "wood",
		limited: true,
		enable: "chooseToUse",
		filter(event, player) {
			if (event.type !== "dying") {
				return false;
			}
			if (player !== event.dying) {
				return false;
			}
			return true;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			if (!_status.characterlist) {
				game.initCharacterList();
			}
			if (!_status.characterlist.includes("xushi")) {
				await player.addSkills("olhunzi");
				if (player.hp < 1) {
					await player.recover(1 - player.hp);
				}
				return;
			}
			const name = player.name2 && get.character(player.name2)[3].includes("syxiongyi") ? player.name2 : player.name1;
			await player.reinitCharacter(name, "xushi");
			if (player.hp < 3) {
				await player.recover(3 - player.hp);
			}
		},
		ai: {
			order: 1,
			save: true,
			skillTagFilter(player, arg, target) {
				return player === target;
			},
			result: {
				player: 10,
			},
		},
		derivation: ["olhunzi", "reyingzi", "gzyinghun"],
	},
	gzyinghun_re_sunyi: { audio: 1 },
	reyingzi_re_sunyi: { audio: 1 },
};

export const translate = {
	re_sunyi: "孙翊",
	syjiqiao: "激峭",
	syjiqiao_info: "出牌阶段开始时，你可将牌堆顶的X张牌置于你的武将牌上（X为你的体力上限）。当你于此出牌阶段内使用的牌结算结束后，你可以获得其中的一张牌，然后若剩余牌中红色牌和黑色牌的数量：不相等，你失去1点体力；相等，你回复1点体力。出牌阶段结束时，你将这些牌置入弃牌堆。",
	syxiongyi: "凶疑",
	syxiongyi_info: `限定技，当你处于濒死状态时，若剩余武将牌堆中：有${get.poptip({
		id: "character_xushi",
		name: "徐氏",
		type: "character",
		dialog: "characterDialog",
	})}，则你可以将体力值回复至3点，并将此武将牌替换为${get.poptip("character_xushi")}；否则，你可以将体力值回复至1点并获得${get.poptip("olhunzi")}。`,
	"#syjiqiao1": "为将者，当躬冒矢石！",
	"#syjiqiao2": "吾承父兄之志，危又何惧？",
	"#syxiongyi1": "此仇不报，吾恨难消！",
	"#syxiongyi2": "功业未立，汝可继之！",
	"#re_sunyi:die": "功业未成而身先死，惜哉，惜哉！",
	"#reyingzi_re_sunyi1": "骁悍果烈，威震江东！",
	"#gzyinghun_re_sunyi1": "兄弟齐心，以保父兄基业！",
	"#olhunzi_re_sunyi1": "身临绝境，亦当心怀壮志！",
	"#olhunzi_re_sunyi2": "危难之时，自当振奋以对！",
};

export const characterTitle = {
	re_sunyi: "虓风快意",
};

export const rank = "bp";

export const rarity = "rare";
