import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ym_jsrg_diaochan: {
		sex: "female",
		group: "shu",
		hp: 3,
		skills: ["ymdiyu", "ymfuyi", "ymjiuji"],
	},
};

export const skill = {
	//梦貂蝉
	ymdiyu: {
		audio: 2,
		trigger: { global: "roundStart" },
		derivation: ["benghuai", "tongji", "olbihun", "dcyiju"],
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt(event.skill),
					prompt2: "令一名角色本轮伤害+1",
					ai(target) {
						const player = get.player();
						if (player.getStorage("ymdiyu_gived").length > 3) {
							return get.attitude(player, target) * Math.max(1, target.countCards("h"));
						}
						if (player.hasCards("hs", card => get.name(card) === "shan")) {
							return -get.attitude(player, target);
						}
						return 0;
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			target.addTempSkill(`${event.name}_dam`, "roundStart");
			target.addMark(`${event.name}_dam`, 1, false);
			const skills = get
				.info(event.name)
				.derivation.slice()
				.removeArray(player.getStorage(`${event.name}_gived`))
				.removeArray(target.getSkills(null, false, false));
			if (skills.length) {
				const list = [];
				for (const skill of skills) {
					list.push([skill, `<div class="popup text" style="width:calc(100% - 10px);display:inline-block"><div class="skill">【${get.translation(skill)}】</div><div>${lib.translate[`${skill}_info`]}</div></div>`]);
				}
				const result =
					skills.length > 1
						? await player
								.chooseButton({
									createDialog: [`令${get.translation(target)}获得一个技能`, [list, "textbutton"]],
									forced: true,
									ai(button) {
										const { player, skills, target } = get.event();
										if (get.attitude(player, target) > 0 && skills.containsSome("benghuai", "tongji")) {
											return button.link === ["benghuai", "tongji"].removeArray(skills).randomGet();
										}
										return button.link === skills.randomGet();
									},
								})
								.set("skills", skills)
								.set("target", target)
								.forResult()
						: { bool: true, links: skills };
				if (result?.bool && result.links?.length) {
					const skill = result.links[0];
					await target.addSkills(skill);
					player.addSkill(`${event.name}_gived`);
					player.markAuto(`${event.name}_gived`, [skill]);
				}
			}
		},
		subSkill: {
			gived: {
				charlotte: true,
				onremove: true,
				intro: {
					content(storage, player) {
						return `已选择过：${storage.map(skill => get.poptip(skill)).join("、")}`;
					},
				},
			},
			dam: {
				charlotte: true,
				forced: true,
				mark: true,
				onremove: true,
				intro: { content: "本轮造成伤害+#" },
				trigger: { source: "damageBegin2" },
				filter(event, player) {
					return player.hasMark("ymdiyu_dam");
				},
				async content(event, trigger, player) {
					trigger.num += player.countMark(event.name);
				},
			},
		},
	},
	ymfuyi: {
		audio: 2,
		trigger: { target: "useCardToTarget" },
		filter(event, player) {
			return event.card.name === "sha" && game.hasPlayer(current => lib.filter.targetEnabled2(event.card, event.player, current) && !event.targets.includes(current));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt(event.skill),
					prompt2: `选择一名角色也成为${get.translation(trigger.card)}的目标`,
					filterTarget(crd, player, target) {
						return lib.filter.targetEnabled2(get.event().card, get.event().targetx, target) && !get.event().targets.includes(target);
					},
					ai(target) {
						const { player, targetx, card } = get.event();
						return get.effect(target, card, targetx, player);
					},
				})
				.set("card", trigger.card)
				.set("targetx", trigger.player)
				.set("targets", trigger.targets)
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			trigger.targets.add(target);
			await game.asyncDraw(trigger.targets);
			player
				.when({ global: "shaMiss" })
				.filter(evt => evt.player === trigger.player && evt.card === trigger.card)
				.step(async (event, trigger2, player) => {
					const targets = trigger.targets;
					const index = targets.indexOf(trigger2.target);
					if (index !== -1) {
						const targetx = targets.slice(index + 1, targets.length);
						trigger.getParent().excluded.addArray(targetx);
						game.log(trigger.card, "对", targetx, "无效");
					}
				});
		},
	},
	ymjiuji: {
		audio: 2,
		trigger: { global: "roundEnd" },
		filter(event, player) {
			return game.players.length > 1;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt(event.skill),
					prompt2: "选择两名角色依次执行一个仅能对对方使用牌且双方技能互换的额外回合",
					selectTarget: 2,
					ai(target) {
						return get.attitude(get.player(), target);
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const targets = event.targets.sortBySeat();
			const target1 = targets[0];
			const target2 = targets[1];
			const skills1 = target1.getSkills(null, false, false).filter(skill => {
				const info = get.info(skill);
				return info && !info.charlotte;
			});
			const skills2 = target2.getSkills(null, false, false).filter(skill => {
				const info = get.info(skill);
				return info && !info.charlotte;
			});
			player.addTempSkill(`${event.name}_effect2`, "roundStart");
			player.setStorage(`${event.name}_effect2`, [target1, target2, skills1, skills2], true);
			target1.insertPhase();
			target2.insertPhase();
		},
		subSkill: {
			effect2: {
				charlotte: true,
				silent: true,
				lastDo: true,
				popup: false,
				onremove(player, skill) {
					const storage = player.storage[skill];
					if (storage?.length && player.storage[`${skill}2`]) {
						const [target1, target2, skills1, skills2] = storage;
						target1.changeSkills(skills1, skills2);
						target1.removeSkill("ymjiuji_effect");
						target2.changeSkills(skills2, skills1);
						target2.removeSkill("ymjiuji_effect");
					}
					delete player.storage[skill];
					delete player.storage[`${skill}2`];
				},
				trigger: {
					global: ["phaseBefore", "phaseAfter", "phaseCancelled"],
				},
				filter(event, player, name) {
					const storage = player.storage["ymjiuji_effect2"];
					if (storage?.length) {
						const [target1, target2, skills1, skills2] = storage;
						if (name === "phaseBefore") {
							return event.player === target1 && event.skill === "ymjiuji";
						} else if (name === "phaseCancelled") {
							return event.player === target2 && event.skill === "ymjiuji";
						}
						return (event.player === target2 && event.skill === "ymjiuji") || !target2?.isIn();
					}
					return false;
				},
				async content(event, trigger, player) {
					const storage = player.storage["ymjiuji_effect2"];
					if (storage?.length) {
						const [target1, target2, skills1, skills2] = storage;
						const name = event.triggername;
						if (name === "phaseBefore") {
							player.setStorage(`${event.name}2`, true, true);
							target1.changeSkills(skills2, skills1);
							target1.addSkill("ymjiuji_effect");
							target1.markAuto("ymjiuji_effect", [target2]);
							if (target2?.isIn()) {
								target2.changeSkills(skills1, skills2);
								target2.addSkill("ymjiuji_effect");
								target2.markAuto("ymjiuji_effect", [target1]);
							}
						} else {
							player.removeSkill(event.name);
						}
					}
				},
			},
			effect: {
				charlotte: true,
				onremove: true,
				mark: true,
				intro: {
					content: "使用牌仅能指定$为目标",
				},
				mod: {
					playerEnabled(card, player, target) {
						if (!player.getStorage("ymjiuji_effect").includes(target)) {
							return false;
						}
					},
				},
			},
		},
	},
};

export const translate = {
	ym_jsrg_diaochan: "春秋梦貂蝉",
	ym_jsrg_diaochan_prefix: "春秋|梦",
	ymdiyu: "低语",
	ymdiyu_info: `每轮开始时，你可以令一名角色本轮造成的伤害+1，然后你选择${get.poptip("benghuai")}、${get.poptip("tongji")}、${get.poptip("olbihun")}、${get.poptip("dcyiju")}中一个未选择过的技能令其获得。`,
	ymfuyi: "拂衣",
	ymfuyi_info: "当你成为【杀】的目标时，你可以令一名角色也成为此【杀】的目标并令所有目标角色各摸一张牌；当此【杀】被一名目标角色抵消后，此【杀】对其他目标角色无效。",
	ymjiuji: "就计",
	ymjiuji_info: "每轮结束后，你可以令两名角色依次执行一个仅能对对方使用牌且双方技能互换的额外回合。",
};

export const characterTitle = {
	ym_jsrg_diaochan: "群芳之魁",
};

export const characterIntro = {
	ym_jsrg_diaochan: "话说董卓伏诛后，貂蝉暗忖:“吕布犹在，必为祸端。遂仍留其侧，以柔情惑其心志。及吕布败亡，貂蝉救国之志犹然，叹汉室危颓，便随关羽千里投刘。刘备敬其志节，使居甘、糜二夫人处，名为协理内务。实蓄忠坚少女、暗织情报罗网。耳目渐布四方。赤壁战后。孙权进妹联姻，貂蝉闻之笑日:“此美人计也。”后东吴欲谋荆州，遣周善乔装潜入，欲以密函诱孙尚香归吴。貂蝉于荆州城内早布眼线，围杀周善，截获密函呈与刘备。览毕、貂蝉曰:“孙权欲袭主公，又恐其妹为害，遂以探母为由，召夫人回乡。”刘备深以为然，遂依貂蝉之计留孙尚香为质。孙权闻讯掷剑长叹。至关羽北伐襄樊、中原震动之时，江东诸将屡请袭荆，权终叹:“吾妹在彼，投鼠须忌器。欲知后事如何，且听下回分解。",
};

export const rank = "a";

export const rarity = "legend";
