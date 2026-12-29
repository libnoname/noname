import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_dongzhao: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["dcyijia", "dcdingji"],
	},
};

export const skill = {
	//董昭
	dcyijia: {
		audio: 2,
		trigger: { global: "damageEnd" },
		filter(event, player) {
			if (!event.player.isIn()) {
				return false;
			}
			if (get.distance(player, event.player) > 1) {
				return false;
			}
			return player.canMoveCard(
				null,
				true,
				game.filterPlayer(i => i != event.player),
				event.player,
				"canReplace"
			);
		},
		check(event, player) {
			return player.canMoveCard(
				true,
				true,
				game.filterPlayer(i => i != event.player),
				event.player,
				"canReplace"
			);
		},
		prompt2(event, player) {
			return `将场上一张装备牌移动至${get.translation(event.player)}的装备区内（替换原装备）。然后若其因此脱离了一名角色的攻击范围，你摸一张牌。`;
		},
		logTarget: "player",
		line: false,
		async content(event, trigger, player) {
			const target = trigger.player;
			const inRangeList = game.filterPlayer(current => current.inRange(target));
			await player
				.moveCard(
					true,
					game.filterPlayer(i => i != target),
					target,
					"canReplace"
				)
				.set("nojudge", true);
			const leaveSomeone = inRangeList.some(current => !current.inRange(target));
			if (leaveSomeone) {
				player.draw();
			}
		},
		ai: {
			maixie: true,
			expose: 0.2,
			threaten: 3.3,
		},
	},
	dcdingji: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		direct: true,
		async content(event, trigger, player) {
			let result;
			result = await player
				.chooseTarget(get.prompt2("dcdingji"))
				.set("ai", target => {
					let att = get.attitude(get.player(), target) / 2;
					const delta = 5 - target.countCards("h");
					let fix = 1;
					const hs = target.getCards("h");
					outer: for (let i = 0; i < hs.length - 1; i++) {
						const name1 = get.name(hs[i]);
						for (let j = i + 1; j < hs.length; j++) {
							const name2 = get.name(hs[j]);
							if (name1 == name2) {
								fix = 0.5;
								break outer;
							}
						}
					}
					if (delta > 0) {
						if (target.hasSkillTag("nogain")) {
							att /= 3;
						}
						return Math.sqrt(delta) * att * fix;
					}
					if (delta > -2 && att > 0) {
						return fix == 0.5 ? 0.1 : -1;
					}
					return (-Math.sqrt(-delta) * att) / 2;
				})
				.forResult();
			if (!result.bool) {
				return;
			}
			const target = result.targets[0];
			player.logSkill("dcdingji", target);
			if (target != player) {
				player.addExpose(0.3);
			}
			const delta = 5 - target.countCards("h");
			if (delta != 0) {
				await target[delta > 0 ? "draw" : "chooseToDiscard"](Math.abs(delta), true, "allowChooseAll");
			}
			await target.showHandcards();
			const hs = target.getCards("h");
			let hasSame = false;
			outer: for (let i = 0; i < hs.length - 1; i++) {
				const name1 = get.name(hs[i]);
				for (let j = i + 1; j < hs.length; j++) {
					const name2 = get.name(hs[j]);
					if (name1 == name2) {
						hasSame = true;
						break outer;
					}
				}
			}
			await game.delayex();
			if (hasSame) {
				return;
			}
			const list = get.inpileVCardList(info => {
				if (!["basic", "trick"].includes(info[0])) {
					return false;
				}
				if (!target.hasUseTarget(new lib.element.VCard({ name: info[2], nature: info[3], isCard: true }))) {
					return false;
				}
				return hs.some(card => {
					return get.name(card) == info[2] && get.is.sameNature([card, info[3]], true);
				});
			});
			if (!list.length) {
				return;
			}
			result = await target
				.chooseButton(["是否视为使用其中一张牌？", [list, "vcard"]])
				.set("ai", button => {
					return get.player().getUseValue({ name: button.link[2] });
				})
				.forResult();
			if (result.bool) {
				target.chooseUseTarget(
					new lib.element.VCard({
						name: result.links[0][2],
						nature: result.links[0][3],
						isCard: true,
					}),
					true,
					false
				);
			}
		},
	},
};

export const translate = {
	dc_dongzhao: "董昭",
	dcyijia: "移驾",
	dcyijia_info: "一名角色受到伤害后，若你至其的距离不大于1，你可以将场上一张装备牌移动至其对应装备栏（替换原装备）。若其因此脱离了一名角色的攻击范围，你摸一张牌。",
	dcdingji: "定基",
	dcdingji_info: "准备阶段，你可以令一名角色将手牌摸或弃置至五张，然后其展示手牌。若牌名均不同，则其可以视为使用其中一张基本或普通锦囊牌。",
	"#dcyijia1": "曹侯忠心可鉴，可暂居其檐下。",
	"#dcyijia2": "今东都糜败，陛下当移驾许昌。",
	"#dcdingji1": "丞相宜进爵国公，以彰殊勋。",
	"#dcdingji2": "今公与诸将并侯，岂天下所望哉！",
	"#dc_dongzhao:die": "凡有天下者，无虚伪不真之人……",
};

export const characterTitle = {
	dc_dongzhao: "筹定魏勋",
};

export const rank = "bp";

export const rarity = "epic";
