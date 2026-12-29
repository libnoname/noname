import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sb_lvbu: {
		sex: "male",
		group: "qun",
		hp: 5,
		skills: ["sbwushuang", "sbliyu"],
	},
};

export const skill = {
	//谋吕布
	sbwushuang: {
		audio: 6,
		trigger: { source: "damageBegin1" },
		filter(event, player) {
			const target = event.player;
			const evtx = event.getParent(2);
			const card = event.card;
			const name = card?.name;
			if (!card || !["sha", "juedou"].includes(name)) {
				return false;
			}
			if (name === "sha") {
				return !target.hasHistory("useCard", evt => {
					return evt.card.name === "shan" && evt.respondTo && evt.getParent(3) === evtx;
				});
			}
			return !target.hasHistory("respond", evt => {
				return evt.card.name === "sha" && evt.respondTo && evt.getParent(3) === evtx;
			});
		},
		forced: true,
		logTarget: "player",
		usable: 2,
		logAudio: () => ["sbwushuang4.mp3", "sbwushuang5.mp3"],
		async content(event, trigger, player) {
			trigger.num++;
		},
		group: ["sbwushuang_1", "sbwushuang_2"],
		preHidden: ["sbwushuang_1", "sbwushuang_2"],
		subSkill: {
			1: {
				audio: "sbwushuang",
				sourceSkill: "sbwushuang",
				logAudio: () => ["sbwushuang1.mp3", "sbwushuang6.mp3"],
				inherit: "wushuang1",
				audioname: [],
				audioname2: {},
			},
			2: {
				audio: "sbwushuang",
				sourceSkill: "sbwushuang",
				logAudio: () => ["sbwushuang1.mp3", "sbwushuang6.mp3"],
				inherit: "wushuang2",
				audioname: [],
				audioname2: {},
			},
		},
	},
	sbliyu: {
		audio: 5,
		logAudio: index => (typeof index === "number" ? `sbliyu${index}.mp3` : 2),
		trigger: { source: "damageSource" },
		filter(event, player) {
			return event.player !== player && event?.card?.name === "sha" && event.player.countGainableCards(player, "hej") > 0 && event.player.isIn();
		},
		async cost(event, trigger, player) {
			const target = trigger.player;
			event.result = await player
				.gainPlayerCard({
					prompt: get.prompt2(event.skill),
					target: trigger.player,
					position: "hej",
					selectButton: [1, trigger.num],
				})
				.set("logSkill", [event.skill, [target], null, null, [get.rand(1, 2)]])
				.forResult();
		},
		popup: false,
		async content(event, trigger, player) {
			const cards = event.cards;
			const target = trigger.player;
			const draw = (await target.draw(cards.length).forResult()).cards;
			if (Array.isArray(cards) && Array.isArray(draw)) {
				const types = [cards, draw]
					.map(list => list.map(card => get.type2(card)))
					.flat()
					.unique();
				if (types.length >= 3) {
					const list = [`${get.translation(player)}视为对你指定的另一名其他角色使用一张【决斗】`, `你获得技能〖无双〗直至你下个回合结束`];
					let result;
					const juedou = game.hasPlayer(current => current !== player && current !== target && player.canUse(new lib.element.VCard({ name: "juedou", isCard: true }), current, false));
					const wushuang = !target.hasSkill("wushuang", null, false, false);
					if (juedou || wushuang) {
						if (!juedou) {
							result = { control: "选项二" };
						} else if (!wushuang) {
							result = { control: "选项一" };
						} else {
							result = await target
								.chooseControl({
									prompt: `${get.translation(event.name)}：请选择一项`,
									choiceList: list,
									ai: () => {
										const player = get.player();
										const source = get.event().getParent().player;
										const juedou = new lib.element.VCard({ name: "juedou", isCard: true });
										return game.hasPlayer(target => {
											return ![player, source].includes(target) && source.canUse(juedou, target, false) && get.effect(target, juedou, source, player) > 0;
										})
											? "选项一"
											: "选项二";
									},
								})
								.forResult();
						}
						player.logSkill("sbliyu", null, null, null, [result.control === "选项一" ? get.rand(3, 4) : 5]);
						if (result.control === "选项一") {
							const result2 = await target
								.chooseTarget({
									forced: true,
									filterTarget: (card, player, target) => {
										const evt = get.event().getParent();
										return evt.player.canUse({ name: "juedou" }, target) && target !== get.player();
									},
									prompt: `利驭：请选择一名角色，视为${get.translation(player)}对其使用【决斗】`,
									ai: target => {
										const evt = get.event().getParent();
										return get.effect(target, { name: "juedou" }, evt.player, get.player());
									},
								})
								.set("animate", false)
								.forResult();
							if (result2?.bool && result2.targets?.length) {
								target.line2([player, result2.targets[0]]);
								await game.delayx();
								await player
									.useCard({
										card: new lib.element.VCard({ name: "juedou", isCard: true }),
										targets: [result2.targets[0]],
										addCount: false,
										noai: true,
									})
									.set("animate", false);
							}
						} else {
							const skill = `${event.name}_effect`;
							await target.addAdditionalSkills(skill, "wushuang");
							target.addTempSkill(skill, { player: "phaseAfter" });
						}
					}
				}
			}
		},
		derivation: "wushuang",
		subSkill: {
			effect: {
				charlotte: true,
				init(player) {
					game.broadcastAll(player => Array.isArray(player.tempname) && player.tempname.add("sb_lvbu"), player);
				},
				onremove(player) {
					game.broadcastAll(player => Array.isArray(player.tempname) && player.tempname.remove("sb_lvbu"), player);
				},
				mark: true,
				audio: ["sbwushuang2.mp3", "sbwushuang3.mp3"],
				intro: { content: "这熟悉的力量！！！" },
			},
		},
	},
};

export const translate = {
	sb_lvbu: "谋吕布",
	sb_lvbu_prefix: "谋",
	sbwushuang: "无双",
	sbwushuang_info: "锁定技。①你使用的【杀】需两张【闪】才能抵消；与你进行【决斗】的角色每次需要打出两张【杀】。②每回合限两次，当你使用【杀】或【决斗】造成伤害时，若受伤角色没有使用或打出过【杀】或【闪】响应此牌，则此伤害+1。",
	sbliyu: "利驭",
	sbliyu_info: `当你使用【杀】对一名其他角色造成伤害后，你可获得其区域内至多等同于伤害值张牌，然后其摸等量张牌。若你与其因此获得了全部类型的牌，其选择一项：①你视为对其指定的另一名其他角色使用一张【决斗】；②其获得${get.poptip("wushuang")}直至其回合结束。`,
	"#sbwushuang1": "小儿何往？与某再战一场！",
	"#sbwushuang2": "这熟悉的力量，本该由我掌控。",
	"#sbwushuang3": "黄口竖子，何敢挑衅于我。",
	"#sbwushuang4": "哼，教汝摧身裂胆，魂飞魄荡！",
	"#sbwushuang5": "哈哈哈哈，我这画戟滋味如何？",
	"#sbwushuang6": "无双之力，岂是尔等可挡？",
	"#sbliyu1": "某岂为此等小利所动。",
	"#sbliyu2": "无利不争，有利乃行。",
	"#sbliyu3": "汝命价值千金，此事不得不行。",
	"#sbliyu4": "今日，当与汝一决生死。",
	"#sbliyu5": "吾天下无敌，今日怎会如此？",
	"#sb_lvbu:die": "布为阶下囚，兄为殿上客，何不一言相救？",
};

export const characterTitle = {
	sb_lvbu: "宇内无双",
};

export const rank = "a";

export const rarity = "epic";
