import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	huzun: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["dczhantao", "dcanjing"],
	},
};

export const skill = {
	//胡遵
	dczhantao: {
		getNumber(card) {
			if (get.is.convertedCard(card)) {
				return card.cards.reduce((num, card) => num + get.number(card, false), 0);
			}
			if (typeof get.number(card, false) === "number") {
				return get.number(card, false);
			}
			return null;
		},
		audio: 2,
		trigger: { global: "damageEnd" },
		filter(event, player) {
			if (!event.card || !event.player.isIn() || (event.player !== player && !player.inRange(event.player))) {
				return false;
			}
			return event.source !== player && typeof get.info("dczhantao").getNumber(event.card) === "number";
		},
		check(event, player) {
			if (!event.source?.isIn() || !event.card || typeof get.number(event.card) !== "number") {
				return 0;
			}
			return get.effect(event.source, { name: "sha" }, player, player) >= 0;
		},
		logTarget: "player",
		prompt2(event, player) {
			let str = "你可以判定";
			if (event.source?.isIn()) {
				const num = get.info("dczhantao").getNumber(event.card);
				str += `，若判定结果点数大于${num}，你视为对${get.translation(event.source)}使用一张【杀】。`;
			} else {
				str += "。";
			}
			return str;
		},
		async content(event, trigger, player) {
			player
				.judge(card => {
					const eventName = get.event().eventName;
					const evt = get.event().getParent(eventName).getTrigger();
					if (!evt.source?.isIn() || !evt.card || typeof get.info("dczhantao").getNumber(evt.card) !== "number") {
						return 0;
					}
					if (get.number(card) > get.info("dczhantao").getNumber(evt.card)) {
						return 1.5;
					}
					return 0;
				})
				.set("judge2", result => result.bool)
				.set("callback", async event => {
					const evtx = event.getParent();
					const evt = event.getParent(evtx.eventName).getTrigger();
					if (!evt.source?.isIn() || !evt.card || typeof get.info("dczhantao").getNumber(evt.card) !== "number") {
						return;
					}
					if (event.judgeResult.number > get.info("dczhantao").getNumber(evt.card)) {
						const sha = new lib.element.VCard({ name: "sha", isCard: true });
						const target = evt.source;
						if (player.canUse(sha, target, false, false)) {
							player.useCard(sha, target, false);
						}
					}
				})
				.set("eventName", event.name);
		},
	},
	dcanjing: {
		audio: 2,
		trigger: { source: "damageSource" },
		filter(event, player) {
			return game.hasPlayer(current => current.isDamaged());
		},
		usable: 1,
		async cost(event, trigger, player) {
			const skillName = event.skill;
			const maxCount = player.getAllHistory("useSkill", evt => evt.skill === skillName).length + 1;
			event.result = await player
				.chooseTarget(get.prompt2(skillName), (card, player, target) => target.isDamaged(), [1, maxCount])
				.set("ai", target => {
					return get.attitude(get.player(), target) > 0;
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const targets = event.targets;
			for (const target of [...targets].sortBySeat(_status.currentPhase)) {
				await target.draw("nodelay");
			}
			await game.delayx();
			const minHp = Math.min(...targets.map(p => p.hp));
			const targetsx = targets.filter(p => p.hp === minHp);
			if (targetsx.length) {
				await targetsx.randomGet().recover();
			}
		},
	},
};

export const translate = {
	huzun: "胡遵",
	dczhantao: "斩涛",
	dczhantao_info: "当你或你攻击范围内的角色受到渠道为牌A造成的伤害后，若你不为伤害来源且X为数字（若牌A为转化牌，则X为此牌所有实体牌的点数之和，否则X为此牌的点数），你可以判定，若判定结果点数大于X，你视为对伤害来源使用一张【杀】。",
	dcanjing: "安境",
	dcanjing_info: `每回合限一次。当你造成伤害后，你可以令至多Y名已受伤的角色各摸一张牌，然后其中体力值最少的随机一名角色回复1点体力（Y为你本局游戏发动此技能的次数）。`,
	"#dczhantao1": "青锋定涛，乱王土虽远必诛。",
	"#dczhantao2": "仗剑四顾，戡天下汹涌之势。",
	"#dcanjing1": "既束甲掌戈，当以仁为己任。",
	"#dcanjing2": "士者，保境为任，安民为仁。",
	"#huzun:die": "耻败于诸葛小儿之手。",
};

export const characterTitle = {
	huzun: "蓝翎紫璧",
};

export const characterIntro = {
	huzun: "胡遵（？～256年），安定临泾（今甘肃省镇原县）人，三国时期曹魏大臣，官至卫将军，封阴密侯。出身安定胡氏。历任征东将军、征东大将军、卫将军等职。早年由张既征辟。后追随司马懿，参与平定匈奴胡薄居姿职叛乱、抵御诸葛亮北伐、平定公孙渊叛乱。嘉平四年（252年），作为曹魏三征之一的征东将军，主持征讨东吴，被诸葛恪击败。正元元年（255年）参与平定淮南三叛的第二叛毌丘俭、文钦之乱，事后升任卫将军。甘露元年（256年）秋七月己卯去世，追赠车骑将军。",
};

export const rank = "s";

export const rarity = "legend";
