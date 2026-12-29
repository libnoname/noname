import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_wangyun: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["jsrgshelun", "jsrgfayi"],
		clans: ["太原王氏"],
	},
};

export const skill = {
	//王允
	jsrgshelun: {
		audio: 4,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.countCards("h") && game.hasPlayer(current => current != player);
		},
		filterTarget(card, player, target) {
			return player != target;
		},
		logAudio: index => (typeof index === "number" ? "jsrgshelun" + index + ".mp3" : 2),
		async content(event, trigger, player) {
			const num = player.countCards("h"),
				target = event.targets[0],
				targets = game.filterPlayer(current => {
					return current.countCards("h") <= num && current != target;
				});
			if (!targets?.length) {
				return;
			}
			await player
				.chooseToDebate(targets)
				.set("callback", async (event, trigger, player) => {
					let result = event.debateResult;
					if (result.bool && result.opinion) {
						let opinion = result.opinion;
						let target = event.getParent(2).target;
						if (opinion && ["red", "black"].includes(opinion)) {
							player.logSkill("jsrgshelun", target, null, null, [opinion == "red" ? 3 : 4]);
							if (opinion == "red") {
								player.discardPlayerCard(target, "he", true, 2);
							} else {
								await target.damage(2);
							}
						}
					}
				})
				.set("ai", card => {
					let player = _status.event.player;
					let color = player == _status.event.source || get.damageEffect(_status.event.getParent(2).target, player, player) > 0 ? "black" : "red";
					let val = 5 - get.value(card);
					if (get.color(card) == color) {
						val += 10;
					}
					return val;
				})
				.set("aiCard", target => {
					let color = target == _status.event.source || get.damageEffect(_status.event.getParent(2).target, target, target) > 0 ? "black" : "red";
					let hs = target.getCards("h", { color: color });
					if (!hs.length) {
						hs = target.getCards("h");
					}
					return { bool: true, cards: [hs.randomGet()] };
				})
				.set("target", target);
		},
		ai: {
			order: 8,
			expose: 0.2,
			result: { target: -1 },
		},
	},
	jsrgfayi: {
		audio: 2,
		trigger: { global: "chooseToDebateAfter" },
		filter(event, player) {
			if (!event.targets.includes(player)) {
				return false;
			}
			if (event.red.map(i => i[0]).includes(player)) {
				return event.black.length;
			}
			if (event.black.map(i => i[0]).includes(player)) {
				return event.red.length;
			}
			return false;
		},
		async cost(event, trigger, player) {
			let targets = [];
			if (trigger.red.map(i => i[0]).includes(player)) {
				targets = trigger.black;
			}
			if (trigger.black.map(i => i[0]).includes(player)) {
				targets = trigger.red;
			}
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), [1, Infinity], (card, player, target) => {
					return _status.event.targets.includes(target);
				})
				.set(
					"targets",
					targets.map(i => i[0])
				)
				.set("ai", target => {
					const player = _status.event.player;
					return get.damageEffect(target, player, player);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const func = async target => await target.damage();
			await game.doAsyncInOrder(event.targets, func);
		},
		ai: {
			combo: "jsrgshelun",
		},
	},
};

export const translate = {
	jsrg_wangyun: "起王允",
	jsrg_wangyun_prefix: "起",
	jsrgshelun: "赦论",
	jsrgshelun_info: "出牌阶段限一次，若你有手牌，你可以选择一名其他角色，然后令除其外所有手牌数不大于你的角色议事。若结果为：红色，你弃置其两张牌；黑色，你对其造成2点伤害。",
	jsrgfayi: "伐异",
	jsrgfayi_info: "当你议事结算结束后，你可以对任意名意见与你不同的角色造成1点伤害。",
	"#jsrgshelun1": "董贼既死，凉州旧部当有处置。",
	"#jsrgshelun2": "此事甚难定夺，还请诸公共议。",
	"#jsrgshelun3": "此辈何罪？但为其主，不足杀之。",
	"#jsrgshelun4": "今不屠此逆军，何慰关东义士之心？",
	"#jsrgfayi1": "吾除董贼，朝野自是吾一言之堂。",
	"#jsrgfayi2": "念私惠而忘公义，其与董贼同罪！",
	"#jsrg_wangyun:die": "罢兵不成，新乱又起……老夫当以死谢天下……",
};

export const characterTitle = {
	jsrg_wangyun: "居功自矜",
};

export const rank = "b";

export const rarity = "junk";
