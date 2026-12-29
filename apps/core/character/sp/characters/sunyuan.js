import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sunyuan: {
		sex: "female",
		group: "wu",
		hp: 4,
		skills: ["olsaying", "oltongxin"],
	},
};

export const skill = {
	//孙鸢
	olsaying: {
		audio: 2,
		trigger: {
			player: "phaseUseBegin",
		},
		filter(event, player) {
			return game.hasPlayer(current => {
				return current != player && current.countGainableCards(player, "hej");
			});
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), (card, player, current) => {
					return current != player && current.countGainableCards(player, "hej");
				})
				.set("ai", target => {
					const player = get.player();
					let eff = get.effect(target, { name: "shunshou" }, player, player);
					if (get.attitude(target, player) < 0 && target.inRange(player)) {
						let num = target.countCards("h") / 4;
						eff += get.effect(player, { name: "sha" }, target, player) * num;
					}
					return eff;
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			await player.gainPlayerCard(target, "hej", true);
			if (target.inRange(player)) {
				await target
					.chooseToUse(
						function (card, player, event) {
							if (get.name(card) != "sha") {
								return false;
							}
							return lib.filter.filterCard.apply(this, arguments);
						},
						"飒影：是否对" + get.translation(player) + "使用一张杀？"
					)
					.set("targetRequired", true)
					.set("complexTarget", true)
					.set("filterTarget", function (card, player, target) {
						const { sourcex: source } = get.event();
						if (target != source && !ui.selected.targets.includes(source)) {
							return false;
						}
						return lib.filter.filterTarget.apply(this, arguments);
					})
					.set("sourcex", player);
			} else {
				const name = event.name;
				player.markAuto(name, target);
				player.addTip(`${name}_${target.playerid}`, `飒影 ${get.translation(target)}`);
				target.addTip(`${name}_${player.playerid}`, `飒影 ${get.translation(player)}`);
				player
					.when({
						global: "roundStart",
					})
					.assign({
						mod: {
							inRange(player, target) {
								if (player.getStorage("olsaying").includes(target)) {
									return true;
								}
							},
							inRangeOf(target, player) {
								if (player.getStorage("olsaying").includes(target)) {
									return true;
								}
							},
						},
					})
					.step(async (event, trigger, player) => {
						player?.unmarkAuto(name, target);
						player?.removeTip(`${name}_${target.playerid}`);
						target?.removeTip(`${name}_${player.playerid}`);
					});
			}
		},
	},
	oltongxin: {
		audio: 2,
		trigger: {
			player: "damageEnd",
			source: "damageSource",
		},
		filter(event, player, name) {
			if (player.getStorage("oltongxin_used").includes(name)) {
				return false;
			}
			if ([event.player, event.source].some(target => !target?.isIn())) {
				return false;
			}
			return event.player.countCards("he") > event.player.getDamagedHp();
		},
		async cost(event, trigger, player) {
			const target = trigger.player;
			const result = await player
				.discardPlayerCard(target, "he", target.getDamagedHp() + 1)
				.set("prompt", get.prompt2(event.skill, target))
				.set("ai", button => {
					const { player, owner, damager } = get.event(),
						card = button.link;
					if (get.damageEffect(damager, player, player) < 0) {
						return 0;
					}
					if (player != owner && !player.hasSkillTag("viewHandcard", null, owner, true) && get.position(card) == "h") {
						return Math.random() + 4;
					}
					if (player == owner) {
						return card.name == "sha" ? 10 : 7 - get.value(card);
					}
					return 8 - get.value(card);
				})
				.set("chooseonly", true)
				.set("owner", target)
				.set("damager", trigger.source)
				.forResult();
			if (result.bool) {
				event.result = {
					bool: true,
					targets: [target],
					cost_data: result.links,
				};
			}
		},
		async content(event, trigger, player) {
			player.addTempSkill("oltongxin_used");
			player.markAuto("oltongxin_used", event.triggername);
			const {
				targets: [target],
				cost_data: cards,
			} = event;
			const { cards: discards } = await target.modedDiscard(cards, player).forResult();
			player.line(trigger.source);
			await trigger.source.damage(player);
			if (discards.filter(card => get.name(card) == "sha")?.someInD("od")) {
				const next = player.gain(discards.filter(card => get.name(card) == "sha").filterInD("od"), "gain2");
				next.gaintag.add(event.name);
				await next;
			}
		},
		init(player) {
			player.addSkill("oltongxin_limit");
		},
		subSkill: {
			limit: {
				onremove(player, skill) {
					player.removeGaintag("oltongxin");
				},
				charlotte: true,
				mod: {
					cardUsable(card, player) {
						if (get.number(card) === "unsure" || card.cards?.some(card => card.hasGaintag("oltongxin"))) {
							return Infinity;
						}
					},
				},
				inherit: "nocount",
				filter(event, player) {
					return (
						event.addCount !== false &&
						player.hasHistory("lose", evt => {
							return (evt.relatedEvent || evt.getParent()) == event && Object.values(evt.gaintag_map).flat().includes("oltongxin");
						})
					);
				},
			},
			used: {
				charlotte: true,
				onremove: true,
			},
		},
	},
};

export const translate = {
	sunyuan: "孙鸢",
	olsaying: "飒影",
	olsaying_info: "出牌阶段开始时，你可以获得一名其他角色区域里一张牌，然后若你在其攻击范围内，其可对你使用一张【杀】；若你不在其攻击范围内，本轮你与其视为在对方的攻击范围内。",
	oltongxin: "恫心",
	oltongxin_info: "每回合各限一次，你造成或受到伤害后，可弃置受伤角色X+1张牌并对伤害来源造成1点伤害（X为受伤角色已损失体力值），然后你获得其中的【杀】且你使用这些牌无次数限制。",
	"#olsaying1": "残影过处，唯余霜刃映血！",
	"#olsaying2": "箭雨未至影先行，破阵犹似过惊鸿。",
	"#oltongxin1": "三军胆裂非因剑，一念慑魂自威仪！",
	"#oltongxin2": "战鼓未擂心先乱，何不卸甲拜红妆？",
	"#sunyuan:die": "此月，曾照闺中……",
};

export const characterTitle = {
	sunyuan: "仗钺临戎",
};

export const characterIntro = {
	sunyuan: "吴文帝孙和之女，母为张妃，吴末帝孙皓的嫡妹。建兴二年，太傅诸葛恪被诛并被灭三族，孙和张妃双双自杀。孙氏自幼父母双亡。后来由孙皓的生母何姬抚养长大。永安七年八月初三，孙皓被拥立为帝，并追封九月追谥父亲孙和为文皇帝。孙氏因此也抬为公主。不久经由孙皓的安排做主下，下嫁于表兄陆抗的次子陆景为妻。",
};

export const rank = "b";

export const rarity = "rare";
