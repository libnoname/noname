import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xk_zulang: {
		sex: "male",
		group: "wu",
		hp: 5,
		skills: ["xkxijun", "xkhaokou", "xkronggui"],
		doubleGroup: ["qun", "wu"],
	},
};

export const skill = {
	//祖郎
	xkxijun: {
		enable: ["chooseToUse", "chooseToRespond"],
		trigger: { player: "damageEnd" },
		filter(event, player) {
			if (player.countMark("xkxijun_used") >= 2) {
				return false;
			}
			if (!player.countCards("hes", { color: "black" })) {
				return false;
			}
			if (event.name === "damage") {
				return ["sha", "juedou"].some(name => player.countCards("hes", card => get.color(card) === "black" && player.hasUseTarget(get.autoViewAs({ name: name }, [card]), false, false)));
			}
			if (!player.isPhaseUsing()) {
				return false;
			}
			return ["sha", "juedou"].some(name => event.filterCard(get.autoViewAs({ name: name }, "unsure"), player, event));
		},
		direct: true,
		async content(event, trigger, player) {
			const result = await player
				.chooseButton([
					get.prompt2("xkxijun"),
					[
						[
							["基本", "", "sha"],
							["锦囊", "", "juedou"],
						],
						"vcard",
					],
				])
				.set("filterButton", button => {
					const name = button.link[2];
					const player = get.player();
					return player.countCards("hes", card => get.color(card) === "black" && player.hasUseTarget(get.autoViewAs({ name: name }, [card]), false, false));
				})
				.set("ai", button => {
					const name = button.link[2];
					const player = get.player();
					return player.getUseValue({ name: name });
				})
				.forResult();
			if (!result?.bool || !result?.links?.length) {
				return;
			}
			const card = { name: result.links[0][2], storage: { xkxijun: true } };
			game.broadcastAll(card => {
				lib.skill.xkxijun_backup.viewAs = card;
			}, card);
			const next = player.chooseToUse();
			next.set("openskilldialog", `袭军：是否将一张黑色牌当做${get.translation(card)}使用？`);
			next.set("norestore", true);
			next.set("addCount", false);
			next.set("_backupevent", "xkxijun_backup");
			next.set("custom", {
				add: {},
				replace: { window() {} },
			});
			next.backup("xkxijun_backup");
			await next;
		},
		chooseButton: {
			dialog(event, player) {
				const list = [];
				for (const name of ["sha", "juedou"]) {
					if (event.filterCard(get.autoViewAs({ name: name }, "unsure"), player, event)) {
						list.push([get.type(name), "", name]);
					}
				}
				return ui.create.dialog("袭军", [list, "vcard"]);
			},
			check(button) {
				const player = _status.event.player;
				return player.getUseValue({
					name: button.link[2],
				});
			},
			backup(links, player) {
				const backup = get.copy(lib.skill["xkxijun_backup"]);
				backup.viewAs = { name: links[0][2], storage: { xkxijun: true } };
				return backup;
			},
			prompt(links, player) {
				return `将一张黑色牌当做${get.translation(links[0][2])}使用或打出`;
			},
		},
		hiddenCard(player, name) {
			if (!player.isPhaseUsing()) {
				return false;
			}
			if (!["sha", "juedou"].includes(name)) {
				return false;
			}
			return player.countMark("xkxijun_used") < 2 && player.countCards("hes", { color: "black" });
		},
		ai: {
			respondSha: true,
			skillTagFilter(player) {
				if (!player.isPhaseUsing()) {
					return false;
				}
				if (player.countMark("xkxijun_used") >= 2 || !player.countCards("hes", { color: "black" })) {
					return false;
				}
			},
			order: 1,
			result: { player: 1 },
		},
		group: "xkxijun_effect",
		subSkill: {
			norecover: {
				charlotte: true,
				mark: true,
				intro: { content: "不能回复体力" },
				trigger: { player: "recoverBefore" },
				forced: true,
				firstDo: true,
				async content(event, trigger, player) {
					trigger.cancel();
				},
				ai: {
					effect: {
						target(card, player, target) {
							if (get.tag(card, "recover")) {
								return "zeroplayertarget";
							}
						},
					},
				},
			},
			effect: {
				trigger: { global: "damageEnd" },
				filter(event, player) {
					if (!event.player.isIn()) {
						return false;
					}
					return event.card?.storage?.xkxijun;
				},
				firstDo: true,
				logTarget: "player",
				forced: true,
				async content(event, trigger, player) {
					event.targets[0].addTempSkill("xkxijun_norecover");
				},
			},
			used: {
				onremove: true,
				charlotte: true,
			},
			backup: {
				audio: "xkxijun",
				filterCard: card => get.itemtype(card) === "card" && get.color(card) === "black",
				popname: true,
				check(card) {
					return 8 - get.value(card);
				},
				position: "hes",
				async precontent(event, trigger, player) {
					player.addTempSkill("xkxijun_used");
					player.addMark("xkxijun_used", 1, false);
				},
			},
		},
	},
	xkhaokou: {
		trigger: {
			global: "phaseBefore",
			player: "enterGame",
		},
		groupSkill: "qun",
		forced: true,
		filter(event, player) {
			if (player.group !== "qun") {
				return false;
			}
			return event.name !== "phase" || game.phaseNumber === 0;
		},
		async content(event, trigger, player) {
			await lib.skill.xk_qiyijun.qiyi(player);
		},
		group: "xkhaokou_change",
		subSkill: {
			change: {
				trigger: {
					player: "removeQiyi",
				},
				groupSkill: "qun",
				forced: true,
				filter(event, player) {
					if (player.group !== "qun") {
						return false;
					}
					return true;
				},
				async content(event, trigger, player) {
					player.changeGroup("wu");
				},
			},
		},
	},
	xkronggui: {
		groupSkill: "wu",
		trigger: {
			global: "useCardToPlayer",
		},
		filter(event, player) {
			if (event.player.group !== "wu" || player.group !== "wu") {
				return false;
			}
			if (!event.isFirstTarget) {
				return false;
			}
			if (!(event.card.name === "juedou" || (event.card.name === "sha" && get.color(event.card) === "red"))) {
				return false;
			}
			if (!player.countCards("he", { type: "basic" })) {
				return false;
			}
			if (game.hasPlayer(current => !event.targets.includes(current) && lib.filter.targetEnabled2(event.card, event.player, current))) {
				return true;
			}
			return false;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCardTarget({
					prompt: get.prompt2(event.skill),
					filterCard(card, player) {
						return get.type(card) === "basic" && lib.filter.canBeDiscarded(card, player, player);
					},
					filterTarget(card, player, target) {
						const trigger = get.event().getTrigger();
						return !trigger.targets.includes(target) && lib.filter.targetEnabled2(trigger.card, trigger.player, target);
					},
					ai1(card) {
						return 6 - get.value(card);
					},
					ai2(target) {
						const trigger = get.event().getTrigger();
						const player = get.player();
						return get.effect(target, trigger.card, trigger.player, player);
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const { cards, targets } = event;
			await player.discard(cards);
			trigger.targets.addArray(targets);
		},
	},
};

export const translate = {
	xk_zulang: "祖郎",
	xkxijun: "袭军",
	xkxijun_info: "每回合限两次，出牌阶段或你受到伤害后，你可以将一张黑色牌当【杀】或【决斗】使用或打出；一名角色受到此牌造成的伤害后，其本回合不能回复体力。",
	xkhaokou: "豪寇",
	xkhaokou_info: "群势力技，锁定技，①游戏开始时，你获得“起义军”。②你失去“起义军”后，变更势力至吴。",
	xkronggui: "荣归",
	xkronggui_info: "吴势力技，一名吴势力角色使用【决斗】或红色【杀】指定首个目标时，你可以弃置一张基本牌并为此牌额外指定一个目标。",
};

export const characterTitle = {
	xk_zulang: "抵力坚存",
};

export const characterIntro = {
	xk_zulang: "祖郎，生卒年不详。东汉末年活跃于扬州丹阳郡泾县（今属安徽宣城）一带的山越势力头领，被称为“泾县大帅”、“丹阳宗帅”。在孙策下江东期间，多次率军与孙策交锋，互有胜败。曾两次击败孙策：先是逼得孙策“几至危殆”；后来，又在防御战中击溃孙策。最后，孙策纠合大军与之交战，大破之，祖郎遂投降孙策。",
};

export const rank = "b";

export const rarity = "rare";
