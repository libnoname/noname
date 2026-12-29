import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sb_xiahoudun: {
		sex: "male",
		group: "wei",
		hp: 4,
		maxHp: 4,
		skills: ["sbganglie", "sbqingjian"],
		names: "夏侯|惇",
	},
};

export const skill = {
	//夏侯惇
	sbganglie: {
		audio: 2,
		trigger: { player: "damageEnd" },
		filter(event, player) {
			return event.source?.isIn();
		},
		async cost(event, trigger, player) {
			const target = trigger.source;
			const list = [];
			const choiceList = [`弃置你或${get.translation(target)}的一张牌`, `对${get.translation(target)}造成1点伤害`];
			if (player.countDiscardableCards(player, "he") + target.countDiscardableCards(player, "he")) {
				list.push("选项一");
			} else {
				choiceList[0] = `<span style="opacity:0.5">${choiceList[0]}</span>`;
			}
			list.push("选项二");
			list.push("cancel2");
			const result = await player
				.chooseControl({
					controls: list,
					prompt: get.prompt(event.skill, target),
					choiceList: choiceList,
					ai() {
						const { player, source, controls } = get.event();
						if (get.attitude(player, source) > 0) {
							return "cancel2";
						}
						if (player.countCards("h") === source.countCards("h")) {
							return "选项二";
						}
						return controls.slice(0).remove("cancel2").randomGet();
					},
				})
				.set("source", target)
				.forResult();
			if (typeof result?.control === "string" && result.control != "cancel2") {
				event.result = {
					bool: true,
					cost_data: result.control,
				};
			}
		},
		logTarget: "source",
		async content(event, trigger, player) {
			const {
				cost_data: link,
				targets: [target],
			} = event;
			const fun1 = async target => {
				let prompt = "刚烈：弃置";
				let bool;
				if (player.countDiscardableCards(player, "he")) {
					bool = true;
					prompt += "你";
				}
				if (target.countDiscardableCards(player, "he")) {
					if (bool) {
						prompt += "或";
					}
					prompt += get.translation(target);
				}
				prompt += "的一张牌，若此牌为黑色，执行另一项";
				const dialog = [`刚烈：${prompt}`];
				if (player.countDiscardableCards(player, "h")) {
					dialog.push(`<div class="text center">你的手牌</div>`);
					dialog.push(player.getDiscardableCards(player, "h"));
				}
				if (player.countDiscardableCards(player, "e")) {
					dialog.push(`<div class="text center">你的装备牌</div>`);
					dialog.push(player.getDiscardableCards(player, "e"));
				}
				if (target.countDiscardableCards(player, "h")) {
					const cards = target.getDiscardableCards(player, "h");
					dialog.push(`<div class="text center">${get.translation(target)}的手牌</div>`);
					if (player.hasSkillTag("viewHandcard", null, target, true)) {
						dialog.push(cards);
					} else {
						dialog.push([cards.slice(0).randomSort(), "blank"]);
					}
				}
				if (target.countDiscardableCards(player, "e")) {
					dialog.push(`<div class="text center">${get.translation(target)}的装备牌</div>`);
					dialog.push(target.getDiscardableCards(player, "e"));
				}
				const result = await player
					.chooseButton({ createDialog: dialog })
					.set("ai", button => {
						const card = button.link;
						const { player, source } = get.event();
						const owner = get.owner(button.link);
						if (get.attitude(player, source) > 0) {
							return -get.value(card);
						}
						return get.value(button.link, get.owner(source)) * Math.sign(-get.attitude(player, source));
					})
					.set("source", target)
					.forResult();
				if (result?.bool && result.links?.length) {
					const cards = result.links;
					player.line(target);
					const owners = cards.map(i => get.owner(i)).unique();
					await owners[0].discard({
						cards: cards,
						discarder: player,
					});
					if (get.color(cards[0]) === "black") {
						await game.doAsyncInOrder(event.targets, fun2);
					}
				}
			};
			const fun2 = async target => {
				await target.damage();
				if (player.countCards("h") === target.countCards("h") && player.countDiscardableCards(player, "he") + target.countDiscardableCards(player, "h")) {
					await game.doAsyncInOrder(event.targets, fun1);
				}
			};
			await game.doAsyncInOrder(event.targets, link === "选项一" ? fun1 : fun2);
		},
		ai: {
			maixie_defend: true,
			effect: {
				target(card, player, target) {
					if (player.hasSkillTag("jueqing", false, target)) {
						return [1, -1];
					}
					return 0.8;
				},
			},
		},
	},
	sbqingjian: {
		audio: 2,
		trigger: {
			global: ["loseAsyncAfter", "loseAfter"],
		},
		getIndex(event, player) {
			return game
				.filterPlayer(current => {
					if (player.getStorage("sbqingjian_round").includes(current)) {
						return false;
					}
					return event.type === "discard" && event.getl?.(current)?.cards2?.length === 1;
				})
				.sortBySeat();
		},
		logTarget(event, player, name, target) {
			return target;
		},
		check(event, player, name, target) {
			return get.attitude(player, target) > 0;
		},
		async content(event, trigger, player) {
			const target = event.indexedData;
			player.addTempSkill(`${event.name}_round`, "roundStart");
			player.markAuto(`${event.name}_round`, [target]);
			const cards = trigger.getl(target).cards2;
			if (cards?.length) {
				await target.gain({
					cards: cards,
					animate: "gain2",
				});
				await player.draw({ num: 1 });
			}
		},
		subSkill: {
			round: { charlotte: true, onremove: true },
		},
	},
};

export const translate = {
	sb_xiahoudun: "谋夏侯惇",
	sb_xiahoudun_prefix: "谋",
	sbganglie: "刚烈",
	sbganglie_info: "当你受到伤害后，你可选择一项：1.弃置你或伤害来源的一张牌，若此牌为黑色，执行选项2；2.对伤害来源造成1点伤害，若你与其手牌数相同，执行选项1。",
	sbqingjian: "清俭",
	sbqingjian_info: "每轮每名角色限一次，一名角色的仅一张牌被弃置后，你可令其获得之，然后你摸一张牌。",
	"#sbganglie1": "一军之帅，岂惧暗箭之伤。",
	"#sbganglie2": "宁陨沙场，不容折悔。",
	"#sbqingjian1": "如今乱世，还是当以俭治军。",
	"#sbqingjian2": "浮奢之举，非是正道。",
	"#sb_xiahoudun:die": "急攻盲进，实是有愧丞相……",
};

export const characterTitle = {
	sb_xiahoudun: "独眼的罗刹",
};

export const rank = "b";

export const rarity = "rare";
