import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_zhangyì: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["dcmurui", "dcaoren"],
	},
};

export const skill = {
	//张翼
	dcmurui: {
		//direct打赢复活赛力
		audio: 2,
		trigger: {
			global: ["roundStart", "phaseAfter"],
			player: "phaseBegin",
		},
		filter(event, player, name) {
			if (player.getStorage("dcmurui_filter").includes(name)) {
				return false;
			}
			return (name === "phaseAfter" && game.getGlobalHistory("everything", evt => evt.name == "die").length) || ["phaseBegin", "roundStart"].includes(name);
		},
		direct: true,
		clearTime: true,
		async content(event, trigger, player) {
			let name = event.triggername;
			player
				.when({ player: ["useCardAfter", "dcmurui"] }, false)
				.filter((evt, player, namex) => {
					return namex === "dcmurui" || (player.getStorage("dcmurui").includes(evt.card) && ["sourceDamage", "damage"].some(type => game.hasPlayer2(current => current.hasHistory(type, evtx => evt.card === evtx.card))));
				})
				.assign({ firstDo: true })
				.step(async (event, trigger, player) => {
					if (event.triggername === "dcmurui") {
						return;
					}
					await player.draw(2);
					player.markAuto("dcmurui_filter", name);
					player.markSkill("dcaoren");
				})
				.finish();
			const result = await player
				.chooseToUse("使用一张牌，若造成伤害则不能再于此时用牌")
				.set("oncard", () => {
					const event = get.event(),
						{ card, player } = event;
					player.markAuto("dcmurui", [card]);
				})
				.set("addCount", false)
				.set("logSkill", event.name)
				.forResult();
			await event.trigger("dcmurui");
		},
	},
	dcaoren: {
		audio: 2,
		intro: {
			markcount: (_, player) => player.getStorage("dcmurui_filter").length - player.countMark("dcaoren_used"),
			content: (_, player) => "当前剩余发动次数：" + (player.getStorage("dcmurui_filter").length - player.countMark("dcaoren_used")),
		},
		trigger: {
			player: "useCardAfter",
		},
		filter: (event, player) => player.countMark("dcaoren_used") < player.getStorage("dcmurui_filter").length && get.type(event.card) === "basic" && event.cards.filterInD().length,
		async content(event, trigger, player) {
			await player.gain(trigger.cards.filterInD(), "gain2");
			player.addMark("dcaoren_used", 1, false);
			player.addTempSkill("dcaoren_used", "roundStart");
		},
		ai: {
			combo: "dcmurui",
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
			},
		},
	},
};

export const translate = {
	dc_zhangyì: "新杀张翼",
	dc_zhangyì_prefix: "新杀",
	dcmurui: "暮锐",
	dcmurui_info: "你可于以下时机点使用一张牌：1、每轮开始时；2、有角色死亡的回合结束后；3、你的回合开始时。若此牌造成了伤害，则你摸两张牌并删除对应选项。",
	dcaoren: "鏖刃",
	dcaoren_info: "每轮限X次（X为“暮锐”中已删除选项数），你使用的基本牌结算完毕后，可将之收回手牌。",
	"#dcmurui1": "背水一战，将至绝地而何畏死。",
	"#dcmurui2": "破釜沉舟，置之死地而后生。",
	"#dcaoren1": "为国效死，百战不殆。",
	"#dcaoren2": "血染沙场，一往无前。",
	"#dc_zhangyì:die": "大汉，万胜！",
};

export const dynamicTranslate = {
	dcmurui: player => {
		let filters = [
			{ key: "roundStart", text: "1、每轮开始时;" },
			{ key: "phaseAfter", text: "2、有角色死亡的回合结束后;" },
			{ key: "phaseBegin", text: "3、你的回合开始时。" },
		];

		let storage = player.getStorage("dcmurui_filter");
		let str = filters
			.filter(f => !storage.includes(f.key))
			.map(f => f.text)
			.join("");

		return `你可于以下时机点使用一张牌:${str || "无时机。"}若此牌造成了伤害，则你摸两张牌并删除对应选项。`;
	},
};

export const characterTitle = {
	dc_zhangyì: "执忠守义",
};

export const rank = "bp";

export const rarity = "rare";
