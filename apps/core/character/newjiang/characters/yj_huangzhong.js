import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yj_huangzhong: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["spshidi", "spyishi", "spqishe"],
	},
};

export const skill = {
	//猩黄忠
	spshidi: {
		audio: 2,
		trigger: { player: ["phaseZhunbeiBegin", "phaseJieshuBegin"] },
		zhuanhuanji: "number",
		filter(event, player) {
			return player.countMark("spshidi") % 2 == ["phaseJieshu", "phaseZhunbei"].indexOf(event.name);
		},
		logAudio(event, player) {
			return "spshidi" + (2 - (player.countMark("spshidi") % 2)) + ".mp3";
		},
		forced: true,
		async content(event, trigger, player) {
			player.changeZhuanhuanji("spshidi");
		},
		mod: {
			globalFrom(from, to, distance) {
				if (from.countMark("spshidi") % 2 == 0) {
					return distance - 1;
				}
			},
			globalTo(from, to, distance) {
				if (to.countMark("spshidi") % 2 == 1) {
					return distance + 1;
				}
			},
			aiOrder(player, card, num) {
				if (player.countMark("spshidi") % 2 == 0 && card.name == "sha" && get.color(card) == "black") {
					return num + 0.1;
				}
			},
		},
		mark: true,
		marktext: "☯",
		intro: {
			content(storage, player) {
				return "已转换过" + (storage || 0) + "次";
			},
		},
		ai: {
			directHit_ai: true,
			skillTagFilter(player, tag, arg) {
				if (!arg || !arg.card || !arg.target || arg.card.name != "sha") {
					return false;
				}
				return player.countMark("spshidi") % 2 == 0 && get.color(arg.card) == "black";
			},
		},
		group: ["spshidi_use", "spshidi_beused"],
		subSkill: {
			use: {
				audio: "spshidi1.mp3",
				trigger: { player: "useCard" },
				forced: true,
				filter(event, player) {
					return event.card.name == "sha" && player.countMark("spshidi") % 2 == 0 && get.color(event.card, false) == "black";
				},
				async content(event, trigger, player) {
					trigger.directHit.addArray(game.players);
				},
			},
			beused: {
				audio: "spshidi2.mp3",
				trigger: { target: "useCardToTargeted" },
				forced: true,
				filter(event, player) {
					return event.card.name == "sha" && player.countMark("spshidi") % 2 == 1 && get.color(event.card, false) == "red";
				},
				async content(event, trigger, player) {
					trigger.directHit.add(player);
				},
			},
		},
	},
	spyishi: {
		audio: 2,
		trigger: { source: "damageBegin2" },
		filter(event, player) {
			return player != event.player && event.player.countCards("e") > 0;
		},
		check(event, player) {
			return (
				get.damageEffect(event.player, player, player) <= 0 ||
				(get.attitude(player, event.player) <= 0 &&
					!event.player.hasSkillTag("noe") &&
					event.player.hasCard(function (card) {
						return get.value(card) > 9 - event.player.hp;
					}, "e"))
			);
		},
		logTarget: "player",
		async content(event, trigger, player) {
			trigger.num--;
			await player.gainPlayerCard({
				target: trigger.player,
				position: "e",
				forced: true,
			});
		},
	},
	spqishe: {
		audio: 2,
		enable: "chooseToUse",
		viewAs: { name: "jiu" },
		filterCard: { type: "equip" },
		position: "hes",
		viewAsFilter(player) {
			return player.hasCard({ type: "equip" }, "ehs");
		},
		check(card) {
			if (_status.event.type == "dying") {
				return 1 / (get.value(card) || 0.5);
			}
			return 5 - get.value(card);
		},
		locked: false,
		mod: {
			maxHandcard(player, num) {
				return num + player.countCards("e");
			},
		},
	},
};

export const translate = {
	yj_huangzhong: "☆黄忠",
	yj_huangzhong_prefix: "☆",
	spshidi: "势敌",
	spshidi_info: "转换技，锁定技。①准备阶段/结束阶段开始时，若你发动此分支的累计次数为奇数/偶数，则你获得一个“☯”。②若你的“☯”数为偶数，则你至其他角色的距离-1，且你使用的黑色【杀】不可被响应。③若你的“☯”数为奇数，则其他角色至你的距离+1，且你不可响应红色【杀】。",
	spyishi: "义释",
	spyishi_info: "当你对装备区有牌的其他角色造成伤害时，你可令此伤害-1，然后获得其装备区内的一张牌。",
	spqishe: "骑射",
	spqishe_info: "你可以将一张装备牌当做【酒】使用。你的手牌上限+X（X为你装备区内的牌数）。",
	"#spshidi1": "诈败以射之，其必死矣！",
	"#spshidi2": "呃啊，中其拖刀计矣！",
	"#spyishi1": "昨日释忠之恩，今吾虚射以报。",
	"#spyishi2": "君刀不砍头颅，吾箭只射盔缨。",
	"#spqishe1": "诱敌之计已成，吾且拈弓搭箭！",
	"#spqishe2": "关羽即至吊桥，既已控弦，如何是好？",
	"#yj_huangzhong:die": "关云长义释黄某，吾又安忍射之……",
};

export const dynamicTranslate = {
	spshidi(player) {
		const bool = player.countMark("spshidi") % 2 != 0;
		let yang = "②若你的“☯”数为偶数，则你至其他角色的距离-1，且你使用的黑色【杀】不可被响应",
			yin = "③若你的“☯”数为奇数，则其他角色至你的距离+1，且你不可响应红色【杀】";
		if (bool) {
			yin = `<span class='bluetext'>${yin}</span>`;
		} else {
			yang = `<span class='firetext'>${yang}</span>`;
		}
		let start = "转换技，锁定技。①准备阶段/结束阶段开始时，若你发动此分支的累计次数为奇数/偶数，则你获得一个“☯”。",
			end = "。";
		return `${start}阳：${yang}；阴：${yin}${end}`;
	},
};

export const characterTitle = {
	yj_huangzhong: "强挚烈弓",
};

export const rank = "b";

export const rarity = "epic";
