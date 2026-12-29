import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_qiaozhou: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["zhiming", "twxingbu"],
		dieAudios: ["qiaozhou"],
	},
};

export const skill = {
	//谯周
	twxingbu: {
		audio: "xingbu",
		trigger: { player: "phaseJieshuBegin" },
		frequent: true,
		async content(event, trigger, player) {
			const cards = get.cards(3);
			game.updateRoundNumber();
			await player.showCards(cards, `${get.translation(player)}发动了【星卜】`);
			let num = 0;
			const list = [
				["荧惑守心", "出牌阶段使用【杀】的次数-1"],
				["扶匡东柱", "出牌阶段使用的第一张牌结算完成后，弃置一张牌并摸两张牌"],
				["五星连珠", "摸牌阶段多摸两张牌，出牌阶段使用【杀】的次数+1，跳过弃牌阶段"],
			];
			for (const card of cards) {
				if (get.color(card, false) === "red") {
					num++;
				}
			}
			if (num === 0) {
				num = 1;
			}
			event.num = num;
			const result = await player
				.chooseTarget({
					prompt: `是否令一名其他角色获得“${list[num - 1][0]}”效果？`,
					prompt2: list[num - 1][1],
					filterTarget: lib.filter.notMe,
					ai: target => {
						const player = _status.event.player;
						const num = _status.event.getParent().num;
						const att = get.attitude(player, target);
						switch (num) {
							case 1:
								return -get.sgn(att) * target.countCards("hs", { name: "sha" }) - 1;
							case 2:
								return att;
							case 3:
								return att * (target.hasJudge("lebu") ? 3 : 1);
						}
					},
				})
				.forResult();
			if (result.bool) {
				player.addExpose(0.15);
				const skill = `twxingbu_effect${num}`;
				const target = result.targets[0];
				player.line(target);
				game.log(player, "选择了", target);
				target.popup(skill);
				target.addTempSkill(skill, { player: "phaseAfter" });
				target.addMark(skill, 1, false);
				await game.delayx();
			}
			await game.cardsDiscard(cards);
		},
		subSkill: {
			effect1: {
				charlotte: true,
				onremove: true,
				marktext: "惑",
				intro: { content: "出牌阶段使用【杀】的次数-#" },
				mod: {
					cardUsable(card, player, num) {
						if (card.name === "sha") {
							return num - player.countMark("twxingbu_effect1");
						}
					},
				},
			},
			effect2: {
				charlotte: true,
				onremove: true,
				marktext: "匡",
				intro: { content: "出牌阶段使用的第一张牌结算完成后，弃置#张牌并摸#*2张牌" },
				audio: "xingbu",
				trigger: { player: "useCardAfter" },
				filter(event, player) {
					const evt = event.getParent("phaseUse");
					if (!evt || evt.player !== player) {
						return false;
					}
					return player.getHistory("useCard", evtx => evtx.getParent("phaseUse") === evt).indexOf(event) < player.countMark("twxingbu_effect2");
				},
				forced: true,
				async content(event, trigger, player) {
					await player.chooseToDiscard({
						selectCard: player.countMark("twxingbu_effect2"),
						position: "he",
						forced: true,
					});
					await player.draw(player.countMark("twxingbu_effect2") * 2);
				},
			},
			effect3: {
				charlotte: true,
				onremove: true,
				marktext: "星",
				intro: { content: "摸牌阶段多摸#*2张牌，出牌阶段使用【杀】的次数+#，跳过弃牌阶段" },
				mod: {
					cardUsable(card, player, num) {
						if (card.name === "sha") {
							return num + player.countMark("twxingbu_effect3");
						}
					},
				},
				audio: "xingbu",
				trigger: { player: ["phaseDrawBegin2", "phaseDiscardBefore"] },
				filter(event, player) {
					if (event.name === "phaseDiscard") {
						return true;
					}
					return !event.numFixed;
				},
				forced: true,
				async content(event, trigger, player) {
					if (trigger.name === "phaseDiscard") {
						trigger.cancel();
					} else {
						trigger.num += player.countMark("twxingbu_effect3") * 2;
					}
				},
			},
		},
	},
};

export const translate = {
	tw_qiaozhou: "TW谯周",
	tw_qiaozhou_prefix: "TW",
	twxingbu: "星卜",
	twxingbu_info: "结束阶段，你可以亮出牌堆顶的三张牌，然后可以根据这三张牌中红色牌的数量令一名其他角色获得对应的效果直到其下回合结束：三张，摸牌阶段多摸两张牌，使用【杀】的次数上限+1，跳过弃牌阶段；两张，出牌阶段使用的第一张牌结算完成后，弃置一张牌然后摸两张牌；少于两张，出牌阶段使用【杀】的次数上限-1。",
	twxingbu_effect1: "荧惑守心",
	twxingbu_effect2: "扶匡东柱",
	twxingbu_effect3: "五星连珠",
};

export const characterTitle = {
	tw_qiaozhou: "星图卦演",
};

export const rank = "b";

export const rarity = "rare";
