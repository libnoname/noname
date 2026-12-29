import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	mb_xianglang: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["naxue", "yijie"],
	},
};

export const skill = {
	//向朗
	naxue: {
		audio: 2,
		trigger: { player: "phaseUseBefore" },
		check(event, player) {
			var cards = player.getCards("h", card => player.hasValueTarget(card));
			if (!cards.length) {
				return true;
			}
			if (!(player.hp >= 2 && player.countCards("h") <= player.hp + 1)) {
				return false;
			}
			return game.hasPlayer(function (target) {
				if (target.hasJudge("lebu") || target == player) {
					return false;
				}
				if (get.attitude(player, target) > 4) {
					return get.threaten(target) / Math.sqrt(target.hp + 1) / Math.sqrt(target.countCards("h") + 1) > 0;
				}
				return false;
			});
		},
		async content(event, trigger, player) {
			trigger.cancel();
			var num = player.countDiscardableCards(player, "he");
			if (num) {
				var result = await player.chooseToDiscard("纳学：是否弃置任意张牌并摸等量的牌？", "he", [1, num], "allowChooseAll").set("ai", lib.skill.zhiheng.check).forResult();
				if (result.bool) {
					await player.draw(result.cards.length);
				}
			}
			if (player.countCards("h")) {
				var result2 = await player
					.chooseCardTarget({
						prompt: "是否交给至多两名其他角色各一张手牌？",
						prompt2: "先按顺序选中所有要给出的牌，然后再按顺序选择等量的目标角色。",
						selectCard: [1, 2],
						filterCard: true,
						filterTarget: lib.filter.notMe,
						selectTarget() {
							return ui.selected.cards.length;
						},
						filterOk: () => {
							return ui.selected.cards.length == ui.selected.targets.length;
						},
						position: "h",
						allowChooseAll: true,
						ai1(card) {
							if (card.name == "du") {
								return 10;
							} else if (ui.selected.cards.length && ui.selected.cards[0].name == "du") {
								return 0;
							}
							var player = _status.event.player;
							if (
								ui.selected.cards.length > 4 ||
								!game.hasPlayer(function (current) {
									return get.attitude(player, current) > 0 && !current.hasSkillTag("nogain");
								})
							) {
								return 0;
							}
							return 1 / Math.max(0.1, get.value(card));
						},
						ai2(target) {
							var player = _status.event.player,
								att = get.attitude(player, target);
							if (ui.selected.cards[0].name == "du") {
								return -att;
							}
							if (target.hasSkillTag("nogain")) {
								att /= 6;
							}
							return att;
						},
					})
					.forResult();
				if (result2.bool) {
					const list = [];
					for (let i = 0; i < result2.targets.length; i++) {
						list.push([result2.targets[i], result2.cards[i]]);
						player.line(result2.targets[i]);
					}
					await game
						.loseAsync({
							gain_list: list,
							player: player,
							cards: result2.cards,
							giver: player,
							animate: "giveAuto",
						})
						.setContent("gaincardMultiple");
				}
			}
		},
	},
	yijie: {
		audio: 2,
		trigger: { player: "die" },
		filter(event, player) {
			return game.hasPlayer(target => target != player);
		},
		forced: true,
		forceDie: true,
		skillAnimation: true,
		animationColor: "orange",
		logTarget(event, player) {
			return game.filterPlayer(target => target != player);
		},
		async content(event, trigger, player) {
			var targets = game.filterPlayer(target => target != player);
			var sum = Math.max(1, Math.floor(targets.reduce((num, target) => (num += target.hp), 0) / targets.length));
			for (var target of targets) {
				var delta = target.hp - sum;
				if (delta != 0) {
					await target[delta > 0 ? "loseHp" : "recover"](Math.abs(delta));
				}
			}
		},
	},
};

export const translate = {
	mb_xianglang: "手杀向朗",
	mb_xianglang_prefix: "手杀",
	naxue: "纳学",
	naxue_info: "你可以跳过出牌阶段。若如此做，你可以弃置任意张牌并摸等量的牌，然后你可以交给至多两名其他角色各一张手牌。",
	yijie: "遗诫",
	yijie_info: "锁定技，当你死亡时，你令所有其他角色将体力回复或失去至X（X为所有其他角色的体力之和除以所有其他角色数，向下取整，且X至少为1）。",
	"#naxue1": "诸位正值年少，勿负此读书良时。",
	"#naxue2": "老夫积书万卷，可供诸生阅览。",
	"#yijie1": "《传》称师克在和不在众，此言天地和则万物生。",
	"#yijie2": "君臣和则国家平，九族和则家族兴。",
	"#mb_xianglang:die": "子曰：有教无类。惜哉，未入学者多矣……",
};

export const characterTitle = {
	mb_xianglang: "积藏诱学",
};

export const rank = "b";

export const rarity = "junk";
