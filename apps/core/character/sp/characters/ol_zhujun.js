import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_zhujun: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["olcuipo"],
	},
};

export const skill = {
	//朱儁
	olcuipo: {
		audio: 2,
		trigger: { player: "useCard" },
		forced: true,
		filter(event, player) {
			return get.cardNameLength(event.card) == player.getHistory("useCard").indexOf(event) + 1;
		},
		async content(event, trigger, player) {
			const card = trigger.card;
			if (card.name === "sha" || (get.type(card) === "trick" && get.tag(card, "damage") > 0)) {
				trigger.baseDamage++;
			} else {
				player.draw();
			}
		},
		/*
		trigger:{source:'damageBegin1'},
		forced:true,
		filter:function(event,player){
			var card=event.card;
			if(player!=_status.currentPhase||!card||event.getParent().type!='card') return false;
			return get.cardNameLength(card)==player.getHistory('useCard').indexOf(event.getParent(2))+1;
		},
		content:function(){
			trigger.num++;
		},*/
		mod: {
			aiOrder(player, card, num) {
				if (typeof card == "object" && get.cardNameLength(card) == player.getHistory("useCard").length + 1) {
					return num + 10;
				}
			},
		},
	},
};

export const translate = {
	ol_zhujun: "OL朱儁",
	ol_zhujun_prefix: "OL",
	olcuipo: "摧破",
	olcuipo_info: "锁定技，当你使用牌时，若此牌是你本回合使用的第X张牌（X为此牌牌名的字数），则：{若此牌为【杀】或伤害类锦囊牌，则此牌的伤害值基数+1，否则你摸一张牌}。",
	"#olcuipo1": "虎贲冯河，何惧千城！",
	"#olcuipo2": "长锋在手，万寇辟易。",
	"#ol_zhujun:die": "李郭匹夫，安敢辱我！",
};

export const characterTitle = {
	ol_zhujun: "征无疑虑",
};

export const rank = "b";

export const rarity = "junk";
