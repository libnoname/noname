import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jin_yanghu: {
		sex: "male",
		group: "jin",
		hp: 4,
		skills: ["huaiyuan", "chongxin", "dezhang"],
	},
};

export const translate = {
	"#jin_yanghu:die": "当断不断，反受其乱……",
	"#huaiyuan1": "当怀远志，砥砺奋进。",
	"#huaiyuan2": "举有成资，谋有全策。",
	"#chongxin1": "非诚不行，无信不立。",
	"#chongxin2": "以诚待人，可得其心。",
	"#dezhang1": "以德怀柔，广得军心。",
	"#dezhang2": "德彰四海，威震八荒。",
};

export const rank = "bp";

export const rarity = "rare";
