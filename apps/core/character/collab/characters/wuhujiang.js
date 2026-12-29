import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	wuhujiang: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["olhuyi"],
		names: "关|羽-张|飞-赵|云-马|超-黄|忠",
		dieAudios: ["5"],
	},
};

export const skill = {
	//五虎将
	//是的孩子们，我们意念合一
	olhuyi: {
		audio: 5,
		getList() {
			let list,
				skills = [];
			if (get.mode() == "guozhan") {
				list = [];
				for (const i in lib.characterPack.mode_guozhan) {
					if (lib.character[i]) {
						list.push(i);
					}
				}
			} else if (_status.connectMode) {
				list = get.charactersOL();
			} else {
				list = [];
				for (const i in lib.character) {
					if (lib.filter.characterDisabled2(i) || lib.filter.characterDisabled(i)) {
						continue;
					}
					list.push(i);
				}
			}
			const wuhu = ["关羽", "张飞", "赵云", "马超", "黄忠"],
				wuhuList = list.filter(character => {
					const names = get.characterSurname(character).map(name => name.join(""));
					return names.containsSome(...wuhu);
				});
			for (const i of wuhuList) {
				skills.addArray(
					(lib.character[i][3] || []).filter(skill => {
						const info = get.info(skill);
						return info && !info.zhuSkill && !info.hiddenSkill && !info.charlotte && !info.groupSkill && !info.limited && !info.juexingji;
					})
				);
			}
			return skills;
		},
		getBasic(event, player) {
			const name = event.card.name;
			return get
				.info("olhuyi")
				.getList()
				.filter(skill => {
					const translation = get.skillInfoTranslation(skill, player);
					if (!translation) {
						return false;
					}
					const info = get.plainText(translation);
					const reg = `【${get.translation(name)}】`;
					if (name == "sha") {
						for (let nature of lib.inpile_nature) {
							const reg1 = `【${get.translation(nature) + get.translation(name)}】`,
								reg2 = `${get.translation(nature)}【${get.translation(name)}】`;
							if (info.includes(reg1) || info.includes(reg2)) {
								return true;
							}
						}
					}
					return info.includes(reg);
				});
		},
		prioritySkills: ["boss_juejing", "xinlonghun", "relonghun", "sbwusheng", "jsrgnianen", "jsrgguanjue", "shencai", "sbpaoxiao", "sbliegong", "pshengwu"],
		trigger: {
			global: "phaseBefore",
			player: ["enterGame", "useCardAfter", "respondAfter"],
		},
		keepSkill: true,
		filter(event, player) {
			if (["useCard", "respond"].includes(event.name)) {
				if (get.type(event.card) != "basic") {
					return false;
				}
				if (
					!get
						.info("olhuyi")
						.getBasic(event, player)
						.some(skill => !player.hasSkill(skill, null, null, false))
				) {
					return false;
				}
				return !player.additionalSkills.olhuyi || (player.additionalSkills.olhuyi && player.additionalSkills.olhuyi.length < 5);
			}
			const skills = get.info("olhuyi").getList();
			return (event.name != "phase" || game.phaseNumber == 0) && skills.some(skill => !player.hasSkill(skill, null, null, false));
		},
		locked: false,
		async cost(event, trigger, player) {
			if (["useCard", "respond"].includes(trigger.name)) {
				event.result = { bool: true };
			} else {
				const skills = get
					.info(event.skill)
					.getList()
					.filter(skill => !player.hasSkill(skill, null, null, false))
					.randomGets(3);
				const list = [];
				for (const skill of skills) {
					list.push([skill, '<div class="popup text" style="width:calc(100% - 10px);display:inline-block"><div class="skill">【' + get.translation(skill) + "】</div><div>" + lib.translate[skill + "_info"] + "</div></div>"]);
				}
				const next = player.chooseButton(["虎翼：请选择获得其中一个技能", [list, "textbutton"]]);
				next.set("forced", true);
				next.set("ai", button => {
					const skill = button.link,
						choice = get.event().choice;
					if (get.info("olhuyi").prioritySkills.includes(skill)) {
						return 3;
					}
					if (skill == choice) {
						return 2;
					}
					return 1;
				});
				next.set(
					"choice",
					skills.sort((a, b) => {
						return get.skillRank(b, "in") - get.skillRank(a, "in");
					})[0]
				);
				const { links } = await next.forResult();
				event.result = { bool: true, cost_data: links };
			}
		},
		async content(event, trigger, player) {
			const skill = ["useCard", "respond"].includes(trigger.name)
				? get
						.info("olhuyi")
						.getBasic(trigger, player)
						.filter(skill => !player.hasSkill(skill, null, null, false))
						.randomGets(1)
				: event.cost_data;
			player.addAdditionalSkills("olhuyi", skill, true);
		},
		group: "olhuyi_remove",
		subSkill: {
			remove: {
				audio: "olhuyi",
				trigger: { player: "phaseEnd" },
				filter(event, player) {
					return player.additionalSkills?.olhuyi?.length;
				},
				async cost(event, trigger, player) {
					const skills = player.additionalSkills.olhuyi;
					const list = [];
					for (const skill of skills) {
						list.push([skill, '<div class="popup text" style="width:calc(100% - 10px);display:inline-block"><div class="skill">【' + get.translation(skill) + "】</div><div>" + lib.translate[skill + "_info"] + "</div></div>"]);
					}
					const next = player.chooseButton(['###虎翼###<div class="text center">你可以失去其中一个技能，然后观看一名牌堆顶三张牌并获得其中一张</div>', [list, "textbutton"]]);
					next.set("ai", button => {
						const player = get.player();
						const skill = button.link;
						let skills = get.event().skills.slice(0);
						skills.removeArray(get.info("olhuyi").prioritySkills);
						if (skills.length < 4) {
							return 0;
						}
						if (skills.includes(skill)) {
							return 2;
						}
						return Math.random();
					});
					next.set("skills", skills);
					const { bool, links } = await next.forResult();
					event.result = {
						bool: bool,
						cost_data: links,
					};
				},
				async content(event, trigger, player) {
					player.changeSkills([], event.cost_data).set("$handle", (player, addSkills, removeSkills) => {
						game.log(
							player,
							"失去了技能",
							...removeSkills.map(i => {
								return "#g【" + get.translation(i) + "】";
							})
						);
						player.removeSkill(removeSkills);
						const additionalSkills = player.additionalSkills.olhuyi;
						additionalSkills.removeArray(removeSkills);
						if (!additionalSkills.length) {
							delete player.additionalSkills.olhuyi;
						}
					});
					const cards = get.cards(3, true);
					const { links: gains } = await player
						.chooseButton(["虎翼：选择获得其中一张牌", cards], true)
						.set("ai", button => get.value(button.link))
						.forResult();
					if (gains?.length) {
						await player.gain(gains, "draw");
					}
				},
			},
		},
	},
};

export const translate = {
	wuhujiang: "五虎",
	wuhujiang_ab: "魂五虎",
	wuhujiang_prefix: "魂",
	olhuyi: "虎翼",
	olhuyi_info: "①游戏开始时，你从随机三个五虎将技能中选择一个获得。②当你使用或打出一张基本牌后，若你因此技能获得的技能数小于5，你随机获得一个技能描述中包含此牌名的五虎将技能。③回合结束时，你可以失去一个以此法获得的技能，然后你观看牌堆顶三张牌并获得其中一张。",
	"#olhuyi1": "青龙啸赤月，长刀行千里。",
	"#olhuyi2": "谋取敌将首，声震当阳桥。",
	"#olhuyi3": "游龙战长坂，可复七进七出。",
	"#olhuyi4": "身跨白玉鞍，铁骑踏冰河。",
	"#olhuyi5": "满弓望西北，弦惊夜行之虎。",
	"#wuhujiang1:die": "麦城残阳洗长刀……",
	"#wuhujiang2:die": "当阳空余声……",
	"#wuhujiang3:die": "亢龙有悔……",
	"#wuhujiang4:die": "西风寒，冷铁衣……",
	"#wuhujiang5:die": "年老力衰，不复当年勇……",
};

export const characterTitle = {
	wuhujiang: "蜀汉之魂",
};

export const characterIntro = {
	wuhujiang: "请分别查看「关羽」、「张飞」、「赵云」、「马超」和「黄忠」的武将介绍。",
};

export const rank = "a";

export const rarity = "legend";
