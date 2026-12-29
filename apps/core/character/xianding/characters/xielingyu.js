import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xielingyu: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["dcyuandi", "dcxinyou"],
	},
};

export const skill = {
	//谢灵毓
	dcyuandi: {
		audio: 2,
		init: () => game.addGlobalSkill("dcyuandi_ai"),
		onremove: () => {
			if (!game.hasPlayer(i => i.hasSkill("dcyuandi", null, null, false), true)) {
				game.removeGlobalSkill("dcyuandi_ai");
			}
		},
		trigger: { global: "useCard" },
		filter(event, player) {
			const evt = event.getParent("phaseUse");
			if (!evt || evt.player !== event.player) {
				return false;
			}
			if (event.player === player || !event.targets || event.targets.length > 1 || event.targets[0] !== event.player) {
				return false;
			}
			return event.player.getHistory("useCard", evtx => evtx.getParent("phaseUse") === evt).indexOf(event) === 0;
		},
		async cost(event, trigger, player) {
			const target = trigger.player;
			const name = get.translation(target);
			const choices = ["选项二"];
			const choiceList = [`弃置${name}一张手牌`, `你与${name}各摸一张牌`];
			if (target.hasDiscardableCards(player, "h")) {
				choices.unshift("选项一");
			} else {
				choiceList[0] = `<span style="opacity:0.5; ">${choiceList[0]}</span>`;
			}
			const choice = get.attitude(player, target) < 0 ? (choices.includes("选项一") ? "选项一" : "cancel2") : "选项二";
			const result = await player
				.chooseControl({
					controls: [...choices, "cancel2"],
					choiceList,
					ai: () => _status.event.choice,
					prompt: get.prompt(event.skill, target),
					choice,
				})
				.forResult();
			event.result = {
				bool: result.control !== "cancel2",
				targets: [target],
				cost_data: result.control,
			};
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			if (event.cost_data === "选项一") {
				await player.discardPlayerCard({
					target,
					position: "h",
					forced: true,
				});
				if (get.mode() !== "identity" || player.identity !== "nei") {
					player.addExpose(0.15);
				}
			} else {
				await game.asyncDraw([target, player]);
			}
		},
		subSkill: {
			ai: {
				mod: {
					aiOrder(player, card, num) {
						const info = get.info(card);
						if (!info || !info.toself) {
							return;
						}
						const evt = _status.event.getParent("phaseUse");
						if (!evt || evt.player !== player) {
							return;
						}
						if (player.hasHistory("useCard", evtx => evtx.getParent("phaseUse") === evt)) {
							return;
						}
						if (game.hasPlayer(current => current.hasSkill("dcyuandi") && get.attitude(player, current) >= 0)) {
							return num + 10;
						}
						return num / 3;
					},
				},
				trigger: { player: "dieAfter" },
				filter: () => !game.hasPlayer(i => i.hasSkill("dcyuandi", null, null, false), true),
				silent: true,
				forceDie: true,
				content: async () => game.removeGlobalSkill("dcyuandi_ai"),
			},
		},
	},
	dcxinyou: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.countCards("h") < player.maxHp || player.isDamaged();
		},
		async content(event, trigger, player) {
			await player.recover(player.getDamagedHp(true));
			await player.drawTo(player.maxHp);
			let check = 0;
			if (player.hasHistory("gain", evt => evt.getParent(2) === event && evt.cards.length >= 3)) {
				check |= 1;
			}
			if (game.getGlobalHistory("changeHp", evt => evt.getParent().name === "recover" && evt.getParent(2) === event).length) {
				check |= 2;
			}
			if (!check) {
				return;
			}
			player.addTempSkill("dcxinyou_effect");
			player.storage.dcxinyou_effect = check;
		},
		ai: {
			order: 1,
			result: { player: 1 },
		},
		subSkill: {
			effect: {
				audio: "dcxinyou",
				trigger: { player: "phaseJieshuBegin" },
				charlotte: true,
				forced: true,
				onremove: true,
				filter(event, player) {
					return player.storage.dcxinyou_effect;
				},
				async content(event, trigger, player) {
					if ((player.storage.dcxinyou_effect & 1) > 0) {
						player.loseHp();
					}
					if ((player.storage.dcxinyou_effect & 2) > 0) {
						player.chooseToDiscard({
							prompt: "心幽：请弃置一张牌",
							selectCard: 1,
							forced: true,
							position: "he",
						});
					}
				},
			},
		},
	},
};

export const translate = {
	xielingyu: "谢灵毓",
	dcyuandi: "元嫡",
	dcyuandi_info: "当其他角色于其出牌阶段使用第一张牌时，若此牌仅指定其为目标，你可以选择一项：1.弃置其一张手牌；2.你与其各摸一张牌。",
	dcxinyou: "心幽",
	dcxinyou_info: "出牌阶段限一次。你可以将体力回复至上限并将手牌补至体力上限。若你以此法：获得了至少三张牌，你于结束阶段失去1点体力；回复了体力，你于结束阶段弃置一张牌。",
	"#dcyuandi1": "此生与君为好，共结连理。",
	"#dcyuandi2": "结发元嫡，其情唯衷孙郎。",
	"#dcxinyou1": "我有幽月一斛，可醉十里春风。",
	"#dcxinyou2": "心在方外，故而不闻市井之声。",
	"#xielingyu:die": "翠瓦红墙处，最折意中人……",
};

export const characterTitle = {
	xielingyu: "淑静才媛",
};

export const characterIntro = {
	xielingyu: "谢夫人，会稽山阴（今浙江省绍兴市）人，东汉尚书郎、徐令谢煚之女，吴大帝孙权的原配发妻，又称谢妃。深受孙权宠爱，爱幸有宠。后来孙权为了巩固江东政权，又纳徐氏，欲让谢夫人屈居其下。谢夫人不同意，失志早卒。谢夫人的弟弟是三国著名史学家、武陵太守谢承。豫章太守谢斐与谢夫人同宗同族。",
};

export const rank = "b";

export const rarity = "rare";
