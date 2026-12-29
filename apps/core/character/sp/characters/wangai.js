import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	wangai: {
		sex: "female",
		group: "wei",
		hp: 4,
		skills: ["qinmian"],
	},
};

export const skill = {
	//王皑（春丽来咯）
	qinmian: {
		audio: 2,
		trigger: { player: ["phaseZhunbeiBegin", "damageEnd"] },
		getIndex: event => (event.name == "damage" ? event.num : 1),
		check: () => true,
		frequent: true,
		async content(event, trigger, player) {
			await player.draw({
				num: 1,
				gaintag: [event.name],
			});
		},
		group: "qinmian_damage",
		subSkill: {
			damage: {
				audio: "qinmian",
				trigger: { global: "phaseEnd" },
				filter(event, player) {
					return player.hasCards("h", card => card.hasGaintag("qinmian"));
				},
				logTarget: () => _status.currentPhase,
				isAllQinmian(player) {
					return !player.hasCards("h", card => !card.hasGaintag("qinmian"));
				},
				prompt2(event, player) {
					const target = _status.currentPhase;
					const num = get.info("qinmian_damage").isAllQinmian(player) ? player.countCards("h") : 1;
					return `将所有“勤励”牌置入弃牌堆，然后对${get.translation(target)}造成${num}点伤害`;
				},
				check(event, player) {
					const target = _status.currentPhase;
					const cards = player.getCards("h", card => card.hasGaintag("qinmian"));
					const bool = get.info("qinmian_damage").isAllQinmian(player);
					const eff = get.damageEffect(target, player, player);
					if (eff > 0) {
						if (bool) {
							return true;
						}
						if (get.value(cards) < 7) {
							return true;
						}
					}
					return false;
				},
				async content(event, trigger, player) {
					const {
						targets: [target],
					} = event;
					const cards = player.getCards("h", card => card.hasGaintag("qinmian"));
					const bool = get.info("qinmian_damage").isAllQinmian(player);
					await player.loseToDiscardpile({ cards });
					await target.damage({ num: bool ? cards.length : 1 });
				},
			},
		},
	},
};

export const translate = {
	wangai: "王皑",
	qinmian: "勤励",
	qinmian_info: "准备阶段或当你受到1点伤害后，你摸一张牌。每回合结束时，你可将所有“勤励”牌置入弃牌堆，对当前回合角色造成1点伤害；若你因此失去所有手牌，改为对其造成等量伤害。",
	"#qinmian1": "巾帼善技击，只以武道论高低。",
	"#qinmian2": "心慎身稳，交手便见真章。",
	"#wangai:die": "武道漫漫，今日妾至半途。",
};

export const characterTitle = {
	wangai: "流水行云",
};

export const characterIntro = {
	wangai: "王氏（生卒年不详），太原祁县人，王凌之妹，郭淮之妻。勤励抚养与郭淮五子。王凌谋立楚王彪失败后，王凌被夷三族，王皑牵连其中。王皑五子叩头求情，郭淮命数千骑追还王皑，上书与司马懿求情，得到宽宥。",
};

export const rank = "b";

export const rarity = "rare";
