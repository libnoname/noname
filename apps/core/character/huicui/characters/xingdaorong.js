import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xingdaorong: {
		sex: "male",
		group: "qun",
		hp: 4,
		maxHp: 6,
		skills: ["xuxie"],
	},
};

export const skill = {
	//说出吾名吓汝一跳
	xuxie: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		logTarget(event, player) {
			return game
				.filterPlayer(function (current) {
					return get.distance(player, current) <= 1;
				})
				.sortBySeat();
		},
		check(event, player) {
			if (player.isHealthy()) {
				return false;
			}
			var list = game.filterPlayer(function (current) {
				return get.distance(player, current) <= 1;
			});
			var draw = 0;
			var discard = 0;
			var num = 2 / player.getDamagedHp();
			while (list.length) {
				var target = list.shift();
				var att = get.attitude(player, target);
				if (att > 0) {
					draw++;
					if (target.countDiscardableCards(player, "he") > 0) {
						discard--;
					}
				}
				if (att == 0) {
					draw--;
					if (target.countDiscardableCards(player, "he") > 0) {
						discard--;
					}
				}
				if (att < 0) {
					draw--;
					if (target.countDiscardableCards(player, "he") > 0) {
						discard++;
					}
				}
			}
			return draw >= num || discard >= num;
		},
		async content(event, trigger, player) {
			await player.loseMaxHp();
			const targets = game
				.filterPlayer(function (current) {
					return get.distance(player, current) <= 1;
				})
				.sortBySeat();
			if (!targets.length) {
				return;
			}

			event.targets = targets;
			const result = await player
				.chooseControl()
				.set("choiceList", ["弃置" + get.translation(targets) + "的各一张牌", "令" + get.translation(targets) + "各摸一张牌"])
				.set("ai", function () {
					let player = _status.event.player;
					let list = _status.event.getParent().targets.slice(0);
					let draw = 0;
					let discard = 0;
					while (list.length) {
						let target = list.shift();
						let att = get.attitude(player, target);
						if (att > 0) {
							draw++;
							if (target.countDiscardableCards(player, "he") > 0) {
								discard--;
							}
						}
						if (att < 0) {
							draw--;
							if (target.countDiscardableCards(player, "he") > 0) {
								discard++;
							}
						}
					}
					if (draw > discard) {
						return 1;
					}
					return 0;
				})
				.forResult();

			if (result.index == 1) {
				await game.asyncDraw(targets);
				await game.delay();
				return;
			}

			while (targets.length) {
				const target = targets.shift();
				if (target.countDiscardableCards(player, "he") > 0) {
					await player.discardPlayerCard(target, "he", true);
				}
			}
		},
		group: "xuxie_add",
		subSkill: {
			add: {
				audio: "xuxie",
				trigger: { player: "phaseUseEnd" },
				forced: true,
				locked: false,
				filter(event, player) {
					return game.hasPlayer(function (current) {
						return current.maxHp > player.maxHp;
					});
				},
				async content(event, trigger, player) {
					player.gainMaxHp();
					player.chooseDrawRecover(2, true);
				},
			},
		},
	},
};

export const translate = {
	xingdaorong: "邢道荣",
	xuxie: "虚猲",
	xuxie_info: "出牌阶段开始时，你可以减1点体力上限并选择所有距离1以内的角色，弃置这些角色的各一张牌或令这些角色各摸一张牌。出牌阶段结束时，若你的体力上限不为全场最多，则你加1点体力上限，然后回复1点体力或摸两张牌。",
	"#xuxie1": "说出吾名，吓汝一跳！",
	"#xuxie2": "我乃是零陵上将军！",
	"#xingdaorong:die": "孔明之计，我难猜透啊……",
};

export const characterTitle = {
	xingdaorong: "零陵上将",
};

export const characterIntro = {
	xingdaorong: "邢道荣是《三国演义》中虚构的人物，为零陵太守刘度手下武将，被评价有万夫不当之勇，于《三国演义》第五十二回登场，被赵云刺死。",
};

export const rank = "bm";

export const rarity = "junk";
