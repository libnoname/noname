import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	mb_dingshangwan: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["mbzhaofu", "mbqiliu"],
	},
};

export const skill = {
	//手杀丁尚涴
	mbzhaofu: {
		audio: 4,
		logAudio: index => (typeof index == "number" ? `mbzhaofu${index}.mp3` : 2),
		enable: "chooseToUse",
		usable: 1,
		basicList: ["sha", "shan", "tao", "jiu"],
		derivation: ["sha", "shan", "tao", "jiu"].map(i => "mbzhaofu_" + i),
		getList(event, player) {
			const list = lib.inpile_nature.slice(0);
			list.unshift(null);
			const vcards = list
				.filter(nature => event.filterCard(get.autoViewAs({ name: "sha", nature }, "unsure"), player, event))
				.map(nature => {
					return ["基本", "", "sha", nature];
				});
			vcards.addArray(
				["shan", "jiu", "tao"]
					.filter(name => event.filterCard(get.autoViewAs({ name }, "unsure"), player, event))
					.map(name => {
						return ["基本", "", name];
					})
			);
			return vcards;
		},
		filter(event, player) {
			if (player.countCards("h") != player.countDiscardableCards(player, "h") || !player.hasCards("h")) {
				return false;
			}
			return get.info("mbzhaofu").getList(event, player).length;
		},
		chooseButton: {
			dialog(event, player) {
				const vcards = get.info("mbzhaofu").getList(event, player);
				const dialog = ui.create.dialog("照抚", [vcards, "vcard"], "hidden");
				dialog.direct = true;
				return dialog;
			},
			check(button) {
				if (_status.event.getParent().type != "phase") {
					return 1;
				}
				const player = get.player();
				return player.getUseValue({
					name: button.link[2],
					nature: button.link[3],
				});
			},
			backup(links, player) {
				return {
					filterCard: () => false,
					selectCard: -1,
					audio: "mbzhaofu",
					popname: true,
					viewAs: {
						name: links[0][2],
						nature: links[0][3],
						isCard: true,
					},
					log: false,
					async precontent(event, trigger, player) {
						const cards = player.getCards("h"),
							name = event.result.card.name;
						event.result.cards = [];
						const num = get.info("mbzhaofu").basicList.indexOf(name) + 1;
						player.logSkill("mbzhaofu", null, null, null, [num]);
						await player.modedDiscard({ cards });
						if (cards.length == num && game.hasPlayer(current => player !== current)) {
							const result = await player
								.chooseTarget({
									prompt: get.prompt("mbzhaofu"),
									prompt2: "你可以令一名其他角色获得照抚·" + get.translation(name),
									filterTarget: lib.filter.notMe,
									ai(target) {
										return get.attitude(get.player(), target);
									},
								})
								.forResult();
							if (result?.bool && result.targets?.length) {
								const target = result.targets[0];
								player.line(target);
								const skill = "mbzhaofu_" + name;
								await target.addTempSkills(skill, { player: "phaseEnd" });
							}
						}
					},
				};
			},
			prompt(links, player) {
				return "弃置所有手牌并视为使用一张" + (get.translation(links[0][3]) || "") + get.translation(links[0][2]);
			},
		},
		hiddenCard(player, name) {
			if (!get.info("mbzhaofu").basicList.includes(name)) {
				return false;
			}
			return player.countCards("h") == player.countDiscardableCards(player, "h") && player.hasCards("h");
		},
		ai: {
			fireAttack: true,
			respondSha: true,
			respondShan: true,
			skillTagFilter(player) {
				if (!player.countCards("h")) {
					return false;
				}
			},
			order: 1,
			result: {
				player(player) {
					if (_status.event.dying) {
						return get.attitude(player, _status.event.dying);
					}
					return 1;
				},
			},
		},
		subSkill: { backup: {} },
	},
	mbzhaofu_sha: {
		enable: "chooseToUse",
		usable: 1,
		filterCard: () => false,
		selectCard: -1,
		manualConfirm: true,
		viewAsFilter(player) {
			return player.countCards("h") == player.countDiscardableCards(player, "h") && player.countCards("h");
		},
		viewAs: {
			name: "sha",
			isCard: true,
		},
		log: false,
		prompt: "弃置所有手牌并视为使用一张【杀】",
		async precontent(event, trigger, player) {
			player.logSkill(event.name.slice(4));
			await player.removeSkills(event.name.slice(4));
			const cards = player.getCards("h");
			await player.modedDiscard({ cards });
		},
	},
	mbzhaofu_shan: {
		inherit: "mbzhaofu_sha",
		viewAs: {
			name: "shan",
			isCard: true,
		},
		prompt: "弃置所有手牌并视为使用一张【闪】",
	},
	mbzhaofu_jiu: {
		inherit: "mbzhaofu_sha",
		viewAs: {
			name: "jiu",
			isCard: true,
		},
		prompt: "弃置所有手牌并视为使用一张【酒】",
	},
	mbzhaofu_tao: {
		inherit: "mbzhaofu_sha",
		viewAs: {
			name: "tao",
			isCard: true,
		},
		prompt: "弃置所有手牌并视为使用一张【桃】",
	},
	mbqiliu: {
		init(player, skill) {
			player.addSkill(skill + "_first");
		},
		onremove(player, skill) {
			player.removeSkill(skill + "_first");
		},
		audio: 6,
		logAudio: () => ["mbqiliu3.mp3", "mbqiliu4.mp3"],
		trigger: { player: "useCardAfter" },
		filter(event, player, name) {
			return event.card.name == "tao" && player != _status.currentPhase && event.targets?.some(target => target != player);
		},
		forced: true,
		logTarget(event, player) {
			return event.targets.filter(target => target != player).sortBySeat();
		},
		async content(event, trigger, player) {
			player.addTempSkill(event.name + "_effect");
			player.markAuto(event.name + "_effect", event.targets);
			event.targets.forEach(target => target.addTempSkill(event.name + "_mark"));
		},
		group: "mbqiliu_draw",
		subSkill: {
			draw: {
				audio: "mbqiliu",
				logAudio: () => 2,
				trigger: {
					player: "loseAfter",
					global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
				},
				filter(event, player) {
					if (player.hasCards("h") || event.getParent(2).name !== "pre_mbzhaofu_backup") {
						return false;
					}
					if (
						player
							.getRoundHistory("custom", evt => evt.mbqiliu)
							.map(evt => evt.mbqiliu)
							.indexOf(event.getParent(2)) != 0
					) {
						return false;
					}
					return true;
				},
				forced: true,
				async content(event, trigger, player) {
					await player.draw();
				},
			},
			first: {
				charlotte: true,
				trigger: {
					player: "loseEnd",
					global: ["equipEnd", "addJudgeEnd", "gainEnd", "loseAsyncEnd", "addToExpansionEnd"],
				},
				filter(event, player) {
					if (player.hasCards("h") || event.getParent(2).name !== "pre_mbzhaofu_backup") {
						return false;
					}
					const evt = event.getl(player);
					return evt?.player == player && evt.hs?.length > 0;
				},
				forced: true,
				popup: false,
				firstDo: true,
				async content(event, trigger, player) {
					player.getHistory("custom").push({ mbqiliu: trigger.getParent(2) });
				},
			},
			mark: {
				charlotte: true,
				mark: true,
				intro: { content: "防止你本回合下次受到的伤害" },
			},
			effect: {
				audio: "mbqiliu",
				logAudio: () => ["mbqiliu5.mp3", "mbqiliu6.mp3"],
				charlotte: true,
				forced: true,
				onremove: true,
				trigger: { global: "damageBegin4" },
				filter(event, player) {
					return event.player?.isIn() && player.getStorage("mbqiliu_effect").includes(event.player);
				},
				logTarget: "player",
				async content(event, trigger, player) {
					const {
						targets: [target],
					} = event;
					player.unmarkAuto(event.name, [target]);
					trigger.cancel();
					target.removeSkill("mbqiliu_mark");
					player.tempBanSkill("mbqiliu");
				},
			},
		},
	},
};

export const translate = {
	mb_dingshangwan: "手杀丁尚涴",
	mb_dingshangwan_prefix: "手杀",
	mbzhaofu: "照抚",
	mbzhaofu_info: "每回合限一次，你可弃置所有手牌视为使用一张：1.任意【杀】；2.【闪】；3.【桃】；4.【酒】。若你因此恰好弃置了序号数张牌，你可令一名其他角色获得一个对应效果的【照抚】，且其发动后或其回合结束时失去对应效果的【照抚】。",
	mbzhaofu_sha: "照抚",
	mbzhaofu_sha_info: "每回合限一次，你可弃置所有手牌视为使用一张【杀】。发动后或你的回合结束时失去该技能。",
	mbzhaofu_shan: "照抚",
	mbzhaofu_shan_info: "每回合限一次，你可弃置所有手牌视为使用一张【闪】。发动后或你的回合结束时失去该技能。",
	mbzhaofu_jiu: "照抚",
	mbzhaofu_jiu_info: "每回合限一次，你可弃置所有手牌视为使用一张【酒】。发动后或你的回合结束时失去该技能。",
	mbzhaofu_tao: "照抚",
	mbzhaofu_tao_info: "每回合限一次，你可弃置所有手牌视为使用一张【桃】。发动后或你的回合结束时失去该技能。",
	mbqiliu: "泣留",
	mbqiliu_info: `锁定技，当你每轮首次因${get.poptip("mbzhaofu")}失去所有手牌后，你摸一张牌；当你于回合外对其他角色使用【桃】后，防止其本回合受到的下一次伤害。若其因此防止了伤害，此技能本轮失效。`,
	"#mbzhaofu1": "子修唤我为母，吾必终生以骨肉待之。",
	"#mbzhaofu2": "数载养育之情，虽非己出，然更胜骨肉。",
	"#mbzhaofu3": "母子连心，此情更应相印。",
	"#mbzhaofu4": "吾儿若如春苗，吾当为春煦照之。",
	"#mbqiliu1": "吾儿枯骨犹在淯水，汝有何颜面率军独还？",
	"#mbqiliu2": "天何不杀汝，反杀吾儿？",
	"#mbqiliu3": "吾儿命贱，岂堪比汝一夜春宵？",
	"#mbqiliu4": "为尽云雨之欢而失一子，曹公真丈夫也！",
	"#mbqiliu5": "痛贯心扉，吾恨不能替吾儿一死！",
	"#mbqiliu6": "若吾在场，必救吾儿出围！",
	"#mb_dingshangwan:die": "曹孟德，你我死不相见。",
};

export const characterTitle = {
	mb_dingshangwan: "泪咽无声",
};

export const rank = "bp";

export const rarity = "rare";
