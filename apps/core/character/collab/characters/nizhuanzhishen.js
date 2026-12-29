import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	nizhuanzhishen: {
		sex: "male",
		group: "shen",
		hp: 4,
		maxHp: 5,
		skills: ["dcfanzhuan", "dcniyun"],
		names: "null|null",
	},
};

export const skill = {
	//逆转之神
	dcfanzhuan: {
		audio: 1,
		trigger: {
			global: ["phaseBegin"],
		},
		round: 1,
		check: (event, player) => player.getHp() < player.getDamagedHp(),
		async content(event, trigger, player) {
			let hp = player.hp;
			let damageHp = player.getDamagedHp();
			let num = hp - damageHp;
			if (num != 0) {
				const numx = Math.abs(num);
				await player[num > 0 ? "loseHp" : "recover"](numx);
				await player.draw(numx);
			}
		},
	},
	dcniyun: {
		audio: 1,
		mod: {
			cardUsable(card, player, num) {
				if (card.name == "sha") {
					return num + player.getDamagedHp();
				}
			},
			attackRange(player, num) {
				return num + player.getDamagedHp();
			},
		},
	},
};

export const translate = {
	nizhuanzhishen: "逆转之神",
	dcfanzhuan: "反转",
	dcfanzhuan_info: "每轮限一次，每个回合开始时，你可以将你的体力值调整为已损失体力值并摸变化值张牌。",
	dcniyun: "逆运",
	dcniyun_info: "锁定技，你的攻击范围和使用【杀】的次数上限均+X（X为你已损失体力值）。",
	"#dcfanzhuan1": "开！",
	"#dcniyun1": "开！",
};

export const characterTitle = {
	nizhuanzhishen: "奶米",
};

export const rank = "bm";

export const rarity = "rare";
