import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	wenyang: {
		sex: "male",
		group: "wei",
		hp: 5,
		skills: ["xinlvli", "choujue"],
	},
};

export const skill = {
	//文鸯
	xinlvli: {
		audio: "lvli",
		trigger: { player: "damageEnd", source: "damageSource" },
		filter(event, player, name) {
			if (name === "damageEnd" && !player.storage.beishui) {
				return false;
			}
			if (player.hp === player.countCards("h")) {
				return false;
			}
			if (player.hp < player.countCards("h") && player.isHealthy()) {
				return false;
			}
			return true;
		},
		usable(skill, player) {
			let num = 1;
			if (player.storage.choujue && player === _status.currentPhase) {
				num++;
			}
			return num;
		},
		async content(event, trigger, player) {
			const num = player.hp - player.countCards("h");
			if (num > 0) {
				await player.draw(num);
			} else {
				await player.recover(-num);
			}
		},
		//group:'lvli3',
	},
	lvli: {
		audio: 2,
		enable: "chooseToUse",
		filter(event, player) {
			const storage = player.getStorage("lvli", 0);
			if (storage > 1) {
				return false;
			} else if (storage > 0 && (player !== _status.currentPhase || !player.storage.choujue)) {
				return false;
			}
			return true;
		},
		chooseButton: {
			dialog(event, player) {
				const vcards = get.inpileVCardList(([type]) => ["basic", "trick"].includes(type));
				return ui.create.dialog("膂力", [vcards, "vcard"]);
			},
			filter(button, player) {
				const evt = get.event().getParent(),
					vcard = get.autoViewAs({ name: button.link[2], nature: button.link[3], isCard: true }, []);
				if (evt && typeof evt.filterCard === "function") {
					return evt.filterCard(vcard, player, evt);
				}
				return lib.filter.filterCard(vcard, player);
			},
			check(button) {
				const event = get.event(),
					player = get.player();
				if (player.hasCards("hs", card => get.name(card, player) === button.link[2] && get.nature(card, player) === button.link[3])) {
					return 0;
				} else if (event.getParent().type !== "phase" && !event.getParent().lvli_damage) {
					return 1;
				}
				return player.getUseValue(get.autoViewAs({ name: button.link[2], nature: button.link[3], isCard: true }, []));
			},
			backup(links, player) {
				const backup = get.copy(get.info("lvli_backup"));
				backup.viewAs = { name: links[0][2], nature: links[0][3], isCard: true };
				return backup;
			},
			prompt(links, player) {
				const vcard = get.autoViewAs({ name: links[0][2], nature: links[0][3], isCard: true }, []);
				return `请选择${get.translation(vcard)}的目标`;
			},
		},
		ai: {
			fireAttack: true,
			order: 4,
			result: {
				player: 1,
			},
			threaten: 2.9,
		},
		group: ["lvli_damage"],
		subSkill: {
			backup: {
				audio: "lvli",
				selectCard: -1,
				filterCard: lib.filter.none,
				async precontent(event, trigger, player) {
					delete event.result.skill;
					player.logSkill("lvli");
					let storage = player.getStorage("lvli", 0);
					player.setStorage("lvli", ++storage, true);
					player.addTempSkill("lvli_used");
					const name = get.translation(event.result.card);
					player.popup(name, "metal");
					let random = 0.5 + player.countCards("e") * 0.1;
					if (get.isLuckyStar(player)) {
						random = 1;
					}
					if (random >= event.getRand()) {
						player.popup("洗具");
						return;
					}
					player.popup("杯具");
					const choose = event.getParent();
					delete event.result;
					if (choose.lvli_damage) {
						choose.result = { bool: false };
					} else {
						choose.result.cancel = true;
					}
					game.broadcastAll(
						str => {
							const dialog = ui.create.dialog(str);
							dialog.classList.add("center");
							setTimeout(() => dialog.close(), 1000);
						},
						`${get.translation(player)}声明的${name}并没有生效`
					);
					game.log("然而什么都没有发生");
					await game.delay(2);
				},
				log: false,
			},
			used: {
				charlotte: true,
				onremove: ["lvli"],
			},
			damage: {
				trigger: { player: "damageEnd" },
				filter(event, player) {
					if (!player.storage.beishui) {
						return false;
					}
					const storage = player.getStorage("lvli", 0);
					if (storage > 1) {
						return false;
					} else if (storage > 0 && (player !== _status.currentPhase || !player.storage.choujue)) {
						return false;
					}
					return true;
				},
				async cost(event, trigger, player) {
					const vcards = get.inpileVCardList(([type]) => ["basic", "trick"].includes(type)),
						info = get.info("lvli");
					event[event.skill] = true;
					const result = await player
						.chooseButton({
							createDialog: [get.prompt("lvli"), [vcards, "vcard"]],
							filterButton: info.chooseButton.filter,
							ai: info.chooseButton.check,
						})
						.forResult();
					event.result = {
						bool: result?.bool && result.links?.length,
						cost_data: { info: result?.links?.[0] },
					};
				},
				popup: false,
				async content(event, trigger, player) {
					const [type, number, name, nature] = event.cost_data.info;
					game.broadcastAll(
						function (skill, name, nature) {
							lib.skill[skill].viewAs = { name, nature, isCard: true };
						},
						"lvli_backup",
						name,
						nature
					);
					const next = player
						.chooseToUse({ forced: true })
						.set("openskilldialog", get.info("lvli").chooseButton.prompt([event.cost_data.info]))
						.set("norestore", true)
						.set("_backupevent", "lvli_backup")
						.set("custom", {
							add: {},
							replace: { window() {} },
						})
						.set(event.name, true)
						.backup("lvli_backup");
					await next;
				},
			},
		},
	},
	choujue: {
		derivation: ["beishui", "qingjiao"],
		trigger: { global: "phaseAfter" },
		audio: 2,
		skillAnimation: true,
		animationColor: "water",
		juexingji: true,
		forced: true,
		init(player, skill) {
			if (!player.storage[skill]) {
				player.storage[skill] = false;
			}
		},
		filter(event, player) {
			if (player.storage.choujue) {
				return false;
			}
			return Math.abs(player.hp - player.countCards("h")) >= 3;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			player.storage.choujue = true;
			player.loseMaxHp();
			player.addSkills("beishui");
		},
	},
	beishui: {
		trigger: { player: "phaseZhunbeiBegin" },
		audio: 2,
		skillAnimation: "epic",
		animationColor: "thunder",
		juexingji: true,
		forced: true,
		init(player, skill) {
			if (!player.storage[skill]) {
				player.storage[skill] = false;
			}
		},
		filter(event, player) {
			if (player.storage.beishui) {
				return false;
			}
			return Math.min(player.hp, player.countCards("h")) < 2;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			player.storage.beishui = true;
			player.loseMaxHp();
			player.addSkills("qingjiao");
		},
	},
	qingjiao: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		filter(event, player) {
			const hs = player.getCards("h");
			return hs.length > 0 && hs.every(card => lib.filter.cardDiscardable(card, player, "qingjiao"));
		},
		async content(event, trigger, player) {
			await player.chooseToDiscard({ forced: true, position: "h", selectCard: player.countCards("h") });
			const evt = trigger.getParent();
			if (evt && evt.getParent && !evt.qingjiao) {
				evt.qingjiao = true;
				const next = game.createEvent("qingjiao_discard", false, evt.getParent());
				next.player = player;
				next.setContent(async (event, trigger, player) => {
					const hs = player.getCards("he");
					if (!hs.length) {
						return;
					}
					await player.discard({ cards: hs });
				});
			}
			const list = [];
			const typelist = [];
			const getType = card => get.subtype(card) || card.name;
			for (const node of ui.cardPile.childNodes) {
				const typex = getType(node);
				if (typelist.includes(typex)) {
					continue;
				}
				list.push(node);
				typelist.push(typex);
				if (list.length >= 8) {
					break;
				}
			}
			if (list.length < 8) {
				for (const node of ui.discardPile.childNodes) {
					const typex = getType(node);
					if (typelist.includes(typex)) {
						continue;
					}
					list.push(node);
					typelist.push(typex);
					if (list.length >= 8) {
						break;
					}
				}
			}
			await player.gain({ cards: list, animate: "gain2" });
		},
	},
};

export const translate = {
	wenyang: "文鸯",
	xinlvli: "膂力",
	xinlvli_info: "每回合限一次，当你造成伤害后，你可选择：1，若你的体力值大于你的手牌数，你摸X张牌；2，若你的手牌数大于你的体力值且你已受伤，你回复X点体力（X为你的手牌数与体力值之差）。",
	lvli: "膂力",
	lvli_info: "每名角色的回合限一次，你可以声明一个基本牌或普通锦囊牌的牌名，有随机概率视为使用之（装备区里的牌数越多，成功概率越大）。",
	choujue: "仇决",
	choujue_info: `觉醒技，一名角色的回合结束时，若你的手牌数和体力值相差3或更多，你减1点体力上限并获得技能${get.poptip("beishui")}，然后将${get.poptip("xinlvli")}改为“在自己的回合时每回合限两次”。`,
	beishui: "背水",
	beishui_info: `觉醒技，准备阶段，若你的手牌数或体力值小于2，你减1点体力上限并获得技能${get.poptip("qingjiao")}，然后将${get.poptip("xinlvli")}改为受到伤害后也可以发动。`,
	qingjiao: "清剿",
	qingjiao_info: "出牌阶段开始时，你可以弃置所有手牌，然后从牌堆或弃牌堆中随机获得八张牌名各不相同且副类别不同的牌。若如此做，结束阶段，你弃置所有牌。",
	"#lvli1": "此击若中，万念俱灰！",
	"#lvli2": "姿器膂力，万人之雄。",
	"#choujue1": "逆臣之军，不足畏惧！",
	"#choujue2": "家仇未报，怎可独安？",
	"#wenyang:die": "痛贯心膂，天灭大魏啊！",
	"#beishui1": "某若退却半步，诸将可立斩之！",
	"#beishui2": "效淮阴之举，力敌数千！",
	"#qingjiao1": "慈不掌兵，义不养财！",
	"#qingjiao2": "清蛮夷之乱，剿不臣之贼！",
};

export const dynamicTranslate = {
	xinlvli(player) {
		var str = "每回合限一次";
		if (player.storage.choujue) {
			str += "（自己的回合内则改为限两次）";
		}
		str += "，当你造成";
		if (player.storage.beishui) {
			str += "或受到";
		}
		str += "伤害后，你可选择：1，若你的体力值大于你的手牌数，你摸X张牌；2，若你的手牌数大于你的体力值且你已受伤，你回复X点体力（X为你的手牌数与体力值之差）。";
		return str;
	},
	lvli(player) {
		var str = "每名角色的回合限一次";
		if (player.storage.choujue) {
			str += "（自己的回合内则改为限两次）";
		}
		str += "，你可以声明一个基本牌或普通锦囊牌的牌名，有随机概率视为使用之（装备区里的牌数越多，成功概率越大）";
		if (player.storage.beishui) {
			str += "。当你受到伤害后，你也可以以此法使用一张牌。";
		}
		return str;
	},
};

export const characterTitle = {
	wenyang: "万将披靡",
};

export const characterIntro = {
	wenyang: "文俶（238年—291年），一作文淑，字次骞，小名阿鸯，世称文鸯，谯郡（今安徽亳州市）人。魏末晋初名将，曹魏扬州刺史文钦之子。骁勇善战，依附大将军曹爽，效忠于王室。司马师废黜皇帝曹芳后，随父联合毌丘俭于淮南起兵勤王。兵败之后，向南投奔吴国。诸葛诞发动淮南叛乱，奉命率军驰援。双方发生内讧，父亲为诸葛诞所害，遂降于司马昭，封关内侯。西晋建立后，任平虏护军。咸宁三年（277年），拜平西将军、都督凉秦雍州三州军事，大破鲜卑首领秃发树机能，名震天下，迁使持节、护东夷校尉、监辽东军事。八王之乱中，为诸葛诞外孙、东安王司马繇所诬杀，惨遭灭族，时年五十四岁。",
};

export const rank = "b";

export const rarity = "rare";
