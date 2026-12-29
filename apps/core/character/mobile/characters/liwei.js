import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	liwei: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["jiaohua"],
		dieAudios: ["tw_liwei"],
	},
};

export const skill = {
	//李遗
	jiaohua: {
		onremove: true,
		audio: "twjiaohua",
		enable: "phaseUse",
		usable: 2,
		chooseButton: {
			dialog(event, player) {
				return ui.create.dialog("###教化###选择一种牌的类型，令一名角色从牌堆获得此类型的一张牌");
			},
			chooseControl(event, player) {
				var list = ["basic", "trick", "equip"].filter(type => !player.getStorage("jiaohua").includes(type));
				list.push("cancel2");
				return list;
			},
			check(event, player) {
				var list = ["trick", "equip", "basic"].filter(type => !player.getStorage("jiaohua").includes(type));
				return list[0];
			},
			backup(result, player) {
				return {
					type: result.control,
					audio: "twjiaohua",
					filterCard: () => false,
					selectCard: -1,
					filterTarget: true,
					async content(event, trigger, player) {
						var type = lib.skill.jiaohua_backup.type;
						var card = get.cardPile2(card => get.type2(card) == type);
						if (card) {
							await event.target.gain(card, "gain2");
						} else {
							game.log("但牌堆里已经没有", "#y" + get.translation(type) + "牌", "了！");
						}
						player.markAuto("jiaohua", [lib.skill.jiaohua_backup.type]);
						if (!["basic", "trick", "equip"].some(type => !player.getStorage("jiaohua").includes(type))) {
							player.popup("教化");
							player.unmarkAuto("jiaohua", player.getStorage("jiaohua"));
							game.log(player, "清空了", "#g【教化】", "记录");
						}
					},
					ai: {
						result: { target: 1 },
					},
				};
			},
			prompt(result, player) {
				return "令一名角色从牌堆中获得一张" + get.translation(result.control) + "牌";
			},
		},
		ai: {
			order: 7,
			result: { player: 1 },
		},
		intro: { content: "已记录$牌" },
	},
};

export const translate = {
	liwei: "李遗",
	jiaohua: "教化",
	jiaohua_backup: "教化",
	jiaohua_info: `出牌阶段限两次，你可以选择一个未被此技能记录过的牌的类型，令一名角色从牌堆中获得一张此类型的牌，然后记录此类型，若基本、锦囊、装备均已被你发动此技能记录，则你清空此技能记录。`,
	"#liwei:die": "安南重任，万不可轻之……",
};

export const characterTitle = {
	liwei: "伏被俞元",
};

export const rank = "b";

export const rarity = "rare";
