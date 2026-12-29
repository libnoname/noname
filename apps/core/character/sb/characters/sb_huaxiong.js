import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sb_huaxiong: {
		sex: "male",
		group: "qun",
		hp: 3,
		maxHp: 4,
		hujia: 1,
		skills: ["new_reyaowu", "sbyangwei"],
	},
};

export const skill = {
	//华雄
	sbyangwei: {
		audio: 2,
		enable: "phaseUse",
		async content(event, trigger, player) {
			const drawEvent = player.draw(2);
			player.tempBanSkill("sbyangwei", "forever");
			player.addTempSkill("sbyangwei_effect");
			player.addSkill("sbyangwei_counter");
			await drawEvent;
		},
		ai: {
			order: 9,
			result: { player: 1 },
		},
		subSkill: {
			effect: {
				audio: "sbyangwei",
				equipSkill: false,
				inherit: "qinggang_skill",
				charlotte: true,
				nopop: true,
				mod: {
					targetInRange(card) {
						if (card.name === "sha") {
							return true;
						}
					},
					cardUsable(card, player, num) {
						if (card.name === "sha") {
							return num + 1;
						}
					},
				},
				mark: true,
				marktext: "威",
				intro: { content: "使用【杀】的次数上限+1且无距离限制且无视防具" },
			},
			counter: {
				trigger: { player: "phaseJieshu" },
				silent: true,
				popup: false,
				forced: true,
				charlotte: true,
				onremove: true,
				async content(event, trigger, player) {
					if (!player.storage.sbyangwei_counter) {
						player.storage.sbyangwei_counter = true;
					} else {
						player.removeSkill("sbyangwei_counter");
						delete player.storage[`temp_ban_sbyangwei`];
					}
				},
			},
		},
	},
};

export const translate = {
	sb_huaxiong_prefix: "谋",
	sb_huaxiong: "谋华雄",
	sbyangwei: "扬威",
	sbyangwei_info: "出牌阶段，你可以摸两张牌，令此技能于你的下下个结束阶段前失效，且你获得如下效果直到回合结束：使用【杀】无距离限制，次数上限+1且无视防具。",
	"#sbyangwei1": "哈哈哈哈！现在谁不知我华雄？",
	"#sbyangwei2": "定要关外诸侯，知我威名！",
	"#sb_huaxiong:die": "小小马弓手，竟然……啊……",
	"#new_reyaowu_sb_huaxiong1": "俞涉小儿，岂是我的对手！",
	"#new_reyaowu_sb_huaxiong2": "上将潘凤？哼！还不是死在我刀下！",
};

export const characterTitle = {
	sb_huaxiong: "跋扈雄狮",
};

export const rank = "b";

export const rarity = "rare";
