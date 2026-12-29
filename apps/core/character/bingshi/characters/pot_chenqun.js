import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	pot_chenqun: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["potfaen", "potdingpin"],
		clans: ["颍川陈氏"],
	},
};

export const skill = {
	//势陈群
	potfaen: {
		audio: 4,
		logAudio: () => 2,
		usable: 2,
		trigger: { global: "useCard" },
		filter(event, player) {
			const history = game.getAllGlobalHistory("useCard");
			const index = history.indexOf(event);
			if (!event.player?.isIn()) {
				return false;
			}
			if (index > 0) {
				return history[index - 1].player == player;
			}
			return false;
		},
		async cost(event, trigger, player) {
			const target = trigger.player;
			const list = [`令${get.translation(target)}摸一张牌`];
			if (target.countDiscardableCards(target, "he")) {
				list.push(`令${get.translation(target)}弃一张牌`);
			}
			list.push("cancel2");
			const result = await player
				.chooseControl({
					controls: list,
					prompt: "法恩：你可以选择一项",
					ai() {
						const { player, target, controls } = get.event();
						if (get.attitude(player, target) > 0) {
							controls.remove(controls[1]);
						}
						return controls.slice(0).remove("cancel2").randomGet();
					},
				})
				.set("target", target)
				.forResult();
			if (typeof result?.control == "string" && result.control != "cancel2") {
				event.result = {
					bool: true,
					cost_data: result.control,
				};
			}
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const {
				cost_data: link,
				targets: [target],
			} = event;
			if (link == `令${get.translation(target)}摸一张牌`) {
				await target.draw({ num: 1 });
			} else {
				if (target.countDiscardableCards(target, "he")) {
					await target.chooseToDiscard({ forced: true, position: "he" });
				}
			}
			player.addTempSkill(event.name + "_effect");
			player.markAuto(event.name + "_effect", [link == `令${get.translation(target)}摸一张牌` ? "discard" : "draw"]);
		},
		subSkill: {
			effect: {
				audio: "potfaen",
				logAudio: () => ["potfaen3.mp3", "potfaen4.mp3"],
				charlotte: true,
				forced: true,
				onremove: true,
				firstDo: true,
				intro: {
					content(storage, player) {
						return "本回合下一张牌被使用时，使用者须" + (storage.includes("draw") ? "摸" : "") + (storage.includes("discard") ? "弃" : "") + "一张牌";
					},
				},
				trigger: { global: "useCard" },
				filter(event, player) {
					return player.getStorage("potfaen_effect").length && event.player?.isIn();
				},
				logTarget: "player",
				async content(event, trigger, player) {
					const {
						targets: [target],
					} = event;
					const storage = player.getStorage(event.name).slice();
					player.removeSkill(event.name);
					if (storage.includes("draw")) {
						await target.draw({ num: 1 });
					}
					if (storage.includes("discard") && target.countDiscardableCards(target, "he")) {
						await target.chooseToDiscard({ forced: true, position: "he" });
					}
				},
			},
		},
	},
	potdingpin: {
		audio: 2,
		round: 1,
		trigger: { global: "phaseEnd" },
		filter(event, player) {
			return game.hasPlayer(current => current.hasHistory("lose", evt => evt.cards2?.length));
		},
		async cost(event, trigger, player) {
			let maxLose = 0,
				targets = [];
			for (const target of game.filterPlayer()) {
				const lose = target
					.iterHistory("lose", evt => evt.cards2?.length)
					.map(evt => evt.cards2.length)
					.reduce((sum, len) => sum + len, 0);
				if (lose > maxLose) {
					maxLose = lose;
					targets = [target];
				} else if (lose === maxLose) {
					targets.push(target);
				}
			}
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2(event.skill),
					filterTarget(card, player, target) {
						return get.event().targets.includes(target);
					},
					ai(target) {
						return get.effect(target, { name: "draw" }, get.player(), get.player());
					},
				})
				.set("targets", targets)
				.forResult();
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			await target.draw(2);
		},
	},
};

export const translate = {
	pot_chenqun: "势陈群",
	pot_chenqun_prefix: "势",
	potfaen: "法恩",
	potfaen_info: "每回合限两次，有角色使用牌时，若上一张牌的使用者为你，你可选择：1.令其摸一张牌；2.令其弃置一张牌。若如此做，本回合下一张牌被使用时，使用者将额外执行另一项。",
	potdingpin: "定品",
	potdingpin_info: "每轮限一次，每回合结束时，你可令本回合失去牌最多的一名角色摸两张牌。",
	"#potdingpin1": "以形状定材，辅以家世为考，则官品自定。",
	"#potdingpin2": "举州士中正定品，进贤才聚于殿前。",
	"#potfaen1": "人所不及者诛死，待死者当以刑杀。",
	"#potfaen2": "唯敬五刑，方成三德，是以辅政惩恶也。",
	"#potfaen3": "今乏有重体之德，然亦有轻命之弊。",
	"#potfaen4": "当今军事未罢，修法当再择良机。",
	"#pot_chenqun:die": "九品初以才气论人，今复何以家世定之？",
};

export const characterTitle = {
	//pot_xiahouba: "",
	pot_chenqun: "片言折狱",
};

export const rank = "bp";

export const rarity = "rare";
