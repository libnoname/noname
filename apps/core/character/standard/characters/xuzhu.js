import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xuzhu: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["luoyi"],
	},
};

export const skill = {
	luoyi: {
		audio: 2,
		trigger: { player: "phaseDrawBegin2" },
		check(event, player) {
			if (player.skipList.includes("phaseUse") || player.countCards("h") < 3) {
				return false;
			}
			if (!player.hasSha()) {
				return false;
			}
			return game.hasPlayer(current => get.attitude(player, current) < 0 && player.canUse("sha", current));
		},
		preHidden: true,
		filter(event, player) {
			return !event.numFixed && event.num > 0;
		},
		async content(event, trigger, player) {
			player.addTempSkill("luoyi2", "phaseJieshuBegin");
			trigger.num--;
		},
	},
	luoyi2: {
		trigger: { source: "damageBegin1" },
		sourceSkill: "luoyi",
		filter(event) {
			return event.card && (event.card.name === "sha" || event.card.name === "juedou") && event.notLink();
		},
		charlotte: true,
		forced: true,
		async content(event, trigger, player) {
			trigger.num++;
		},
		ai: {
			damageBonus: true,
		},
	},
};

export const translate = {
	xuzhu: "许褚",
	luoyi: "裸衣",
	luoyi2: "裸衣",
	luoyi_info: "摸牌阶段，你可以少摸一张牌。若如此做，当你本回合内使用【杀】或【决斗】造成伤害时，此伤害+1。",
	"#luoyi1": "脱！",
	"#luoyi2": "谁来与我大战三百回合？",
	"#xuzhu:die": "冷，好冷啊……",
};

export const characterTitle = {
	xuzhu: "虎痴",
};

export const characterIntro = {
	xuzhu: "字仲康，谯国谯县人。和典韦一同统率着曹操的亲卫队“虎卫军”。因为他十分勇猛，所以有“虎痴”的绰号。曾有裸衣斗马超之举。",
};

export const rank = "d";

export const rarity = "junk";
