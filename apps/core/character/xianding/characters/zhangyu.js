import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zhangyu: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["dcxiangchen", "dcmingding"],
	},
};

export const skill = {
	//张裕
	dcxiangchen: {
		audio: 2,
		init(player, skill) {
			if (!_status.characterlist) {
				game.initCharacterList();
			}
		},
		keepSkill: true,
		enable: "phaseUse",
		usable: 1,
		selectCard: -1,
		filterCard: lib.filter.none,
		filterTarget: true,
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			player.setStorage(event.name, target);
			player.markSkillCharacter(event.name, target, "相谶", "上次〖相谶〗的目标");
			if ((player.additionalSkills[event.name] || []).length >= 3) {
				await player.draw({ nodelay: true });
				return;
			}
			const groupx = target.group;
			const hps = [get.character(target.name).hp, get.character(target.name2).hp];
			const skillsx = player.getSkills(null, false, false).filter(skill => !get.info(skill).charlotte);
			/** @type { [skill: string, owner: string][] } */
			const skills = [];
			for (const name of _status.characterlist) {
				const { group, hp, skills: curSkills } = get.character(name);
				if (groupx !== group || !hps.includes(hp)) {
					continue;
				}
				skills.unshift(
					...curSkills
						.filter(skill => {
							const info = get.info(skill);
							if (!info || info.charlotte || info.juexingji || info.hiddenSkill || info.zhuSkill || info.limited) {
								return false;
							}
							if (typeof info.groupSkill === "string" && info.groupSkill !== player.group) {
								return false;
							}
							if (info.ai && (info.ai.combo || info.ai.notemp || info.ai.neg)) {
								return false;
							}
							return !skillsx.includes(skill);
						})
						.map(/** @returns { [skill: string, owner: string] } */ skill => [skill, name])
				);
			}
			if (skills.length) {
				const result = await player
					.chooseButton({
						createDialog: [`相谶：请选择一个技能获得`, [skills.randomGets(3), "skill"]],
						forced: true,
						ai(button) {
							return get.skillRank(button.link, "inout");
						},
					})
					.forResult();
				if (result.links?.length) {
					await player.addAdditionalSkills(event.name, result.links, true);
				}
			} else {
				player.chat("天有不测风云啊");
			}
		},
		ai: {
			order: 8,
			result: {
				target(player, target) {
					if (target === player) {
						return Math.random() - 0.5;
					}
					const sgn = get.sgnAttitude(player, target);
					const name = target.name;
					const hp = get.character(name).hp;
					if (hp >= 3 && hp <= 5) {
						return sgn * (Math.random() + 1);
					}
					return sgn * Math.random();
				},
			},
		},
		group: ["dcxiangchen_changeHp", "dcxiangchen_clear"],
		subSkill: {
			changeHp: {
				audio: "dcxiangchen",
				trigger: { global: "changeHpAfter" },
				filter(event, player) {
					if (event.changeHp === 0 || !event.player.isIn()) {
						return false;
					}
					return event.player === player || player.getStorage("dcxiangchen", null) === event.player;
				},
				direct: true,
				async content(event, trigger, player) {
					const skill = "dcxiangchen";
					const next = player.chooseToUse({
						prompt: get.translation(skill),
						prompt2: get.skillInfoTranslation(skill, player),
					});
					next.set("norestore", true);
					next.set("_backupevent", skill);
					next.set("custom", {
						add: {},
						replace: { window() {} },
					});
					next.backup(skill);
					next.set("ai1", () => 1);
					next.set("ai2", target => {
						const eff = get.effect(target, "dcxiangchen", get.player(), get.player());
						return eff;
					});
					next.set("addSkillCount", false);
					await next;
				},
			},
			clear: {
				audio: "dcxiangchen",
				forced: true,
				locked: false,
				trigger: { player: "phaseEnd" },
				async content(event, trigger, player) {
					await player.removeAdditionalSkills("dcxiangchen");
					//await player.recover();
				},
			},
		},
	},
	dcmingding: {
		audio: 2,
		limited: true,
		skillAnimation: true,
		animationColor: "orange",
		trigger: { player: "dying" },
		check(event, player) {
			if (
				player.countCards("h", card => {
					const mod2 = game.checkMod(card, player, "unchanged", "cardEnabled2", player);
					if (mod2 !== "unchanged") {
						return mod2;
					}
					const mod = game.checkMod(card, player, event.player, "unchanged", "cardSavable", player);
					if (mod !== "unchanged") {
						return mod;
					}
					let savable = get.info(card).savable;
					if (typeof savable === "function") {
						savable = savable(card, player, event.player);
					}
					return savable;
				}) >=
				1 - event.player.hp
			) {
				return false;
			}
			return true;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const toRemove = player.getSkills(null, false, false).filter(skill => skill !== event.name && !get.info(skill).charlotte);
			if (toRemove.length) {
				await player.removeSkills(toRemove);
			}
			await player.recoverTo(1);
			player.addTempSkill([`${event.name}_effect`, `${event.name}_clear1`], { player: "dieAfter" });
			player.setStorage(`${event.name}_clear1`, trigger.getParent("phase", true));
			player.removeSkill(`${event.name}_clear2`);
			const toAdd = [];
			game.checkAllGlobalHistory("everything", evt => {
				if (evt.name !== "changeSkills" || evt.player !== player || evt.getParent()?.name !== "dcxiangchen") {
					return false;
				}
				toAdd.addArray(evt.addSkill);
				return true;
			});
			await player.draw({ num: Math.min(5, toAdd.length) });
			await player.addSkills(toAdd.randomGets(3));
		},
		subSkill: {
			effect: {
				charlotte: true,
				mark: true,
				intro: {
					content: "防止你受到的伤害",
				},
				audio: "dcmingding",
				trigger: {
					player: "damageBegin4",
				},
				forced: true,
				async content(event, trigger, player) {
					trigger.cancel();
				},
				ai: {
					nodamage: true,
					effect: {
						target(card, player, target, current) {
							if (get.tag(card, "damage")) {
								return "zeroplayertarget";
							}
						},
					},
				},
			},
			die: {
				charlotte: true,
				mark: true,
				marktext: "💀",
				intro: {
					content: "回合结束时失去所有体力",
				},
				audio: "dcmingding",
				trigger: {
					player: "phaseEnd",
				},
				forced: true,
				async content(event, trigger, player) {
					player.removeSkill(event.name);
					await player.loseHp(player.getHp());
				},
			},
			clear1: {
				charlotte: true,
				onremove: true,
				trigger: {
					player: "phaseBegin",
				},
				silent: true,
				filter(event, player) {
					return event !== player.storage.dcmingding_clear1;
				},
				async content(event, trigger, player) {
					player.removeSkill(event.name);
					player.addTempSkill(["dcmingding_die", "dcmingding_clear2"], { player: "dieAfter" });
				},
			},
			clear2: {
				charlotte: true,
				trigger: {
					player: "phaseAfter",
				},
				silent: true,
				async content(event, trigger, player) {
					player.removeSkill(event.name);
					player.removeSkill(["dcmingding_effect", "dcmingding_die"]);
				},
			},
		},
	},
};

export const translate = {
	zhangyu: "张裕",
	dcxiangchen: "相谶",
	dcxiangchen_info: `出牌阶段限一次，你可选择一名角色并随机出现与其势力和初始体力值相等的武将的三个技能，然后你从中选择一个获得，你的回合结束时失去以此法获得的技能。你或上次发动${get.poptip("dcxiangchen")}的目标角色体力变化后，你可发动此技能。（以此法获得的技能存在三个时再次发动改为摸一张牌，无法获得限定技、觉醒技、主公技)。`,
	dcmingding: "命定",
	dcmingding_info: `限定技，你进入濒死状态时，可失去除此技能外的所有技能并将体力值回复至1点，然后直到你的下个回合结束，防止你受到的伤害。如若此做，你摸发动${get.poptip("dcxiangchen")}获得过的技能数张牌（至多五张）并随机获得其中三个技能，然后你的下个回合结束时你失去所有体力。`,
	"#dcxiangchen1": "将军目藏北斗，奈何，呵呵，潞涿无毛。",
	"#dcxiangchen2": "品貌知命途，一语解百忧。",
	"#dcmingding1": "举镜视面，自知刑死，唯叹造化弄人。",
	"#dcmingding2": "阻门之芳兰，敬待潞涿君锄之。",
	"#zhangyu:die": "不可争汉中，军必不利。",
};

export const characterTitle = {
	zhangyu: "预已知命",
};

export const characterIntro = {
	zhangyu: "张裕（？—218年），字南和，蜀郡（今四川成都）人。东汉末年益州著名图谶学家、占卜家。张裕自幼通晓天文、阴阳、历算，尤精图谶占候之术，言辞每多应验。初为益州牧刘璋麾下，刘备入蜀后亦为所用，任益州后部司马。张裕曾预测刘备得蜀后九年当失天下，且预言岁在庚子，天下当易主，刘备当得其凶，又言己身亦当为刘备所忌。刘备因其言辞不逊，且图谶之言多有触怒，于建安二十三年（218年）借机诛杀张裕，暴尸于市。张裕精于术数，其占验之能，时人比之西汉严君平，为三国时期最具神秘色彩的方术人物之一。",
};

export const rank = "bp";

export const rarity = "epic";
