import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_abyusa: {
		sex: "female",
		group: "key",
		hp: 3,
		skills: ["abyusa_jueqing", "abyusa_dunying"],
		names: "null|游佐",
	},
};

export const skill = {
	//游佐
	abyusa_jueqing: {
		audio: 2,
		trigger: { source: "damageBegin2" },
		skillAnimation: true,
		animationColor: "water",
		filter(event, player) {
			return player != event.player && !player.storage.abyusa_jueqing_rewrite;
		},
		prompt2(event, player) {
			let num = get.cnNumber(2 * event.num, true);
			return "令即将对其造成的伤害翻倍至" + num + "点，并令自己失去" + get.cnNumber(event.num) + "点体力";
		},
		check(event, player) {
			return (
				player.hp > event.num &&
				event.player.hp > event.num &&
				!event.player.hasSkillTag("filterDamage", null, {
					player: player,
					card: event.card,
				}) &&
				get.attitude(player, event.player) < 0
			);
		},
		locked(skill, player) {
			return player && player.storage.abyusa_jueqing_rewrite;
		},
		logTarget: "player",
		async content(event, trigger, player) {
			await player.loseHp(trigger.num);
			trigger.num *= 2;
			player.storage.abyusa_jueqing_rewrite = true;
		},
		derivation: "abyusa_jueqing_rewrite",
		group: "abyusa_jueqing_rewrite",
		subSkill: {
			rewrite: {
				audio: "abyusa_jueqing",
				trigger: { source: "damageBefore" },
				forced: true,
				charlotte: true,
				filter(event, player) {
					return player.storage.abyusa_jueqing_rewrite == true;
				},
				check() {
					return false;
				},
				async content(event, trigger, player) {
					trigger.cancel();
					await trigger.player.loseHp(trigger.num);
				},
				ai: {
					jueqing: true,
					skillTagFilter(player) {
						return player.storage.abyusa_jueqing_rewrite == true;
					},
				},
			},
		},
	},
	abyusa_dunying: {
		audio: 2,
		trigger: { player: ["phaseZhunbeiBegin", "phaseJieshuBegin"] },
		forced: true,
		filter(event, player) {
			return player.isDamaged();
		},
		async content(event, trigger, player) {
			await player.draw(player.getDamagedHp());
		},
		mod: {
			globalTo(from, to, num) {
				return num + to.getDamagedHp();
			},
		},
	},
};

export const translate = {
	key_abyusa: "游佐",
	abyusa_jueqing: "绝情",
	abyusa_jueqing_info: "当你对其他角色造成伤害时，你可以令此伤害值+X。若如此做，你失去X点体力，并于此伤害结算完成后修改此技能（X为伤害值）。",
	abyusa_jueqing_1st: "绝情",
	abyusa_jueqing_rewrite: "绝情·改",
	abyusa_jueqing_rewrite_info: "锁定技，你即将造成的伤害均视为失去体力。",
	abyusa_dunying: "遁影",
	abyusa_dunying_info: "锁定技，其他角色计算与你的距离时+X。准备阶段和结束阶段，你摸X张牌（X为你已损失的体力值）。",
	"#abyusa_jueqing1": "私は感情など持ち合わせていませんので",
	"#abyusa_jueqing2": "人をお化けのように言わないでください",
	"#abyusa_dunying1": "だからそれはあなたが気づいていないだけで、いきなり現れたりなどしていません",
	"#abyusa_dunying2": "ちゃんと歩いてあなたの前に現れています。それに気づくか気づかないかはあなた次第かと",
	"#key_abyusa:die": "嗯…",
};

export const rank = "b";

export const rarity = "legend";
