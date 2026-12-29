import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_sb_wenchou: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["olsblunzhan", "olsbjuejue"],
	},
};

export const skill = {
	//OL谋文丑
	olsblunzhan: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			const nums = Array.from({ length: 5 })
				.map((_, i) => i + 1)
				.removeArray(player.getStorage("olsblunzhan_used"));
			return nums.length > 0 && player.countCards("hes") >= Math.min(...nums);
		},
		onChooseToUse(event) {
			if (!game.online && !event.olsblunzhan) {
				const player = get.player();
				event.set("olsblunzhan", player.getHistory("useCard"));
			}
			event.targetprompt2.add(target => {
				if (!target.isIn() || get.event().skill != "olsblunzhan" || !get.event().filterTarget(get.card(), get.player(), target)) {
					return false;
				}
				const player = get.player(),
					history = get.event().olsblunzhan;
				const num = history?.filter(evt => evt.targets?.includes(target)).length;
				return `轮战${num}`;
			});
		},
		filterCard: true,
		selectCard: () => [1, 5],
		position: "hes",
		filterOk: () => !get.player().getStorage("olsblunzhan_used").includes(ui.selected.cards.length),
		viewAs: { name: "juedou", storage: { olsblunzhan: true } },
		allowChooseAll: true,
		async precontent(event, trigger, player) {
			player.addTempSkill("olsblunzhan_used");
			player.markAuto("olsblunzhan_used", event.result.cards.length);
			player.addTempSkill("olsblunzhan_effect");
		},
		ai: {
			order(item, player) {
				return get.order({ name: "juedou" }, player) - 0.1;
			},
		},
		locked: false,
		mod: {
			playerEnabled(card, player, target) {
				if (card.storage?.olsblunzhan && player.getStorage("olsblunzhan_ban").includes(target)) {
					return false;
				}
			},
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
			},
			ban: {
				charlotte: true,
				onremove: true,
			},
			effect: {
				charlottte: true,
				audio: "olsblunzhan",
				trigger: { source: "damageSource" },
				filter(event, player) {
					const evt = event.getParent(2);
					if (!evt || evt.name !== "useCard" || evt.player !== player || !evt.card?.storage?.olsblunzhan) {
						return false;
					}
					return evt.targets?.length === 1 && evt.targets[0] === event.player;
				},
				prompt2(event, player) {
					const num = player.getHistory("useCard", evt => evt.targets?.includes(event.player)).length;
					return "摸" + get.cnNumber(num) + "张牌，本回合不能再对其发动〖轮战〗";
				},
				logTarget: "player",
				async content(event, trigger, player) {
					await player.draw(player.getHistory("useCard", evt => evt.targets?.includes(trigger.player)).length);
					player.addTempSkill("olsblunzhan_ban");
					player.markAuto("olsblunzhan_ban", [trigger.player]);
				},
			},
		},
	},
	olsbjuejue: {
		audio: 2,
		trigger: { player: "useCardToPlayer" },
		filter(event, player) {
			if (_status.currentPhase !== player) {
				return false;
			}
			if (!event.isFirstTarget || event.targets.length !== 1 || event.target === player) {
				return false;
			}
			return (
				player
					.getHistory("useCard", evt => {
						if (!evt.olsbjuejue) {
							return false;
						}
						return (evt.targets ?? []).length === 1 && evt.targets[0] !== player;
					})
					.indexOf(event.getParent()) === 0
			);
		},
		forced: true,
		logTarget: "target",
		async content(event, trigger, player) {
			const { target } = trigger;
			target.chooseToDiscard("he", true, player.getHistory("useCard", evt => evt.targets?.includes(target)).length);
		},
		init(player, skill) {
			player.addSkill(skill + "_mark");
		},
		onremove(player, skill) {
			player.removeSkill(skill + "_mark");
		},
		subSkill: {
			mark: {
				charlotte: true,
				trigger: {
					player: "loseEnd",
					global: ["equipEnd", "addJudgeEnd", "gainEnd", "loseAsyncEnd", "addToExpansionEnd"],
				},
				filter(event, player) {
					if (_status.currentPhase !== player) {
						return false;
					}
					if (player.countCards("h") || event.getParent().name !== "useCard") {
						return false;
					}
					const evt = event.getl(player);
					return evt?.player == player && evt.hs?.length > 0 && evt.hs.length === evt.cards.length;
				},
				forced: true,
				popup: false,
				firstDo: true,
				async content(event, trigger, player) {
					trigger.getParent().set("olsbjuejue", true);
				},
			},
		},
	},
};

export const translate = {
	ol_sb_wenchou: "OL谋文丑",
	ol_sb_wenchou_prefix: "OL谋",
	olsblunzhan: "轮战",
	olsblunzhan_info: `出牌阶段，你可将任意张牌当作【决斗】使用（至多五张，且选择的转化牌数不得为你本回合发动此技能已经转化过的牌数）。若你因此对唯一目标造成了伤害，你可以摸X张牌，然后你本回合不能再对其发动此技能（X为本回合你使用牌指定其为目标的次数）。`,
	olsbjuejue: "决绝",
	olsbjuejue_info: "锁定技，当你于回合内首次仅使用所有手牌指定仅一名其他角色为目标时，你令其弃置X张牌（X为本回合你使用牌指定其为目标的次数）。",
	"#olsblunzhan1": "杀!尽歼贼败军之众!",
	"#olsblunzhan2": "白马公孙?哼，不过吾一合之敌!",
	"#olsbjuejue1": "冠绝河北，威震冀幽，一勇可当万夫!",
	"#olsbjuejue2": "今丑单骑独往，必绝曹军之威!",
	"#ol_sb_wenchou:die": "何人…杀吾兄弟………",
};

export const characterTitle = {
	ol_sb_wenchou: "万夫之勇",
};

export const rank = "am";

export const rarity = "rare";
