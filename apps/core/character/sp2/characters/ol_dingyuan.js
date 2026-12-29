import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_dingyuan: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["cixiao", "xianshuai"],
	},
};

export const skill = {
	cixiao: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		direct: true,
		filter(event, player) {
			if (!game.hasPlayer(current => current.hasSkill("panshi"))) {
				return true;
			}
			return player.countCards("he") >= 1 && game.hasPlayer(current => current !== player && !current.hasSkill("panshi"));
		},
		async content(event, trigger, player) {
			if (!game.hasPlayer(current => current.hasSkill("panshi"))) {
				const result = await player
					.chooseTarget({
						filterTarget: lib.filter.notMe,
						prompt: get.prompt("cixiao"),
						prompt2: "令一名其他角色获得「义子」标记",
						ai: target => {
							const player = _status.event.player;
							const attitude = -get.attitude(player, target);
							return attitude * target.countCards("h");
						},
					})
					.forResult();
				if (!result.bool) {
					return;
				}
				const target = result.targets[0];
				player.logSkill("cixiao", target);
				await target.addSkills("panshi");
				return;
			}
			const list = game.filterPlayer(current => current.hasSkill("panshi"));
			const panshiPlayer = list[0];
			const attitude = -get.attitude(player, panshiPlayer);
			const result = await player
				.chooseCardTarget({
					prompt: get.prompt("cixiao"),
					prompt2: `弃置一张牌并将${get.translation(list)}的「义子」标记转移给其他角色`,
					position: "he",
					filterTarget(card, player, target) {
						return player !== target && !target.hasSkill("panshi");
					},
					filterCard: lib.filter.cardDiscardable,
					ai1(card) {
						if (_status.event.goon) {
							return 5 - get.value(card);
						}
						return 0;
					},
					ai2(target) {
						const player = _status.event.player;
						const attitude = -get.attitude(player, target);
						return attitude * target.countCards("h");
					},
					goon: attitude * panshiPlayer.countCards("h") <= 0,
				})
				.forResult();
			if (!result.bool) {
				return;
			}
			const target = result.targets[0];
			player.logSkill("cixiao");
			const discardEvent = player.discard({ cards: result.cards }).set("delay", false);
			const panshiPlayers = game.filterPlayer(current => current.hasSkill("panshi"));
			for (const current of panshiPlayers) {
				current.removeSkills("panshi");
			}
			player.line2(panshiPlayers.concat(result.targets), "green");
			target.addSkills("panshi");
			await discardEvent;
			await game.delayx();
		},
		derivation: "panshi",
		ai: { threaten: 8 },
	},
	panshi: {
		trigger: { player: "phaseZhunbeiBegin" },
		forced: true,
		filter(event, player) {
			return player.hasCards("h") && game.hasPlayer(current => current !== player && current.hasSkill("cixiao"));
		},
		async content(event, trigger, player) {
			const targets = game.filterPlayer(current => current !== player && current.hasSkill("cixiao"));
			let target;
			let result;
			if (targets.length === 1) {
				event.target = targets[0];
				target = event.target;
				result = await player
					.chooseCard({
						position: "h",
						forced: true,
						prompt: `叛弑：将一张手牌交给${get.translation(targets)}`,
					})
					.forResult();
			} else {
				result = await player
					.chooseCardTarget({
						prompt: `叛弑：将一张手牌交给${get.translation(targets)}中的一名角色`,
						filterCard: true,
						position: "h",
						targets,
						forced: true,
						filterTarget(card, player, target) {
							return _status.event.targets.includes(target);
						},
					})
					.forResult();
				target = result.targets?.[0];
			}
			if (!result.bool) {
				return;
			}
			player.line(target);
			await player.give(result.cards, target);
		},
		mark: true,
		marktext: "子",
		intro: {
			name: "义子",
			content(_, player) {
				const targets = game.filterPlayer2(target => target.hasSkill("cixiao", null, null, false)).sortBySeat(player);
				if (!targets.length) {
					return "我义父呢？！";
				}
				if (
					["name", "name1", "name2"].some(name => {
						if (!player[name] || !get.character(player[name]) || typeof get.translation(player[name]) !== "string") {
							return false;
						}
						return player[name].includes("lvbu") && get.translation(player[name]).includes("吕布");
					})
				) {
					return "公若不弃，布愿拜为义父";
				}
				return `我是${get.translation(targets)}的${(player => {
					switch (player.sex) {
						case "female":
							return "义女";
						case "double":
							return "义子义女";
						default:
							return "义子";
					}
				})(player)}`;
			},
		},
		group: "panshi_damage",
		ai: {
			halfneg: true,
		},
	},
	panshi_damage: {
		trigger: { source: "damageBegin1" },
		forced: true,
		logTarget: "player",
		sourceSkill: "panshi",
		filter(event, player) {
			return player.isPhaseUsing() && event.card && event.card.name === "sha" && event.player.hasSkill("cixiao");
		},
		async content(event, trigger, player) {
			trigger.num++;
			if (
				["name", "name1", "name2"].some(name => {
					if (!player[name] || !get.character(player[name]) || typeof get.translation(player[name]) !== "string") {
						return false;
					}
					return player[name].includes("lvbu") && get.translation(player[name]).includes("吕布");
				})
			) {
				player.chat("吾堂堂丈夫，安肯为汝子乎！");
			}
			const evt = event.getParent("phaseUse");
			if (evt && evt.player === player) {
				evt.skipped = true;
			}
		},
	},
	xianshuai: {
		audio: 2,
		trigger: { global: "damageSource" },
		forced: true,
		filter(event, player) {
			return event.source && event.source.isIn() && !player.hasSkill("xianshuai2");
		},
		async content(event, trigger, player) {
			player.addTempSkill("xianshuai2", "roundStart");
			await player.draw();
			if (player === trigger.source && trigger.player.isIn()) {
				player.line(trigger.player, "green");
				await trigger.player.damage();
			}
		},
	},
	xianshuai2: { charlotte: true },
	decadexushen: {
		derivation: "decadezhennan",
		audio: "xinfu_xushen",
		trigger: { player: "dying" },
		limited: true,
		skillAnimation: true,
		animationColor: "orange",
		filter(event, player) {
			return player.hp < 1;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const addSkillsEvent = player.addSkills("decadezhennan");
			player.addTempSkill("decadexushen2");
			trigger.decadexushen = true;
			await addSkillsEvent;
			await player.recover();
		},
	},
	decadexushen2: {
		trigger: { player: "dyingAfter" },
		forced: true,
		popup: false,
		charlotte: true,
		sourceSkill: "decadexushen",
		filter(event, player) {
			return event.decadexushen === true && !game.hasPlayer(current => current.name === "dc_guansuo" || current.name2 === "dc_guansuo");
		},
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget({
					filterTarget: lib.filter.notMe,
					prompt: "许身：是否令一名其他角色选择是否将其武将牌替换为“关索”并令其摸三张牌？",
					ai: target => get.attitude(_status.event.player, target),
				})
				.forResult();
			if (!result.bool) {
				return;
			}
			const target = result.targets[0];
			event.target = target;
			player.line(target, "fire");
			const chooseResult = await target.chooseBool({ prompt: `许身：是否将自己的一张武将牌替换为“关索”并令${get.translation(player)}摸三张牌？` }).forResult();
			if (chooseResult.bool) {
				let control = target.name1;
				if (target.name2 !== undefined) {
					const controlResult = await target
						.chooseControl({
							controls: [target.name1, target.name2],
							prompt: "请选择要更换的武将牌",
						})
						.forResult();
					control = controlResult.control;
				}
				target.reinitCharacter(control, "dc_guansuo");
			}
			await target.draw(3);
		},
	},
	decadezhennan: {
		audio: "xinfu_zhennan",
		trigger: {
			global: "useCardToPlayered",
		},
		filter(event, player) {
			return event.isFirstTarget && event.targets && event.targets.length > 1 && get.type2(event.card) === "trick";
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt(event.skill),
					prompt2: "对一名其他角色造成1点伤害",
					filterTarget: (card, player, target) => target !== player,
					ai: target => {
						const player = _status.event.player;
						return get.damageEffect(target, player, player);
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			await event.targets[0].damage();
		},
		ai: {
			expose: 0.25,
		},
	},
};

export const translate = {
	decadexushen: "许身",
	decadexushen2: "许身",
	decadexushen_info: `限定技，当你进入濒死状态后，你可以回复1点体力并获得技能${get.poptip("decadezhennan")}，然后如果你脱离濒死状态且${get.poptip({
		id: "character_dc_guansuo",
		name: "关索",
		type: "character",
		dialog: "characterDialog",
	})}不在场，你可令一名其他角色选择是否用${get.poptip("character_dc_guansuo")}代替其武将并令其摸三张牌。`,
	decadezhennan: "镇南",
	decadezhennan_info: "当有角色使用普通锦囊牌指定目标后，若此牌目标数大于1，你可以对一名其他角色造成1点伤害。",
	ol_dingyuan: "丁原",
	cixiao: "慈孝",
	cixiao_info: "准备阶段，若场上没有“义子”标记，你可令一名其他角色获得一个“义子”标记；若场上有“义子”标记，你可以弃置一张牌移动“义子”标记。拥有“义子”标记的角色获得技能“叛弑”。",
	panshi: "叛弑",
	panshi_info: "锁定技，准备阶段，你交给有“慈孝”技能的角色一张手牌；当你于出牌阶段因使用【杀】对其他角色造成伤害时，若其拥有技能“慈孝”，则此伤害+1，且你结束出牌阶段。",
	xianshuai: "先率",
	xianshuai_info: "锁定技，有角色造成伤害后，若此伤害是本轮第一次造成伤害：你摸一张牌；若伤害来源是你，则你对受伤角色再造成1点伤害。",
	"#cixiao1": "吾儿奉先，天下无敌！",
	"#cixiao2": "父慈子孝，义理为先！",
	"#xianshuai1": "九州齐喑，首义瞩吾！",
	"#xianshuai2": "雄兵一击，则天下大白！",
	"#ol_dingyuan:die": "你我父子，此恩今日断！",
};

export const characterTitle = {
	ol_dingyuan: "养虎为患",
};

export const rank = "b";

export const rarity = "legend";
