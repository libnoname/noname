import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	pot_zanghong: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["pot_liezhi", "pot_jugu"],
	},
};

export const skill = {
	//势臧洪
	pot_liezhi: {
		audio: 2,
		enable: "chooseToUse",
		usable: 1,
		locked: false,
		mod: {
			cardUsable(card) {
				if (card?.storage?.potliezhi) {
					return Infinity;
				}
			},
		},
		filter(event, player) {
			return ["tao", "jiu"].some(name => {
				const card = new lib.element.VCard({ name, isCard: true, storage: { potliezhi: true } });
				return event.filterCard(card, player, event);
			});
		},
		chooseButton: {
			dialog(event, player) {
				const list = ["tao", "jiu"].filter(name => {
					const card = new lib.element.VCard({ name, isCard: true, storage: { potliezhi: true } });
					return event.filterCard(card, player, event);
				});
				const dialog = ui.create.dialog("烈志", [list, "vcard"], "hidden");
				dialog.direct = true;
				return dialog;
			},
			check(button) {
				if (get.event().getParent().type != "phase") {
					return 1;
				}
				const player = get.player(),
					card = new lib.element.VCard({ name: button.link[2], isCard: true, storage: { potliezhi: true } });
				if (button.link[2] == "tao" && player.getDamagedHp() <= 1) {
					return 0;
				}
				return player.getUseValue(card);
			},
			prompt(links) {
				return `减少1点体力上限，视为使用一张${get.translation(links[0][2])}`;
			},
			backup(links, player) {
				return {
					viewAs: {
						name: links[0][2],
						isCard: true,
						storage: {
							potliezhi: true,
						},
					},
					filterCard: () => false,
					selectCard: -1,
					manualConfirm: true,
					log: false,
					popname: true,
					async precontent(event, trigger, player) {
						event.getParent().addCount = false;
						player.logSkill("pot_liezhi");
						await player.loseMaxHp();
					},
				};
			},
		},
		hiddenCard(player, name) {
			return ["tao", "jiu"].includes(name);
		},
		ai: {
			order: 1,
			result: {
				player(player) {
					if (player.maxHp <= 1) {
						return -2;
					}
					if (_status.event.dying) {
						return get.attitude(player, _status.event.dying);
					}
					return 1;
				},
			},
		},
	},
	pot_jugu: {
		audio: 2,
		trigger: {
			target: "useCardToTargeted",
		},
		filter(event, player) {
			return !player.isDamaged();
		},
		check(event, player) {
			return player.getHistory("useSkill", evt => evt.skill == "pot_jugu").length < 2;
		},
		async content(event, trigger, player) {
			await player.draw(2);
			const num = Math.min(player.countDiscardableCards(player, "he"), player.getHistory("useSkill", evt => evt.skill == event.name).length);
			if (num > 0) {
				await player.chooseToDiscard(num, "he", true);
			}
		},
	},
};

export const translate = {
	pot_zanghong: "势臧洪",
	pot_zanghong_prefix: "势",
	pot_liezhi: "烈志",
	pot_liezhi_info: "每回合限一次，你可减少1点体力上限，视为使用一张无次数限制的【桃】/【酒】。",
	pot_jugu: "据孤",
	pot_jugu_info: "当你成为牌的目标后，若你未受伤，你可摸两张牌，然后弃置X张牌（X为你本回合发动此技能的次数）。",
	"#pot_liezhi1": "今王室将危，贼臣未枭，此诚报恩效命之秋也。",
	"#pot_liezhi2": "汉室不幸，皇纲失统，今当纠合义兵，共赴国难。",
	"#pot_jugu1": "洪为大义，不得不死，今诸君无事空与此祸。",
	"#pot_jugu2": "袁氏无道，所图不轨，洪安可背国而事贼？",
	"#pot_zanghong:die": "惜洪力劣，不能推刃为天下报仇，何谓服乎？",
};

export const rank = "bp";

export const rarity = "rare";
