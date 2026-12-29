import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dingyuan: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["beizhu"],
	},
};

export const skill = {
	//丁原
	//程序员和设计师至少有一个脑子有坑
	beizhu: {
		audio: 3,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return game.hasPlayer(function (target) {
				return lib.skill.beizhu.filterTarget(null, player, target);
			});
		},
		filterTarget(card, player, target) {
			return target != player && target.countCards("h") > 0;
		},
		logAudio: () => 2,
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			player.addTempSkill("beizhu_draw");
			player.viewHandcards(target);
			let cards = target.getCards("h", "sha");
			if (cards.length) {
				while (cards.length) {
					const card = cards.randomRemove(1)[0];
					if (target.canUse(card, player, false, false)) {
						const useEvent = target.useCard(player, false, card);
						useEvent.card.beizhu = true;
						await useEvent;
					}
					const hs = target.getCards("h");
					cards = cards.filter(function (card) {
						return (
							hs.includes(card) &&
							get.name(card, target) == "sha" &&
							target.canUse(
								{
									name: "sha",
									isCard: true,
									cards: [card],
								},
								player,
								false,
								false
							)
						);
					});
				}
				return;
			}
			await player.discardPlayerCard("he", target, "visible", true);
			const result = await player
				.chooseBool("是否令" + get.translation(target) + "获得一张【杀】？")
				.set("choice", get.attitude(player, target) > 0)
				.forResult();
			if (result.bool) {
				const card = get.cardPile2(function (card) {
					return card.name == "sha";
				});
				if (card) {
					await target.gain(card, "gain2");
				}
			} else {
				return;
			}
			game.updateRoundNumber();
		},
		ai: {
			order: 7,
			threaten: 1.14 + 5.14,
			result: {
				player(player, target) {
					var eff = get.effect(target, { name: "guohe_copy2" }, player, player);
					var cards = target.getCards("h", { name: "sha" });
					if (!cards.length) {
						return eff;
					}
					return eff / (cards.length + 3);
				},
			},
		},
	},
	beizhu_draw: {
		charlotte: true,
		audio: "beizhu3.mp3",
		trigger: { player: "damageEnd" },
		sourceSkill: "beizhu",
		filter(event, player) {
			return event.card?.beizhu;
		},
		forced: true,
		async content(event, trigger, player) {
			player.draw(trigger.num);
		},
	},
};

export const translate = {
	dingyuan: "手杀丁原",
	dingyuan_prefix: "手杀",
	beizhu: "备诛",
	beizhu_draw: "备诛",
	beizhu_info: "出牌阶段限一次，你可以观看一名其他角色的手牌。若其中：没有【杀】，你弃置其一张牌，然后你可令其获得牌堆中的一张【杀】；有【杀】，其依次对你使用这些【杀】，当你因此受到1点伤害后，你摸一张牌。",
	"#beizhu1": "检阅士卒，备将行之役。",
	"#beizhu2": "点选将校，讨乱汉之贼。",
	"#beizhu3": "乱贼势大，且暂勿力战。",
	"#dingyuan:die": "奉先何故心变，啊！",
};

export const characterTitle = {
	dingyuan: "饲虎成患",
};

export const characterIntro = {
	dingyuan: "丁原（？—189年），字建阳，兖州泰山郡南城县（山东省平邑县郑城镇）人。东汉末年军阀，官拜执金吾、并州刺史。任并州刺史期间，他亲近、善待主簿吕布，又调遣部下张杨、张辽等名将到洛阳任职。汉灵帝驾崩后，带兵进入洛阳，担任执金吾，并与大将军何进谋划诛杀十常侍，但不久事情败露，何进被宦官杀死。在宦官被诛灭之后，丁原与军阀董卓在废帝问题上意见不合产生矛盾，于是董卓诱使吕布将其杀害，其势力亦被吞并。",
};

export const rank = "bp";

export const rarity = "epic";
