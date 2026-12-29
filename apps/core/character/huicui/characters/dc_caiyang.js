import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_caiyang: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["dcxunji", "dcjiaofeng"],
	},
};

export const skill = {
	//蔡阳
	dcxunji: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterTarget(card, player, target) {
			return target != player && !player.getStorage("dcxunji_effect").includes(target);
		},
		async content(event, trigger, player) {
			const { target } = event;
			player.markAuto("dcxunji_effect", [target]);
			player.addTempSkill("dcxunji_effect", { player: "die" });
			target.addTempSkill("dcxunji_mark", { player: "phaseEnd" });
		},
		ai: {
			order: 1,
			result: {
				player(player, target) {
					if (player.hp < 2) {
						return 0;
					}
					return get.effect(target, { name: "juedou" }, player, player);
				},
			},
		},
		subSkill: {
			mark: {
				mark: true,
				marktext: "嫉",
				intro: { content: "你已经被盯上了！" },
			},
			effect: {
				audio: "dcxunji",
				charlotte: true,
				trigger: { global: "phaseJieshuBegin" },
				forced: true,
				popup: false,
				onremove: true,
				filter(event, player) {
					return player.getStorage("dcxunji_effect").includes(event.player);
				},
				async content(event, trigger, player) {
					const target = trigger.player;
					if (target.getHistory("useCard", evt => get.color(evt.card) == "black").length > 0 && player.canUse("juedou", target)) {
						await player.useCard({ name: "juedou", isCard: true }, target, event.name);
					}
					player.unmarkAuto(event.name, [target]);
					if (!player.getStorage(event.name).length) {
						player.removeSkill(event.name);
					}
				},
				group: "dcxunji_loseHp",
			},
			loseHp: {
				trigger: { source: "damageSource" },
				forced: true,
				popup: false,
				filter(event, player) {
					return event.card && event.card.name == "juedou" && event.getParent().skill == "dcxunji_effect" && event.player.isIn();
				},
				async content(event, trigger, player) {
					trigger.player.line(player);
					player.damage(trigger.num, trigger.player);
				},
			},
		},
	},
	dcjiaofeng: {
		audio: 2,
		trigger: { source: "damageBegin1" },
		forced: true,
		usable: 1,
		filter(event, player) {
			return player.isDamaged() && !player.getHistory("sourceDamage").length;
		},
		async content(event, trigger, player) {
			var num = player.getDamagedHp();
			if (num > 0) {
				player.draw();
			}
			if (num > 1) {
				trigger.num++;
			}
			if (num > 2) {
				player.recover();
			}
		},
	},
};

export const translate = {
	dc_caiyang: "蔡阳",
	dcxunji: "寻嫉",
	dcxunji_info: "出牌阶段限一次，你可以选择一名其他角色。该角色的下个结束阶段开始时，若其此回合使用过黑色牌，则你视为对其使用一张【决斗】，且当此【决斗】对其造成伤害后，其对你造成等量的伤害。",
	dcjiaofeng: "交锋",
	dcjiaofeng_info: "锁定技，每回合限一次，当你造成伤害时，若你本回合内未造成过其他伤害且你已损失的体力值：大于0，则你摸一张牌；大于1，则此伤害+1；大于2，则你回复1点体力。",
	"#dcxunji1": "待拿下你，再找丞相谢罪。",
	"#dcxunji2": "姓关的，我现在就来抓你！",
	"#dcjiaofeng1": "此击透骨，亦解骨肉之痛。",
	"#dcjiaofeng2": "关羽？哼，不过如此！",
	"#dc_caiyang:die": "何处来的鼓声？",
};

export const characterTitle = {
	dc_caiyang: "一据千里",
};

export const rank = "bm";

export const rarity = "rare";
