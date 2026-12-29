import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	hm_tangzhou: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["hm_jukou", "hm_weichenn"],
	},
};

export const skill = {
	//唐周
	hm_jukou: {
		enable: "phaseUse",
		usable: 1,
		filterTarget: lib.filter.notMe,
		subSkill: {
			sha: {
				charlotte: true,
				mod: {
					cardEnabled(card, player) {
						if (card.name === "sha") {
							return false;
						}
					},
				},
			},
			handcard: {
				charlotte: true,
				mod: {
					cardEnabled(card) {
						if (get.position(card) === "h") {
							return false;
						}
					},
				},
			},
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const name = get.translation(target.name);
			const dialog = [
				"请选择一项",
				[
					[
						["draw", `令${name}摸一张牌`],
						["gain", `令${name}获得武将牌上所有的牌`],
					],
					"textbutton",
				],
			];
			const next = player.chooseButton(dialog, true);
			next.set("ai", button => Math.random());
			next.set("targetx", target);
			next.set("filterButton", button => {
				const evt = _status.event;
				const { targetx } = evt;
				if (button.link === "gain") {
					return targetx.countCards("xs", card => !card._cardid) > 0;
				}
				return true;
			});
			const result = await next.forResult();
			if (result.bool) {
				switch (result.links[0]) {
					case "gain":
						await target.gain(
							target.getCards("xs", card => !card._cardid),
							"draw"
						);
						target.addTempSkill("hm_jukou_handcard");
						break;
					case "draw":
						await target.draw();
						target.addTempSkill("hm_jukou_sha");
						break;
				}
			}
		},
		ai: {
			order: 1,
			result: {
				target: 1,
			},
			threaten: 1.5,
		},
	},
	hm_weichenn: {
		limited: true,
		enable: "phaseUse",
		filterTarget: lib.filter.notMe,
		selectTarget: 2,
		targetprompt: ["展示手牌", "摸牌"],
		complexTarget: true,
		multitarget: true,
		async content(event, trigger, player) {
			const { targets } = event;
			player.awakenSkill(event.name);
			await player.showCards(targets[0].getCards("h"));
			await game.asyncDraw([player, targets[1]], 3);
			for (const target of targets) {
				target.addTempSkill("hm_weichenn_buff");
			}
			while (true) {
				const list = targets[0].getCards("h", card => get.is.damageCard(card));
				if (!list.some(card => targets[0].canUse(card, targets[1], true))) {
					break;
				}
				const next2 = await targets[0]
					.chooseToUse(
						function (card, player, event) {
							const bool = get.is.damageCard(card);
							if (!bool) {
								return false;
							}
							return lib.filter.cardEnabled.apply(this, arguments);
						},
						`违谶：对${get.translation(targets[1])}使用一张伤害牌`
					)
					.set("complexSelect", true)
					.set("filterTarget", function (card, player, target) {
						if (target !== _status.event.sourcex && !ui.selected.targets.includes(_status.event.sourcex)) {
							return false;
						}
						return lib.filter.targetEnabled.apply(this, arguments);
					})
					.set("sourcex", targets[1])
					.set("forced", true);
				const result2 = await next2.forResult();
				if (!result2?.bool) {
					break;
				}
			}
		},
		subSkill: {
			buff: {
				charlotte: true,
				mod: {
					cardUsable(card, player, num) {
						return Infinity;
					},
				},
			},
		},
	},
};

export const translate = {
	hm_tangzhou: "唐周",
	hm_jukou: "举寇",
	hm_jukou_info: "出牌阶段限一次，你可以令一名其他角色摸一张牌/获得武将牌上所有的牌，然后其本回合不能使用【杀】/手牌。",
	hm_weichenn: "违谶",
	hm_weichenn_info: "限定技，出牌阶段，你可以依次选择两名其他角色，然后你展示前者的手牌，并与后者各摸三张牌。若如此做，前者对后者依次使用手牌中的所有伤害牌，且本回合这两名角色互相使用牌无次数限制。",
};

export const characterTitle = {
	hm_tangzhou: "叛门高足",
};

export const characterIntro = {
	hm_tangzhou: "唐周（生卒年不详），一作唐客，济南人（一作济阴人），东汉末年黄巾军首领张角的弟子。中平元年（184年），唐周向朝廷告发了张角要发动起义，使张角失去了在朝廷的内应，让朝廷有了准备的时间，张角不得不仓促起事。",
};

export const rank = "c";

export const rarity = "junk";
