import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_harukakanata: {
		sex: "female",
		group: "key",
		hp: 3,
		skills: ["haruka_shuangche"],
		names: "三枝|叶留佳-二木|佳奈多",
	},
};

export const skill = {
	//三枝叶留佳&二木佳奈多
	haruka_shuangche: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			return !player.hasSkill("haruka_kanata");
		},
		chooseButton: {
			dialog(event, player) {
				let list = [];
				for (let i = 0; i < lib.inpile.length; i++) {
					let name = lib.inpile[i];
					if (name == "boss_mengpohuihun") {
						continue;
					}
					if (name == "sha") {
						list.push(["基本", "", "sha"]);
						for (const j of lib.inpile_nature) {
							list.push(["基本", "", name, j]);
						}
					} else if (get.type(name) == "trick") {
						list.push(["锦囊", "", name]);
					} else if (get.type(name) == "basic") {
						list.push(["基本", "", name]);
					}
				}
				return ui.create.dialog("双掣", [list, "vcard"]);
			},
			filter(button, player) {
				return _status.event.getParent().filterCard({ name: button.link[2] }, player, _status.event.getParent());
			},
			check(button) {
				let player = _status.event.player;
				if (player.countCards("h", button.link[2]) > 0) {
					return 0;
				}
				if (["wugu", "zhulu_card"].includes(button.link[2])) {
					return 0;
				}
				let effect = player.getUseValue(button.link[2]);
				if (effect > 0) {
					return effect;
				}
				return 0;
			},
			backup(links, player) {
				return {
					audio: "haruka_shuangche",
					filterCard() {
						return false;
					},
					selectCard: -1,
					popname: true,
					check(card) {
						return 6 - get.value(card);
					},
					position: "he",
					viewAs: {
						name: links[0][2],
						nature: links[0][3],
						isCard: true,
					},
				};
			},
			prompt(links, player) {
				return "请选择" + (get.translation(links[0][3]) || "") + get.translation(links[0][2]) + "的目标";
			},
		},
		ai: {
			order: 1,
			result: {
				player(player) {
					let cards = player.getCards("he").sort((a, b) => {
						return get.value(a) - get.value(b);
					});
					let num = (player.getStat("skill").haruka_shuangche || 0) + 1;
					if (player.needsToDiscard() >= num) {
						return 1;
					}
					if (player.hp > 2) {
						return 1;
					}
					if (cards.length >= num) {
						let val = 0;
						for (let i = 0; i < cards.length; i++) {
							val += get.value(cards[i]);
						}
						return 12 - val;
					}
					return 0;
				},
			},
			fireAttack: true,
		},
		group: "kanata_shuangche",
	},
	kanata_shuangche: {
		trigger: { player: "useCardAfter" },
		forced: true,
		filter(event, player) {
			return event.skill == "haruka_shuangche_backup";
		},
		async content(event, trigger, player) {
			const num = player.getStat("skill").haruka_shuangche || 1;
			const result = await player
				.chooseToDiscard("###双掣：请选择一项###选择弃置" + get.cnNumber(num) + "张牌，或失去1点体力且令〖双掣〗失效至回合结束", num, "he")
				.set("ai", card => {
					let total = 12;
					for (let i = 0; i < ui.selected.cards.length; i++) {
						total -= get.value(ui.selected.cards[i]);
					}
					return total - get.value(card);
				})
				.forResult();
			if (!result.bool) {
				player.addTempSkill("haruka_kanata");
				await player.loseHp();
			}
		},
	},
	haruka_kanata: { charlotte: true },
};

export const translate = {
	key_harukakanata: "三枝叶留佳&二木佳奈多",
	key_harukakanata_ab: "三枝二木",
	//〖回廊〗涉及的所有卡牌移动的结算不会触发〖良姻〗
	haruka_shuangche: "双掣",
	kanata_shuangche: "双掣",
	haruka_shuangche_backup: "双掣",
	haruka_shuangche_info: `出牌阶段，你可以视为使用任意基本牌或普通锦囊牌。此牌结算完成后，你选择一项：1.弃置X张牌。2.失去1点体力且本回合内不能再发动此技能。（X为你于此回合内发动过此技能的次数）`,
};

export const rank = "am";

export const rarity = "epic";
