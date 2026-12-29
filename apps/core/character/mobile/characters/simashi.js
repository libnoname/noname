import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	simashi: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["baiyi", "jinglve", "shanli"],
		names: "司马|师",
		groupBorder: "jin",
	},
};

export const skill = {
	//司马师夫妇
	//垃圾
	baiyi: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterTarget: lib.filter.notMe,
		selectTarget: 2,
		limited: true,
		skillAnimation: false,
		//animationColor:'thunder',
		filter(event, player) {
			return player.isDamaged() && game.players.length > 2;
		},
		multitarget: true,
		multiline: true,
		seatRelated: "changeSeat",
		async contentBefore(event, trigger, player) {
			player.$fullscreenpop("败移", "thunder");
		},
		async content(event, trigger, player) {
			const { targets } = event;
			player.awakenSkill(event.name);
			game.broadcastAll(
				function (target1, target2) {
					game.swapSeat(target1, target2);
				},
				targets[0],
				targets[1]
			);
		},
		ai: {
			order() {
				return get.order({ name: "tao" }) + 1;
			},
			result: {
				target(player, target) {
					if (player.hasUnknown() && target != player.next && target != player.previous) {
						return 0;
					}
					var distance = Math.pow(get.distance(player, target, "absolute"), 2);
					if (!ui.selected.targets.length) {
						return distance;
					}
					var distance2 = Math.pow(get.distance(player, ui.selected.targets[0], "absolute"), 2);
					return Math.min(0, distance - distance2);
				},
			},
		},
	},
	jinglve: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			if (player.hasSkill("jinglve2")) {
				return false;
			}
			return game.hasPlayer(function (current) {
				return current != player && current.countCards("h") > 0;
			});
		},
		filterTarget(card, player, target) {
			return target != player && target.countCards("h") > 0;
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			event.target = target;
			player.markAuto("jinglve4", [target]);
			const result = await player
				.chooseButton(["选择一张牌作为「死士」", target.getCards("h")], true)
				.set("ai", function (button) {
					var target = _status.event.getParent().target;
					var card = button.link;
					var val = target.getUseValue(card);
					if (val > 0) {
						return val;
					}
					return get.value(card);
				})
				.forResult();
			if (result.bool) {
				player.storage.jinglve2 = target;
				player.storage.jinglve3 = result.links[0];
				player.addSkill("jinglve2");
			}
		},
		ai: {
			order: 12,
			result: {
				target: -1,
			},
		},
	},
	jinglve2: {
		mark: true,
		intro: {
			name: "死士",
			mark(dialog, content, player) {
				dialog.addText("记录目标");
				dialog.add([content]);
				if (player == game.me || player.isUnderControl()) {
					dialog.addText("死士牌");
					dialog.add([player.storage.jinglve3]);
				}
			},
		},
		sourceSkill: "jinglve",
		onremove(player) {
			delete player.storage.jinglve2;
			delete player.storage.jinglve3;
		},
		trigger: { global: ["dieEnd", "loseEnd", "gainEnd"] },
		silent: true,
		lastDo: true,
		charlotte: true,
		filter(event, player) {
			if (event.name != "gain" && event.player != player.storage.jinglve2) {
				return false;
			}
			return event.name == "die" || (event.cards.includes(player.storage.jinglve3) && (event.name == "gain" || (event.position != ui.ordering && event.position != ui.discardPile)));
		},
		async content(event, trigger, player) {
			player.removeSkill("jinglve2");
		},
		group: "jinglve3",
	},
	jinglve3: {
		audio: "jinglve",
		trigger: {
			global: ["loseAfter", "useCard", "phaseAfter", "cardsDiscardAfter", "loseAsyncAfter"],
		},
		sourceSkill: "jinglve",
		filter(event, player) {
			if (event.player && event.player != player.storage.jinglve2) {
				return false;
			}
			var card = player.storage.jinglve3;
			if (event.name == "phase") {
				return event.player.getCards("hej").includes(card);
			}
			if (event.name == "useCard") {
				return event.cards.includes(card);
			}
			return get.position(card, true) == "d" && event.getd().includes(card);
		},
		forced: true,
		charlotte: true,
		logTarget: "player",
		async content(event, trigger, player) {
			if (trigger.name == "useCard") {
				trigger.all_excluded = true;
				trigger.targets.length = 0;
			} else {
				if (trigger.name == "phase") {
					player.gain(player.storage.jinglve3, trigger.player, "giveAuto", "bySelf");
				} else if (get.position(player.storage.jinglve3, true) == "d") {
					player.gain(player.storage.jinglve3, "gain2");
				}
			}
			player.removeSkill("jinglve2");
		},
	},
	shanli: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		juexingji: true,
		forced: true,
		skillAnimation: true,
		animationColor: "thunder",
		filter(event, player) {
			return player.storage.baiyi && player.getStorage("jinglve4").length > 1;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.loseMaxHp();
			const result1 = await player
				.chooseTarget(true, "选择【擅立】的目标")
				.set("ai", function (target) {
					var att = get.attitude(_status.event.player, target);
					if (target == game.me || (target.isUnderControl() && target.isOnline())) {
						return 2 * att;
					}
					return att;
				})
				.forResult();
			const target = result1.targets[0];
			player.line(target, "green");
			game.log(player, "拥立", target);
			var list = [];
			if (!_status.characterlist) {
				if (_status.connectMode) {
					var list = get.charactersOL();
				} else {
					var list = [];
					for (var i in lib.character) {
						if (lib.filter.characterDisabled2(i) || lib.filter.characterDisabled(i)) {
							continue;
						}
						list.push(i);
					}
				}
				game.countPlayer2(function (current) {
					list.remove(current.name);
					list.remove(current.name1);
					list.remove(current.name2);
					if (current.storage.rehuashen && current.storage.rehuashen.character) {
						list.removeArray(current.storage.rehuashen.character);
					}
				});
				_status.characterlist = list;
			}
			_status.characterlist.randomSort();
			var chara = [];
			var skills = [];
			for (var i of _status.characterlist) {
				if (i == "key_yuri") {
					continue;
				}
				var character = lib.character[i];
				if (character && character[3]) {
					for (var j of character[3]) {
						if (skills.includes(j) || j == "yuri_wangxi" || target.hasSkill(j)) {
							continue;
						}
						var info = get.info(j);
						if (info && info.zhuSkill) {
							skills.add(j);
							chara.add(i);
							continue;
						}
					}
				}
				if (skills.length >= 3) {
					break;
				}
			}
			if (!skills.length) {
				return;
			}
			const result2 = await player
				.chooseControl(skills)
				.set("dialog", ["选择令" + get.translation(target) + "获得一个技能", [chara, "character"]])
				.forResult();
			target.addSkills(result2.control);
			target.setAvatarQueue(target.name1 || target.name, [chara[skills.indexOf(result2.control)]]);
		},
		ai: {
			combo: "baiyi",
		},
	},
};

export const translate = {
	simashi: "司马师",
	baiyi: "败移",
	baiyi_info: "限定技，出牌阶段，若你已受伤，你可以交换两名其他角色的座次。",
	jinglve: "景略",
	jinglve2: "景略",
	jinglve3: "景略",
	jinglve_info: "出牌阶段限一次，若场上没有与你对应的「死士」牌，则你可以观看一名其他角色的手牌，将其中一张牌标记为「死士」。当其使用对应的实体牌中包含「死士」的牌时，你取消此牌的所有目标。当「死士」牌不因使用而进入弃牌堆，或其回合结束后，若「死士」牌仍在其区域内，则你获得此牌。",
	shanli: "擅立",
	shanli_info: `觉醒技，准备阶段，若你已发动过${get.poptip("baiyi")}且对至少两名角色发动过${get.poptip("jinglve")}，则你减1点体力上限并选择一名角色。系统随机选择三个不为${get.poptip("yuri_wangxi")}的主公技，然后你选择其中一个技能，令其获得之。其将交互表情中的【拖鞋】和【酒杯】替换为【枷锁】和【玉玺】。`,
	"#baiyi1": "吾不听公休之言，以致须行此策。",
	"#baiyi2": "诸将无过，且按吾之略再图破敌。",
	"#jinglve1": "安待良机，自有舍身报吾之士。",
	"#jinglve2": "察局备间，保诸事不虞。",
	"#shanli1": "荡尘涤污，重整河山，便在今日！",
	"#shanli2": "效伊尹霍光，以返天下清明。",
	"#simashi:die": "吾家夙愿，得偿与否，尽看子上……",
};

export const characterTitle = {
	simashi: "摧坚荡异",
};

export const characterIntro = {
	simashi: "司马师（208年～255年3月23日），字子元，河内温县（今河南省温县）人。三国时期曹魏权臣，西晋王朝的奠基人之一，晋宣帝司马懿与宣穆皇后张春华的长子，晋文帝司马昭的同母兄，晋武帝司马炎的伯父。司马师沉着坚强，雄才大略，早年与夏侯玄、何晏齐名。高平陵政变后，以功封长平乡侯，旋加卫将军。司马懿死后，以抚军大将军辅政，独揽朝廷大权，次年升为大将军。掌权后，他制定选拔官吏的法规，命百官推荐贤才，整顿纲纪，使其各有职掌，朝野肃然。司马师也有卓越的军事才能，曾用计于新城之战击溃吴国诸葛恪的大军。嘉平六年（254年），魏帝曹芳与中书令李丰等人密谋除司马师，事情泄露，司马师杀死参与者，迫郭太后废曹芳，改立高贵乡公曹髦为帝。次年，亲自率兵平定毌丘俭、文钦之乱。回师途中病死，时年四十八岁，谥号“忠武”。后被追尊为晋景王。西晋建立后，被追尊为景皇帝，庙号世宗。",
};

export const characterFilter = {
	simashi(mode) {
		if (["boss", "chess", "tafang", "stone"].includes(mode)) {
			return false;
		}
		if (mode == "versus") {
			return _status.mode != "three";
		}
		return true;
	},
};

export const rank = "bp";

export const rarity = "epic";
