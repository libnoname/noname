import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_gaolan: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["spjungong", "spdengli"],
	},
};

export const skill = {
	//高览
	spjungong: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			const num = player.countMark("spjungong_used");
			return num < player.hp || num <= player.countCards("he");
		},
		filterTarget(card, player, target) {
			return target !== player && player.canUse("sha", target, false);
		},
		filterCard: true,
		position: "he",
		selectCard() {
			const player = get.player();
			const num = player.countMark("spjungong_used") + 1;
			if (ui.selected.cards.length || num > player.hp) {
				return num;
			}
			return [0, num];
		},
		check(card) {
			return 6 - get.value(card);
		},
		prompt() {
			const player = get.player();
			const num = get.cnNumber(player.countMark("spjungong_used") + 1);
			return `弃置${num}张牌或失去${num}点体力，视为使用杀`;
		},
		async content(event, trigger, player) {
			const { cards, target } = event;
			player.addTempSkill("spjungong_used");
			player.addMark("spjungong_used", 1, false);
			if (!cards.length) {
				await player.loseHp(player.countMark("spjungong_used"));
			}
			await player.useCard({
				card: get.autoViewAs({ name: "sha", isCard: true }),
				targets: [target],
				addCount: false,
			});
			if (
				player.hasHistory("sourceDamage", evt => {
					const card = evt.card;
					if (!card || card.name !== "sha") {
						return false;
					}
					const useEvent = evt.getParent("useCard");
					return useEvent != null && useEvent.card === card && useEvent.getParent() === event;
				})
			) {
				player.tempBanSkill("spjungong");
			}
		},
		ai: {
			order(item, player) {
				return get.order({ name: "sha" }, player) + 1;
			},
			result: {
				target(player, target) {
					if (!ui.selected.cards.length) {
						return 0;
					}
					return get.effect(target, { name: "sha" }, player, target);
				},
			},
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
				intro: { content: "已发动过#次" },
			},
		},
	},
	spdengli: {
		audio: 2,
		trigger: {
			player: "useCardToPlayered",
			target: "useCardToTargeted",
		},
		frequent: true,
		filter(event, player) {
			return event.card.name === "sha" && event.player.hp === event.target.hp;
		},
		async content(event, trigger, player) {
			await player.draw();
		},
		ai: {
			effect: {
				player_use(card, player, target) {
					let hp = player.hp;
					let evt = _status.event;
					if (evt.name === "chooseToUse" && evt.player === player && evt.skill === "spjungong" && !ui.selected.cards.length) {
						hp -= (player.getStat("skill").spjungong || 0) + 1;
					}
					if (card && card.name === "sha" && hp === target.hp) {
						return [1, 0.3];
					}
				},
				target_use(card, player, target) {
					if (card && card.name === "sha" && player.hp === target.hp) {
						return [1, 0.3];
					}
				},
			},
		},
	},
};

export const translate = {
	sp_gaolan_prefix: "手杀",
	sp_gaolan: "手杀高览",
	spjungong: "峻攻",
	spjungong_info: `出牌阶段，你可失去X+1点体力或弃置X+1张牌，视为对一名其他角色使用【杀】（不计入次数和距离限制，X为你本回合内发动过此技能的次数）。若你因此【杀】造成了伤害，则你令此技能失效直到回合结束。`,
	spdengli: "等力",
	spdengli_info: "当你使用【杀】指定目标后，或成为【杀】的目标后，若使用者和目标的体力值相等，则你摸一张牌。",
	"#spjungong1": "曹军营守，不能野战，此乃攻敌之机！",
	"#spjungong2": "若此营攻之不下，览何颜面见袁公！",
	"#spdengli1": "纵尔勇冠天下，吾亦不退半分！",
	"#spdengli2": "虚名何足夸口，败吾休得再提！",
	"#sp_gaolan:die": "满腹忠肝，难抵一句谮言……唉！",
};

export const characterTitle = {
	sp_gaolan: "绝击坚营",
};

export const rank = "bm";

export const rarity = "rare";
