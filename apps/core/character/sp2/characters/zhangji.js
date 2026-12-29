import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zhangji: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["xinfu_lveming", "xinfu_tunjun"],
	},
};

export const skill = {
	xinfu_lveming: {
		intro: {
			content: "已发动过#次",
		},
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterTarget(card, player, target) {
			return player !== target && target.countCards("e") < player.countCards("e");
		},
		async content(event, trigger, player) {
			const target = event.target;
			const list = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map(index => get.strNumber(index));
			const controlResult = await target
				.chooseControl({
					controls: list,
					prompt: "请选择一个点数",
					ai: () => get.rand(0, 12),
				})
				.forResult();
			const num = controlResult.control ? controlResult.index + 1 : 13;
			target.$damagepop(controlResult.control || "K", "thunder");
			event.num = num;
			game.log(target, "选择的点数是", `#y${get.strNumber(num)}`);
			player.addMark(event.name, 1, false);
			const judgeResult = await player
				.judge({
					judge: card => {
						if (card.number === _status.event.getParent("xinfu_lveming").num) {
							return 4;
						}
						return 0;
					},
				})
				.forResult();
			if (judgeResult.bool) {
				await target.damage(2);
				return;
			}

			const card = target.getCards("hej").randomGet();
			if (card) {
				await player.gain({
					cards: [card],
					source: target,
					animate: "giveAuto",
					bySelf: true,
				});
			}
		},
		ai: {
			order: 9,
			result: {
				player(player, target) {
					if (target.countCards("hej")) {
						return 0.92;
					}
					return 0;
				},
				target(player, target) {
					const numj = target.countCards("j");
					const numhe = target.countCards("he");
					if (numhe + numj > 0) {
						return (1.6 * numj - numhe) / (numj + numhe) - 0.3;
					}
					return -0.3;
				},
			},
			threaten: 1.1,
		},
	},
	xinfu_tunjun: {
		skillAnimation: true,
		animationColor: "metal",
		limited: true,
		enable: "phaseUse",
		audio: 2,
		filter(event, player) {
			return player.hasMark("xinfu_lveming");
		},
		filterTarget: true,
		selectTarget: 1,
		async content(event, trigger, player) {
			const { target } = event;
			player.awakenSkill(event.name);
			let num = player.countMark("xinfu_lveming");
			while (num > 0) {
				num--;
				const card = get.cardPile2(card => get.type(card) == "equip" && target.canEquip(card));
				if (card) {
					target.$gain(card);
					await target.chooseUseTarget({ forced: true, card, animate: false, nopopup: true });
				} else {
					break;
				}
			}
		},
		ai: {
			combo: "xinfu_lveming",
			order(item, player) {
				player ??= get.player();
				let num = 0;
				for (let i = 1; i < 6; i++) {
					num += player.countEquipableSlot(i);
				}
				if (num <= 2) {
					return 6;
				}
				if (
					player.hp <= 2 ||
					!game.hasPlayer(current => {
						if (player == current || get.attitude(player, current) < 0 || current.hp <= 1) {
							return false;
						}
						return current.hp > 2 || current.countCards("hs") > 2;
					})
				) {
					return 1;
				}
				return 0;
			},
			result: {
				target(player, target) {
					let num = 0;
					for (let i = 1; i < 6; i++) {
						num += target.countEquipableSlot(i);
					}
					return num;
				},
			},
		},
	},
};

export const translate = {
	zhangji: "张济",
	xinfu_lveming: "掠命",
	xinfu_lveming_info: "出牌阶段限一次，你可以选择一名装备区装备比你少的角色，令其选择一个点数，然后你进行判定：<br>若点数相同，你对其造成2点伤害；<br>若点数不同，则你随机获得其区域内的一张牌。",
	xinfu_tunjun: "屯军",
	xinfu_tunjun_info: "限定技，出牌阶段，你可以选择一名角色，令其随机使用牌堆中的X张装备牌（X为你发动过“掠命”的次数）。",
	"#xinfu_lveming1": "劫命掠财，毫不费力。",
	"#xinfu_lveming2": "人财，皆掠之，哈哈！",
	"#xinfu_tunjun1": "得封侯爵，屯军弘农。",
	"#xinfu_tunjun2": "屯军弘农，养精蓄锐。",
	"#zhangji:die": "哪，哪里来的乱箭？",
};

export const characterTitle = {
	zhangji: "武威雄豪",
};

export const characterIntro = {
	zhangji: "张济（？－196年），武威郡祖厉县（今甘肃靖远东南）人。东汉末年割据军阀之一。 张济原为董卓部将，董卓被诛杀后，张济与李傕一同率军攻破长安，任中郎将。不久，升任镇东将军，封平阳侯，出屯弘农。献帝东迁时，张济升任骠骑将军，率军护卫献帝，后来因与董承等人有矛盾，便与李傕、郭汜一同追赶献帝。 建安元年（196年），张济因军队缺粮而进攻穰城，中流矢而死。死后，部队由侄儿张绣接管。",
};

export const rank = "bm";

export const rarity = "rare";
