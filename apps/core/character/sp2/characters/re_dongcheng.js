import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_dongcheng: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["xuezhao"],
	},
};

export const skill = {
	//董承
	xuezhao: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.maxHp > 0 && player.hasCards("h");
		},
		filterCard: true,
		position: "h",
		filterTarget: lib.filter.notMe,
		selectTarget() {
			return [1, _status.event.player.maxHp];
		},
		check(card) {
			return 2 * (_status.event.player.maxHp + 2) - get.value(card);
		},
		async content(event, trigger, player) {
			const { target } = event;
			let result = { bool: false };
			if (target.hasCards("he")) {
				result = await target
					.chooseCard({
						position: "he",
						prompt: `交给${get.translation(player)}一张牌并摸一张牌，或不能响应其使用的牌直到回合结束`,
						ai: card => {
							const player = _status.event.player;
							const target = _status.event.getParent().player;
							const val = get.value(card);
							if (get.attitude(player, target) <= 0) {
								return -val;
							}
							if (get.name(card, target) === "sha" && target.hasValueTarget(card)) {
								return 30 - val;
							}
							return 20 - val;
						},
					})
					.forResult();
			}
			if (!result.bool) {
				player.addTempSkill("xuezhao_hit");
				player.markAuto("xuezhao_hit", [target]);
				return;
			}
			player.addTempSkill("xuezhao_sha");
			player.addMark("xuezhao_sha", 1, false);
			await target.give(result.cards, player);
			await target.draw();
		},
		async contentAfter(event, trigger, player) {
			if (!player.getHistory("gain", evt => evt.getParent("useSkill") === event.getParent("useSkill")).length) {
				await player.drawTo(player.maxHp);
			}
		},
		ai: {
			threaten: 2.4,
			order: 3.6,
			result: {
				player(player, target) {
					if (get.attitude(target, player) > 0) {
						if (target.hasCards("e", card => get.value(card, target) < 0)) {
							return 3;
						}
						return Math.sqrt(target.countCards("he"));
					}
					if (target.mayHaveShan(player, "use") && player.hasCards("hs", card => !ui.selected.cards.includes(card) && get.name(card) === "sha" && player.canUse(card, target) && get.effect(target, card, player, player) !== 0)) {
						return -Math.sqrt(Math.abs(get.attitude(player, target))) / 2;
					}
					return 0.1;
				},
			},
		},
		subSkill: {
			sha: {
				charlotte: true,
				onremove: true,
				marktext: "血",
				intro: { content: "多杀#刀，誓诛曹贼！" },
				mod: {
					cardUsable(card, player, num) {
						if (card.name === "sha") {
							return num + player.countMark("xuezhao_sha");
						}
					},
				},
			},
			hit: {
				charlotte: true,
				onremove: true,
				marktext: "诏",
				intro: { content: "$篡汉，其心可诛！" },
				trigger: { player: "useCard1" },
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					trigger.directHit.addArray(player.getStorage("xuezhao_hit"));
				},
				ai: {
					directHit_ai: true,
					skillTagFilter(player, tag, arg) {
						return player.getStorage("xuezhao_hit").includes(arg.target);
					},
				},
			},
		},
	},
};

export const translate = {
	re_dongcheng: "董承",
	xuezhao: "血诏",
	xuezhao_info: "出牌阶段限一次，你可弃置一张手牌并选择至多X名其他角色(X为你的体力上限）。这些角色依次选择是否交给你一张牌，若选择是，该角色摸一张牌且你本回合可多使用一张【杀】；若选择否，该角色本回合无法响应你使用的牌。若没有角色交给你牌，你将手牌摸至体力上限。",
	"#xuezhao1": "奉旨行事，莫敢不从？",
	"#xuezhao2": "衣带密诏，当诛曹公！",
	"#re_dongcheng:die": "是谁走漏了风声？",
};

export const characterTitle = {
	re_dongcheng: "扬义誓诛",
};

export const rank = "bp";

export const rarity = "rare";
