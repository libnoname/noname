import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	wuke: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["mbanda", "mbzhuguo"],
		names: "吴|null",
	},
};

export const skill = {
	//吴珂
	mbzhuguo: {
		audio: 3,
		logAudio: index => (typeof index === "number" ? "mbzhuguo" + index + ".mp3" : 2),
		usable: 1,
		enable: "phaseUse",
		filterTarget: true,
		async content(event, trigger, player) {
			const target = event.targets[0];
			const num = Math.min(5, target.maxHp) - target.countCards("h");
			if (num > 0) {
				const next = target.draw(num);
				await next;
				const targets = game.filterPlayer(current => current != player && current != target);
				if (target.isMaxHandcard() && targets.length) {
					const result = await player
						.chooseTarget(`助国：你可以选择一名角色，令${get.translation(target)}选择是否对其使用一张无距离和次数限制的【杀】`, (card, player, target) => {
							return get.event().targets.includes(target);
						})
						.set("ai", target => {
							const { player, targetx } = get.event();
							return get.effect(target, { name: "sha" }, targetx, player);
						})
						.set("targets", targets)
						.set("targetx", target)
						.forResult();
					if (result?.bool) {
						player.logSkill(event.name, [result.targets[0]], null, null, [3]);
						await target
							.chooseToUse(
								function (card, player, event) {
									return get.name(card, player) === "sha" && lib.filter.filterCard.apply(this, arguments);
								},
								`助国：是否对${get.translation(result.targets[0])}使用【杀】？`
							)
							.set("filterTarget", function (card, player, target) {
								const sourcex = get.event().sourcex;
								if (target != sourcex && !ui.selected.targets.includes(sourcex)) {
									return false;
								}
								return lib.filter.targetEnabled.apply(this, arguments);
							})
							.set("addCount", false)
							.set("sourcex", result.targets[0]);
					}
				}
			} else {
				if (num < 0 && target.hasDiscardableCards(target, "h")) {
					await target.chooseToDiscard("h", -num, true, "allowChooseAll");
				}
				await target.recover();
			}
		},
		ai: {
			order: 8,
			result: {
				target(player, target) {
					const att = get.sgnAttitude(player, target);
					const num = target.maxHp - target.countCards("h");
					if (att > 0) {
						if (num < 0 && target.isDamaged()) {
							if (target.maxHp >= 3 && num >= -2) {
								return 1.1;
							}
							return 0;
						}
						return num;
					} else {
						if (num >= 0) {
							return 0;
						}
						return num;
					}
				},
			},
		},
	},
	mbanda: {
		audio: 2,
		trigger: { global: "dying" },
		round: 1,
		check: (event, player) => get.attitude(player, event.player) > 0,
		filter: event => event.getParent().name == "damage" && event.getParent().source?.isIn(),
		logTarget: "player",
		async content(event, trigger, player) {
			const source = trigger.getParent().source;
			trigger.player.line(source);
			const result = await source
				.chooseToGive(
					"谙达：交给" + get.translation(trigger.player) + "两张不同颜色牌，否则其回复1点体力",
					(card, source) => {
						const selected = ui.selected.cards;
						if (!selected.length) {
							return true;
						}
						const targetColor = get.color(card, source);
						return !selected.some(selectedCard => get.color(selectedCard, source) === targetColor);
					},
					"he",
					2,
					trigger.player
				)
				.set("complexCard", true)
				.set("ai", card => {
					const player = get.player(),
						source = get.event().source;
					if (["tao", "jiu"].includes(get.name(card, source))) {
						return 0;
					}
					if (get.attitude(player, source) > 0) {
						return 11 - get.value(card);
					}
					return 7 - get.value(card);
				})
				.set("source", source)
				.forResult();
			if (!result.bool) {
				await trigger.player.recover();
			}
		},
	},
};

export const translate = {
	wuke: "吴珂",
	mbzhuguo: "助国",
	mbzhuguo_info: "出牌阶段限一次，你可令一名角色将手牌调整至X（X为其体力上限且至多为5）。然后若其未摸牌，其回复1点体力，否则若其手牌数全场最多，你可以令其选择是否对你指定的另一名角色使用一张无任何次数和距离限制的【杀】。",
	mbanda: "谙达",
	mbanda_info: "每轮限一次，当一名角色进入濒死状态时，你可令伤害来源交给其两张颜色不同的牌，否则该角色回复1点体力。",
	"#mbzhuguo1": "以妾之微智，成国之远图。",
	"#mbzhuguo2": "此非一时之权，实乃万世之利。",
	"#mbzhuguo3": "宁与其生死一决，亦不可送质于彼。",
	"#mbanda1": "于先生亦助军作福，医护将士，不可杀之。",
	"#mbanda2": "汝新造江南，其事未集，安可诛此地英士？",
	"#wuke:die": "诸君竭辅仲谋，万事务以江东为虑。",
};

export const characterTitle = {
	wuke: "智略权谲",
};

export const characterIntro = {
	wuke: "吴氏，原籍吴（今江苏省苏州市），后迁钱塘（今浙江省杭州市），是三国时期孙吴政权创建过程中的重要人物。吴辉之女，孙坚之妻，孙策、孙权之母。吴氏早失父母，与孙坚成婚后，生有四子孙策、孙权、孙翊、孙匡和一女。孙策平定江东时，受她礼贤下士的影响，优遇士人，开启了孙吴的“江东化”进程。东汉建安五年（200年），孙策遇刺身亡后，吴夫人笼络流寓人士代表，以辅佐孙权。建安七年（202年），曹操命孙权“质任子”，吴夫人明确表示“遂不送质”，这一关键性战略选择，使孙氏政权免于成为曹操附庸，确定了独立发展的方向。《三国志》中记载吴夫人卒于建安七年（202年），《志林》中记载卒于建安十二年（207年）。",
};

export const rank = "b";

export const rarity = "rare";
