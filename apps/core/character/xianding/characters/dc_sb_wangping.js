import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_sb_wangping: {
		sex: "male",
		group: "shu",
		hp: 5,
		skills: ["dcsbyouyi", "dcsbfangong"],
	},
};

export const skill = {
	//谋王平
	dcsbyouyi: {
		audio: 2,
		trigger: { target: "useCardToTarget" },
		filter(event, player) {
			if (!event.player?.isIn() || player === event.player) {
				return false;
			}
			if (!player.getStorage("dcsbyouyi_used")?.length) {
				return true;
			}
			const storage = player.getStorage("dcsbyouyi_used");
			if (!storage.includes("discard")) {
				return player.hasDiscardableCards("he");
			}
			if (!storage.includes("loseHp")) {
				return true;
			}
			return false;
		},
		async cost(event, trigger, player) {
			const choiceList = ["弃置任意张牌并摸一张牌，本回合结束时摸等量牌。", "失去至多4点体力，令一名角色摸等量牌，本回合结束时回复等量体力。"];
			let controlList = ["弃置牌", "失去体力", "cancel2"];
			for (const i of [0, 1]) {
				const list = ["discard", "loseHp"];
				const bool1 = player.getStorage("dcsbyouyi_used")?.includes(list[i]);
				const bool2 = i === 0 ? Boolean(!player.hasDiscardableCards("he")) : false;
				if (bool1 || bool2) {
					if (bool1) {
						choiceList[i] += "（已发动）";
					} else {
						choiceList[i] += "（无法执行）";
					}
					choiceList[i] = `<span style="opacity:0.5">'${choiceList[i]}</span>`;
					controlList[i] = "";
				}
			}
			controlList = controlList.filter(i => i !== "");
			const result = await player
				.chooseControl({
					prompt: get.prompt(event.skill),
					controls: controlList,
					choiceList,
					ai: () => {
						const { player, list } = get.event();
						if (
							list.includes("弃置牌") &&
							player.hasCards("he", i => {
								if (["wuxie", "shan", "tao"].includes(get.name(i, player))) {
									return false;
								}
								let val = 5 - get.value(i, player);
								if (player.getStorage("dcsbfangong")) {
									val += 1;
								}
								return val >= 3;
							})
						) {
							return "弃置牌";
						}
						if (list.includes("失去体力") && player.hp >= 3) {
							return "失去体力";
						}
						return "cancel2";
					},
				})
				.set("list", choiceList)
				.forResult();
			event.result = {
				bool: result?.control !== "cancel2",
				cost_data: result?.control,
				targets: [trigger.player],
			};
		},
		async content(event, trigger, player) {
			const user = event.targets[0];
			if (!user?.isIn()) {
				return;
			}
			user.addTempSkill("dcsbyouyi_sha", "phaseAnyAfter");
			user.addMark("dcsbyouyi_sha", 1, false);
			const control = event.cost_data;
			if (control === "弃置牌") {
				player.addTempSkill("dcsbyouyi_used");
				player.markAuto("dcsbyouyi_used", ["discard"]);
				const result = await player
					.chooseToDiscard({
						position: "he",
						selectCard: [1, Infinity],
						forced: true,
						ai: card => {
							const player = get.player();
							if (["wuxie", "shan", "tao"].includes(get.name(card, player))) {
								return 0;
							}
							let val = 5 - get.value(card, player);
							if (player.getStorage("dcsbfangong")) {
								val += 1;
							}
							if (val < 3) {
								val = 0;
							}
							return val;
						},
					})
					.forResult();
				if (!result?.cards?.length) {
					return;
				}
				await player.draw();
				if (!player.storage["dcsbyouyi_eff"]) {
					player.storage["dcsbyouyi_eff"] = {
						draw: 0,
						recover: 0,
						sum: 0,
					};
				}
				player.storage["dcsbyouyi_eff"].draw += result.cards.length;
				player.storage["dcsbyouyi_eff"].sum += result.cards.length;
			} else {
				player.addTempSkill("dcsbyouyi_used");
				player.markAuto("dcsbyouyi_used", ["loseHp"]);
				const result = await player
					.chooseControl({
						controls: ["1", "2", "3", "4"],
						prompt: "选择失去的体力值",
						ai: () => {
							const player = get.player();
							return String(Math.min(4, Math.max(1, player.hp - 2)));
						},
					})
					.forResult();
				const num = Number(result.control);
				await player.loseHp(num);
				const result1 = await player
					.chooseTarget({
						prompt: `令一名角色摸${get.cnNumber(num)}张牌`,
						forced: true,
						ai: target => {
							return get.attitude(get.player(), target);
						},
					})
					.forResult();
				const target = result1.targets[0];
				player.line(target);
				await target.draw(num);
				if (!player.storage["dcsbyouyi_eff"]) {
					player.storage["dcsbyouyi_eff"] = {
						draw: 0,
						recover: 0,
						sum: 0,
					};
				}
				player.storage["dcsbyouyi_eff"].recover += num;
				player.storage["dcsbyouyi_eff"].sum += num;
			}
			const sum = player.storage["dcsbyouyi_eff"]?.sum;
			if (!sum) {
				return;
			}
			if (sum >= 7) {
				player.storage["dcsbyouyi_eff"].sum = sum % 7;
				if (player.hasSkill("dcsbfangong", null, false, false) && player.awakenedSkills.includes("dcsbfangong")) {
					game.log(player, "重置了", "#g【返攻】");
					player.restoreSkill("dcsbfangong");
				}
			}
		},
		group: "dcsbyouyi_eff",
		subSkill: {
			sha: {
				charlotte: true,
				mark: true,
				intro: { content: "本阶段使用【杀】次数+#" },
				mod: {
					cardUsable(card, player, num) {
						if (card.name === "sha") {
							return num + player.countMark("dcsbyouyi_sha");
						}
					},
				},
				onremove: true,
			},
			used: {
				charlotte: true,
				mark: true,
				intro: {
					content(storage, player) {
						let str = "";
						if (!player.storage["dcsbyouyi_eff"]) {
							return str;
						}
						const { draw, recover } = player.storage["dcsbyouyi_eff"];
						if (draw) {
							str += `<li>本回合结束时，摸${draw}张牌。`;
						}
						if (draw && recover) {
							str += "<br>";
						}
						if (recover) {
							str += `<li>本回合结束时，回复${recover}点体力。`;
						}
						return str;
					},
				},
				onremove: true,
			},
			eff: {
				audio: "dcsbyouyi",
				charlotte: true,
				forced: true,
				popup: false,
				trigger: { global: ["phaseEnd", "phaseBeginStart"] },
				filter(event, player) {
					if (!player.storage["dcsbyouyi_eff"]) {
						return false;
					}
					const { draw, recover } = player.storage["dcsbyouyi_eff"];
					return draw || recover;
				},
				async content(event, trigger, player) {
					if (!player.storage["dcsbyouyi_eff"]) {
						return;
					}
					if (event.triggername === "phaseEnd") {
						const { draw, recover } = player.storage["dcsbyouyi_eff"];
						if (draw) {
							player.draw(draw);
						}
						if (recover) {
							player.recover(recover);
						}
					} else {
						player.storage["dcsbyouyi_eff"].draw = 0;
						player.storage["dcsbyouyi_eff"].recover = 0;
					}
				},
			},
		},
	},
	dcsbfangong: {
		audio: 2,
		enable: "phaseUse",
		limited: true,
		skillAnimation: true,
		animationColor: "orange",
		manualConfirm: true,
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.recoverTo(player.maxHp);
			await player.draw(5);
		},
		mark: true,
		intro: {
			content(storage, player) {
				let str = "";
				if (!storage) {
					str += "限定技【返攻】未发动";
				} else {
					str += "限定技【返攻】已发动";
				}
				const storage1 = player.storage["dcsbyouyi_eff"];
				if (!storage1) {
					return str;
				}
				str += "<br>";
				const sum = storage1.sum;
				str += `<br><li>再通过【诱夷】弃置${7 - sum}张牌或失去${7 - sum}点体力后刷新【返攻】。`;
				return str;
			},
		},
		ai: {
			order: 7,
			result: {
				player: 1,
			},
		},
	},
};

export const translate = {
	dc_sb_wangping: "新杀谋王平",
	dc_sb_wangping_prefix: "新杀谋",
	dcsbyouyi: "诱夷",
	dcsbyouyi_info: "每回合每项限一次，你成为其他角色使用的牌的目标时，你可令其本阶段使用的【杀】次数上限+1，然后你选择一项执行：1.弃置任意张牌并摸一张牌，本回合结束时摸等量张牌；2.失去至多4点体力并令一名角色摸等量张牌，本回合结束时回复因此失去的体力。 ",
	dcsbfangong: "返攻",
	dcsbfangong_info: `限定技，出牌阶段，你可回满体力值并摸五张牌。你因${get.poptip("dcsbyouyi")}失去的体力值和牌数的总和每累计达到7后，此技能视为未发动过。`,
	"#dcsbyouyi1": "败名一人担之，全胜三军同享！",
	"#dcsbyouyi2": "蛮兵势大，不可力敌，撤！",
	"#dcsbfangong1": "伏兵何在！起！",
	"#dcsbfangong2": "忍汝数日，便为此时！",
	"#dc_sb_wangping:die": "南疆多瘴气，未战身先休。",
};

export const characterTitle = {
	dc_sb_wangping: "佯败溯战",
};
