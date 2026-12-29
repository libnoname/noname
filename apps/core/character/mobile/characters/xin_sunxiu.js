import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xin_sunxiu: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["mobileyanzhu", "mobilexingxue", "zhaofu"],
		isZhugong: true,
	},
};

export const skill = {
	//孙休
	mobilexingxue: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		filter(event, player) {
			return (player.storage.mobileyanzhu ? player.maxHp : player.hp) > 0;
		},
		async cost(event, trigger, player) {
			const num = player.storage.mobileyanzhu ? player.maxHp : player.hp;
			event.result = await player
				.chooseTarget([1, num], get.prompt2(event.skill))
				.set("ai", function (target) {
					var att = get.attitude(_status.event.player, target);
					if (target.countCards("he")) {
						return att;
					}
					return att / 10;
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const { targets } = event;
			await game.doAsyncInOrder(targets, async target => {
				await target.draw();
				if (target.countCards("he")) {
					let result;
					if (!player.storage.mobileyanzhu || targets.length == 1) {
						result = await target.chooseCard("选择一张牌置于牌堆顶", "he", true).forResult();
					} else {
						result = await target
							.chooseCardTarget({
								prompt: "将一张牌置于牌堆顶，或交给其他目标角色",
								filterCard: true,
								position: "he",
								filterTarget(card, player, target) {
									return target != player && get.event().targets.includes(target);
								},
								targets: targets,
								forced: true,
								selectTarget: [0, 1],
								ai1: card => 6 - get.value(card),
								ai2: target => get.attitude(_status.event.player, target),
							})
							.forResult();
					}
					if (result.bool && result.cards?.length) {
						const { cards, targets } = result;
						if (targets?.length) {
							await target.give(cards, targets[0]);
						} else {
							target.$throw(cards.length, 1000);
							game.log(target, `将${get.cnNumber(cards.length)}张牌置于牌堆顶`);
							await target.lose(cards, ui.cardPile, "insert");
						}
					}
				}
			});
		},
		derivation: "mobilexingxuex",
	},
	mobileyanzhu: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterTarget(card, player, target) {
			return target.countCards("he") > 0 && target != player;
		},
		async content(event, trigger, player) {
			const { target } = event;
			let result;
			if (target.countCards("e")) {
				result = await target
					.chooseBool("是否将装备区内的所有牌交给" + get.translation(player) + "？", "若选择“取消”，则其将获得你区域里的一张牌")
					.set("ai", function () {
						if (_status.event.effect > 0) {
							return false;
						}
						if (_status.event.player.countCards("e") >= 3) {
							return false;
						}
						return true;
					})
					.set("effect", get.effect(target, { name: "shunshou" }, player, target))
					.forResult();
			} else {
				result = { bool: false };
			}
			if (result.bool) {
				const es = target.getCards("e");
				await target.give(es, player, "give");
				await player.removeSkills("mobileyanzhu");
				player.storage.mobileyanzhu = true;
				player.markSkill("mobileyanzhu");
				player.popup("兴学");
				game.log(player, "修改了技能", "#g【兴学】");
			} else {
				await player.gainPlayerCard(target, true, "he");
			}
		},
		ai: {
			order: 6,
			result: {
				target(player, target) {
					var ne = target.countCards("e"),
						nj = target.countCards("j");
					if (nj) {
						return 2.5;
					}
					if (!ne) {
						return -2;
					}
					if (ne >= 2) {
						return -ne;
					}
					return 0;
				},
			},
		},
	},
};

export const translate = {
	xin_sunxiu: "手杀界孙休",
	xin_sunxiu_prefix: "手杀界",
	mobileyanzhu: "宴诛",
	mobileyanzhu_info: `出牌阶段限一次，你可以令一名有牌的其他角色选择一项：①你获得其装备区里所有的牌，然后你失去此技能并修改${get.poptip("mobilexingxue")}。②你获得其区域里的一张牌。`,
	mobilexingxue: "兴学",
	mobilexingxue_info: "结束阶段开始时，你可以令至多X名角色依次摸一张牌并将一张牌置于牌堆顶（X为你的体力值）。",
	"#mobileyanzhu1": "计设辞阳宴，只为断汝头！",
	"#mobileyanzhu2": "何需待午正？即刻送汝行！",
	"#mobilexingxue1": "古者建国，教学为先，为时养器！",
	"#mobilexingxue2": "偃武修文，以崇大化！",
	"#xin_sunxiu:die": "不求外取城地，但保大吴永安……",
};

export const dynamicTranslate = {
	mobilexingxue(player) {
		return lib.translate[(player.storage.mobileyanzhu ? "mobilexingxuex" : "mobilexingxue") + "_info"];
	},
};

export const characterTitle = {
	xin_sunxiu: "弥殇的景君",
};

export const rank = "am";

export const rarity = "epic";
