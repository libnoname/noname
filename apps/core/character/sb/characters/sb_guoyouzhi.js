import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sb_guoyouzhi: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["sbpique", "sbzhongchun"],
	},
};

export const skill = {
	//郭攸之
	sbpique: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return game.hasPlayer(current => current != player && current.hasCards("h"));
		},
		filterTarget(card, player, target) {
			return target != player && target.hasCards("h");
		},
		async content(event, trigger, player) {
			const { target } = event;
			if (target.hasCards("h")) {
				await player.viewCards(get.translation(target) + "的手牌", target.getCards("h"));
			}
			const names = target
				.getCards("h")
				.map(card => get.name(card))
				.unique();
			if (player.hasCards("h", card => !names.includes(get.name(card, player)))) {
				let result = await player
					.chooseToGive({
						target,
						prompt: `交给${get.translation(target)}任意张其未拥有的手牌`,
						position: "h",
						selectCard: [1, Infinity],
						allowChooseAll: true,
						filterCard(card, player) {
							return !get.event().names.includes(get.name(card, player));
						},
						ai(card) {
							const { player, target } = get.event();
							if (get.attitude(player, target) > 0 && player.needsToDiscard()) {
								return 7 - get.value(card);
							}
							return 0;
						},
					})
					.set("names", names)
					.set("target", target)
					.forResult();
				if (!result?.cards?.length) return;
				const num = new Set(result.cards.map(card => get.name(card, player))).size;
				if (player.countCards("h") !== num) {
					result = await player
						.chooseBool({
							prompt: `裨阙：是否将手牌数调整至${num}张`,
							ai: () => get.event().goon,
						})
						.set("goon", player.countCards("h") < num)
						.forResult();
					if (result?.bool) {
						if (player.countCards("h") < num) await player.drawTo(num);
						else if (player.countCards("h") > num) await player.chooseToDiscard({ forced: true, position: "h", selectCard: player.countCards("h") - num });
					}
				}
			}
		},
		ai: {
			order: 3,
			result: {
				player: 1,
				target(player, target) {
					if (game.hasPlayer(current => get.attitude(player, current) > 0 && current != player && current.hasCards("h"))) return 1;
					return -1;
				},
			},
		},
	},
	sbzhongchun: {
		audio: 2,
		trigger: { global: "phaseJieshuBegin" },
		filter(event, player) {
			const cards = event.player.getHistory("lose", evt => evt.type == "discard" && evt.cards2?.length).reduce((list, evt) => list.addArray(evt.cards2), []);
			return cards.someInD("d");
		},
		async cost(event, trigger, player) {
			const target = trigger.player;
			const cards = target
				.getHistory("lose", evt => evt.type == "discard" && evt.cards2?.length)
				.reduce((list, evt) => list.addArray(evt.cards2), [])
				.filterInD("d");
			if (!cards.length) return;
			const result = await player
				.chooseButton({
					createDialog: [`忠纯：选择一张牌令${get.translation(target)}获得，然后其可以使用之`, cards],
					ai(button) {
						const { player, target } = get.event();
						if (get.attitude(player, target) > 0) {
							return get.event().target.getUseValue(button.link) + 1;
						}
						return 0;
					},
				})
				.set("target", target)
				.forResult();
			if (result?.bool && result.links?.length) {
				event.result = {
					bool: true,
					cost_data: result.links,
					targets: [target],
				};
			}
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
				cost_data: [card],
			} = event;
			await target.gain({ cards: [card], animate: "gain2" });
			if (target.getCards("h").includes(card) && target.hasUseTarget(card)) {
				await target.chooseUseTarget(card);
			}
		},
	},
};

export const translate = {
	sb_guoyouzhi: "谋郭攸之",
	sb_guoyouzhi_prefix: "谋",
	sbpique: "裨阙",
	sbpique_info: "出牌阶段限一次，你可观看一名其他角色的手牌。然后你可交给其任意张其未拥有的牌名的手牌，并可将手牌数调整至你此次交出的牌名数。",
	sbzhongchun: "忠纯",
	sbzhongchun_info: "一名角色的结束阶段，你可选择一张弃牌堆中其本回合弃置的牌，令其获得且其可使用之。",
	"#sbpique1": "但持宫中不损，不使阙漏有加。",
	"#sbpique2": "国以冒耄而损，不因均平而亡。",
	"#sbzhongchun1": "臣追先帝殊遇，定报之于陛下也。",
	"#sbzhongchun2": "陛下若有疑困，臣定知无不言。",
	"#sb_guoyouzhi:die": "空余辅政之能，未有治恶之力啊。",
};

export const characterTitle = {
	sb_guoyouzhi: "性顺志忠",
};

export const rank = "bm";

export const rarity = "rare";
