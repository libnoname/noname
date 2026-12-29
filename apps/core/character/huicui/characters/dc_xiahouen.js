import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_xiahouen: {
		sex: "male",
		group: "wei",
		hp: 5,
		skills: ["chijian", "shiwu"],
		names: "夏侯|恩",
	},
};

export const skill = {
	// 夏侯恩
	chijian: {
		audio: 2,
		init(player, skill) {
			player.addExtraEquip(skill, "qinggang", true, player => player.hasEmptySlot(1) && lib.card.qinggang);
		},
		onremove(player, skill) {
			player.removeExtraEquip(skill);
		},
		mod: {
			cardUsable(card, player, num) {
				if (card.name === "sha" && player.isPhaseUsing()) return num + 1;
			},
		},
		group: "chijian_qinggang",
		subSkill: {
			qinggang: {
				mod: {
					attackRangeBase(player) {
						const num = lib.card.qinggang.distance.attackFrom;
						if (typeof num != "number" || !player.hasEmptySlot(1)) {
							return;
						}
						return Math.max(player.getEquipRange(player.getCards("e")), 1 - num);
					},
				},
				audio: "chijian",
				inherit: "qinggang_skill",
				filter(event, player) {
					if (!player.hasEmptySlot(1)) return false;
					return event.card.name == "sha";
				},
			},
		},
	},
	shiwu: {
		audio: 2,
		trigger: { global: "phaseBegin" },
		filter(event, player) {
			if (event.player === player) return false;
			const juedou = new lib.element.VCard({ name: "juedou", isCard: true });
			return player.canUse(juedou, event.player);
		},
		prompt2(event, player) {
			return `视为对${get.translation(event.player)}使用【决斗】，失败则本回合抢走你的剑`;
		},
		check(event, player) {
			const juedou = new lib.element.VCard({ name: "juedou", isCard: true });
			const target = event.player;
			const shas = target.mayHaveSha(player, "respond", null, "count") - player.mayHaveSha(player, "respond", null, "count");
			return get.effect(target, juedou, player, player) > 0 && get.attitude(player, target) <= 0 && shas <= 0;
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const target = trigger.player;
			const next = player.useCard({
				card: new lib.element.VCard({ name: "juedou", isCard: true }),
				targets: [target],
			});
			await next;
			if (player.hasHistory("sourceDamage", evt => evt.getParent(2) == next && evt.player === target)) {
				const card = get.cardPile(card => get.is.damageCard(card), "bottom");
				if (card) await player.gain(card, "draw");
			}
			if (target.hasHistory("sourceDamage", evt => evt.getParent(2) == next && evt.player === player)) {
				await target.addTempSkills("chijian", { player: "phaseEnd" });
				await player.removeSkills("chijian");
				target.when({ player: "phaseEnd" }).step(async () => {
					await player.addSkills("chijian");
				});
			}
		},
		group: "shiwu_lose",
		derivation: "chijian",
		subSkill: {
			lose: {
				audio: "shiwu",
				trigger: { player: "dieAfter" },
				filter(event, player) {
					return event.source?.isIn();
				},
				forced: true,
				locked: false,
				forceDie: true,
				async content(event, trigger, player) {
					await trigger.source.addSkills("chijian");
				},
			},
		},
	},
};

export const translate = {
	dc_xiahouen: "新杀夏侯恩",
	dc_xiahouen_prefix: "新杀",
	chijian: "持剑",
	chijian_info: `锁定技。①你于出牌阶段内使用【杀】的次数上限+1。②若你的武器栏为空，视为你装备着${get.poptip("qinggang")}。`,
	shiwu: "恃武",
	shiwu_info: `①其他角色的回合开始时，你可以视为对其使用【决斗】，若你以此法对其造成伤害，你从牌堆中获得一张伤害牌；若其以此法对你造成伤害，直到其回合结束，其获得${get.poptip("chijian")}且你失去${get.poptip("chijian")}。②一名角色杀死你后，其获得${get.poptip("chijian")}。`,
	"#chijian1": "嘎达！他赵云算个屁！出来混要讲实力！",
	"#chijian2": "嘎达！这叫大青釭！寻常人可背不起！",
	"#shiwu1": "唔！剑你背过吗？人你杀过吗？",
	"#shiwu2": "唔！这叫实力！你懂吗！",
	"#dc_xiahouen:die": "啊！我的剑！",
};

export const characterTitle = {
	dc_xiahouen: "乌禾同仓",
};

export const rank = "bp";
