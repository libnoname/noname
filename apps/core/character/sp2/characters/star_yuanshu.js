import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	star_yuanshu: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["starcanxi", "starpizhi", "starzhonggu"],
		isZhugong: true,
	},
};

export const skill = {
	//星袁术
	starcanxi: {
		audio: 2,
		trigger: {
			global: ["phaseBefore", "roundStart"],
			player: "enterGame",
		},
		filter(event, player, name) {
			if (name === "roundStart") {
				return player.getSkills().some(skill => skill.indexOf("starcanxi_") === 0);
			}
			return event.name !== "phase" || game.phaseNumber === 0;
		},
		forced: true,
		async content(event, trigger, player) {
			if (event.triggername !== "roundStart") {
				const list = game.filterPlayer().reduce((list, target) => list.add(target.group), []);
				list.sort((a, b) => lib.group.indexOf(a) - lib.group.indexOf(b));
				const lacks = lib.group.filter(group => group !== "shen" && !list.includes(group));
				list.forEach(group => lib.skill.starcanxi.create(group, player));
				if (lacks.length) {
					await player.gainMaxHp(lacks.length);
				}
				return;
			}
			const groups = player
				.getSkills()
				.filter(skill => skill.indexOf("starcanxi_") === 0)
				.map(group => group.slice(10));
			groups.sort((a, b) => lib.group.indexOf(a) - lib.group.indexOf(b));
			const result = await player
				.chooseButton({
					createDialog: [
						'###残玺###<div class="text center">请选择势力和效果</div>',
						[groups.map(group => [group, lib.translate[`${group}2`] || lib.translate[group]]), "tdnodes"],
						[
							[
								["wangsheng", '<div class="popup text" style="width:calc(100% - 10px);display:inline-block"><div class="skill">【妄生】</div><div>被选择势力角色每回合首次造成的伤害+1且计算与其他角色间的距离-1</div></div>'],
								["xiangsi", '<div class="popup text" style="width:calc(100% - 10px);display:inline-block"><div class="skill">【向死】</div><div>其他被选择势力角色每回合首次回复体力后失去1点体力且每回合对你使用的第一张牌无效</div></div>'],
							],
							"textbutton",
						],
					],
					selectButton: 2,
					forced: true,
					filterButton: button => {
						const effects = ["wangsheng", "xiangsi"];
						if (!ui.selected.buttons.length) {
							return true;
						}
						return effects.includes(ui.selected.buttons[0].link) !== effects.includes(button.link);
					},
					ai: button => {
						const currentPlayer = _status.event.player;
						const map = _status.event.map;
						const effects = ["wangsheng", "xiangsi"];
						const getNum = (group, effect) => {
							let num = 0;
							const sgn = effect === "wangsheng" ? 1.05 : -1;
							game.countPlayer(current => {
								if (!(current === currentPlayer && sgn === -1) && current.group === group) {
									num += get.sgn(get.attitude(currentPlayer, current)) * sgn;
								}
							});
							return num;
						};
						const list = [];
						for (const group of map) {
							for (const effect of effects) {
								list.push([group, effect]);
							}
						}
						list.sort((a, b) => getNum(b[0], b[1]) - getNum(a[0], a[1]));
						return button.link === list[0][0] || button.link === list[0][1] ? 1 : 0;
					},
				})
				.set("map", groups)
				.forResult();
			if (!result.bool) {
				return;
			}
			const links = result.links.slice();
			if (!groups.includes(links[0])) {
				links.reverse();
			}
			const group = links[0];
			const skill = `starcanxi_${links[1]}`;
			const str = lib.translate[`${group}2`] || lib.translate[group];
			player.popup([str, skill]);
			game.log(player, "选择了", `#g${str}`, "、", `#y${get.translation(skill)}`);
			player.addTempSkill(skill, "roundStart");
			player.markAuto(skill, [group]);
		},
		create(group, player) {
			const skill = `starcanxi_${group}`;
			get.info("starcanxi").createSkill(skill);
			if (!_status.postReconnect.starcanxi) {
				_status.postReconnect.starcanxi = [get.info("starcanxi").createSkill, []];
			}
			_status.postReconnect.starcanxi[1].add(skill);
			player.addSkill(skill);
		},
		createSkill(skill) {
			if (!lib.skill[skill]) {
				game.broadcastAll(skill => {
					const group = skill.slice("starcanxi_".length);
					lib.skill[skill] = {
						mark: true,
						charlotte: true,
						onremove(player) {
							player.addMark("starpizhi", 1, false);
						},
						intro: { content: "玉玺的一角" },
					};
					lib.translate[skill] = `残玺·${get.translation(`${group}2`)}`;
					lib.skill[skill].marktext = get.translation(group);
					lib.translate[`${skill}_bg`] = get.translation(group);
				}, skill);
			}
		},
		subSkill: {
			wangsheng: {
				charlotte: true,
				onremove: true,
				trigger: { global: "damageBegin1" },
				filter(event, player) {
					if (!event.source || !player.getStorage("starcanxi_wangsheng").includes(event.source.group)) {
						return false;
					}
					return !event.source.getHistory("sourceDamage").length;
				},
				forced: true,
				logTarget: "source",
				async content(event, trigger, player) {
					trigger.num++;
				},
				group: "starcanxi_remove",
				global: "starcanxi_effect",
				intro: { content: "$势力角色每回合首次造成的伤害+1且计算与其他角色间的距离-1" },
			},
			xiangsi: {
				charlotte: true,
				onremove: true,
				trigger: { global: "recoverEnd" },
				filter(event, player) {
					if (!player.getStorage("starcanxi_xiangsi").includes(event.player.group) || event.player === player) {
						return false;
					}
					return (
						game
							.getGlobalHistory("changeHp", evt => evt.getParent().name === "recover" && evt.player === event.player)
							.map(evt => evt.getParent())
							.indexOf(event) === 0
					);
				},
				forced: true,
				logTarget: "player",
				async content(event, trigger, player) {
					await trigger.player.loseHp();
				},
				group: ["starcanxi_remove", "starcanxi_cancel"],
				global: "starcanxi_effect",
				intro: { content: "其他$势力角色每回合首次回复体力后失去1点体力且每回合对你使用的第一张牌无效" },
			},
			cancel: {
				charlotte: true,
				trigger: { global: "useCard" },
				filter(event, player) {
					if (!event.targets || !event.targets.includes(player) || !player.getStorage("starcanxi_xiangsi").includes(event.player.group) || event.player === player) {
						return false;
					}
					return event.player.getHistory("useCard", evt => evt.targets && evt.targets.includes(player)).indexOf(event) === 0;
				},
				forced: true,
				logTarget: "player",
				async content(event, trigger, player) {
					trigger.excluded.add(player);
				},
			},
			effect: {
				mod: {
					globalFrom(from, to, distance) {
						if (game.hasPlayer(target => target.getStorage("starcanxi_wangsheng").includes(from.group))) {
							return distance - 1;
						}
					},
				},
				ai: {
					effect: {
						player(card, player, target) {
							if (get.itemtype(card) !== "card" || !player || !target) {
								return;
							}
							const targets = game.filterPlayer(targetx => targetx !== player && targetx.getStorage("starcanxi_xiangsi").includes(player.group));
							if (!targets.length) {
								return;
							}
							if (get.tag(card, "recover") && target === player && target.hp > 2) {
								return 0;
							}
							if (get.tag(card, "damage") && targets.includes(target)) {
								return 0.5;
							}
						},
					},
				},
			},
			remove: {
				charlotte: true,
				trigger: { player: "die" },
				forced: true,
				popup: false,
				firstDo: true,
				forceDie: true,
				async content(event, trigger, player) {
					player.removeSkill("starcanxi_wangsheng");
					player.removeSkill("starcanxi_xiangsi");
				},
			},
		},
	},
	starpizhi: {
		audio: 2,
		trigger: { player: "phaseEnd", global: "die" },
		filter(event, player) {
			if (event.name === "phase") {
				return player.hasMark("starpizhi");
			}
			if (!game.hasPlayer(current => current !== event.player && current.group === event.player.group)) {
				return true;
			}
			if (!player.getStorage("starcanxi_wangsheng").includes(event.player.group) && !player.getStorage("starcanxi_xiangsi").includes(event.player.group)) {
				return false;
			}
			const groups = player
				.getSkills()
				.filter(skill => skill.indexOf("starcanxi_") === 0)
				.map(group => group.slice(10));
			return groups.includes(event.player.group);
		},
		forced: true,
		async content(event, trigger, player) {
			if (trigger.name === "die") {
				const skills = player.getSkills().filter(skill => skill.indexOf("starcanxi_") === 0 && skill.slice(10) === trigger.player.group);
				player.removeSkill(skills);
			}
			await player.draw(player.countMark("starpizhi"));
			if (player.isDamaged() && trigger.name === "die") {
				await player.recover();
			}
		},
		intro: { content: "已失去#个“玺角”" },
		ai: { combo: "starcanxi" },
	},
	starzhonggu: {
		audio: 2,
		trigger: { player: "phaseDrawBegin2" },
		filter(event, player) {
			return !event.numFixed;
		},
		forced: true,
		zhuSkill: true,
		async content(event, trigger, player) {
			const num = game.roundNumber >= game.countPlayer(current => current.group === "qun") ? 2 : -1;
			trigger.num += num;
		},
	},
};

export const translate = {
	star_yuanshu: "星袁术",
	star_yuanshu_prefix: "星",
	starcanxi: "残玺",
	starcanxi_wangsheng: "妄生",
	starcanxi_xiangsi: "向死",
	starcanxi_cancel: "向死",
	starcanxi_info: "锁定技。①游戏开始时，你获得场上所有角色的势力对应的“玺角”标记（初始势力中未获得的“玺角”标记改为增加等量的体力上限）。②每轮开始时，你选择一个“玺角”对应势力并选择以下一项：1.妄生：本轮被选择势力角色每回合首次造成的伤害+1且计算与其他角色间的距离-1；2.向死：本轮其他被选择势力角色每回合首次回复体力后失去1点体力且每回合对你使用的第一张牌无效。",
	starpizhi: "圮秩",
	starpizhi_info: `锁定技。①一名角色死亡后，若你拥有该角色对应的“玺角”标记且你本轮发动${get.poptip("starcanxi")}的势力与其相同，或其是该势力最后一名角色，你失去之，然后摸X张牌并回复1点体力。②结束阶段，你摸X张牌。（X为你本局游戏失去的“玺角”标记数）。`,
	starzhonggu: "冢骨",
	starzhonggu_info: "主公技，锁定技。摸牌阶段，若游戏轮数大于等于场上的群势力角色数，则你额外摸两张牌，否则你少摸一张牌。",
	"#starcanxi1": "大势散于天下，全宝玺者其谁？",
	"#starcanxi2": "汉祚已僵待死，吾可取而代之。",
	"#starpizhi1": "春秋无义，秉笔汗青者，胜者尔。",
	"#starpizhi2": "大厦将倾，居危墙之下者，愚夫尔。",
	"#starzhonggu1": "既登九五之尊位，何惧为冢中之枯骨？",
	"#starzhonggu2": "天下英雄多矣，大浪淘沙，谁不老冢中？",
	"#star_yuanshu:die": "英雄不死则已，死则举大名尔……",
};

export const characterTitle = {
	star_yuanshu: "狂貔猖貅",
};

export const rank = "am";

export const rarity = "epic";
