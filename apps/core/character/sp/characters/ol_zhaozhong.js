import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_zhaozhong: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["olpengbi", "oldici"],
		trashBin: ["sex:male_castrated"],
	},
};

export const skill = {
	//赵忠
	olpengbi: {
		audio: 2,
		trigger: { player: "phaseBegin" },
		filter(event, player) {
			if (get.info("olpengbi").derivation.every(i => player.hasSkill(i, null, false, false))) {
				return false;
			}
			return player.phaseNumber === 1;
		},
		forced: true,
		locked: false,
		async content(event, trigger, player) {
			let skills = get.info(event.name).derivation.slice();
			const list = skills.filter(i => !player.hasSkill(i, null, false, false));
			const skill =
				list.length > 1
					? (
							await player
								.chooseControl(list)
								.set(
									"choiceList",
									list.map(i => {
										return '<div class="skill">【' + get.translation(lib.translate[i + "_ab"] || get.translation(i).slice(0, 2)) + "】</div><div>" + get.skillInfoTranslation(i, player, false) + "</div>";
									})
								)
								.set("displayIndex", false)
								.set("prompt", get.translation(event.name) + "：请选择你要获得的技能")
								.set("ai", () => get.rand(0, 1))
								.forResult()
						).control
					: list[0];
			if (skill) {
				await player.addSkills(skill);
				skills.remove(skill);
				const skill2 = skills[0];
				if (game.hasPlayer(target => target !== player && !target.hasSkill(skill2, null, false, false))) {
					const [target] =
						(
							await player
								.chooseTarget(
									"是否令一名其他角色获得〖" + get.translation(skill2) + "〗",
									(card, player, target) => {
										return target !== player && !target.hasSkill(get.event().skill, null, false, false);
									},
									'<div class="text center">' + lib.translate[skill2 + "_info"] + "</div>"
								)
								.set("skill", skill2)
								.set("ai", target => {
									const player = get.player();
									if (player.identity === "nei") {
										return 0;
									}
									return get.attitude(player, target);
								})
								.forResult()
						).targets ?? [];
					if (target) {
						player.line(target);
						await target.addSkills(skill2);
					}
				}
			}
		},
		derivation: ["olyintian", "olbiri"],
	},
	olyintian: {
		audio: 1,
		trigger: { global: "recoverEnd" },
		filter(event, player) {
			if (player.hasSkill("olyintian_effect")) {
				return false;
			}
			return (
				game
					.getGlobalHistory("changeHp", evt => evt.getParent().name === "recover")
					.map(evt => evt.getParent())
					.indexOf(event) === 0
			);
		},
		forced: true,
		async content(event, trigger, player) {
			player.addSkill(`${event.name}_effect`);
		},
		subSkill: {
			effect: {
				charlotte: true,
				mark: true,
				intro: { content: "下次造成的伤害+1" },
				trigger: { source: "damageBegin1" },
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					player.removeSkill(event.name);
					trigger.num++;
				},
			},
		},
	},
	olbiri: {
		audio: 1,
		trigger: { global: ["gainAfter", "loseAsyncAfter"] },
		filter(event, player) {
			return (
				game
					.getGlobalHistory("everything", evt => {
						if (!evt.name || !["gain", "loseAsync"].includes(evt.name)) {
							return false;
						}
						if (evt.type === "draw" || evt.getParent().name === "draw") {
							return false;
						}
						return game.hasPlayer2(current => (evt.getg?.(current) ?? []).length > 0);
					})
					.indexOf(event) === 0
			);
		},
		forced: true,
		async content(event, trigger, player) {
			player.draw();
		},
	},
	oldici: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			return game.hasPlayer(target => get.info("oldici").filterTarget(null, player, target));
		},
		filterTarget(card, player, target) {
			return target.countCards("h") && target !== player;
		},
		usable: 1,
		async content(event, trigger, player) {
			const target = event.target;
			await target.chooseToGive(player, "h", true);
			await target.recover();
			await target.link(false);
			const targets = [target.getPrevious(), target.getNext()].unique();
			if (targets.length) {
				const func = async target => {
					if (target?.isIn()) {
						await target.link(true);
					}
				};
				await game.doAsyncInOrder(targets, func);
			}
			target.addSkill("oldici_effect");
			target.markAuto("oldici_effect", [player]);
		},
		ai: {
			order: 7,
			result: {
				player(player, target) {
					const targets = [target.getPrevious(), target.getNext()].filter(current => current?.isIn() && !current.isLinked()).unique();
					let num = target.isLinked() ? get.effect(target, { name: "tiesuo" }, player, player) : 0;
					if (targets.length) {
						for (const current of targets) {
							num += get.effect(current, { name: "tiesuo" }, player, player);
							const goon = current.getStorage("oldici_effect").includes(player);
							const max = Math.max(...[get.damageEffect(current, player, player, "thunder"), get.effect(current, { name: "shunshou_copy", position: "h" }, player, player)].concat(goon ? [] : [0]));
							num += max * (goon ? 1 : 0.2);
						}
					}
					return num + get.effect(target, { name: "shunshou_copy", position: "h" }, player, player) + get.recoverEffect(target, player, player);
				},
			},
		},
		subSkill: {
			effect: {
				charlotte: true,
				onremove: true,
				intro: { content: "下次进入连环状态后，交给$一张手牌或受到$对你造成的1点雷属性伤害" },
				trigger: { player: "linkAfter" },
				getIndex(event, player) {
					return player.getStorage("oldici_effect").sortBySeat();
				},
				filter(event, player, name, target) {
					if (!player.isLinked()) {
						return false;
					}
					if (!target?.isIn()) {
						if (target) {
							player.unmarkAuto("oldici_effect", target);
						}
						return false;
					}
					return true;
				},
				forced: true,
				logTarget: (event, player, name, target) => target,
				async content(event, trigger, player) {
					const target = event.targets[0],
						str = get.translation(target);
					player.unmarkAuto("oldici_effect", target);
					const { bool } = await player
						.chooseToGive(target, "h", "交给" + str + "一张手牌，或受到" + str + "对你造成的1点雷属性伤害")
						.set("ai", card => {
							const { player, target } = get.event();
							return 7 - get.value(card) - get.damageEffect(player, target, player, "thunder");
						})
						.set("target", target)
						.forResult();
					if (!bool) {
						await player.damage(1, target, "thunder");
					}
				},
			},
		},
	},
};

export const translate = {
	ol_zhaozhong: "赵忠",
	olpengbi: "朋比",
	olpengbi_info: `你的第一个回合开始时，你选择获得${get.poptip("olyintian")}或${get.poptip("olbiri")}，然后你可以令一名其他角色获得另一个技能。`,
	olyintian: "隐天",
	olyintian_info: "锁定技，每回合首次有角色回复体力后，你下次造成的伤害+1（此效果不可叠加）。",
	olbiri: "蔽日",
	olbiri_info: "锁定技，每回合首次有角色非因摸牌获得牌后，你摸一张牌。",
	oldici: "抵慈",
	oldici_info: "出牌阶段限一次，你可以令一名角色交给你一张手牌，然后其回复1点体力并解除连环状态，然后其相邻角色进入连环状态。其下次进入连环状态后，其选择交给你一张手牌或受到你对其造成的1点雷属性伤害。",
	"#olpengbi1": "真个是乾坤墨染就，宇宙靛装成。",
	"#olpengbi2": "自古忠疑信谤，你我皆是为了陛下。",
	"#oldici1": "咱家最是心软，赏你甜果子吃。",
	"#oldici2": "先前饶了你，孽障还敢再犯！",
	"#olyintian1": "快活快活，咱家只手便能遮天。",
	"#olbiri1": "自由自由，汉家浮云总能蔽日。",
	"#ol_zhaozhong:die": "中朝之事，你们也敢插手……",
};

export const characterTitle = {
	ol_zhaozhong: "雌牡",
};

export const rank = "bp";

export const rarity = "epic";
