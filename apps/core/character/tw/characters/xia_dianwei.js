import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xia_dianwei: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["twliexi", "twshezhong"],
	},
};

export const skill = {
	//侠典韦
	twliexi: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return player.hasCards("he");
		},
		chooseAi: (event, player) => {
			const cards = [];
			const wq = []; //把武器牌和其他能弃置的牌分别按value从小到大排序
			player.getCards("he", card => {
				//[价值, id, 是否为武器牌]
				if (!lib.filter.cardDiscardable(card, player)) {
					return false;
				}
				if (get.subtype(card) === "equip1") {
					wq.push([get.value(card, player), card.cardid, true]);
				} else {
					cards.push([get.value(card, player), card.cardid]);
				}
			});
			cards.sort((a, b) => a[0] - b[0]);
			wq.sort((a, b) => a[0] - b[0]);
			const targets = []; //适合目标：[目标, 收益, 牌组]
			const damage = get.damageEffect(player, player, event.player);
			game.countPlayer(cur => {
				if (player === cur) {
					return false;
				}
				const eff = get.damageEffect(cur, player, event.player);
				const dui = eff + damage - 2 * (wq.length ? wq[0][0] : cards[0][0]); //对砸
				if (eff <= 0) {
					if (dui > 0) {
						targets.push([cur, dui, [wq.length ? wq[0][1] : cards[0][1]]]);
					} //这都能卖血？！
					return false;
				}
				if (
					cards.length + wq.length <= cur.hp && //牌不够弃且没有武器可砸或者有但是太亏的不选
					(!wq.length || dui <= 0)
				) {
					return false;
				}
				let allcards = cards.concat(wq).sort((a, b) => a[0] - b[0]);
				let can; //所有可弃牌再从小到大排序
				if (allcards.length <= cur.hp) {
					//牌不够弃拿一张武器崩血的
					targets.push([cur, dui, [wq[0][1]]]);
					return false;
				}
				can = eff - allcards.slice(0, cur.hp + 1).reduce((acc, val) => acc + val[0], 0);
				if (!wq.length) {
					//没武器只能凑数砸的
					if (can > 0) {
						targets.push([cur, can, allcards.slice(0, cur.hp + 1).map(i => i[1])]);
					}
					return false;
				}
				const other = [wq[0]]; //拿最便宜的武器补刀
				for (const card of allcards) {
					if (other.length > cur.hp) {
						break;
					}
					if (wq[0][1] === card[1]) {
						continue;
					}
					other.push(card);
				}
				if (can < 2 * eff - other.reduce((acc, val) => acc + val[0], 0)) {
					//换一张武器牌的收益
					can = 2 * eff - other.reduce((acc, val) => acc + val[0], 0);
					allcards = other.map(i => i[1]);
				}
				if (dui > can) {
					can = dui;
					allcards = [wq[0][1]];
				}
				if (can > 0) {
					targets.push([cur, can, allcards]);
				} //这个时候can应该都是正的了，懒得再测了
			});
			if (targets.length) {
				return targets.sort((a, b) => b[1] - a[1])[0];
			}
			return [null, 0, []];
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCardTarget({
					filterCard: lib.filter.cardDiscardable,
					selectCard: [1, Infinity],
					position: "he",
					filterTarget: lib.filter.notMe,
					prompt: get.prompt2(event.skill),
					aiSelected: lib.skill.twliexi.chooseAi(_status.event, player),
					ai1(card) {
						if (get.event().aiSelected[2].includes(card.cardid)) {
							return 30 - get.value(card);
						}
						return 0;
					},
					ai2(target) {
						if (get.event().aiSelected[0] === target) {
							return 10;
						}
						return 0;
					},
					allowChooseAll: true,
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const cards = event.cards;
			await player.discard({ cards });
			if (cards.length > target.hp) {
				await target.damage();
			} else {
				await player.damage({ source: target });
			}
			if (!cards.some(card => get.subtype(card) === "equip1")) {
				return;
			}
			await game.delayx();
			await target.damage();
		},
	},
	twshezhong: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		direct: true,
		async content(event, trigger, player) {
			const damage = player.getHistory("sourceDamage").length;
			if (damage) {
				const minusResult = await player
					.chooseTarget({
						prompt: get.prompt("twshezhong"),
						prompt2: `令至多${get.cnNumber(damage)}名其他角色下个摸牌阶段的摸牌数-1`,
						selectTarget: [1, damage],
						filterTarget: lib.filter.notMe,
						ai: target => -get.attitude(_status.event.player, target),
					})
					.forResult();
				if (minusResult.bool) {
					player.logSkill("twshezhong", minusResult.targets);
					for (const target of minusResult.targets) {
						target.addSkill("twshezhong_minus");
						target.addMark("twshezhong_minus", 1, false);
					}
				}
			}
			const targets = [];
			for (const evt of player.getHistory("damage")) {
				if (evt.source && evt.source.isIn()) {
					targets.add(evt.source);
				}
			}
			if (!targets.length) {
				return;
			}
			const drawResult = await player
				.chooseTarget({
					prompt: get.prompt("twshezhong"),
					prompt2: "将手牌摸至一名与一名本回合对你造成过伤害的角色的体力值相同，且至多摸至五张",
					filterTarget: (card, player, target) => targets.includes(target),
					ai: target => Math.max(0.1, target.hp - _status.event.player.countCards("h")),
				})
				.forResult();
			if (drawResult.bool) {
				const target = drawResult.targets[0];
				player.logSkill("twshezhong", target);
				const num = Math.min(target.hp, 5) - player.countCards("h");
				if (num > 0) {
					await player.draw(num);
				}
			}
		},
		subSkill: {
			minus: {
				trigger: { player: "phaseDrawBegin" },
				forced: true,
				onremove: true,
				async content(event, trigger, player) {
					const num = player.countMark("twshezhong_minus");
					trigger.num -= num;
					game.log(player, "的额定摸牌数", `#g-${num}`);
					player.removeSkill("twshezhong_minus");
				},
				mark: true,
				intro: {
					content: "额定摸牌数-#",
				},
			},
		},
	},
};

export const translate = {
	xia_dianwei: "侠典韦",
	xia_dianwei_prefix: "侠",
	twliexi: "烈袭",
	twliexi_info: "准备阶段，你可以弃置任意张牌并选择一名其他角色。若你以此法弃置的牌数大于其体力值，你对其造成1点伤害；否则其对你造成1点伤害。然后若你弃置的牌中有武器牌，你对其造成1点伤害。",
	twshezhong: "慑众",
	twshezhong_info: "结束阶段，若你：本回合对其他角色造成过伤害，你可以令至多X名其他角色下个摸牌阶段的额定摸牌数-1（X为你本回合造成的伤害值）；本回合受到过伤害，你可以将手牌摸至与其中一名伤害来源的体力值相同（至多摸至5）。",
	"#twliexi1": "短兵强击，贯汝心扉！",
	"#twliexi2": "性刚情烈，目不容奸！",
	"#twshezhong1": "此乃吾之私怨，与汝等何干？！",
	"#twshezhong2": "拦吾去路者，下场有如此贼！",
	"#xia_dianwei:die": "少智无谋，空负此身勇武……",
};

export const characterTitle = {
	xia_dianwei: "任侠报恩",
};
