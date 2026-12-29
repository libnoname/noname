import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	huan_zhugeliang: {
		sex: "male",
		group: "shu",
		hp: 3,
		maxHp: 4,
		skills: ["twbeiding", "twjielv", "twhunyou"],
		names: "诸葛|亮",
		clans: ["琅琊诸葛氏"],
	},
};

export const skill = {
	//幻诸葛亮
	twbeiding: {
		audio: 2,
		audioname: ["huan_zhugeliang_shadow"],
		intro: {
			content: "已记录牌名：$",
		},
		mod: {
			targetInRange(card, player, target) {
				if (!player.storage.isInHuan) {
					return;
				}
				if (
					player
						.getStorage("twbeiding")
						.map(i => i[0].name)
						.includes(card.name)
				) {
					return true;
				}
			},
		},
		locked: false,
		onremove: true,
		derivation: "twbeidingx",
		group: ["twbeiding_record", "twbeiding_use", "twbeiding_huan"],
		subSkill: {
			record: {
				audio: "twbeiding",
				trigger: {
					global: "phaseZhunbeiBegin",
				},
				filter(event, player) {
					if (player.storage.isInHuan) {
						return false;
					}
					return (
						player.getHp() > 0 &&
						get.inpileVCardList(info => {
							if (!["basic", "trick"].includes(info[0])) {
								return false;
							}
							return !player
								.getStorage("twbeiding")
								.map(i => i[0].name)
								.includes(info[2]);
						}).length
					);
				},
				async cost(event, trigger, player) {
					const num = player.getHp(),
						vcards = get.inpileVCardList(info => {
							if (!["basic", "trick"].includes(info[0])) {
								return false;
							}
							return !player
								.getStorage("twbeiding")
								.map(i => i[0].name)
								.includes(info[2]);
						});
					const { bool, links } = await player
						.chooseButton([`${get.translation(event.name.slice(0, -5))}：你可以声明并记录至多${get.cnNumber(num)}个未以此法记录的牌名`, [vcards, "vcard"]], [1, num])
						.set("filterButton", button => {
							return !ui.selected.buttons.some(buttonx => buttonx.link[2] == "sha") || button.link[2] != "sha";
						})
						.set("ai", button => {
							const player = get.player();
							return player.getUseValue({ name: button.link[2], nature: button.link[3] });
						})
						.forResult();
					event.result = {
						bool: bool,
						cost_data: links,
					};
				},
				async content(event, trigger, player) {
					const names = event.cost_data.map(link => [{ name: link[2], nature: link[3] }]);
					game.log(player, "声明了", "#g" + get.translation(names));
					player.markAuto("twbeiding", names);
					player.markAuto("twbeiding_use", names);
				},
			},
			use: {
				audio: "twbeiding",
				trigger: {
					global: "phaseDiscardEnd",
				},
				filter(event, player) {
					if (player.storage.isInHuan) {
						return false;
					}
					const target = _status.currentPhase;
					if (!target || !target.isIn() || event.player != target) {
						return false;
					}
					return player.getStorage("twbeiding_use").length;
				},
				forced: true,
				async content(event, trigger, player) {
					const target = _status.currentPhase,
						storage = player.getStorage(event.name);
					while (storage.length) {
						const name = storage.shift(),
							card = get.autoViewAs({ name: name[0].name, nature: name[0].nature, isCard: true });
						if ((!get.info(card).notarget || !lib.filter.cardEnabled(card, player)) && !player.hasUseTarget(card, false)) {
							continue;
						}
						const { targets } = await player.chooseUseTarget(`请选择${get.translation(card)}的目标，若此牌的目标不包含${get.translation(target)}，则其摸一张牌`, card, true, false, "nodistance").forResult();
						if (!targets.includes(target) && target.isIn()) {
							await target.draw();
						}
					}
					player.storage[event.name] = [];
					player.unmarkSkill(event.name);
				},
				intro: {
					content: "本回合新增牌名：$",
				},
			},
			huan: {
				audio: "twbeiding",
				trigger: {
					player: ["useCard1", "useCardAfter"],
				},
				filter(event, player, name) {
					if (!player.storage.isInHuan) {
						return false;
					}
					if (
						!player
							.getStorage("twbeiding")
							.map(i => i[0].name)
							.includes(event.card.name)
					) {
						return false;
					}
					return name == "useCardAfter" || (name == "useCard1" && event.addCount !== false);
				},
				forced: true,
				async content(event, trigger, player) {
					if (event.triggername == "useCard1") {
						trigger.addCount = false;
						const stat = player.getStat().card,
							name = trigger.card.name;
						if (typeof stat[name] == "number") {
							stat[name]--;
						}
					} else {
						await player.draw();
						player.unmarkAuto(
							"twbeiding",
							player.getStorage("twbeiding").filter(i => i[0].name == trigger.card.name)
						);
					}
				},
			},
		},
	},
	twjielv: {
		audio: 2,
		audioname: ["huan_zhugeliang_shadow"],
		derivation: "twjielvx",
		group: ["twjielv_lose", "twjielv_buff", "twjielv_huan"],
		locked: true,
		ai: { halfneg: true },
		subSkill: {
			lose: {
				audio: "twjielv",
				trigger: { global: "phaseEnd" },
				filter(event, player) {
					if (player.storage.isInHuan) {
						return false;
					}
					return !player.hasHistory("useCard", evt => evt.targets?.some(i => i == event.player));
				},
				forced: true,
				async content(event, trigger, player) {
					await player.loseHp();
				},
			},
			buff: {
				audio: "twjielv",
				trigger: { player: ["loseHpEnd", "damageEnd"] },
				filter(event, player) {
					if (player.storage.isInHuan) {
						return false;
					}
					return player.maxHp < 7 && event.num > 0;
				},
				forced: true,
				getIndex: event => event.num,
				async content(event, trigger, player) {
					await player.gainMaxHp();
				},
			},
			huan: {
				audio: "twjielv",
				trigger: { player: "loseMaxHpEnd" },
				filter(event, player) {
					if (!player.storage.isInHuan) {
						return false;
					}
					return event.num > 0 && player.isDamaged();
				},
				forced: true,
				getIndex: event => event.num,
				async content(event, trigger, player) {
					await player.recover();
				},
			},
		},
	},
	twhunyou: {
		audio: 2,
		limited: true,
		enable: "chooseToUse",
		filter(event, player) {
			return event.type == "dying" && event.dying == player;
		},
		skillAnimation: true,
		animationColor: "orange",
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.recoverTo(1);
			player.addTempSkill(event.name + "_buff");
			if (!_status.currentPhase) {
				return;
			}
			player.when({ global: "phaseAfter" }).step(async (event, trigger, player) => {
				player.insertPhase("twhunyou");
				player.storage.isInHuan = true;
				player.changeSkin({ characterName: "huan_zhugeliang" }, "huan_zhugeliang_shadow");
				player.changeSkills(get.info("twhunyou").derivation, ["twhunyou"]);
			});
		},
		derivation: ["twhuanji", "twchanggui"],
		subSkill: {
			buff: {
				audio: "twhunyou",
				trigger: { player: ["damageBefore", "loseHpBefore"] },
				forced: true,
				charlotte: true,
				async content(event, trigger, player) {
					trigger.cancel();
					game.log(player, "防止此次了" + (trigger.name == "damage" ? "伤害" : "失去体力"));
				},
				ai: {
					nofire: true,
					nothunder: true,
					nodamage: true,
					effect: {
						target(card, player, target, current) {
							if (get.tag(card, "damage")) {
								return "zeroplayertarget";
							}
						},
					},
				},
				mark: true,
				intro: { content: "我是无敌的" },
			},
		},
		ai: {
			order: 1,
			save: true,
			skillTagFilter(player, tag, target) {
				if (player != target || player.storage.twhunyou) {
					return false;
				}
			},
			result: { player: 1 },
		},
	},
	twhuanji: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return (
				player.getHp() > 0 &&
				get.inpileVCardList(info => {
					if (!["basic", "trick"].includes(info[0])) {
						return false;
					}
					return !player
						.getStorage("twbeiding")
						.map(i => i[0].name)
						.includes(info[2]);
				}).length
			);
		},
		chooseButton: {
			dialog(event, player) {
				const list = get.inpileVCardList(info => {
					if (!["basic", "trick"].includes(info[0])) {
						return false;
					}
					return !player
						.getStorage("twbeiding")
						.map(i => i[0].name)
						.includes(info[2]);
				});
				return ui.create.dialog(get.translation("twhuanji"), [list, "vcard"], "hidden");
			},
			filter(button) {
				return !ui.selected.buttons.some(buttonx => buttonx.link[2] == "sha") || button.link[2] != "sha";
			},
			check(button, player) {
				return get.player().getUseValue({ name: button.link[2], nature: button.link[3] });
			},
			select() {
				return [1, get.player().getHp()];
			},
			backup(links, player) {
				return {
					audio: "twhuanji",
					names: links.map(i => [{ name: i[2], nature: i[3] }]),
					filterCard: () => false,
					selectCard: -1,
					async content(event, trigger, player) {
						const names = lib.skill[event.name].names;
						await player.loseMaxHp();
						game.log(player, "声明了", "#g" + get.translation(names));
						player.markAuto("twbeiding", names);
					},
				};
			},
			prompt(links, player) {
				const names = links.map(i => i[2]);
				return `减少1点体力上上限并记录${get.translation(names)}`;
			},
		},
		ai: {
			order: 10,
			result: {
				player(player) {
					if (player.maxHp > 2) {
						return 1;
					}
					return 0;
				},
			},
			combo: "twbeiding",
		},
		subSkill: {
			backup: {},
		},
	},
	twchanggui: {
		audio: 2,
		trigger: {
			player: "phaseJieshuBegin",
		},
		filter(event, player) {
			return player.isMinHp() && player.maxHp != player.getHp();
		},
		forced: true,
		async content(event, trigger, player) {
			const num = player.maxHp - player.getHp();
			await player[num > 0 ? "loseMaxHp" : "gainMaxHp"](Math.abs(num));
			delete player.storage.isInHuan;
			player.changeSkin({ characterName: "huan_zhugeliang" }, "huan_zhugeliang");
			await player.changeSkills(["twhunyou"], get.info("twhunyou").derivation);
		},
	},
};

export const translate = {
	huan_zhugeliang: "幻诸葛亮",
	huan_zhugeliang_prefix: "幻",
	twbeiding: "北定",
	twbeiding_info: "每名角色的准备阶段，你可以声明并记录至多X个未记录的基本牌或普通锦囊牌牌名（X为你的体力值）。当前回合角色弃牌阶段结束时，你视为依次使用本回合声明的牌（无距离限制），若此牌的目标不包含其，其摸一张牌。",
	twjielv: "竭虑",
	twjielv_info: "锁定技。①每名角色回合结束时，若你未对其使用牌，你失去1点体力。②当你失去1点体力或受到1点伤害后，若你的体力上限小于7，你增加1点体力上限。",
	twhunyou: "魂游",
	twhunyou_info: "限定技，当你处于濒死状态时，你可以将体力值回复至1点，若如此做，本回合当你受到伤害时或失去体力时，取消之；当前回合结束后，你入幻：进行一个额外的回合。",
	twhuanji: "幻计",
	twhuanji_info: `出牌阶段限一次，你可以减少1点体力上限，然后增加至多X个${get.poptip("twbeiding")}未记录过的牌名 （X为你的体力值）。`,
	twchanggui: "怅归",
	twchanggui_info: "锁定技，结束阶段，若你的体力值为全场最低且不等于体力上限，你须退幻：将体力上限调整为当前体力值。",
	"#twbeiding1": "众将同心扶汉，北伐或可功成。",
	"#twbeiding2": "虽失天时地利，亦有三分胜机。",
	"#twjielv1": "竭一国之材，尽万人之力。",
	"#twjielv2": "穷力尽心，亮必以血补天。",
	"#twhunyou1": "扶汉兴刘，夙夜沥血，忽入草堂梦中。",
	"#twhunyou2": "一整山河，以明己志，昔日言犹记否？",
	"#huan_zhugeliang:die": "先帝遗志未竟，吾怎可终于半途……",
	"#twhuanji1": "以计中之计，调雍凉戴甲，天下备鞍。",
	"#twhuanji2": "借计代兵，以一隅抗九州。",
	"#twchanggui1": "隆中鱼水，永安星落，数载恍然隔世。",
	"#twchanggui2": "铁马冰河，金台临望，倏醒方叹无功。",
	"#twbeiding_huan_zhugeliang_shadow1": "内外不懈如斯，长安不日可下。",
	"#twbeiding_huan_zhugeliang_shadow2": "先帝英灵冥鉴，此番定成夙愿。",
	"#twjielv_huan_zhugeliang_shadow1": "出箕谷，饮河洛，所至长安。",
	"#twjielv_huan_zhugeliang_shadow2": "破司马，废伪政，誓还帝都。",
	"#huan_zhugeliang_shadow:die": "一人之愿，终难逆天命……",
};

export const dynamicTranslate = {
	twjielv(player) {
		if (player.storage.isInHuan) {
			return lib.translate.twjielvx_info;
		}
		return lib.translate.twjielv_info;
	},
	twbeiding(player) {
		if (player.storage.isInHuan) {
			return lib.translate.twbeidingx_info;
		}
		return lib.translate.twbeiding_info;
	},
};

export const characterTitle = {
	huan_zhugeliang: "天意可叹",
};

export const characterIntro = {
	huan_zhugeliang: "六年春，诸葛亮扬声取道斜谷，以赵云、邓芝为疑兵，驻守箕谷，吸引魏大将军曹真率众抵御。而诸葛亮亲率大军直攻祁山，军容严整，赏罚分明，号令如山。南安、天水、安定三郡因此叛魏归汉，关中震动。魏明帝亲赴长安坐镇，遭张郃抵御诸葛亮。<br>诸葛亮采纳众议，命魏延领兵在前，与张郃战于街亭。同时，诸葛亮采取里应外合之策，先取天水郡，再遣张翼分兵安定，自率大军围困南安。为诱敌深入，诸葛亮采纳马谡之计，对南安郡围三缺一，使敌派使求援。于榆中峡谷口，诸葛亮伏击金城援军，趁虚而入，攻克金城。随后，凉州刺史徐邈拒降，英勇战死。西平太守见势不妙，归降蜀汉，陇西遂平，凉州入蜀。张郃因此退守长安。<br>诸葛亮攻天水时，得良将姜维，如虎添翼。两年后，建兴八年春，诸葛亮两路出兵，以木牛流马运粮，再攻长安魏延领一路兵，经安定、新平至华阴，阻魏援军。诸葛亮亲率益州大军，以赵云为先锋，直逼长安。两军会战，赵云英勇、连斩数将，先登城楼，蜀军士气大振、长安告破。魏主帅曹真被俘，后送还洛阳，不久病逝。<br>长安既下，天下响应。东吴亦发兵合肥，攻魏新城。两年后，建兴十年春，诸葛亮挥师洛阳，魏以司马懿为主帅，两军对峙潼关。司马懿坚壁不出，蜀军难克。诸葛亮为激敌出战，送巾帼妇人衣物于司马懿，并书辱之。魏将愤慨，请战声起，司马懿笑而置之。<br>魏延献策，欲绕潼关奇袭洛阳，诸葛亮从之，并遣细作于洛阳散布司马懿叛国谣言，离间君臣。借此良机，蜀军克潼关。围洛阳三月，魏明帝调兵遣将，皆被蜀将张苞、关兴、赵广等击败。天下郡县，忠汉之士，纷纷响应，遥领蜀汉官职。<br>建兴十一年秋，蜀军发起总攻，洛阳城内士气低落，外援无望。经月余激战，洛阳终破。魏明帝自焚于宫。诸葛亮迎刘禅入主中原，蜀汉一统天下。<br>然诸葛亮未敢懈怠，内理朝政，外御强敌、兼及培养后继之人。日夜操劳，不辞辛劳。建兴十二年春，诸葛亮积劳成疾，病逝于洛阳。刘禅悲痛不已，追封其为琅琊王，以彰其盖世之功与无尽之忠。",
};

export const rank = "bm";

export const rarity = "legend";
