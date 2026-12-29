import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_yuri: {
		sex: "female",
		group: "key",
		hp: 3,
		skills: ["yuri_xingdong", "key_huanjie", "yuri_wangxi"],
		isZhugong: true,
		names: "仲村|由理",
	},
};

export const skill = {
	yuri_xingdong: {
		audio: 3,
		group: "yuri_xingdong_gain",
		subSkill: {
			mark: {
				mark: true,
				marktext: "令",
				intro: {
					content: "跳过下个回合的判定阶段和摸牌阶段",
				},
			},
			gain: {
				audio: 2,
				trigger: { player: "phaseUseBegin" },
				forced: true,
				async content(event, trigger, player) {
					const card = get.cardPile(function (card) {
						return card.name == "sha" || get.type(card) == "trick";
					});
					if (card) {
						await player.gain(card, "gain2", "log");
					}
					game.updateRoundNumber();
				},
			},
		},
		enable: "phaseUse",
		usable: 1,
		locked: true,
		filter(event, player) {
			return player.countCards("h", lib.skill.yuri_xingdong.filterCard);
		},
		filterCard(card) {
			return card.name == "sha" || get.type(card) == "trick";
		},
		check(card) {
			return 1;
		},
		filterTarget: lib.filter.notMe,
		discard: false,
		lose: false,
		delay: 0,
		async content(event, trigger, player) {
			const { cards, target } = event;
			await player.give(cards, target);
			let result;
			if (!target.getCards("h").includes(cards[0])) {
				result = { bool: false };
			} else {
				result = await target
					.chooseUseTarget(
						cards[0],
						game.filterPlayer(current => {
							return current != player;
						}),
						"请使用得到的牌，或者跳过下回合的判定阶段和摸牌阶段"
					)
					.forResult();
			}
			if (result.bool) {
				game.asyncDraw([player, target]);
				await game.delay();
			} else {
				target.addTempSkill("yuri_xingdong_mark", "phaseJudgeSkipped");
				target.skip("phaseJudge");
				target.skip("phaseDraw");
				target.addTempSkill("zhengjing3", {
					player: "phaseAfter",
				});
			}
		},
		ai: {
			order: 12,
			result: {
				target(player, target) {
					let card = ui.selected.cards[0];
					if (target.hasSkill("pingkou")) {
						return 1;
					}
					if (!card) {
						return 0;
					}
					let info = get.info(card);
					if (info.selectTarget == -1) {
						let eff = 0;
						game.countPlayer(current => {
							if (current != player && target.canUse(card, current)) {
								eff += get.effect(current, card, target, target);
							}
						});
						if (eff > 0 || get.value(card) < 3) {
							return eff;
						}
						return 0;
					} else if (
						game.hasPlayer(current => {
							return current != player && target.canUse(card, current) && get.effect(current, card, target, target) > 0;
						})
					) {
						return 1.5;
					} else if (get.value(card) < 3) {
						return -1;
					}
					return 0;
				},
			},
		},
	},
	yuri_wangxi: {
		audio: 2,
		trigger: { global: "dieAfter" },
		limited: true,
		mark: false,
		init(player) {
			if (player.hasZhuSkill("yuri_wangxi")) {
				player.markSkill("yuri_wangxi");
				player.storage.yuri_wangxi = false;
			}
		},
		zhuSkill: true,
		skillAnimation: true,
		animationColor: "thunder",
		filter(event, player) {
			if (get.mode() != "identity") {
				return false;
			}
			if (!player.hasZhuSkill("yuri_wangxi")) {
				return false;
			}
			if (event.player.isIn()) {
				return false;
			}
			if (event.player.identity == "mingzhong") {
				return false;
			}
			let evt = event.getParent("yuri_xingdong");
			return evt && evt.name == "yuri_xingdong" && evt.player == player;
		},
		async cost(event, trigger, player) {
			event.result = await trigger.player
				.chooseBool("是否发动" + get.translation(player) + "的【忘隙】？")
				.set("forceDie", true)
				.forResult();
		},
		logTarget: "player",
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			let identity = "zhong";
			if (_status.mode == "purple") {
				if (["rNei", "bNei"].includes(player.identity)) {
					identity = player.identity;
				} else if (["rZhu", "rZhong", "bNei"].includes(player.identity)) {
					identity = "rZhong";
				} else {
					identity = "bZhong";
				}
			}
			game.broadcastAll(
				function (source, identity) {
					if (source.node.dieidentity) {
						source.node.dieidentity.innerHTML = get.translation(identity + 2);
					}
					source.revive(2, false);
					source.identity = identity;
					source.setIdentity();
				},
				trigger.player,
				identity
			);
			let evt = trigger.getParent("damage");
			if (evt.untrigger) {
				evt.untrigger(false, trigger.player);
			}
			game.addVideo("setIdentity", trigger.player, "zhong");

			await trigger.player.changeGroup(player.group);
			await trigger.player.draw();
		},
		ai: { combo: "yuri_xingdong" },
	},
};

export const translate = {
	key_yuri: "仲村由理",
	yuri_xingdong: "行动",
	yuri_xingdong_info: "锁定技，出牌阶段开始时，你获得一张【杀】或普通锦囊牌。出牌阶段限一次，你可以将一张【杀】或普通锦囊牌交给一名其他角色，然后该角色选择一项：对除你以外的角色使用此牌并在此牌结算完成后和你各摸一张牌；或跳过下回合的判定阶段和摸牌阶段。",
	//目标角色跳过阶段的同时 该回合不能发动〖整经(郑玄)〗
	yuri_wangxi: "忘隙",
	yuri_wangxi_info: "主公技，限定技，当有角色因你发动的【行动】而死亡后，若其身份不为【明忠】，则其可以将身份改为忠臣并重新加入游戏，然后将势力改为与你相同，将体力值回复至2点并摸一张牌。",
	"#yuri_xingdong1": "では、オペレーション・スターーート！！",
	"#yuri_xingdong2": "では、オペレーション・スタート！",
	"#yuri_xingdong3": "では、オペレーションスタート！",
	"#yuri_wangxi1": "賢明ね。これでようやくあなたにも戦線で戦う目的が生まれたってわけね",
	"#yuri_wangxi2": "落ち着いて…ここは地獄なんかじゃないわ",
	"#key_yuri:die": "ひどい…リーダーね",
	"#yuri_xingdong_gain1": "…さすがね、あたしの勘",
	"#yuri_xingdong_gain2": "あたしの予想ではね",
};

export const rank = "s";

export const rarity = "legend";
