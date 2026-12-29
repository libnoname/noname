import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	guansuo: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["zhengnan", "xiefang"],
	},
};

export const skill = {
	zhengnan: {
		audio: 2,
		trigger: { global: "dieAfter" },
		frequent: true,
		async content(event, trigger, player) {
			await player.draw(3);
			const list = lib.skill.zhengnan.derivation.filter(skill => !player.hasSkill(skill, null, false, false));
			if (list.length > 0) {
				const result =
					list.length > 1
						? await player
								.chooseControl(list)
								.set("prompt", "选择获得一项技能")
								.set("ai", function () {
									const controls = get.event().controls;
									if (controls.includes("oldangxian")) {
										return "oldangxian";
									}
									return controls[0];
								})
								.forResult()
						: { control: list[0] };
				if (result.control) {
					await player.addSkills(result.control);
				}
			}
		},
		ai: { threaten: 2 },
		derivation: ["new_rewusheng", "oldangxian", "rezhiman"],
	},
	wusheng_guansuo: { audio: 1 },
	dangxian_guansuo: { audio: 1 },
	zhiman_guansuo: { audio: 1 },
	xiefang: {
		mod: {
			globalFrom(from, to, distance) {
				return (
					distance -
					game.countPlayer(function (current) {
						return current.hasSex("female");
					})
				);
			},
		},
	},
	qizhi: {
		audio: 2,
		trigger: { player: "useCardToPlayered" },
		filter(event, player) {
			if (!event.targets || !event.isFirstTarget) {
				return false;
			}
			if (_status.currentPhase != player) {
				return false;
			}
			var type = get.type(event.card, "trick");
			if (type != "basic" && type != "trick") {
				return false;
			}
			if (event.noai) {
				return false;
			}
			return game.hasPlayer(function (target) {
				return !event.targets.includes(target) && target.countCards("he") > 0;
			});
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt(event.skill), "弃置一名角色的一张牌，然后其摸一张牌", function (card, player, target) {
					return !_status.event.targets.includes(target) && target.countCards("he") > 0;
				})
				.set("ai", function (target) {
					var player = _status.event.player;
					if (target == player) {
						return 2;
					}
					if (get.attitude(player, target) <= 0) {
						return 1;
					}
					return 0.5;
				})
				.set("targets", trigger.targets)
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			player.getHistory("custom").push({ [event.name]: true });
			await player.discardPlayerCard(target, true, "he");
			await target.draw();
		},
	},
	jinqu: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		check(event, player) {
			return (
				player.getHistory("custom", function (evt) {
					return evt.qizhi == true;
				}).length >= player.countCards("h")
			);
		},
		prompt(event, player) {
			var num = player.getHistory("custom", function (evt) {
				return evt.qizhi == true;
			}).length;
			return "进趋：是否摸两张牌并将手牌弃置至" + get.cnNumber(num) + "张？";
		},
		async content(event, trigger, player) {
			await player.draw(2);
			const dh =
				player.countCards("h") -
				player.getHistory("custom", function (evt) {
					return evt.qizhi == true;
				}).length;
			if (dh > 0) {
				await player.chooseToDiscard(dh, true, "allowChooseAll");
			}
		},
		ai: { combo: "qizhi" },
	},
};

export const translate = {
	guansuo: "关索",
	zhengnan: "征南",
	zhengnan_info: `其他角色死亡后，你可以摸三张牌并获得下列技能中的任意一个：${get.poptip("new_rewusheng")}、${get.poptip("oldangxian")}和${get.poptip("rezhiman")}。`,
	xiefang: "撷芳",
	xiefang_info: "锁定技，你计算与其他角色的距离时-X（X为女性角色数）。",
	qizhi: "奇制",
	qizhi_info: "当你于回合内使用基本牌或锦囊牌指定目标后，你可以弃置不是此牌目标的一名角色的一张牌。若如此做，其摸一张牌。",
	jinqu: "进趋",
	jinqu_info: `结束阶段开始时，你可以摸两张牌，若如此做，你将手牌弃置至X张。（X为你于此回合发动过${get.poptip("qizhi")}的次数）。`,
	"#zhengnan1": "末将愿承父志，随丞相出征！",
	"#zhengnan2": "索全凭丞相差遣，万死不辞！",
	"#wusheng_guansuo1": "逆贼，可识得关氏之勇？",
	"#dangxian_guansuo1": "各位将军，且让小辈先行出战！",
	"#zhiman_guansuo1": "蛮夷可抚，不可剿！",
	"#guansuo:die": "只恨天下未平，空留遗志……",
};

export const characterTitle = {
	guansuo: "倜傥孑侠",
};

export const characterIntro = {
	guansuo: "关羽的三子。自荆州失陷后，逃难在鲍家庄养病，伤势痊愈之后入蜀，逢丞相诸葛亮南征，拜之为前部先锋，一同南征。",
};

export const rank = "ap";

export const rarity = "legend";
