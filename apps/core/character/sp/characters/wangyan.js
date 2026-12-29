import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	wangyan: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["yangkuang", "cihuang", "sanku"],
		groupBorder: "jin",
	},
};

export const skill = {
	//王衍
	yangkuang: {
		audio: 2,
		trigger: { player: "recoverEnd" },
		filter(event, player) {
			return player.isHealthy();
		},
		logTarget(event, player) {
			return _status.currentPhase || player;
		},
		check(event, player) {
			var target = _status.currentPhase || player;
			if (get.attitude(player, target) > 0) {
				return true;
			}
			if (player.countCards("h") > target.countCards("h")) {
				return true;
			}
			if (!target.getCardUsable("sha")) {
				return true;
			}
			return false;
		},
		async content(event, trigger, player) {
			await player.chooseUseTarget("jiu", true);
			const target = _status.currentPhase;
			if (target) {
				await target.draw("nodelay");
			}
			await player.draw();
		},
	},
	cihuang: {
		audio: 2,
		trigger: {
			global: ["eventNeutralized", "shaMiss"],
		},
		direct: true,
		filter(event, player) {
			if (event.player != _status.currentPhase || !event.targets || event.targets.length != 1 || event.type != "card" || !player.countCards("he")) {
				return false;
			}
			return lib.skill.cihuang.getList(player, event.player, true);
		},
		getList(player, target, bool) {
			var natures = lib.inpile_nature.slice(0);
			var tricks = [];
			for (var name of lib.inpile) {
				var info = lib.card[name];
				if (!info || info.type != "trick" || info.notarget || (info.selectTarget && info.selectTarget != 1 && (info.selectTarget != -1 || !info.toself))) {
					continue;
				}
				tricks.push(name);
			}
			var history = player.actionHistory;
			for (var i = history.length - 1; i >= 0; i--) {
				var info = history[i];
				for (var evt of info.useCard) {
					var name = evt.card.name;
					if (name == "sha") {
						if (evt.card.nature) {
							natures.remove(evt.card.nature);
						}
					} else {
						tricks.remove(name);
					}
				}
				if (info.isRound) {
					break;
				}
			}
			var vcards = [];
			for (var i of natures) {
				if (
					player.canUse(
						{
							name: "sha",
							nature: i,
							isCard: true,
						},
						target
					)
				) {
					if (bool) {
						return true;
					} else {
						vcards.push(["基本", "", "sha", i]);
					}
				}
			}
			for (var i of tricks) {
				if (
					player.canUse(
						{
							name: i,
							isCard: true,
						},
						target
					)
				) {
					if (bool) {
						return true;
					} else {
						vcards.push(["锦囊", "", i]);
					}
				}
			}
			if (bool) {
				return false;
			}
			return vcards;
		},
		async content(event, trigger, player) {
			const target = trigger.player;
			const list = lib.skill.cihuang.getList(player, target);
			if (_status.connectMode) {
				game.broadcastAll(function () {
					_status.noclearcountdown = true;
				});
			}
			const result = await player
				.chooseButton([get.prompt("cihuang", target), '<div class="text center">将一张牌当以下的一张牌对' + get.translation(target) + "使用</div>", [list, "vcard"]])
				.set("ai", function (button) {
					var card = {
							name: button.link[2],
							nature: button.link[3],
							storage: { cihuang: true },
						},
						player = _status.event.player,
						target = _status.event.getTrigger().player;
					let eff = get.effect(target, card, player, player);
					if (card.name == "jiedao" && get.attitude(player, target) > 0) {
						eff -= 10;
					}
					return eff;
				})
				.forResult();
			let result2;
			if (result.bool) {
				const card = {
					name: result.links[0][2],
					nature: result.links[0][3],
					storage: { cihuang: true },
				};
				event.card = card;
				result2 = await player
					.chooseCard("hes", "雌黄：将一张牌当" + get.translation(card) + "对" + get.translation(trigger.player) + "使用", function (card, player) {
						return player.canUse(get.autoViewAs(_status.event.getParent().card, [card]), _status.event.target, false);
					})
					.set("target", trigger.player)
					.set("ai", function (card) {
						if (get.effect(_status.event.target, get.autoViewAs(_status.event.getParent().card, [card]), player) <= 0) {
							return false;
						}
						return 6 - get.value(card);
					})
					.forResult();
			} else {
				event._result = { bool: false };
			}
			if (_status.connectMode) {
				game.broadcastAll(function () {
					delete _status.noclearcountdown;
					game.stopCountChoose();
				});
			}
			if (result2?.bool) {
				const next = player.useCard(get.autoViewAs(event.card, result2.cards), result2.cards, false, trigger.player, "cihuang");
				next.oncard = function (card, player) {
					_status.event.directHit.addArray(game.filterPlayer());
				};
				await next;
			}
		},
		ai: {
			directHit_ai: true,
			skillTagFilter(player, tag, arg) {
				return arg && arg.card && arg.card.storage && arg.card.storage.cihuang;
			},
		},
	},
	sanku: {
		audio: 2,
		trigger: { player: "dying" },
		forced: true,
		group: "sanku_nogain",
		async content(event, trigger, player) {
			await player.loseMaxHp();
			const num = player.maxHp - player.hp;
			if (num > 0) {
				await player.recover(num);
			}
		},
		ai: { halfneg: true },
		subSkill: {
			nogain: {
				audio: "sanku",
				trigger: { player: "gainMaxHpBegin" },
				forced: true,
				async content(event, trigger, player) {
					trigger.cancel();
				},
			},
		},
	},
};

export const translate = {
	wangyan: "王衍",
	yangkuang: "阳狂",
	yangkuang_info: "当你回复体力后，若你的体力值等于体力上限，则你可以视为使用一张【酒】，然后当前回合角色摸一张牌，你摸一张牌。",
	cihuang: "雌黄",
	cihuang_info: "当有牌被抵消后，若此牌的目标数为1且此牌的使用者A为当前回合角色，则你可以将一张牌当做一张你本轮内未使用过的属性【杀】或单目标锦囊牌对A使用（不可被响应）。",
	sanku: "三窟",
	sanku_info: "锁定技。①当你进入濒死状态时，你减1点体力上限，然后将体力回复至体力上限。②当你加体力上限前，取消之。",
	"#yangkuang1": "比干忠谏剖心死，箕子披发阳狂生。",
	"#yangkuang2": "梅伯数谏遭炮烙，来革顺志而用国。",
	"#cihuang1": "腹存经典，口吐雌黄。",
	"#cihuang2": "手把玉麈，胸蕴成篇。",
	"#sanku1": "纲常难为，应存后路。",
	"#sanku2": "世将大乱，当思保全。",
	"#wangyan:die": "影摇枭鸱动，三窟难得生……",
};

export const characterTitle = {
	wangyan: "玄虚陆沉",
};

export const characterIntro = {
	wangyan: "王衍（256年～311年），字夷甫，琅邪郡临沂县（今山东省临沂市）人。西晋末年重臣，玄学清谈领袖，曹魏幽州刺史王雄之孙、平北将军王乂之子、司徒王戎堂弟。王衍出身琅琊王氏。外表清明俊秀，风姿安详文雅，笃好老庄学说，颇有时名。步入仕途后，历任黄门侍郎、中领军、尚书令、尚书仆射等职。光熙元年（307年），升任司空。次年，又任司徒。王衍位高权重，却不思为国，为保全自己，还让弟弟王澄、族弟王敦分任荆州、青州刺史，遭时人鄙夷。王弥进攻洛阳时，王衍率军抵抗。其后转任太尉兼尚书令，又兼领太傅军司。永嘉五年（311年），东海王司马越去世，王衍奉其灵柩返回东海，途中为羯人石勒所俘获。王衍在与石勒交谈时，仍推脱责任，并劝其称帝，石勒大怒，将其与西晋旧臣一同活埋，时年五十六岁。王衍工书法，尤擅行书，《宣和书谱》有其作品《尊夫人帖》。",
};

export const rank = "bp";

export const rarity = "epic";
