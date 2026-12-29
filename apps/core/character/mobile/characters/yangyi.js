import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yangyi: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["duoduan", "gongsun"],
	},
};

export const skill = {
	gongsun: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		direct: true,
		filter(event, player) {
			return player.countCards("he") > 1;
		},
		async content(event, trigger, player) {
			const result1 = await player
				.chooseCardTarget({
					prompt: get.prompt2("gongsun"),
					selectCard: 2,
					filterCard: lib.filter.cardDiscardable,
					filterTarget: lib.filter.notMe,
					position: "he",
					ai1(card) {
						var friend = 0,
							enemy = 0,
							player = _status.event.player;
						var num = game.countPlayer(function (target) {
							var att = get.attitude(player, target);
							if (att < 0) {
								enemy++;
							}
							if (target != player && att > 0) {
								friend++;
							}
							return true;
						});
						if (num > friend + enemy + 2) {
							return 0;
						}
						if (friend < enemy) {
							return 0;
						}
						if (card.name == "sha") {
							return 10 - enemy;
						}
						return 10 - enemy - get.value(card);
					},
					ai2(target) {
						return -get.attitude(_status.event.player, target) * (1 + target.countCards("h"));
					},
				})
				.forResult();
			if (!result1.bool) {
				return;
			}
			const target = result1.targets[0];
			player.logSkill("gongsun", target);
			await player.discard(result1.cards);
			player.addTempSkill("gongsun_shadow", { player: ["phaseBegin", "die"] });
			const list = [];
			for (var i = 0; i < lib.inpile.length; i++) {
				const name = lib.inpile[i];
				if (get.type(name) == "trick") {
					list.push(["锦囊", "", name]);
				} else if (get.type(name) == "basic") {
					list.push(["基本", "", name]);
				}
			}
			const result2 = await player
				.chooseButton(["请选择一个牌名", [list, "vcard"], true])
				.set("ai", function (button) {
					return button.link[2] == "sha" ? 1 : 0;
				})
				.forResult();
			player.storage.gongsun_shadow.push([target, result2.links[0][2]]);
			player.popup(result2.links[0][2], "soil");
			game.log(player, "选择了", "" + get.translation(result2.links[0][2]));
			player.markSkill("gongsun_shadow");
		},
	},
	gongsun_shadow: {
		global: "gongsun_shadow2",
		sourceSkill: "gongsun",
		init(player, skill) {
			if (!player.storage[skill]) {
				player.storage[skill] = [];
			}
		},
		marktext: "损",
		onremove: true,
		intro: {
			content(shadow) {
				var str = "";
				for (var i = 0; i < shadow.length; i++) {
					if (i > 0) {
						str += "<br>";
					}
					str += get.translation(shadow[i][0]);
					str += "：";
					str += get.translation(shadow[i][1]);
				}
				return str;
			},
		},
		mod: {
			cardEnabled(card, player) {
				var list = player.storage.gongsun_shadow;
				for (var i = 0; i < list.length; i++) {
					if (list[i][1] == card.name) {
						return false;
					}
				}
			},
			cardRespondable(card, player) {
				var list = player.storage.gongsun_shadow;
				for (var i = 0; i < list.length; i++) {
					if (list[i][1] == card.name) {
						return false;
					}
				}
			},
			cardSavable(card, player) {
				var list = player.storage.gongsun_shadow;
				for (var i = 0; i < list.length; i++) {
					if (list[i][1] == card.name) {
						return false;
					}
				}
			},
			cardDiscardable(card, player) {
				var list = player.storage.gongsun_shadow;
				for (var i = 0; i < list.length; i++) {
					if (list[i][1] == card.name) {
						return false;
					}
				}
			},
		},
	},
	gongsun_shadow2: {
		mod: {
			cardEnabled(card, player) {
				if (
					game.hasPlayer(function (current) {
						var list = current.storage.gongsun_shadow;
						if (!list) {
							return false;
						}
						for (var i = 0; i < list.length; i++) {
							if (list[i][0] == player && list[i][1] == card.name) {
								return true;
							}
						}
						return false;
					})
				) {
					return false;
				}
			},
			cardSavable(card, player) {
				if (
					game.hasPlayer(function (current) {
						var list = current.storage.gongsun_shadow;
						if (!list) {
							return false;
						}
						for (var i = 0; i < list.length; i++) {
							if (list[i][0] == player && list[i][1] == card.name) {
								return true;
							}
						}
						return false;
					})
				) {
					return false;
				}
			},
			cardRespondable(card, player) {
				if (
					game.hasPlayer(function (current) {
						var list = current.storage.gongsun_shadow;
						if (!list) {
							return false;
						}
						for (var i = 0; i < list.length; i++) {
							if (list[i][0] == player && list[i][1] == card.name) {
								return true;
							}
						}
						return false;
					})
				) {
					return false;
				}
			},
			cardDiscardable(card, player) {
				if (
					game.hasPlayer(function (current) {
						var list = current.storage.gongsun_shadow;
						if (!list) {
							return false;
						}
						for (var i = 0; i < list.length; i++) {
							if (list[i][0] == player && list[i][1] == card.name) {
								return true;
							}
						}
						return false;
					})
				) {
					return false;
				}
			},
		},
	},
	duoduan: {
		audio: 2,
		trigger: { target: "useCardToTargeted" },
		usable: 1,
		filter(event, player) {
			return event.card.name == "sha" && player.countCards("he") > 0;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCard("he", get.prompt2(event.skill), lib.filter.cardRecastable)
				.set("ai", function (card) {
					if (_status.event.goon) {
						return 8 - get.value(card);
					}
					return 0;
				})
				.set(
					"goon",
					(function () {
						if (get.attitude(trigger.player, player) > 0) {
							return true;
						}
						if (!trigger.player.countCards("he")) {
							return true;
						}
						if (!player.hasShan()) {
							return true;
						}
						return event.getRand() < 0.5;
					})()
				)
				.forResult();
		},
		logTarget: "player",
		async content(event, trigger, player) {
			await player.recast(event.cards);
			const bool =
				trigger.player.countCards("he", card => {
					return lib.filter.cardDiscardable(card, trigger.player, "duoduan");
				}) > 0;
			const result = bool
				? await player
						.chooseControl()
						.set("choiceList", [`令其摸两张牌，然后令${get.translation(trigger.card)}对你无效`, `令其弃置一张牌，然后你不可响应${get.translation(trigger.card)}`])
						.set("prompt", `度断：令${get.translation(trigger.player)}执行一项`)
						.set("ai", function () {
							let player = _status.event.player;
							let source = _status.event.getTrigger().player;
							if (get.attitude(player, source) > 0) {
								return 0;
							}
							if (!player.hasShan() && player.hp >= 2) {
								return 1;
							}
							return 0;
						})
						.forResult()
				: {
						index: 0,
					};
			if (result.index == 0) {
				await trigger.player.draw(2);
				trigger.excluded.add(player);
			} else {
				const result2 = await trigger.player.chooseToDiscard("弃置一张牌令" + get.translation(player) + "不能闪避此【杀】", "he", true).forResult();
				if (result2?.bool) {
					trigger.directHit.add(player);
				}
			}
		},
	},
};

export const translate = {
	yangyi: "手杀杨仪",
	yangyi_prefix: "手杀",
	duoduan: "度断",
	duoduan_info: "每回合限一次，当你成为【杀】的目标后，你可以重铸一张牌。若如此做，你选择一项：①令使用者摸两张牌，且此【杀】无效。②令使用者弃置一张牌，且你不能响应此【杀】。",
	gongsun: "共损",
	gongsun_info: "出牌阶段开始时，你可以弃置两张牌并指定一名其他角色。你选择一个基本牌或普通锦囊牌的牌名。直到你的下回合开始或你死亡，你与其不能使用或打出或弃置此名称的牌。",
	gongsun_shadow: "共损",
	"#duoduan1": "北伐之事，丞相亦听我定夺。",
	"#duoduan2": "筹定规画，片刻既定！",
	"#gongsun1": "我岂能与魏延这种莽夫共事！",
	"#gongsun2": "早知如此，投靠魏国又如何！",
	"#yangyi:die": "我功勋卓著，只为昏君奸臣所害，唉！",
};

export const characterTitle = {
	yangyi: "孤鹬",
};

export const characterIntro = {
	yangyi: "杨仪（？－235年），字威公，襄阳（今湖北襄阳）人，三国时期蜀汉官员。最初为荆州刺史傅群的主簿，后投奔关羽，任为功曹。关羽遣其至成都，大受刘备赞赏，擢为尚书。因与尚书令刘巴不和，调为弘农太守。建兴三年（225年）任丞相参军，此后一直跟随诸葛亮战斗。亮卒，他部署安全退军。诸葛亮在生前定蒋琬继己任，杨仪仅拜中军师。建兴十三年（235年），因多出怨言，被削职流放至汉嘉郡。但杨仪仍不自省，又上书诽谤，言辞激烈，最后下狱，自杀身亡。",
};

export const rank = "a";

export const rarity = "legend";
