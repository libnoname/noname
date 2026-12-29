import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	wangwei: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["dcruizhan", "dcshilie"],
	},
};

export const skill = {
	//王威
	dcruizhan: {
		audio: 2,
		trigger: { global: "phaseZhunbeiBegin" },
		filter(event, player) {
			return player !== event.player && event.player.countCards("h") >= Math.max(1, event.player.hp) && player.canCompare(event.player);
		},
		logTarget: "player",
		check(event, player) {
			const goon = player.hasCard(card => card.name === "sha" || get.value(card) <= 5);
			const target = event.player;
			if (goon && get.attitude(player, target) < 0) {
				return get.effect(target, { name: "sha" }, player, player) > 0;
			}
			return 0;
		},
		async content(event, trigger, player) {
			const target = trigger.player;
			const result = await player
				.chooseToCompare(target, card => {
					if (typeof card === "string" && lib.skill[card]) {
						const ais = lib.skill[card].check || (() => 0);
						return ais();
					}
					const owner = get.owner(card);
					const getn = card => {
						if (owner.hasSkill("tianbian") && get.suit(card) === "heart") {
							return 13;
						}
						return get.number(card);
					};
					const compareEvent = _status.event.getParent();
					let addi = get.value(card) >= 8 && get.type(card) !== "equip" ? -6 : 0;
					if (card.name === "du") {
						addi -= 5;
					}
					if (owner === compareEvent.player) {
						if (get.name(card, owner) === "sha") {
							return 10 + getn(card);
						}
						return getn(card) - get.value(card) / 2 + addi;
					}
					if (get.name(card, owner) === "sha") {
						return -10 - getn(card) - get.value(card) / 2 + addi;
					}
					return getn(card) - get.value(card) / 2 + addi;
				})
				.forResult();
			const compareWon = result.bool;
			const revealedSha = get.name(result.player, player) === "sha" || get.name(result.target, target) === "sha";
			if ((!compareWon && !revealedSha) || !player.canUse("sha", target, false)) {
				return;
			}
			await player.useCard({
				card: { name: "sha", isCard: true },
				targets: [target],
				addCount: false,
			});
			if (!compareWon || !revealedSha || !target.hasCard(card => lib.filter.canBeGained(card, player, target), "he")) {
				return;
			}
			const dealtDamage = player.hasHistory("sourceDamage", evt => {
				const useEvent = evt.getParent("useCard");
				return useEvent && useEvent.card === evt.card && useEvent.getParent() === event;
			});
			if (dealtDamage) {
				await player.gainPlayerCard({
					target,
					forced: true,
					position: "he",
				});
			}
		},
	},
	dcshilie: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		chooseButton: {
			dialog(event, player) {
				return ui.create.dialog(
					"示烈：请选择一项",
					[
						[
							["recover", "回复1点体力，将两张牌置于武将牌上作为“示烈”"],
							["losehp", "失去1点体力，获得两张“示烈”牌"],
						],
						"textbutton",
					],
					"hidden"
				);
			},
			check(button) {
				return button.link === "recover" ? 1 : 0;
			},
			backup(links, player) {
				return get.copy(lib.skill[`dcshilie_${links[0]}`]);
			},
			prompt: () => "点击“确定”以执行选项",
		},
		intro: {
			markcount: "expansion",
			content: "expansion",
		},
		onremove(player, skill) {
			const cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile({ cards });
			}
		},
		group: "dcshilie_die",
		ai: {
			order: 0.5,
			result: {
				player(player) {
					if (player.isDamaged() && !player.countCards("h", "tao")) {
						return 1;
					}
					return 0;
				},
			},
		},
		subSkill: {
			backup: {},
			recover: {
				audio: "dcshilie",
				selectCard: -1,
				selectTarget: -1,
				filterCard: () => false,
				filterTarget: () => false,
				multitarget: true,
				async content(event, trigger, player) {
					await player.recover();
					const hs = player.getCards("he");
					if (!hs.length) {
						return;
					}
					let cards = hs;
					if (hs.length > 2) {
						const result = await player
							.chooseCard({
								position: "he",
								selectCard: 2,
								forced: true,
								prompt: "选择两张牌作为“示烈”牌",
							})
							.forResult();
						if (!result.bool) {
							return;
						}
						cards = result.cards;
					}
					await player.addToExpansion({
						cards,
						source: player,
						animate: "give",
						gaintag: ["dcshilie"],
					});
					const expansions = player.getExpansions("dcshilie");
					const count = game.countPlayer();
					if (expansions.length > count) {
						await player.loseToDiscardpile({ cards: expansions.slice(count) });
					}
				},
			},
			losehp: {
				audio: "dcshilie",
				selectCard: -1,
				selectTarget: -1,
				filterCard: () => false,
				filterTarget: () => false,
				multitarget: true,
				async content(event, trigger, player) {
					await player.loseHp();
					const hs = player.getExpansions("dcshilie");
					if (!hs.length) {
						return;
					}
					let cards = hs;
					if (hs.length > 2) {
						const result = await player
							.chooseButton({
								createDialog: ["选择获得两张“示烈”牌", hs],
								selectButton: 2,
								forced: true,
							})
							.forResult();
						if (!result.bool) {
							return;
						}
						cards = result.links;
					}
					await player.gain({ cards, animate: "gain2" });
				},
			},
			die: {
				audio: "dcshilie",
				forceDie: true,
				trigger: { player: "die" },
				filter(event, player) {
					return player.getExpansions("dcshilie").length > 0;
				},
				direct: true,
				skillAnimation: true,
				animationColor: "metal",
				async content(event, trigger, player) {
					const result = await player
						.chooseTarget({
							prompt: get.prompt("dcshilie"),
							prompt2: "令一名角色获得你的“示烈”牌",
							filterTarget: (card, player, target) => target !== player && target !== _status.event.getTrigger().source,
						})
						.forResult();
					if (!result.bool) {
						return;
					}
					const target = result.targets[0];
					player.logSkill("dcshilie_die", target);
					await player.give(player.getExpansions("dcshilie"), target, "give");
				},
			},
		},
	},
};

export const translate = {
	wangwei: "王威",
	dcruizhan: "锐战",
	dcruizhan_info: "其他角色的准备阶段开始时，若其的手牌数不小于其体力值，则你可以和其拼点。若你赢或拼点牌中有【杀】，则你视为对其使用一张【杀】。然后若此【杀】造成了伤害且以上两个条件均被满足，则你获得其一张牌。",
	dcshilie: "示烈",
	dcshilie_info: "①出牌阶段限一次。你可以选择一项：⒈回复1点体力，将两张牌置于武将牌上作为“示烈”。若“示烈”牌数大于存活人数，则你将最早的多余牌置入弃牌堆；⒉失去1点体力，获得两张“示烈”牌。（满血则不回血，无牌则不移动）②当你死亡时，你可以将所有“示烈”牌交给一名不为伤害来源的其他角色。",
	"#dcruizhan1": "敌势汹汹，当急攻以挫其锐。",
	"#dcruizhan2": "威愿领骑兵千人，以破敌前军。",
	"#dcshilie1": "荆州七郡，亦有怀义之人！",
	"#dcshilie2": "食禄半生，安能弃旧主而去！",
	"#wangwei:die": "后有追兵，主公先行！",
};

export const characterTitle = {
	wangwei: "苍心辟道",
};

export const characterIntro = {
	wangwei: "王威，东汉末年人。荆州刺史刘表部下将领，乃忠义之士。刘表亡后，刘琮投降曹操，王威向刘琮献计偷袭曹操，刘琮没有采纳。小说《三国演义》中，曹操表刘琮为青州刺史，使远离故乡，时只有王威追随，曹操复遣于禁追杀刘琮等人，王威亦于乱军中殉主。",
};

export const rank = "bm";

export const rarity = "junk";
