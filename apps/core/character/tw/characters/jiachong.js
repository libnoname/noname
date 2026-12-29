import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jiachong: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["beini", "dingfa"],
		groupBorder: "jin",
	},
};

export const skill = {
	beini: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterTarget(card, player, target) {
			return target.hp >= player.hp;
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const str = get.translation(target);
			const { index } = await player
				.chooseControl({
					choiceList: [`摸两张牌，然后令${str}视为对自己使用【杀】`, `令${str}摸两张牌，然后视为对其使用【杀】`],
					ai: () => {
						const evt = _status.event.getParent();
						const player = evt.player;
						const target = evt.target;
						const card = { name: "sha", isCard: true };
						const att = get.attitude(player, target) > 0;
						if (!target.canUse(card, player, false) || get.effect(player, card, target, player) >= 0) {
							return 0;
						}
						if (att && (!player.canUse(card, target, false) || get.effect(target, card, player, player) >= 0)) {
							return 1;
						}
						if (target.hasSkill("nogain") && player.canUse(card, target, false) && get.effect(target, card, player, player) > 0) {
							return 1;
						}
						if (player.hasShan()) {
							return 0;
						}
						if (att && target.hasShan()) {
							return 1;
						}
						return 0;
					},
				})
				.forResult();
			const list = [player, target];
			if (index === 1) {
				list.reverse();
			}
			await list[0].draw(2);
			if (!list[1].isIn() || !list[0].isIn() || !list[1].canUse("sha", list[0], false)) {
				return;
			}
			await list[1].useCard({
				card: { name: "sha", isCard: true },
				targets: [list[0]],
				addCount: false,
				noai: true,
			});
		},
		ai: {
			order: 5,
			expose: 0,
			result: {
				player(player, target) {
					const card = { name: "sha", isCard: true };
					const att = get.attitude(player, target) > 0;
					if (!target.canUse(card, player, false) || get.effect(player, card, target, player) >= 0) {
						return 2;
					}
					if (att && (!player.canUse(card, target, false) || get.effect(target, card, player, player) >= 0)) {
						return 2;
					}
					if (target.hasSkill("nogain") && player.canUse(card, target, false)) {
						return get.effect(target, card, player, player);
					}
					if (player.hasShan()) {
						return 1;
					}
					if (att && target.hasShan()) {
						return 1;
					}
					return 0;
				},
			},
		},
	},
	dingfa: {
		audio: 2,
		trigger: { player: "phaseDiscardAfter" },
		filter(event, player) {
			let num = 0;
			player.getHistory("lose", evt => {
				num += evt.cards2.length;
			});
			return num >= player.hp;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt(event.name.slice(0, -5)), "操作提示：选择自己以回复体力，或选择其他角色以造成伤害", (card, player, target) => {
					return target == player ? player.isDamaged() : true;
				})
				.set("ai", target => {
					const player = get.player();
					return target != player ? get.damageEffect(target, player, player) : get.recoverEffect(player, player, player);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			if (target == player) {
				await player.recover();
			} else {
				await target.damage();
			}
		},
	},
};

export const translate = {
	jiachong: "TW贾充",
	jiachong_prefix: "TW",
	beini: "悖逆",
	beini_info: "出牌阶段限一次，你可以选择一名体力值不小于你的角色，令你或其摸两张牌，然后未摸牌的角色视为对摸牌的角色使用一张【杀】。",
	dingfa: "定法",
	dingfa_info: "弃牌阶段结束时，若本回合你失去的牌数不小于你的体力值，你可以选择一项：1、回复1点体力；2、对一名其他角色造成1点伤害。",
	"#beini1": "今日污无用清名，明朝自得新圣褒嘉。",
	"#beini2": "吾佐奉朝日暖旭，又何惮落月残辉？",
	"#dingfa1": "峻礼教之防，准五服以制罪。",
	"#dingfa2": "礼律并重，臧善否恶，宽简弼国。",
	"#jiachong:die": "此生从势忠命，此刻，只乞不获恶谥……",
};

export const characterTitle = {
	jiachong: "凶凶踽行",
};

export const characterIntro = {
	jiachong: "贾充（217年—282年），字公闾，平阳襄陵（今山西襄汾）人，三国曹魏至西晋时期大臣，曹魏豫州刺史贾逵之子。西晋王朝的开国元勋。出身平阳贾氏。曾参与镇压淮南二叛和弑杀魏帝曹髦，因此深得司马氏信任，其女儿贾褒（一名荃）及贾南风分别嫁予司马炎弟司马攸及次子司马衷，与司马氏结为姻亲，地位显赫。晋朝建立后，转任车骑将军、散骑常侍、尚书仆射，后升任司空、太尉等要职。更封鲁郡公。咸宁末，为使持节、假黄钺、大都督征讨吴国。吴国平定后，增邑八千户。太康三年（282年），贾充去世。西晋朝廷追赠他为太宰，礼官议谥曰荒，司马炎不采纳，改谥为武。有集五卷。",
};

export const rank = "bp";

export const rarity = "epic";
