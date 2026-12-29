import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	pot_xiaoqiao: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["potheyun", "potyinhui"],
		names: "桥|null",
	},
};

export const skill = {
	//势小乔
	potheyun: {
		audio: 2,
		enable: "phaseUse",
		usable: 2,
		getEligibleSkills(player) {
			return player.getSkills(null, false, false).filter(skill => {
				const info = get.info(skill);
				const name = lib.translate[skill];
				if (!info || typeof name !== "string" || name === "invisible" || !get.plainText(name).trim()) {
					return false;
				}
				if (["飞扬", "跋扈", "恃强", "殷富"].includes(name)) {
					return true;
				}
				return !info.charlotte && !!get.skillInfoTranslation(skill, player).trim();
			});
		},
		filter(event, player) {
			const skills = get.info("potheyun").getEligibleSkills(player);
			return skills.length && game.hasPlayer(current => get.info("potheyun").filterTarget(null, player, current));
		},
		filterTarget(card, player, target) {
			const skills = get.info("potheyun").getEligibleSkills(player);
			return get
				.info("potheyun")
				.getEligibleSkills(target)
				.containsSome(...skills);
		},
		async content(event, trigger, player) {
			const target = event.target;
			const skills = get.info("potheyun").getEligibleSkills(player);
			const list = [];
			for (const skill of skills) {
				list.push([skill, `<div class="popup text" style="width:calc(100% - 10px);display:inline-block"><div class="skill">【` + get.translation(skill) + "】</div><div>" + get.skillInfoTranslation(skill, player, false) + "</div></div>"]);
			}
			const result =
				skills.length > 1
					? await player
							.chooseButton({
								createDialog: ["合韵：请失去一个技能", [list, "textbutton"]],
								forced: true,
								ai(button) {
									const player = get.player();
									if (player.additionalSkills?.potyinhui?.includes(button.link)) return 10 + Math.random();
									if (get.info(button.link).ai?.neg) return 100 + Math.random();
									return 1 + Math.random();
								},
							})
							.forResult()
					: { bool: true, links: skills };
			if (result?.bool && result.links?.length) {
				const skills = result.links;
				await player.removeSkills(skills);
				await target.draw({ num: 2 });
			}
		},
		ai: {
			order: 1,
			result: {
				player(player, target) {
					const skills = get.info("potheyun").getEligibleSkills(player);
					return skills.some(skill => {
						if (player.additionalSkills?.potyinhui?.includes(skill)) return true;
						return get.info(skill).ai?.neg;
					})
						? 1
						: -1;
				},
				target: 1,
			},
		},
	},
	potyinhui: {
		audio: 12,
		keepSkill: true,
		logAudio: index => (typeof index == "number" ? `potyinhui${index}.mp3` : 2),
		trigger: { global: "roundStart" },
		filter(event, player) {
			return game.hasPlayer(target => {
				if (target === player) return false;
				return (
					get
						.info("potheyun")
						.getEligibleSkills(target)
						.filter(skill => !player.hasSkill(skill, null, false, false)).length > 0
				);
			});
		},
		//参考朱佩兰
		refreshSkill(player, skills) {
			if (typeof skills === "string") skills = [skills];
			Object.keys(player.storage)
				.filter(i => skills.some(skill => i.startsWith(skill)))
				.forEach(storage => delete player.storage[storage]);
			const suffixs = ["used", "round", "block", "blocker"];
			for (const skill of skills) {
				const info = get.info(skill);
				if (info.usable !== undefined) {
					if (typeof player.getStat("triggerSkill")[skill] == "number" && player.getStat("triggerSkill")[skill] >= 1) {
						delete player.getStat("triggerSkill")[skill];
					}
					if (typeof player.getStat("skill")[skill] == "number" && player.getStat("skill")[skill] >= 1) {
						delete player.getStat("skill")[skill];
					}
				}
				if (info.round && player.storage[skill + "_roundcount"]) {
					delete player.storage[skill + "_roundcount"];
				}
				if (player.storage[`temp_ban_${skill}`]) {
					delete player.storage[`temp_ban_${skill}`];
				}
				if (player.awakenedSkills.includes(skill)) {
					player.restoreSkill(skill);
				}
				for (const suffix of suffixs) {
					if (player.hasSkill(skill + "_" + suffix)) {
						player.removeSkill(skill + "_" + suffix);
					}
				}
			}
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2(event.skill),
					filterTarget(card, player, target) {
						if (target === player) return false;
						return (
							get
								.info("potheyun")
								.getEligibleSkills(target)
								.filter(skill => !player.hasSkill(skill, null, false, false)).length > 0
						);
					},
					ai(target) {
						const { player, filterTarget } = get.event();
						const targets = game.filterPlayer(target => filterTarget(null, player, target));
						return Math.max(
							...targets.map(target => {
								const skills = get
									.info("potheyun")
									.getEligibleSkills(target)
									.filter(skill => !player.hasSkill(skill, null, false, false));
								return Math.max(...skills.map(skill => get.skillRank(skill)));
							})
						);
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			if (player.additionalSkills?.[event.name]?.length) {
				get.info("potyinhui").refreshSkill(player, player.additionalSkills[event.name]);
				await player.removeAdditionalSkills(event.name);
			}
			const skills = get
				.info("potheyun")
				.getEligibleSkills(target)
				.filter(skill => !player.hasSkill(skill, null, false, false));
			if (skills.length) {
				const list = [];
				for (let skill of skills) {
					if (skill == "bahu") skill = "jsrgbahu";
					if (skill == "feiyang") skill = "jsrgfeiyang";
					list.push([skill, `<div class="popup text" style="width:calc(100% - 10px);display:inline-block"><div class="skill">【` + get.translation(skill) + "】</div><div>" + get.skillInfoTranslation(skill, target, false) + "</div></div>"]);
				}
				const result =
					skills.length > 1
						? await player
								.chooseButton({
									createDialog: ["音洄：请获得一个技能", [list, "textbutton"]],
									forced: true,
									ai(button) {
										const info = get.info(button.link);
										if (!info || (info.ai && (info.ai.combo || info.ai.notemp || info.ai.neg))) {
											return 0;
										}
										return 1 + Math.random();
									},
								})
								.forResult()
						: { bool: true, links: skills };
				if (result?.bool && result.links?.length) {
					const skill = result.links[0];
					get.info("potyinhui").refreshSkill(player, skill);
					await player.addAdditionalSkills(event.name, skill, true);
					game.broadcastAll(skill => {
						const skills = [skill];
						game.expandSkills(skills);
						for (const i of skills) {
							const info = get.info(i);
							if (!info) {
								continue;
							}
							if (!info.audioname2) {
								info.audioname2 = {};
							}
							info.audioname2.pot_xiaoqiao = "potyinhui_audio";
						}
					}, skill);
				}
			}
		},
		subSkill: {
			audio: {
				get audio() {
					const list = [];
					for (let i = 3; i <= 12; i++) {
						list.push(`potyinhui${i}.mp3`);
					}
					return list;
				},
			},
		},
	},
};

export const translate = {
	pot_xiaoqiao: "势小乔",
	pot_xiaoqiao_prefix: "势",
	potheyun: "合韵",
	potheyun_info: "出牌阶段限两次，你可以选择一名与你有相同技能的角色，然后你失去一个技能并令其摸两张牌。",
	potyinhui: "音洄",
	potyinhui_info: "每轮开始时，你可以失去因此获得的技能（若无则跳过），然后获得一名其他角色的一个技能。",
	"#potheyun1": "我有一曲雅乐，随江遥助军威。",
	"#potheyun2": "江东岂独郎才，曲高亦能和之。",
	"#potyinhui1": "夜夜听水观澜，仿其声而弄此琴。",
	"#potyinhui2": "日日闻弦聆音，白知此韵何意。",
	"#potyinhui3": "只怕此曲未罢，曹贼已大败而归！",
	"#potyinhui4": "唱罢大江东去，君当引军破曹！",
	"#potyinhui5": "江东安乐之土，岂容北兵轻犯？",
	"#potyinhui6": "百姓所欲无他，唯安乐之韵不绝矣。",
	"#potyinhui7": "待君功成之日，妾再为君抚琴。",
	"#potyinhui8": "如今大军压境，我亦当有所为。",
	"#potyinhui9": "此曲清寒，聆之犹见，雾锁大江。",
	"#potyinhui10": "贼既敢来，必困此江流之中。",
	"#potyinhui11": "非此鱼米之乡，何有大雅之韵？",
	"#potyinhui12": "民无饥寒之苦，方有礼乐之教。",
	"#pot_xiaoqiao:die": "何其壮哉，何其哀哉……",
};

export const characterTitle = {
	pot_xiaoqiao: "衷音慰湟",
};

export const rank = "am";

export const rarity = "epic";
