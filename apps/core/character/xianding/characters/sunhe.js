import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sunhe: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["guanchong", "chanchu"],
	},
};

export const skill = {
	guanchong: {
		audio: 2,
		locked: true,
		trigger: { global: ["gainEnd", "loseAsyncEnd"] },
		usable: 1,
		filter(event, player) {
			const evt = event.getParent("phaseDraw");
			return game.hasPlayer(current => {
				if ((evt && current === evt.player) || current === player) {
					return false;
				}
				return event.getg?.(current).length > 1;
			});
		},
		async cost(event, trigger, player) {
			const evt = event.getParent("phaseDraw");
			const targets = game.filterPlayer(current => {
				if ((evt && current === evt.player) || current === player) {
					return false;
				}
				return trigger.getg?.(current).length > 1;
			});
			if (targets.length > 1) {
				event.result = await player
					.chooseTarget({
						prompt: get.prompt2("guanchong"),
						filterTarget: (card, player, target) => {
							return get.event().targets.includes(target);
						},
						ai(target) {
							return -get.attitude2(target);
						},
					})
					.set("targets", targets)
					.forResult();
			} else {
				const result = await player
					.chooseBool({
						prompt: get.prompt2("guanchong"),
						choice: get.attitude2(targets[0]) <= 0,
					})
					.forResult();
				event.result = {
					bool: result.bool,
					targets,
				};
			}
		},
		async content(event, trigger, player) {
			const list = ["basic", "trick", "equip"].map(type => ["", "", `caoying_${type}`]);
			const result = await player
				.chooseButton(["冠宠：选择一个类别", [list, "vcard"]], true)
				.set("ai", _ => Math.random())
				.forResult();
			if (!result?.bool) {
				return;
			}
			const target = event.targets[0];
			const type = result.links[0][2].slice(8);
			if (target.hasCard(card => get.type2(card) === type)) {
				await target.chooseToGive({
					prompt: `交给${get.translation(player)}一张${get.translation(type)}牌`,
					filterCard: card => get.type2(card) === type,
					target: player,
					forced: true,
				});
			} else {
				await player.draw();
			}
			player.addMark("guanchong", 1, false);
		},
		mod: {
			cardnumber(card, player, num) {
				if (get.position(card) === "h") {
					return Math.min(13, num + player.countMark("guanchong"));
				}
			},
		},
		intro: { content: "手牌点数+#" },
	},
	chanchu: {
		audio: 2,
		trigger: { player: "phaseBegin" },
		forced: true,
		async content(event, trigger, player) {
			const targets = game.filterPlayer().sortBySeat();
			const result = await player
				.chooseCardOL(targets, "h", true, "谗黜：选择弃置一张手牌", (card, player) => {
					return lib.filter.cardDiscardable(card, player, "chanchu");
				})
				.set("ai", get.unuseful)
				.forResult();
			const lose_list = [];
			const map = new Map();
			for (let i = 0; i < result.length; i++) {
				const current = targets[i];
				const card = result[i].cards[0];
				if (card) {
					map.set(current, get.number(card));
				}
				lose_list.push([current, result[i].cards]);
			}
			await game.loseAsync({ lose_list }).setContent("discardMultiple");
			let count = 0;
			const target_group = [[], []];
			let cards = [];
			for (const [target, [card]] of lose_list) {
				if (!card) {
					continue;
				}
				cards.push(card);
				const result2 = await target
					.chooseControl({
						controls: ["支持", "反对"],
						prompt: `谗黜：是否支持${get.translation(player)}`,
						choice: get.attitude(target, player) > 0 ? 0 : 1,
					})
					.forResult();
				target_group[result2.index].push(target);
				if (result2.index === 0) {
					count += map.get(target);
				} else {
					count -= map.get(target);
				}
			}
			if (target_group[0].length) {
				game.log(target_group[0], "选择支持");
			}
			if (target_group[1].length) {
				game.log(target_group[1], "选择反对");
			}
			await game.delayx(1);
			if (count <= 0) {
				await player.loseHp();
				cards = cards.filterInD("d");
				if (cards.length) {
					await player.gain(
						cards.filter(card => !cards.some(cardx => get.number(cardx) > get.number(card))),
						"gain2"
					);
				}
			} else {
				const result3 = await player
					.chooseTarget({
						prompt: "谗黜",
						prompt2: "令至多三名其他角色失去1点体力并随机获得这些角色各一张手牌",
						selectTarget: [0, 3],
						filterTarget: lib.filter.notMe,
						ai: target => -get.attitude2(target),
						forced: true,
					})
					.forResult();
				for (const target of result3.targets.sortBySeat()) {
					await target.loseHp();
					const hes = target.getGainableCards(player, "h");
					if (hes.length) {
						const cards = hes.randomGets(1);
						await player.gain(cards, target, "bySelf");
						target.$giveAuto(cards, player);
						await game.delayx(1);
					}
				}
			}
		},
	},
};

export const translate = {
	sunhe: "孙和",
	guanchong: "冠宠",
	guanchong_info: "每回合限一次，其他角色在摸牌阶段外单次获得超过一张牌时，你可令其交给你一张指定类型的手牌，若其没有此类型的手牌，你摸一张牌。你因此技能获得牌后所有手牌的点数视为+1。",
	chanchu: "谗黜",
	chanchu_info: "锁定技，你的回合开始时，你令所有角色各弃置一张手牌并选择支持你或反对你，若所有选择反对的角色弃置的牌点数之和大于等于所有选择支持的角色弃置的牌点数之和，你失去1点体力并获得本回合因此技能弃置的点数最大的牌；否则你令至多三名其他角色失去1点体力并随机获得这些角色各一张手牌。",
	"#guanchong1": "承父皇厚爱，和惟自省，恐负天恩。",
	"#guanchong2": "父在上，兄在前，和敢不夙夜惕厉。",
	"#chanchu1": "我自问无愧于社稷、无愧于君父！",
	"#chanchu2": "这东宫内外，何处不是他人耳目？",
	"#sunhe:die": "孙霸！汝不忠不孝不义不仁！",
};

export const characterTitle = {
	sunhe: "位废南鲁",
};

export const characterIntro = {
	sunhe: "孙和（224年－253年），字子孝，三国时期吴国宗室，吴大帝孙权第三子，母王夫人（大懿皇后）。会稽王孙亮、景帝孙休的异母兄，吴末帝孙皓生父。",
};

export const rank = "ap";

export const rarity = "epic";
