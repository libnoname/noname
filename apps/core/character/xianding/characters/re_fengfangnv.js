import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_fengfangnv: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["tiqi", "baoshu"],
	},
};

export const skill = {
	//冯妤
	tiqi: {
		audio: 2,
		trigger: { global: ["phaseDrawEnd", "phaseDrawSkipped", "phaseDrawCancelled"] },
		filter(event, player) {
			if (player === event.player) {
				return false;
			}
			const num = event.player
				.getHistory("gain", evt => evt.getParent().name === "draw" && evt.getParent("phaseDraw") === event)
				.map(evt => evt.cards.length)
				.reduce((a, b) => a + b, 0);
			return num !== 2;
		},
		frequent: true,
		logTarget: "player",
		async content(event, trigger, player) {
			let num = trigger.player
				.getHistory("gain", evt => evt.getParent().name === "draw" && evt.getParent("phaseDraw") === trigger)
				.map(evt => evt.cards.length)
				.reduce((a, b) => a + b, 0);
			num = Math.abs(num - 2);
			event.num = num;
			await player.draw(num);
			if (!trigger.player.isIn()) {
				return;
			}
			const result = await player
				.chooseControl({
					controls: [` +${num} `, ` -${num} `, "cancel2"],
					prompt: `是否改变${get.translation(trigger.player)}本回合的手牌上限？`,
					ai: () => {
						const sgn = get.sgn(get.attitude(player, trigger.player));
						if (sgn === 0) {
							return 2;
						}
						if (sgn === 1) {
							return 0;
						}
						return 1;
					},
				})
				.forResult();
			if (result.index < 2) {
				const target = trigger.player;
				player.line(target);
				if (!target.storage.tiqi_effect) {
					target.storage.tiqi_effect = 0;
				}
				target.storage.tiqi_effect += num * get.sgn(0.5 - result.index);
				target.addTempSkill("tiqi_effect");
				target.markSkill("tiqi_effect");
			}
		},
		subSkill: {
			effect: {
				mod: {
					maxHandcard(player, num) {
						if (typeof player.storage.tiqi_effect === "number") {
							return num + player.storage.tiqi_effect;
						}
					},
				},
				charlotte: true,
				onremove: true,
				mark: true,
				intro: {
					content: num => `手牌上限${num < 0 ? "" : "+"}${num}`,
				},
			},
		},
	},
	baoshu: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return player.maxHp > 0;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					selectTarget: [1, player.maxHp],
					prompt: get.prompt(event.skill),
					prompt2: `令至多${get.cnNumber(player.maxHp)}名角色重置武将牌并获得“梳”`,
					ai: target => {
						const att = get.attitude(player, target);
						if (att <= 0) {
							return 0;
						}
						if (target.isLinked() && get.effect(target, { name: "tiesuo" }, player, player) > 0) {
							return 1.6 * att;
						}
						if (ui.selected.targets.length >= Math.sqrt(1 + player.maxHp)) {
							return 0;
						}
						if (target !== player) {
							return 1.3 * att;
						}
						return att;
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const targets = event.targets.sortBySeat();
			const markCount = 1 + player.maxHp - targets.length;
			for (const target of targets) {
				if (!target.isIn()) {
					continue;
				}
				await target.link(false);
				await target.turnOver(false);
				if (!target.isIn()) {
					continue;
				}
				target.addSkill("baoshu_draw");
				target.addMark("baoshu", markCount);
			}
		},
		marktext: "梳",
		intro: {
			name2: "梳",
			content: "mark",
			onunmark(storage, player) {
				delete player.storage.baoshu;
				player.removeSkill("baoshu_draw");
			},
		},
		subSkill: {
			draw: {
				trigger: { player: "phaseDrawBegin2" },
				forced: true,
				charlotte: true,
				filter(event, player) {
					return !event.numFixed && player.hasMark("baoshu");
				},
				async content(event, trigger, player) {
					const num = player.countMark("baoshu");
					trigger.num += num;
					trigger.player.removeMark("baoshu", num);
				},
			},
		},
	},
};

export const translate = {
	re_fengfangnv: "冯妤",
	tiqi: "涕泣",
	tiqi_info: "其他角色的摸牌阶段结束时/被跳过后，若其于本阶段内因摸牌而得到的牌数X不等于2，则你可以摸|X-2|张牌，并可令其本回合的手牌上限±|X-2|。",
	baoshu: "宝梳",
	baoshu_info: "①准备阶段，你可选择Y名角色，这些角色重置武将牌并获得(X-Y+1)个“梳”（X为你的体力上限，Y∈[1, X]）。②一名角色的摸牌阶段开始时，若其有“梳”，则其本阶段的额定摸牌数+Z且移去Z个“梳”（Z为其“梳”的数量）。",
	"#tiqi1": "远望中原，涕泪交流。",
	"#tiqi2": "瞻望家乡，泣涕如雨。",
	"#baoshu1": "明镜映梳台，黛眉衬粉面。",
	"#baoshu2": "头作扶摇髻，首枕千金梳。",
	"#re_fengfangnv:die": "诸位，为何如此对我？",
};

export const characterTitle = {
	re_fengfangnv: "泣珠伊人",
};

export const rank = "bm";

export const rarity = "rare";
