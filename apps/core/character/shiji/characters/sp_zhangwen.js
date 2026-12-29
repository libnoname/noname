import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_zhangwen: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["gebo", "spsongshu"],
	},
};

export const skill = {
	//张温
	gebo: {
		audio: 2,
		trigger: { global: "recoverAfter" },
		forced: true,
		async content(event, trigger, player) {
			await game.cardsGotoSpecial(get.cards(), "toRenku");
		},
		ai: {
			combo: "spsongshu",
		},
	},
	spsongshu: {
		audio: 2,
		trigger: { global: "phaseDrawBegin1" },
		logTarget: "player",
		filter(event, player) {
			return event.player.hp > player.hp && player.hp > 0 && !event.numFixed && _status.renku.length > 0;
		},
		check(event, player) {
			const num = Math.min(5, player.hp, _status.renku.length);
			if (num <= event.num) {
				return get.attitude(player, event.player) < 0;
			}
			return false;
		},
		async content(event, trigger, player) {
			trigger.changeToZero();
			const num = Math.min(5, player.hp, _status.renku.length);
			const target = trigger.player;
			const result = await target
				.chooseButton({
					createDialog: [`选择获得${get.cnNumber(num)}张牌`, _status.renku],
					selectButton: num,
					forced: true,
				})
				.forResult();
			if (!result.bool || !result.links?.length) {
				return;
			}
			const cards = result.links;
			const gainEvent = target.gain({
				cards,
				animate: "gain2",
				areaNames: ["fromRenku"],
			});
			target.addTempSkill("spsongshu_block");
			await gainEvent;
		},
		init(player) {
			player.storage.renku = true;
		},
		subSkill: {
			block: {
				mod: {
					playerEnabled(card, player, target) {
						if (player !== target) {
							return false;
						}
					},
				},
				mark: true,
				intro: { content: "不能对其他角色使用牌" },
			},
		},
		ai: {
			combo: "gebo",
		},
	},
};

export const translate = {
	sp_zhangwen_prefix: "手杀",
	sp_zhangwen: "手杀张温",
	gebo: "戈帛",
	gebo_info: "锁定技，当有角色回复体力后，你将牌堆顶的一张牌置入仁库。",
	spsongshu: "颂蜀",
	spsongshu_info: "其他角色的摸牌阶段开始时，若其体力值大于你且仁库内有牌，则你可以令其放弃摸牌。其改为获得X张仁（X为你的体力值且至多为5），且本回合内不能使用牌指定其他角色为目标。",
	"#gebo1": "握手言和，永罢刀兵。",
	"#gebo2": "重归于好，摒弃前仇。",
	"#spsongshu1": "称美蜀政，祛其疑贰之心。",
	"#spsongshu2": "蜀地君明民乐，实乃太平之治。",
	"#sp_zhangwen:die": "自招罪谴，诚可悲疚……",
};

export const characterTitle = {
	sp_zhangwen: "报德炀和",
};

export const rank = "bm";

export const rarity = "junk";
