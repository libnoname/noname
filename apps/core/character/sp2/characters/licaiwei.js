import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	licaiwei: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["yijiao", "qibie"],
		groupBorder: "wei",
	},
};

export const skill = {
	//李采薇
	yijiao: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return game.hasPlayer(current => current !== player && !current.hasMark("yijiao"));
		},
		filterTarget(card, player, target) {
			return target !== player && !target.hasMark("yijiao");
		},
		async content(event, trigger, player) {
			const { target } = event;
			const result = await player
				.chooseControl({
					controls: ["10个", "20个", "30个", "40个"],
					prompt: `要令${get.translation(target)}获得多少标记？`,
					ai: () => {
						const player = _status.event.player;
						const target = _status.event.getParent().target;
						if (get.attitude(player, target) < 0) {
							return 3;
						}
						return 0;
					},
				})
				.forResult();
			target.addMark("yijiao", 10 * (1 + result.index));
		},
		ai: {
			order: 1.1,
			result: {
				player: 1,
				target: -0.5,
			},
		},
		group: "yijiao_effect",
		subSkill: {
			effect: {
				audio: "yijiao",
				trigger: { global: "phaseJieshuBegin" },
				forced: true,
				filter(event, player) {
					return event.player.isIn() && event.player !== player && event.player.hasMark("yijiao");
				},
				logTarget: "player",
				async content(event, trigger, player) {
					const target = trigger.player;
					const num = target.countMark("yijiao");
					let num2 = 0;
					target.getHistory("useCard", evt => {
						const numz = get.number(evt.card);
						if (typeof numz === "number") {
							num2 += numz;
						}
					});
					if (num > num2) {
						const hs = target.getCards("h", card => lib.filter.cardDiscardable(card, target, "yijiao_effect"));
						if (hs.length) {
							await target.discard({ cards: hs.randomGets(get.rand(1, 3)) });
						}
					} else if (num === num2) {
						await target.insertPhase();
						await player.draw(2);
					} else {
						await player.draw(3);
					}
					target.removeMark("yijiao", num);
				},
			},
		},
		intro: {
			onunmark: true,
			name2: "异",
			content: "mark",
		},
	},
	qibie: {
		audio: 2,
		trigger: { global: "die" },
		filter(event, player) {
			return player.hasCards("h") && player.hasCard(card => lib.filter.cardDiscardable(card, player, "qibie"), "h");
		},
		check(event, player) {
			return player.isDamaged() && player.countCards("h", "tao") < Math.max(2, player.hp);
		},
		async content(event, trigger, player) {
			const hs = player.getCards("h");
			await player.discard({ cards: hs });
			await player.recover();
			await player.draw(hs.length + 2);
		},
	},
};

export const translate = {
	licaiwei: "李采薇",
	yijiao: "异教",
	yijiao_info: "出牌阶段限一次，你可以选择一名没有“异”标记的其他角色并声明一个整数X（X∈[1,4]），该角色获得10X个“异”标记。有“异”标记的角色的结束阶段，其移去“异”标记，且若其本回合使用牌的点数之和：1.小于“异”标记数，其随机弃置至多三张手牌；2.等于“异”标记数，你摸两张牌且该角色本回合结束后进行一个额外的回合；3.大于“异”标记数，你摸三张牌。",
	qibie: "泣别",
	qibie_info: "一名角色死亡后，若你有手牌且这些手牌均可被弃置，则你可以弃置所有手牌，然后回复1点体力并摸X+2张牌（X为你弃置的牌数）。",
	"#yijiao1": "公呼异教，思汉也已。",
	"#yijiao2": "非我同盟，其心必异。",
	"#qibie1": "忽闻君别，泣下沾襟。",
	"#qibie2": "相与泣别，承其遗志。",
	"#licaiwei:die": "随君而去……",
};

export const characterTitle = {
	licaiwei: "啼雨孤鸯",
};

export const characterIntro = {
	licaiwei: "李采薇，生卒年不详，汉末将领庞德之妻，庞会之母。襄樊之战时，庞德任先锋，随于禁率军增援驻守樊城的曹仁。出战前，他将妻子李采薇与年仅六岁的儿子庞会叫来面前，对李采薇说：“吾今为先锋，义当效死疆场。我若死，汝好生看养吾儿。吾儿有异相，长大必当与吾报仇也。”李采薇闻言，与儿子痛哭送别庞德。她知道丈夫已下定决心，若无法胜利归还则必当战死沙场，绝不会投降求生。其后前线果然传来消息：魏军全军覆没，于禁投降，庞德誓死不降被关羽所杀。其子庞会自幼丧父，由母亲抚养长大。成年后，庞会性格勇烈，有先父之风。他多次立下战功，深受魏文帝曹丕的喜爱。后来庞会随钟会、邓艾伐蜀，成都城破之后，尽灭关氏家以报父仇。",
};

export const rank = "b";

export const rarity = "rare";
