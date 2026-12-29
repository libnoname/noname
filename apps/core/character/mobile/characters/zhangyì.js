import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zhangyì: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["rezhiyi"],
	},
};

export const skill = {
	rezhiyi: {
		audio: "zhiyi",
		trigger: { global: "phaseJieshuBegin" },
		forced: true,
		filter(event, player) {
			return (
				player.getHistory("useCard", function (card) {
					return get.type(card.card) == "basic";
				}).length > 0 ||
				player.getHistory("respond", function (card) {
					return get.type(card.card) == "basic";
				}).length > 0
			);
		},
		async content(event, trigger, player) {
			const list = [];
			player.getHistory("useCard", function (evt) {
				if (get.type(evt.card) != "basic") {
					return;
				}
				var name = evt.card.name;
				if (name == "sha") {
					var nature = evt.card.nature;
					switch (nature) {
						case "fire":
							name = "huosha";
							break;
						case "thunder":
							name = "leisha";
							break;
						case "kami":
							name = "kamisha";
							break;
						case "ice":
							name = "icesha";
							break;
						case "stab":
							name = "cisha";
							break;
					}
				}
				list.add(name);
			});
			player.getHistory("respond", function (evt) {
				if (get.type(evt.card) != "basic") {
					return;
				}
				var name = evt.card.name;
				if (name == "sha") {
					var nature = evt.card.nature;
					switch (nature) {
						case "fire":
							name = "huosha";
							break;
						case "thunder":
							name = "leisha";
							break;
						case "kami":
							name = "kamisha";
							break;
						case "ice":
							name = "icesha";
							break;
						case "stab":
							name = "cisha";
							break;
					}
				}
				list.add(name);
			});
			const result = await player
				.chooseButton(
					[
						"执义：选择要使用的牌，或点取消摸一张牌",
						[
							list.map(function (name) {
								return ["基本", "", name];
							}),
							"vcard",
						],
					],
					function (button) {
						return _status.event.player.getUseValue({
							name: button.link[2],
							nature: button.link[3],
						});
					},
					function (button) {
						return _status.event.player.hasUseTarget({
							name: button.link[2],
							nature: button.link[3],
						});
					}
				)
				.forResult();
			if (!result.bool) {
				await player.draw();
			} else {
				await player.chooseUseTarget({ name: result.links[0][2], isCard: true, nature: result.links[0][3] }, true).forResult();
			}
		},
	},
	zhiyi: {
		audio: 2,
		trigger: { player: ["useCard", "respond"] },
		forced: true,
		filter(event, player) {
			if (get.type(event.card) != "basic") {
				return false;
			}
			var history = player
				.getHistory("useCard", function (evt) {
					return get.type(evt.card) == "basic";
				})
				.concat(
					player.getHistory("respond", function (evt) {
						return get.type(evt.card) == "basic";
					})
				);
			return history.length == 1 && history[0] == event;
		},
		async content(event, trigger, player) {
			const info = get.info(trigger.card);
			let result;
			if (!info || !info.enable) {
				result = { index: 0 };
			} else {
				let evt = trigger;
				if (evt.respondTo && evt.getParent("useCard").name == "useCard") {
					evt = evt.getParent("useCard");
				}
				event.evt = evt;
				result = await player
					.chooseControl()
					.set("prompt", "执义：请选择一项")
					.set("choiceList", [
						"摸一张牌",
						"于" +
							get.translation(evt.card) +
							"的使用结算结束之后视为使用一张" +
							get.translation({
								name: trigger.card.name,
								nature: trigger.card.nature,
								isCard: true,
							}),
					])
					.set("ai", function () {
						return _status.event.choice;
					})
					.set(
						"choice",
						(function () {
							var card = {
								name: trigger.card.name,
								nature: trigger.card.nature,
								isCard: true,
							};
							if (card.name == "sha") {
								if (player.getUseValue(card) > 0) {
									return 1;
								}
							} else if (card.name == "tao") {
								var hp = player.maxHp - player.hp;
								if (trigger.targets.includes(player)) {
									hp--;
								}
								return hp > 0 ? 1 : 0;
							}
							return 0;
						})()
					)
					.forResult();
			}
			if (result.index == 0) {
				await player.draw();
			} else {
				const next = player.chooseUseTarget({ name: trigger.card.name, nature: trigger.card.nature, isCard: true }, false, true);
				_status.event.next.remove(next);
				event.evt.after.push(next);
				next.logSkill = "zhiyi";
			}
		},
	},
};

export const translate = {
	zhangyì: "张翼",
	zhiyi: "执义",
	zhiyi_info: "锁定技，当你于一回合内使用或打出第一张基本牌时，你选择一项：1.摸一张牌。2.于此牌A（若此牌是因响应牌B而使用或打出的，则改为牌B）的使用或打出流程结算完成后，视为使用一张与此牌名称和属性相同的卡牌。",
	rezhiyi: "执义",
	rezhiyi_info: "锁定技，一名角色的结束阶段开始时，若你本回合内使用或打出过基本牌，则你选择一项：1.摸一张牌。2.视为使用一张你本回合内使用或打出过的基本牌。",
	"#zhiyi1": "岂可擅退而误国家之功？",
	"#zhiyi2": "统摄不懈，只为破敌！",
	"#zhangyì:die": "唯愿百姓，不受此乱所害，哎……",
};

export const characterTitle = {
	zhangyì: "亢锐怀忠",
};

export const characterIntro = {
	zhangyì: "张翼（？－264年），字伯恭，益州犍为郡武阳县人。三国时期蜀汉将领。历任梓潼、广汉、蜀郡三郡太守，出任庲降都督，后随诸葛亮和姜维北伐，官至左车骑将军，领冀州刺史。初封关内侯，进爵都亭侯。蜀汉灭亡后，魏将钟会密谋造反，成都大乱，张翼亦为乱兵所杀。张翼是蜀汉第三任庲降都督，由于执法严厉，不得南夷欢心。在北伐上，张翼认为国小民疲，不应滥用武力，是蜀汉朝廷当时极少敢当朝和姜维争辩北伐问题的大臣。",
};

export const rank = "bp";

export const rarity = "epic";
