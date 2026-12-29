import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_liuyu: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["dcsuifu", "dcpijing"],
	},
};

export const skill = {
	//刘虞
	dcsuifu: {
		audio: 2,
		trigger: { global: "phaseJieshuBegin" },
		filter(event, player) {
			if (player === event.player) {
				return false;
			}
			let num = 0;
			game.countPlayer(current => {
				if (current === player || current.getSeatNum() === 1) {
					current.getHistory("damage", evt => {
						num += evt.num;
					});
				}
			});
			return num >= 2;
		},
		seatRelated: true,
		logTarget: "player",
		check(event, player) {
			return get.attitude(player, event.player) <= 0;
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			const cards = target.getCards("h");
			if (cards.length) {
				game.log(player, "将", target, "的", get.cnNumber(cards.length), "张手牌置于牌堆顶");
				target.$throw(cards.length, 1000);
				await target.lose(cards, ui.cardPile, "insert");
			}
			await game.delayx();
			await player.chooseUseTarget({ name: "wugu", isCard: true }, true);
		},
	},
	dcpijing: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget([1, game.countPlayer()], get.prompt("dcpijing"), "令任意名角色获得技能〖自牧〗")
				.set("ai", target => {
					return get.attitude(_status.event.player, target);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const { targets } = event;
			targets.add(player);
			await game.doAsyncInOrder(game.players, async target => {
				if (!targets.includes(target)) {
					return target.removeSkills("dczimu");
				} else {
					return target.addSkills("dczimu");
				}
			});
			await game.delayx();
		},
		derivation: "dczimu",
	},
	dczimu: {
		audio: 1,
		trigger: { player: "damageEnd" },
		forced: true,
		mark: true,
		logTarget(event, player) {
			return game
				.filterPlayer(current => {
					return current.hasSkill("dczimu", null, null, false);
				})
				.sortBySeat();
		},
		async content(event, trigger, player) {
			const { targets } = event;
			if (targets.length > 0) {
				if (targets.length === 1) {
					await targets[0].draw();
				} else {
					await game.asyncDraw(targets);
				}
			}
			await player.removeSkills("dczimu");
		},
		marktext: "牧",
		intro: {
			content: "锁定技。当你受到伤害后，你令所有拥有〖自牧〗的角色各摸一张牌，然后你失去〖自牧〗。",
		},
	},
};

export const translate = {
	dc_liuyu: "新杀刘虞",
	dc_liuyu_prefix: "新杀",
	dcsuifu: "绥抚",
	dcsuifu_info: "其他角色的结束阶段开始时，若你和一号位本回合内累计受到过的伤害值大于1，则你可以将该角色的所有手牌置于牌堆顶（没有则跳过），然后视为使用一张【五谷丰登】。",
	dcpijing: "辟境",
	dcpijing_info: `结束阶段开始时，你可以选择任意名角色。你令所有未选择的角色失去${get.poptip("dczimu")}，然后你和这些角色获得${get.poptip("dczimu")}。`,
	dczimu: "自牧",
	dczimu_info: `锁定技，当你受到伤害后，你令所有拥有${get.poptip("dczimu")}的角色各摸一张牌，然后你失去${get.poptip("dczimu")}。`,
	"#dcsuifu1": "以柔克刚，方是良策。",
	"#dcsuifu2": "镇抚边疆，为国家计。",
	"#dcpijing1": "群寇来袭，愿和将军同御外侮。",
	"#dcpijing2": "天下不宁，愿与阁下共守此州。",
	"#dc_liuyu:die": "公孙瓒谋逆，人人可诛！",
	"#dczimu1": "既为汉吏，当遵汉律。",
};

export const characterTitle = {
	dc_liuyu: "维城燕北",
};

export const rank = "bm";

export const rarity = "rare";
