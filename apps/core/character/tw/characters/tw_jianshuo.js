import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_jianshuo: {
		sex: "male",
		group: "qun",
		hp: 6,
		skills: ["twkunsi"],
	},
};

export const skill = {
	//蹇硕
	twkunsi: {
		audio: 2,
		enable: "phaseUse",
		onremove: true,
		derivation: "twlinglu",
		filter(event, player) {
			return game.hasPlayer(current => {
				return player.canUse({ name: "sha", isCard: true }, current, false) && current !== player && !player.getStorage("twkunsi").includes(current);
			});
		},
		filterTarget(card, player, target) {
			return player.canUse({ name: "sha", isCard: true }, target, false) && target !== player && !player.getStorage("twkunsi").includes(target);
		},
		async content(event, trigger, player) {
			const target = event.target;
			player.markAuto("twkunsi", [target]);
			player.storage.twkunsi.sortBySeat();
			player.markSkill("twkunsi");
			const useCard = player.useCard({
				card: { name: "sha", isCard: true },
				targets: [target],
				addCount: false,
			});
			useCard.animate = false;
			await useCard;
			if (
				!player.hasHistory("sourceDamage", evt => {
					const card = evt.card;
					if (!card || card.name !== "sha") {
						return false;
					}
					const evtx = evt.getParent("useCard");
					return evtx.card === card && evtx.getParent() === event;
				})
			) {
				player.line(target);
				target.markAuto("twlinglu", [player]);
				target.addAdditionalSkills("twkunsi_temp", "twlinglu");
				player.markAuto("twkunsi_clear", [target]);
				player.addTempSkill("twkunsi_clear", { player: "phaseBegin" });
			}
		},
		intro: { content: "已对$发动过〖困兕〗" },
		ai: {
			order() {
				return get.order({ name: "sha" }) - 0.1;
			},
			expose: 0.2,
			result: {
				target(player, target) {
					if (target.countCards("h") <= target.hp && !target.mayHaveShan(player, "use") && get.effect(target, { name: "sha", isCard: true }, player, player) > 0) {
						return -1;
					} else if (target.countCards("h") > target.hp && target.hp > 2 && target.hasShan()) {
						return 1;
					}
					return 0;
				},
			},
		},
		subSkill: {
			clear: {
				forced: true,
				onremove(player, skill) {
					const targets = player.getStorage(skill);
					for (const target of targets) {
						if (target.isIn()) {
							target.removeAdditionalSkill("twkunsi_temp");
						}
					}
				},
			},
		},
	},
	twlinglu: {
		trigger: { player: "phaseUseBegin" },
		filter(event, player) {
			return game.hasPlayer(current => current !== player);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2(event.skill),
					filterTarget: (card, player, target) => target !== player,
					ai: target => {
						const player = _status.event.player;
						const attitude = get.attitude(player, target);
						if (target.countCards("hs") > 4 && target.hp >= 3) {
							return attitude;
						}
						if (player.getStorage("twlinglu").includes(target)) {
							return -2 * attitude;
						}
						return -attitude;
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			target.addTempSkill("twlinglu_order", { player: "phaseAfter" });
			if (!target.storage.twlinglu_settle) {
				target.storage.twlinglu_settle = [];
			}
			target.storage.twlinglu_settle.unshift([player, 1]);
			if (!player.getStorage("twlinglu").includes(target)) {
				return;
			}

			const settleTwice = await player
				.chooseBool({
					prompt: `是否令${get.translation(target)}于〖令戮〗失败时进行两次结算？`,
					ai: () => true,
				})
				.forResult();
			if (settleTwice?.bool) {
				target.storage.twlinglu_settle[0][1]++;
				game.log(target, "于本次强令失败时进行两次结算");
			}
		},
		ai: { expose: 0.2 },
		subSkill: {
			order: {
				audio: 2,
				trigger: { source: "damageSource" },
				group: "twlinglu_settle",
				silent: true,
				charlotte: true,
				onremove: true,
				mark: true,
				marktext: "令",
				intro: {
					content(storage, player) {
						return `<li>任务目标：于你下回合结束前造成的伤害不小于2点<br><li>已造成${player.countMark("twlinglu_order")}点伤害`;
					},
				},
				async content(event, trigger, player) {
					player.addMark("twlinglu_order", trigger.num, false);
				},
			},
			settle: {
				audio: "twlinglu_order",
				trigger: { player: "phaseEnd" },
				charlotte: true,
				silent: true,
				onremove: true,
				filter(event, player) {
					return player.getStorage("twlinglu_settle").length > 0;
				},
				async content(event, trigger, player) {
					while (player.getStorage("twlinglu_settle").length > 0) {
						const settlement = player.getStorage("twlinglu_settle").shift();
						const target = settlement[0];
						const count = settlement[1] || 1;
						if (player.countMark("twlinglu_order") >= 2) {
							game.log(player, "成功完成了", target, "发布的", "#g【令戮】", "强令");
							player.popup("强令成功", "wood");
							await player.draw(2);
							return;
						}

						game.log(player, "未完成", target, "发布的", "#g【令戮】", "强令");
						player.popup("强令失败", "fire");
						for (let i = 0; i < count; i++) {
							await player.loseHp();
						}
						if (player.getStorage("twlinglu_settle").length > 0) {
							await game.delayx();
						}
					}
				},
			},
		},
	},
};

export const translate = {
	tw_jianshuo: "蹇硕",
	twkunsi: "困兕",
	twkunsi_info: `出牌阶段，你可以视为对一名未以此法选择过的其他角色使用一张【杀】。若此【杀】未造成伤害，其获得${get.poptip("twlinglu")}直到你下回合开始，且当你成为其${get.poptip("twlinglu")}的目标后，其可令你于${get.poptip("twlinglu")}失败时进行两次结算。`,
	twlinglu: "令戮",
	twlinglu_info: `${get.poptip("rule_qiangling")}：①任务：执行角色于其下回合结束前造成的伤害不小于2点。②成功：其摸两张牌。③失败：其失去1点体力。`,
	"#twkunsi1": "豺狼虎兕雄壮，西园将校威风！",
	"#twkunsi2": "灵帝遗命，岂容尔等放肆？",
	"#tw_jianshuo:die": "郭胜，汝竟下此狠手！",
};

export const characterTitle = {
	tw_jianshuo: "西园硕犀",
};

export const rank = "am";

export const rarity = "epic";
