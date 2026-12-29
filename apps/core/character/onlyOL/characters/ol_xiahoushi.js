import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_xiahoushi: {
		sex: "female",
		group: "shu",
		hp: 3,
		skills: ["olqiaoshi", "olyanyu"],
	},
};

export const skill = {
	//界夏侯氏
	olqiaoshi: {
		audio: 2,
		trigger: {
			global: "phaseJieshuBegin",
		},
		logTarget: () => _status.currentPhase,
		filter(event, player) {
			return _status.currentPhase?.isIn();
		},
		check(event, player) {
			return get.attitude(player, _status.currentPhase) > 0;
		},
		async content(event, trigger, player) {
			let { targets } = event;
			targets = [player, ...targets];
			await game.asyncDraw(targets);
			if (targets[0].countCards("h") != targets[1].countCards("h")) {
				player.tempBanSkill(event.name, "roundStart");
			}
		},
		ai: {
			expose: 0.25,
			tag: {
				draw: 1,
			},
		},
	},
	olyanyu: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			return player.hasCard(card => get.name(card) == "sha" && player.canRecast(card), "h");
		},
		filterCard: (card, player) => get.name(card) == "sha" && player.canRecast(card),
		discard: false,
		lose: false,
		delay: false,
		async content(event, trigger, player) {
			await player.recast(event.cards);
		},
		ai: {
			order: 1,
			result: {
				player: 1,
			},
		},
		group: ["olyanyu_draw"],
		subSkill: {
			draw: {
				audio: "olyanyu",
				trigger: {
					player: "phaseUseEnd",
				},
				filter(event, player) {
					return player.getHistory("lose", evt => evt.getParent("phaseUse") == event).reduce((list, evt) => list.addArray(evt.cards2.filter(card => get.name(card) == "sha")), []).length >= 2 && game.hasPlayer(target => target.sex == "male");
				},
				async cost(event, trigger, player) {
					event.result = await player
						.chooseTarget({
							prompt: get.prompt(event.skill),
							prompt2: "令一名男性角色摸两张牌",
							filterTarget(card, player, target) {
								return target.sex == "male";
							},
							ai(target) {
								return get.effect(target, { name: "draw" }, get.player(), get.player());
							},
						})
						.forResult();
				},
				async content(event, trigger, player) {
					const {
						targets: [target],
					} = event;
					await target.draw({ num: 2 });
				},
			},
		},
	},
};

export const translate = {
	ol_xiahoushi: "OL界夏侯氏",
	ol_xiahoushi_prefix: "OL界",
	olqiaoshi: "樵拾",
	olqiaoshi_info: "每个结束阶段，你可以与当前回合角色各摸一张牌。然后若其与你手牌数不相等，此技能本轮失效。",
	olyanyu: "燕语",
	olyanyu_info: "出牌阶段，你可以重铸【杀】。出牌阶段结束时，若你本阶段失去过至少两张【杀】，你可以令一名男性角色摸两张牌。",
	"#olqiaoshi1": "穿林觅干柴，满目松竹梅兰。",
	"#olqiaoshi2": "晚凉抬担归，艳艳野花插鬓。",
	"#olyanyu1": "默听莺儿啼，云林一叚松花满。",
	"#olyanyu2": "闲看燕子归，耳畔不闻干戈声。",
	"#ol_xiahoushi:die": "好似听得，那日伐木丁声……",
};

export const characterTitle = {
	ol_xiahoushi: "疾冲之恋",
};

export const rank = "bp";

export const rarity = "epic";
