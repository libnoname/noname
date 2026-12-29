import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	huanggai: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["kurou"],
	},
};

export const skill = {
	kurou: {
		audio: 2,
		enable: "phaseUse",
		prompt: "失去1点体力并摸两张牌",
		delay: false,
		manualConfirm: true,
		async content(event, trigger, player) {
			player.loseHp(1);
			player.draw(2, "nodelay");
		},
		ai: {
			basic: {
				order: 1,
			},
			result: {
				player(player) {
					if (player.needsToDiscard(3) && !player.hasValueTarget({ name: "sha" }, false)) {
						return -1;
					}
					if (player.countCards("h") >= player.hp - 1) {
						return -1;
					}
					if (player.hp < 3) {
						return -1;
					}
					return 1;
				},
			},
		},
	},
};

export const translate = {
	huanggai: "黄盖",
	kurou: "苦肉",
	kurou_info: "出牌阶段，你可以失去1点体力，然后摸两张牌。",
	"#kurou1": "请鞭笞我吧，公瑾！",
	"#kurou2": "赴汤蹈火，在所不辞。",
	"#huanggai:die": "失血……过多了……",
};

export const characterTitle = {
	huanggai: "轻身为国",
};

export const characterIntro = {
	huanggai: "字公覆，零陵郡泉陵县人。官至偏将军、武陵太守。以苦肉计骗曹孟德，亲往诈降，火烧战船，重创敌军。",
};

export const rank = "c";

export const rarity = "junk";
