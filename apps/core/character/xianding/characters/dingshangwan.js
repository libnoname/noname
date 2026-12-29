import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dingshangwan: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["dcfengyan", "dcfudao"],
	},
};

export const skill = {
	//丁尚涴
	dcfengyan: {
		audio: 2,
		enable: "phaseUse",
		usable: 2,
		chooseButton: {
			dialog(event, player) {
				const dialog = ui.create.dialog("讽言：请选择一项", "hidden");
				dialog.add([
					[
						["gain", "令一名体力值不大于你的其他角色交给你一张手牌"],
						["sha", "视为对一名手牌数不大于你的其他角色使用一张【杀】"],
					],
					"textbutton",
				]);
				return dialog;
			},
			filter(button, player) {
				return !player.getStorage("dcfengyan_used").includes(button.link);
			},
			check(button) {
				const player = _status.event.player;
				if (button.link === "gain" && game.hasPlayer(current => lib.skill.dcfengyan_gain.filterTarget(null, player, current) && get.effect(current, "dcfengyan_gain", player, player) > 0)) {
					return 4;
				}
				if (button.link === "sha" && game.hasPlayer(current => lib.skill.dcfengyan_sha.filterTarget(null, player, current) && get.effect(current, "dcfengyan_sha", player, player) > 0)) {
					return 4;
				}
				return 2;
			},
			backup(links) {
				return get.copy(lib.skill[`dcfengyan_${links[0]}`]);
			},
			prompt(links) {
				if (links[0] === "gain") {
					return "令一名体力值不大于你的其他角色交给你一张手牌";
				}
				return "视为对一名手牌数不大于你的其他角色使用【杀】";
			},
		},
		ai: {
			order: 10,
			threaten: 1.7,
			result: { player: 1 },
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
			},
			backup: { audio: "dcfengyan" },
			gain: {
				audio: "dcfengyan",
				filterTarget(card, player, target) {
					return target !== player && target.hp <= player.hp && target.hasCards("h");
				},
				filterCard: () => false,
				selectCard: -1,
				async content(event, trigger, player) {
					player.addTempSkill("dcfengyan_used", "phaseUseAfter");
					player.markAuto("dcfengyan_used", "gain");
					const { target } = event;
					const result = await target
						.chooseCard({
							position: "h",
							forced: true,
							prompt: `交给${get.translation(player)}一张牌`,
						})
						.forResult();
					if (result.bool) {
						await target.give(result.cards, player);
					}
				},
				ai: {
					tag: {
						loseCard: 1,
						gain: 1,
					},
					result: {
						player: 0.1,
						target: -1,
					},
				},
			},
			sha: {
				audio: "dcfengyan",
				filterTarget(card, player, target) {
					return target !== player && target.countCards("h") <= player.countCards("h") && player.canUse("sha", target, false);
				},
				filterCard: () => false,
				selectCard: -1,
				async content(event, trigger, player) {
					player.addTempSkill("dcfengyan_used", "phaseUseAfter");
					player.markAuto("dcfengyan_used", "sha");
					await player.useCard({
						card: {
							name: "sha",
							isCard: true,
						},
						targets: [event.target],
						addCount: false,
					});
				},
				ai: {
					result: {
						player(player, target) {
							return get.effect(
								target,
								{
									name: "sha",
									isCard: true,
								},
								player,
								player
							);
						},
					},
				},
			},
		},
	},
	dcfudao: {
		audio: 2,
		trigger: {
			global: "phaseBefore",
			player: "enterGame",
		},
		forced: true,
		locked: false,
		filter(event, player) {
			return (event.name !== "phase" || game.phaseNumber === 0) && game.hasPlayer(current => current !== player);
		},
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget({
					forced: true,
					filterTarget: lib.filter.notMe,
					prompt: "抚悼：请选择一名“继子”",
					prompt2: "你或“继子”每回合首次使用牌指定对方为目标后各摸两张牌；杀死你或“继子”的角色称为“决裂”。你或“继子”对“决裂”造成的伤害+1。“决裂”对你使用牌后，其本回合内不能再使用牌。",
					ai: target => get.attitude(_status.event.player, target),
				})
				.forResult();
			if (!result.bool) {
				return;
			}
			const target = result.targets[0];
			player.logSkill("dcfudao", target);
			game.log(target, "成为了", player, "的继子");
			player.addSkill("dcfudao_effect");
			target.addSkill("dcfudao_effect");
			player.markAuto("dcfudao_effect", [target]);
			target.markAuto("dcfudao_effect", [player]);
		},
		group: "dcfudao_refuse",
		subSkill: {
			effect: {
				trigger: { player: "useCardToPlayered" },
				forced: true,
				charlotte: true,
				usable: 1,
				filter(event, player) {
					const target = event.target;
					if (player === target || !target.isIn()) {
						return false;
					}
					return player.getStorage("dcfudao_effect").includes(target);
				},
				logTarget: "target",
				async content(event, trigger, player) {
					const list = [player, trigger.target];
					list.sortBySeat();
					await game.asyncDraw(list, 2);
					await game.delayx();
				},
				marktext: "继",
				intro: { content: "已和$成为继母子关系" },
				group: ["dcfudao_revenge", "dcfudao_deadmark"],
			},
			deadmark: {
				trigger: { player: "dieBegin" },
				forced: true,
				popup: false,
				lastDo: true,
				silent: true,
				filter(event, player) {
					return get.itemtype(event.source) === "player";
				},
				async content(event, trigger, player) {
					trigger.source.markAuto("dcfudao_deadmark", [player]);
				},
				marktext: "裂",
				intro: {
					name: "决裂",
					content: "你害死了$！",
				},
			},
			revenge: {
				trigger: { source: "damageBegin1" },
				forced: true,
				filter(event, player) {
					const storage1 = event.player.getStorage("dcfudao_deadmark");
					const storage2 = player.getStorage("dcfudao_effect");
					for (const i of storage1) {
						if (storage2.includes(i)) {
							return true;
						}
					}
					return false;
				},
				async content(event, trigger, player) {
					trigger.num++;
				},
				logTarget: "player",
			},
			refuse: {
				trigger: { target: "useCardToTargeted" },
				forced: true,
				filter(event, player) {
					const storage1 = event.player.getStorage("dcfudao_deadmark");
					const storage2 = player.getStorage("dcfudao_effect");
					return storage1.some(i => storage2.includes(i)) && get.color(event.card) === "black";
				},
				async content(event, trigger, player) {
					trigger.player.addTempSkill("dcfudao_blocker");
				},
				logTarget: "player",
			},
			blocker: {
				charlotte: true,
				mod: {
					cardEnabled: () => false,
					cardSavable: () => false,
				},
			},
		},
	},
};

export const translate = {
	dingshangwan: "丁尚涴",
	dcfengyan: "讽言",
	dcfengyan_info: "出牌阶段每项各限一次。你可以：⒈令一名体力值不大于你的其他角色交给你一张手牌。⒉视为对一名手牌数不大于你的角色使用一张【杀】（无距离和次数限制）。",
	dcfudao: "抚悼",
	dcfudao_info: "游戏开始时，你选择一名其他角色，称为“继子”角色。当你或“继子”每回合首次使用牌指定对方为目标后，你与其各摸两张牌。当有角色杀死你或“继子”后，该角色称为“决裂”角色。当你或“继子”对“决裂”造成伤害时，此伤害+1。当你成为“决裂”角色使用的黑色牌的目标后，其本回合内不能再使用牌。",
	"#dcfengyan1": "既将我儿杀之，何复念之！",
	"#dcfengyan2": "乞问曹公，吾儿何时归还？",
	"#dcfudao1": "弑子之仇，不共戴天！",
	"#dcfudao2": "眼中泪绝，尽付仇怆。",
	"#dingshangwan:die": "吾儿既丧，天地无光……",
};

export const characterTitle = {
	dingshangwan: "与君不载",
};

export const characterIntro = {
	dingshangwan: "丁尚涴，又名丁夫人。东汉末年权臣曹操的原配夫人。丁尚涴嫁给曹操时，曹操另有刘夫人，生长子曹昂和清河长公主。后刘夫人早亡，曹昂便由丁尚涴抚养，丁尚涴视其为己出。<br>建安二年（公元197年），曹昂随军出征宛城，战死沙场。丁尚涴悲痛欲绝，口出怨言数落曹操，又悲啼不止。曹操恼羞成怒，将其打发回了娘家。不久之后，心生悔意的曹操亲自前往丁家，打算将丁尚涴接回。然而丁尚涴却只是闷头织布。曹操手抚其背，说：“顾我共载归乎！”丁尚涴依旧不理不睬。曹操走到门口，又回过头：“得无尚可邪！”然而依旧得不到回应，只得感叹：“真诀矣。”于是与之和离，并让丁家允许她改嫁，丁家不敢为之。<br>丁尚涴去世后，卞夫人请求曹操安葬她，于是葬在许城以南。后来曹操病重，知道自己时日无多，临终前叹道：“我前后行意，于心未曾有所负也。假令死而有灵，子修若问‘我母所在’，我将何辞以答！”",
};

export const rank = "bm";

export const rarity = "rare";
