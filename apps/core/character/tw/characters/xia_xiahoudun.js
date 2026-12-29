import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xia_xiahoudun: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["twdanlie"],
		names: "夏侯|惇",
	},
};

export const skill = {
	//夏侯惇
	twdanlie: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			return game.hasPlayer(target => player.canCompare(target));
		},
		filterTarget(card, player, target) {
			return player.canCompare(target);
		},
		usable: 1,
		selectTarget: [1, 3],
		multitarget: true,
		multiline: true,
		group: "twdanlie_add",
		async content(event, trigger, player) {
			const { targets } = event;
			const result = await player.chooseToCompare(targets).setContent("chooseToCompareMeanwhile").forResult();
			if (result.winner && result.winner === player) {
				player.line(targets);
				for (const target of targets) {
					await target.damage();
				}
			} else {
				await player.loseHp();
			}
		},
		ai: {
			order: 10,
			result: {
				target(player, target) {
					const att = get.attitude(player, target);
					if (att >= 0) {
						return 0;
					}
					if (player.getHp() > 2) {
						return -get.damageEffect(target, player, player) - 10 / target.countCards("h");
					}
					const hs = player.getCards("h").sort((a, b) => b.number - a.number);
					const ts = target.getCards("h").sort((a, b) => b.number - a.number);
					if (!hs.length || !ts.length) {
						return 0;
					}
					if (Math.min(13, hs[0].number + player.getDamagedHp()) > ts[0].number) {
						return -get.damageEffect(target, player, player);
					}
					return 0;
				},
			},
		},
		subSkill: {
			add: {
				audio: "twdanlie",
				trigger: { player: "compare", target: "compare" },
				filter(event, player) {
					if (!player.isDamaged()) {
						return false;
					}
					if (player !== event.target && event.iwhile) {
						return false;
					}
					return true;
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					const num = player.getDamagedHp();
					if (player === trigger.player) {
						trigger.num1 += num;
						if (trigger.num1 > 13) {
							trigger.num1 = 13;
						}
					} else {
						trigger.num2 += num;
						if (trigger.num2 > 13) {
							trigger.num2 = 13;
						}
					}
					game.log(player, "的拼点牌点数+", num);
				},
			},
		},
	},
};

export const translate = {
	xia_xiahoudun: "侠夏侯惇",
	xia_xiahoudun_prefix: "侠",
	twdanlie: "胆烈",
	twdanlie_info: `①出牌阶段限一次。你可以与至多三名其他角色${get.poptip("rule_gongtongpindian")}。若你赢，你对没赢的角色依次造成1点伤害；若你没赢，你失去1点体力。②你的拼点牌点数+X（X为你已损失的体力值）。`,
	"#twdanlie1": "师者如父，辱师之仇亦如辱父！",
	"#twdanlie2": "壮士自怀豪烈胆，初生幼虎敢搏龙！",
	"#xia_xiahoudun:die": "英雄烈胆，何惧泉台一战……",
};

export const characterTitle = {
	xia_xiahoudun: "刚烈勇猛",
};

export const rank = "b";

export const rarity = "legend";
