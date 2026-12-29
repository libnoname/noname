import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_duanwei: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["oltaohuai"],
	},
};

export const skill = {
	//ol段煨 子右：R1+□🙌🏻😡↓→+□□□□😡🤜🏻power up！
	oltaohuai: {
		audio: 3,
		zhuanhuanji: true,
		trigger: { player: "useCard" },
		filter(event, player) {
			return player.hasHistory("lose", evt => {
				if ((evt.relatedEvent || evt.getParent()) !== event) return false;
				return evt.hs.some(card => typeof get.number(card, player) === "number");
			});
		},
		async cost(event, trigger, player) {
			if (
				(() => {
					const hs = player.getCards("h", card => typeof get.number(card, player) === "number");
					if (!hs.length) return true;
					const evt = player.getHistory("lose", evt => (evt.relatedEvent || evt.getParent()) === trigger)[0];
					const evths = evt.hs.filter(card => typeof get.number(card, player) === "number");
					const numbers = [...hs, ...evths]
						.unique()
						.map(card => get.number(card, player))
						.sort((a, b) => a - b);
					const [max, min] = [numbers.at(-1), numbers[0]];
					return evths.some(card => {
						const number = get.number(card, player);
						return number === (player.storage[event.skill] ? min : max);
					});
				})()
			)
				event.result = { bool: true };
			else {
				event.result = await player
					.chooseToDiscard({
						prompt: `${get.translation(event.skill)}：是否弃置一张牌？`,
						position: "he",
						ai(card) {
							const player = get.player();
							if (!player.isPhaseUsing() || player.hasValueTarget(card, true, true)) return -1;
							const number = get.number(card);
							if (get.position(card) !== "h" || typeof number !== "number") return -1;
							const hs = player.getCards("h", card => typeof get.number(card, player) === "number");
							const numbers = hs.map(card => get.number(card, player)).sort((a, b) => a - b);
							const [max, min] = [numbers.at(-1), numbers[0]];
							if (number !== (player.storage.oltaohuai ? min : max)) return -1;
							const hs2 = player.getCards("h", card2 => card2 !== card).sort((a, b) => get.number(a) - get.number(b));
							if (!hs2.length) return -1;
							return player.hasValueTarget(player.storage.oltaohuai ? hs2[0] : hs2.at(-1), true, true) ? 10 : -1;
						},
						chooseonly: true,
					})
					.forResult();
			}
		},
		locked: false,
		mod: {
			aiOrder(player, card, num) {
				if (typeof card == "object") {
					const storage = player.storage.oltaohuai;
					let nums = player.getCards("h").map(card => get.number(card));
					if (storage) {
						nums.sort((a, b) => a - b);
						if (get.number(card) <= nums[0]) {
							return num + 4;
						}
					} else {
						nums.sort((a, b) => b - a);
						if (get.number(card) >= nums[0]) {
							return num + 4;
						}
					}
				}
			},
		},
		async content(event, trigger, player) {
			if (event.cards?.length) await player.discard(event.cards);
			else {
				player.changeZhuanhuanji(event.name);
				await player.draw();
			}
		},
		mark: true,
		marktext: "☯",
		intro: {
			content(storage) {
				return `使用手牌中点数最${storage ? "小" : "大"}的牌时摸一张牌，否则你可以弃置一张牌`;
			},
		},
		init(player, skill) {
			player.addSkill(`${skill}_record`);
		},
		onremove(player, skill) {
			player.removeSkill(`${skill}_record`);
		},
		subSkill: {
			record: {
				charlotte: true,
				init(player, skill) {
					const hs = player.getCards("h", card => typeof get.number(card, player) === "number");
					const numbers = hs.map(card => get.number(card, player)).sort((a, b) => a - b);
					const [max, min] = [numbers.at(-1), numbers[0]];
					const hs2 = hs.filter(card => get.number(card, player) === (player.storage.oltaohuai ? min : max));
					const hs3 = [...hs].removeArray(hs2);
					player.addGaintag(hs2, skill);
					player.removeGaintag(skill, hs3);
				},
				onremove(player, skill) {
					player.removeGaintag(skill);
				},
				trigger: {
					player: ["loseEnd", "changeZhuanhuanjiBegin", "enterGame"],
					global: ["phaseBefore", "loseAsyncEnd", "gainEnd", "equipEnd", "addJudgeEnd", "addToExpansionEnd"],
				},
				filter(event, player, name) {
					if (name === "changeZhuanhuanjiBegin") {
						if (event.skill !== "oltaohuai") return false;
					} else if (!["enterGame", "phaseBefore"].includes(name)) {
						let gain = 0,
							lose = 0;
						if (event.getg) gain = event.getg(player).length;
						if (event.getl) lose = event.getl(player).hs.length;
						if (gain === lose) return false;
					}
					const hs = player.getCards("h", card => typeof get.number(card, player) === "number");
					if (!hs.length) return false;
					const numbers = hs.map(card => get.number(card, player)).sort((a, b) => a - b);
					const [max, min] = [numbers.at(-1), numbers[0]];
					const hs2 = hs.filter(card => get.number(card, player) === (player.storage.oltaohuai ? min : max));
					return hs.some(card => hs2.includes(card) === !card.hasGaintag("oltaohuai_record"));
				},
				silent: true,
				async content(event, trigger, player) {
					lib.skill[event.name].init(player, event.name);
				},
			},
		},
	},
};

export const translate = {
	ol_duanwei: "OL段煨",
	ol_duanwei_prefix: "OL",
	oltaohuai: "讨怀",
	oltaohuai_info: "转换技，你使用手牌中点数<br>阳：最大的牌<br>阴：最小的牌<br>时摸一张牌，否则你可以弃置一张牌。",
	"#oltaohuai1": "让开，刚出炉香喷喷的胡饼来咯！",
	"#oltaohuai2": "你这恶狼，饶你一命还想吃我肥羊嘞？",
	"#oltaohuai3": "弟兄们，暗打狐子明打狼！",
	"#ol_duanwei:die": "去去去，地主家也没余粮了。",
};

export const dynamicTranslate = {
	oltaohuai(player, skill) {
		const bool = player.storage[skill];
		let yang = "阳：最大的牌",
			yin = "阴：最小的牌";
		if (bool) yin = `<span class='bluetext'>${yin}</span>`;
		else yang = `<span class='firetext'>${yang}</span>`;
		return `转换技，你使用手牌中点数<br>${yang}<br>${yin}<br>时摸一张牌，否则你可以弃置一张牌。`;
	},
};

export const characterTitle = {
	ol_duanwei: "凉国之英",
};

export const rank = "bp";

export const rarity = "epic";
