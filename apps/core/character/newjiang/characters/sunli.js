import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sunli: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["kangli"],
	},
};

export const skill = {
	//一将2023
	//孙礼
	kangli: {
		audio: 2,
		trigger: {
			player: "damageEnd",
			source: "damageSource",
		},
		frequent: true,
		async content(event, trigger, player) {
			await player.draw({ num: 2, gaintag: ["kangli"] });
			player.when({ source: "damageBegin1" }).step(async (event, trigger, player) => {
				const cards = player.getCards("h", card => card.hasGaintag("kangli") && lib.filter.cardDiscardable(card, player, "kangli"));
				if (cards.length) {
					await player.discard({ cards });
				}
			});
		},
		ai: {
			maixie: true,
		},
	},
};

export const translate = {
	sunli: "孙礼",
	kangli: "伉厉",
	kangli_info: "当你造成或受到伤害后，你可以摸两张牌。然后你下次造成伤害时弃置这些牌。",
	"#kangli1": "地界纷争皋陶难断，然图藏天府，坐上可明。",
	"#kangli2": "正至歉岁，难征百姓于役，望陛下明鉴。",
	"#sunli:die": "国无矩不立，何谓之方圆？",
};

export const characterTitle = {
	sunli: "百炼公才",
};

export const characterIntro = {
	sunli: "孙礼（？—250年），字德达，涿郡容城县人。三国时期曹魏名将。曹操平定幽州后，孙礼被征召为司空军谋掾。后被任命为河间郡丞，升至荥阳都尉。后孙礼被调为鲁国相。历任山阳、平原、平昌、琅邪郡太守。从大司马曹休在夹石征吴，孙礼谏其不可深入作战，曹休不听遂战败。后孙礼调任阳平郡太守。明帝时入为尚书，受遗诏拜大将军长史，加散骑常侍。曹爽令孙礼出任扬州刺史，加管伏波将军，赐爵关内侯。孙礼率兵御东吴军队，奋不顾身，贼众乃退。朝廷赐绢七百匹，孙礼皆以绢付亡者家，无以入身。后征拜少府，出为荆州刺史，迁冀州牧。爽见礼奏，大怒，劾礼怨望，结刑五岁。在家期年，众人多以为言，除城门校尉。出为并州刺史，加振武将军，使持节，护匈奴中郎将。爽诛后，入为司隶校尉。迁司空，封大利亭侯，邑一百户。嘉平二年（250年），孙礼去世，谥号景侯。其孙孙元继承爵位。《全三国文》录有孙礼文一篇《清河平原争界案图宜属平原疏》。陈寿评曰“孙礼刚断伉厉”。",
};

export const rank = "a";

export const rarity = "epic";
