import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_sb_xusheng: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["dcsbqinqiang", "dcsbyizhen"],
	},
};

export const skill = {
	//谋徐盛
	dcsbqinqiang: {
		locked: false,
		aiOrder(player, card, num) {
			if (typeof card !== "object" || player.getStorage("dcsbqinqiang_used").length > 1) {
				return;
			}
			const evt = player.getLastUsed();
			if (evt?.card && get.color(card) === get.color(evt.card)) {
				return num + 10;
			}
		},
		getNum(event, player) {
			const color = get.color(event.card);
			let num = 0;
			const history = player.getHistory("useCard", () => true, event);
			for (let i = history.length - 2; i >= 0; i--) {
				const evt = history[i];
				const colorx = get.color(evt.card);
				if (colorx === color) {
					num++;
				} else {
					break;
				}
			}
			return num;
		},
		audio: 2,
		trigger: { player: "useCard" },
		filter(event, player) {
			if (
				!event.cards ||
				!player.hasHistory("lose", evt => {
					const evtx = evt.relatedEvent || evt.getParent();
					return evtx === event && evt.hs.length > 0;
				})
			) {
				return false;
			}
			const num = get.info("dcsbqinqiang").getNum(event, player);
			if (!num) {
				return false;
			}
			return player.getStorage("dcsbqinqiang_used").length < 2;
		},
		async cost(event, trigger, player) {
			const num = get.info(event.skill).getNum(trigger, player);
			const choices = [];
			const choiceList = [`令${get.translation(trigger.card)}伤害+${num}`, `摸${get.cnNumber(num)}张牌`];
			if (get.is.damageCard(trigger.card) && !player.getStorage("dcsbqinqiang_used").includes("选项一")) {
				choices.push("选项一");
			} else {
				choiceList[0] = `<span style="opacity:0.5">${choiceList[0]}</span>`;
			}
			if (!player.getStorage("dcsbqinqiang_used").includes("选项二")) {
				choices.push("选项二");
			} else {
				choiceList[1] = `<span style="opacity:0.5">${choiceList[1]}</span>`;
			}
			if (!choices.length) {
				return;
			}
			choices.push("cancel2");
			const result = await player
				.chooseControl({
					prompt: "勤强：你可以选择一项",
					controls: choices,
					choiceList,
					ai() {
						const { controls, numx, player } = get.event();
						const evt = get.event().getTrigger();
						if (!controls.includes("选项二")) {
							if (controls.includes("选项一") && evt.targets?.some(target => get.effect(target, evt.card, player, player) > 0)) {
								return "选项一";
							}
							return "cancel2";
						} else {
							if (!player.hasCards("h", card => get.color(card) === get.color(evt.card) && player.hasValueTarget(card, null, true))) {
								return "选项二";
							}
							return "cancel2";
						}
					},
				})
				.set("numx", num)
				.forResult();
			if (typeof result?.control === "string") {
				event.result = {
					bool: result.control !== "cancel2",
					cost_data: result.control,
				};
			}
		},
		//博弈
		popup: false,
		async content(event, trigger, player) {
			const control = event.cost_data;
			player.addTempSkill(`${event.name}_used`);
			player.markAuto(`${event.name}_used`, [control]);
			const num = get.info(event.name).getNum(trigger, player);
			if (control === "选项一") {
				if (typeof trigger.baseDamage !== "number") {
					trigger.baseDamage = 1;
				}
				trigger.baseDamage += num;
			} else if (control === "选项二") {
				player.logSkill(event.name);
				await player.draw({ num });
			}
		},
		subSkill: { used: { charlotte: true, onremove: true } },
	},
	dcsbyizhen: {
		audio: 2,
		trigger: { player: "damageEnd" },
		filter(event, player) {
			return event.source?.isIn() && event.source !== player && event.source.hasCards("h") && player.hasCards("h");
		},
		check(event, player) {
			const source = event.source;
			return get.attitude(player, source) < 0;
		},
		logTarget: "source",
		async content(event, trigger, player) {
			const target = event.targets[0];
			const targets = [player, target];
			const map = await game.chooseAnyOL(targets, get.info(event.name).discardPlayerCard, [targets]).forResult();
			const cards1 = [];
			const cards2 = [];
			for (const current of targets) {
				const result = map.get(current);
				if (result?.links?.length) {
					if (current === player) {
						await target.modedDiscard(result.links).set("discarder", player);
						cards2.addArray(result.links);
					} else {
						await player.modedDiscard(result.links).set("discarder", target);
						cards1.addArray(result.links);
					}
				}
			}
			if (cards1.length > 0 && cards2.length > 0 && get.color(cards1[0]) === get.color(cards2[0])) {
				const cards = [...cards1, ...cards2].filterInD("d");
				if (cards.length) {
					await player.gain({
						cards,
						animate: "gain2",
					});
				}
			}
		},
		discardPlayerCard(player, targets, eventId) {
			const target = targets[0] === player ? targets[1] : targets[0];
			return player
				.discardPlayerCard(`疑阵：观看${get.translation(target)}的手牌并弃置其中一张`, "h", "visible", true, target)
				.set("chooseonly", true)
				.set("ai", button => {
					const { player, target } = get.event();
					return get.value(button.link);
				})
				.set("id", eventId)
				.set("_global_waiting", true);
		},
	},
};

export const translate = {
	dc_sb_xusheng_prefix: "新杀谋",
	dc_sb_xusheng: "新杀谋徐盛",
	dcsbqinqiang: "勤强",
	dcsbqinqiang_info: "每回合每项限一次，你使用手牌时，可选择一项：1.令此牌伤害+X；2.摸X张牌。（X为你本回合此前与此牌连续使用同颜色的牌数）",
	dcsbyizhen: "疑阵",
	dcsbyizhen_info: "当你受到伤害后，你可以与伤害来源同时观看的对方手牌并弃置其中一张牌，若这两张牌颜色相同，则你获得之。",
	"#dcsbqinqiang1": "江中鱼蟹，不食魏卒血肉久矣！",
	"#dcsbqinqiang2": "今日多流一斗汗，他日少溅三升血！",
	"#dcsbyizhen1": "十面虚网已张，正待魏主入彀！",
	"#dcsbyizhen2": "小儿遥望江东雾，错把草庐作坚城！",
	"#dc_sb_xusheng:die": "我来问你，牙旗何在？",
};

export const characterTitle = {
	dc_sb_xusheng: "穰苴之风",
};

export const rank = "b";
