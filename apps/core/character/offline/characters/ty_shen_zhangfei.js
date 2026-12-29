import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ty_shen_zhangfei: {
		sex: "male",
		group: "shen",
		hp: 4,
		skills: ["tyshencai", "tyxunshi"],
		groupInGuozhan: "shu",
	},
};

export const skill = {
	//桃神张飞
	tyshencai: {
		audio: "shencai",
		enable: "phaseUse",
		filter(event, player) {
			if (player.countMark("tyshencai") > player.countMark("shencai")) {
				return false;
			}
			return true;
		},
		filterTarget: lib.filter.notMe,
		onremove: true,
		prompt: "选择一名其他角色进行地狱审判",
		async content(event, trigger, player) {
			player.addMark("tyshencai", 1, false);
			player.addTempSkill("tyshencai_used", "phaseChange");
			const next = event.target.judge();
			next.callback = lib.skill.shencai.contentx;
		},
		ai: {
			order: 8,
			result: {
				target(player, target) {
					const att = get.sgnAttitude(player, target);
					const hp = target.getHp(true) + 0.1;
					const hs = target.countCards("h") + 0.1;
					if (att < 0) {
						return (att * hp * hs) / 100;
					}
					return 0;
				},
			},
		},
		group: "tyshencai_wusheng",
		subSkill: {
			used: {
				onremove: ["tyshencai"],
				charlotte: true,
			},
			wusheng: {
				audio: "shencai",
				enable: ["chooseToRespond", "chooseToUse"],
				filterCard(card, player) {
					return get.suit(card) === "none";
				},
				position: "hes",
				viewAs: {
					name: "sha",
					color: "none",
					suit: "none",
				},
				viewAsFilter(player) {
					if (!player.countCards("hes", { suit: "none" })) {
						return false;
					}
				},
				prompt: "将一张无色牌当杀使用或打出",
				check(card) {
					const val = get.value(card);
					if (_status.event.name === "chooseToRespond") {
						return 1 / Math.max(0.1, val);
					}
					return 5 - val;
				},
				ai: {
					skillTagFilter(player) {
						if (!player.countCards("hes", { color: "none" })) {
							return false;
						}
					},
					respondSha: true,
				},
			},
		},
	},
	tyxunshi: {
		audio: "xunshi",
		mod: {
			suit(card) {
				if (lib.skill.xunshi.isXunshi(card) && get.position(card) === "h") {
					return "none";
				}
			},
			targetInRange(card) {
				const suit = get.color(card);
				if (suit === "none" || suit === "unsure") {
					return true;
				}
			},
			cardUsable(card) {
				const suit = get.color(card);
				if (suit === "none" || suit === "unsure") {
					return Infinity;
				}
			},
		},
		init(player, skill) {
			player.addSkill("tyxunshi_mark");
		},
		onremove(player, skill) {
			player.removeSkill("tyxunshi_mark");
		},
		trigger: { player: "useCard2" },
		forced: true,
		filter(event, player) {
			return get.color(event.card) === "none";
		},
		async content(event, trigger, player) {
			if (player.countMark("shencai") < 4 && player.hasSkill("tyshencai", null, null, false)) {
				player.addMark("shencai", 1, false);
			}
			if (trigger.addCount !== false) {
				trigger.addCount = false;
				const stat = player.getStat().card;
				const name = trigger.card.name;
				if (typeof stat[name] === "number") {
					stat[name]--;
				}
			}
			const info = get.info(trigger.card);
			if (info.allowMultiple === false || !trigger.targets || info.multitarget) {
				return;
			}
			if (!game.hasPlayer(current => !trigger.targets.includes(current) && lib.filter.targetEnabled2(trigger.card, player, current))) {
				return;
			}
			const prompt2 = `为${get.translation(trigger.card)}增加任意个目标`;
			const result = await player
				.chooseTarget({
					prompt: get.prompt("xunshi"),
					prompt2,
					filterTarget(_card, player, target) {
						const event = get.event();
						return !event.targets.includes(target) && lib.filter.targetEnabled2(event.card, event.player, target);
					},
					selectTarget: [1, Infinity],
					ai: target => get.effect(target, trigger.card, player, player),
				})
				.set("card", trigger.card)
				.set("targets", trigger.targets)
				.forResult();
			if (!result.bool) {
				return;
			}
			if (!event.isMine() && !event.isOnline()) {
				await game.delayx();
			}
			player.line(result.targets, "fire");
			trigger.targets.addArray(result.targets);
		},
		subSkill: {
			mark: {
				charlotte: true,
				trigger: {
					player: "gainAfter",
					global: "loseAsyncAfter",
				},
				filter(event, player, name) {
					return event.getg(player).length && player.countCards("h");
				},
				direct: true,
				firstDo: true,
				async content(event, trigger, player) {
					const cards1 = [];
					const cards2 = [];
					player.getCards("h").forEach(card => {
						const bool1 = lib.skill.xunshi.isXunshi(card);
						const bool2 = card.hasGaintag("tyxunshi_tag");
						if (bool1 && !bool2) {
							cards1.add(card);
						}
						if (!bool1 && bool2) {
							cards2.add(card);
						}
					});
					if (cards1.length) {
						player.addGaintag(cards1, "tyxunshi_tag");
					}
					if (cards2.length) {
						cards2.forEach(card => card.removeGaintag("tyxunshi_tag"));
					}
				},
			},
		},
	},
};

export const translate = {
	ty_shen_zhangfei: "桃神张飞",
	ty_shen_zhangfei_prefix: "桃神",
	tyshencai: "神裁",
	tyshencai_info: "①你可以将一张无色牌当作【杀】使用或打出。②出牌阶段限一次，你可以令一名其他角色进行判定。你获得此判定牌，然后若此判定牌：包含以下要素中的任意一个，则其失去已有的下列效果，并获得对应的效果：{⒈体力：当其受到伤害后，其失去等量的体力、⒉武器：其不能使用牌响应【杀】、⒊打出：当其失去手牌后，其再随机弃置一张手牌（不嵌套触发）、⒋距离：其的结束阶段开始时，其翻面}；若均不包含，你获得其区域里的一张牌，其获得一枚“死”并获得如下效果：其的角色手牌上限-X、其的回合结束时，若X大于场上存活人数，则其死亡（X为其“死”标记数）。",
	tyshencai_wusheng: "神裁·杀",
	tyxunshi: "巡使",
	tyxunshi_info: `锁定技。①你手牌中的多目标锦囊牌花色视为none。②你使用颜色为none的牌无距离和次数限制。③当你使用无颜色的牌时，你令你的${get.poptip("tyshencai")}的发动次数上限+1（至多为5），然后可以为此牌增加任意个目标。`,
	tyxunshi_tag: "无色牌",
};

export const characterTitle = {
	ty_shen_zhangfei: "傲睨山河",
};

export const rank = "s";

export const rarity = "legend";
