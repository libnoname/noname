import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_mio: {
		sex: "female",
		group: "key",
		hp: 3,
		skills: ["mio_tuifu", "mio_tishen"],
		names: "西园|美鱼",
	},
};

export const skill = {
	//西园美鱼
	mio_tuifu: {
		trigger: { global: "damageBegin1" },
		forced: true,
		filter(event, player) {
			return event.source && event.source.sameSexAs(event.player);
		},
		async content(event, trigger, player) {
			await player.draw();
		},
	},
	mio_tishen: {
		trigger: { player: "phaseZhunbeiBegin" },
		limited: true,
		forceunique: true,
		charlotte: true,
		skillAnimation: true,
		animationColor: "water",
		filter(event, player) {
			return player.isDamaged();
		},
		check(event, player) {
			if (![player.name1, player.name2].includes("key_mio")) {
				return false;
			}
			return player.hp <= 1 || player.getDamagedHp() > 1;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const num = player.maxHp - player.hp;
			await player.recover(num);
			await player.draw(num);
			if (_status.characterlist && _status.characterlist.includes("key_midori")) {
				player.reinitCharacter("key_mio", "key_midori", false);
			}
		},
	},
};

export const translate = {
	key_mio: "西园美鱼",
	mio_tuifu: "推腐",
	mio_tuifu_info: "锁定技，当一名角色对一名同性角色造成伤害时，你摸一张牌。",
	mio_tishen: "替身",
	mio_tishen_info: "异能技，限定技，准备阶段，你可以将体力值回复至体力上限并摸等同于回复量的牌，然后将武将牌替换为【西园美鸟】。",
	mio_tishen_append: `<span style="font-family:yuanli">异能技：带有Charlotte标签，带有该标签的技能不受【技能失效】效果以及【技能失去】效果的影响</span>`,
};

export const rank = "s";

export const rarity = "epic";
