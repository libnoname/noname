import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_shenpei: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["gangzhi", "beizhan"],
	},
};

export const skill = {
	gangzhi: {
		audio: 2,
		trigger: {
			player: "damageBefore",
			source: "damageBefore",
		},
		forced: true,
		filter(event, player) {
			if (event.source === event.player) {
				return false;
			}
			if (event.player === player) {
				return event.source && event.source.isIn();
			}
			return true;
		},
		async content(event, trigger, player) {
			trigger.cancel();
			await trigger.player.loseHp(trigger.num);
		},
		ai: {
			jueqing: true,
		},
		init(player) {
			game.addGlobalSkill("gangzhi_jueqing");
		},
		onremove() {
			if (!game.hasPlayer(cur => cur.hasSkill("gangzhi", null, null, false), true)) {
				game.removeGlobalSkill("gangzhi_jueqing");
			}
		},
		subSkill: {
			jueqing: {
				trigger: { player: "dieAfter" },
				filter(event, player) {
					return !game.hasPlayer(cur => cur.hasSkill("gangzhi", null, null, false));
				},
				silent: true,
				forceDie: true,
				async content(event, trigger, player) {
					game.removeGlobalSkill("gangzhi_jueqing");
				},
				ai: {
					jueqing: true,
					skillTagFilter(player, tag, arg) {
						if (tag === "jueqing") {
							return arg && arg.hasSkill("gangzhi");
						}
					},
				},
			},
		},
	},
	beizhan: {
		trigger: { player: "phaseEnd" },
		audio: 2,
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2(event.skill),
					ai: target => {
						const owner = get.player();
						// 备战在自身回合结束后发动；目标选择即决定是否触发，分数<=0时AI会取消整个技能
						const relation = get.sgnAttitude(owner, target);
						const handCount = target.countCards("h");
						const drawLimit = Math.min(5, target.maxHp);
						const drawNum = Math.max(0, drawLimit - handCount);
						const finalHandCount = handCount + drawNum;
						const alreadyMarked = target.hasSkill("beizhan2");
						// 用当前场上手牌数预测目标下个回合开始时是否手牌最多，不模拟中间回合的变化
						const willBeMax = !game.hasPlayer(current => current !== target && current.countCards("h") > finalHandCount);
						// 既摸不到牌，也不会新触发自守：发动无收益，直接放弃
						if (drawNum === 0 && (!willBeMax || alreadyMarked)) {
							return 0;
						}
						// 自身下回合会被自守限制，优先规避
						else if (target === owner && willBeMax && !alreadyMarked) {
							return -1;
						}
						const cardValue = drawNum * relation * 0.6;
						const restrictionValue = willBeMax && !alreadyMarked ? (relation < 0 ? 2 : -1.5) : 0;
						const selfFactor = target === owner ? 0.5 : 1;
						return (cardValue + restrictionValue) * selfFactor;
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const drawEvent = target.drawTo(Math.min(5, target.maxHp));
			target.addSkill("beizhan2");
			await drawEvent;
		},
		ai: {
			expose: 0.25,
		},
	},
	beizhan2: {
		trigger: { player: "phaseBegin" },
		silent: true,
		firstDo: true,
		sourceSkill: "beizhan",
		async content(event, trigger, player) {
			player.removeSkill("beizhan2");
			if (player.isMaxHandcard()) {
				player.addTempSkill("zishou2");
			}
		},
		mark: true,
		intro: { content: "回合开始时，若手牌数为全场最多，则回合内不能使用牌指定其他角色为目标" },
	},
};

export const translate = {
	sp_shenpei: "SP审配",
	sp_shenpei_prefix: "SP",
	gangzhi: "刚直",
	gangzhi_info: "锁定技，当你即将受到其他角色造成的伤害时，或即将对其他角色造成伤害时，你防止此伤害，改为受到伤害的角色失去等量的体力。",
	beizhan: "备战",
	beizhan2: "备战",
	beizhan_info: "回合结束后，你可以令一名角色将手牌摸至体力上限（至多为5）。其下个回合开始时，若其手牌数为全场最多，则其此回合内使用的牌不能指定其他角色为目标。",
	"#gangzhi1": "死便死，降？断不能降！",
	"#gangzhi2": "只恨箭支太少，不能射杀汝等！",
	"#beizhan1": "今伐曹氏，譬如覆手之举。",
	"#beizhan2": "十，则围之；五，则攻之！",
	"#sp_shenpei:die": "吾君在北，但求面北而亡……",
};

export const characterTitle = {
	sp_shenpei: "总幕府",
};

export const rank = "bm";

export const rarity = "rare";
