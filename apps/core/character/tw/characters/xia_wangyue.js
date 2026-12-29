import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xia_wangyue: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["twyulong", "twjianming"],
	},
};

export const skill = {
	//王越
	twyulong: {
		audio: 2,
		trigger: { player: "useCardToPlayered" },
		filter(event, player) {
			if (!event.isFirstTarget) {
				return false;
			}
			if (event.card.name != "sha") {
				return false;
			}
			return event.targets.some(target => player.canCompare(target));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), (card, player, target) => {
					return _status.event.getTrigger().targets.includes(target) && player.canCompare(target);
				})
				.set("ai", target => {
					const player = get.player();
					if (player.hasCard(card => get.value(card) < 6, "h")) {
						return -get.attitude(player, target);
					}
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			if (!player.canCompare(target)) {
				return;
			}
			const result = await player.chooseToCompare(target).forResult();
			const color = get.color(result.player, false);
			if (color == "black") {
				trigger.getParent().baseDamage++;
				game.log(trigger.card, "的伤害+1");
			} else if (color == "red") {
				trigger.directHit.addArray(game.players);
				game.log(trigger.card, "不可被响应");
			}
			player
				.when("useCardAfter")
				.filter(evt => evt == trigger.getParent())
				.step(async (event, trigger, player) => {
					const bool = game.hasPlayer2(current => current.hasHistory("damage", evt => evt.card == trigger.card), true);
					if (bool !== result.bool) {
						return;
					}
					player.logSkill("twyulong");
					if (bool) {
						if (trigger.addCount !== false) {
							trigger.addCount = false;
							const stat = player.getStat("card"),
								name = trigger.card.name;
							if (typeof stat[name] == "number" && stat[name] > 0) {
								stat[name]--;
							}
							game.log(trigger.card, "不计入次数限制");
						}
					} else {
						if (trigger.cards?.someInD()) {
							await player.gain(trigger.cards.filterInD(), "gain2");
						}
					}
				});
		},
	},
	twjianming: {
		audio: 2,
		trigger: {
			player: ["useCard", "respond"],
			global: "loseAsyncAfter",
		},
		getIndex(event, player) {
			if (event.name == "loseAsync") {
				if (!event.getParent()?.name?.startsWith("chooseToCompare")) {
					return [];
				}
				if (!event.getl?.(player)?.cards2?.length) {
					return [];
				}
				return event.getl(player).cards2;
			} else {
				if (event.card.name != "sha") {
					return [];
				}
				return [event.card];
			}
		},
		filter(event, player, name, card) {
			const suit = get.suit(card);
			if (!lib.suit.includes(suit)) {
				return false;
			}
			return !player.getStorage("twjianming_used").includes(suit);
		},
		forced: true,
		async content(event, trigger, player) {
			const skill = "twjianming_used";
			player.addTempSkill(skill);
			player.markAuto(skill, get.suit(event.indexedData));
			player.addTip(
				skill,
				`剑鸣${player
					.getStorage(skill)
					.sort((a, b) => lib.suit.indexOf(b) - lib.suit.indexOf(a))
					.map(suit => get.translation(suit))
					.join("")}`
			);
			await player.draw();
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove(player, skill) {
					player.removeTip(skill);
					player.setStorage(skill, []);
				},
			},
		},
	},
};

export const translate = {
	xia_wangyue: "侠王越",
	xia_wangyue_prefix: "侠",
	twyulong: "驭龙",
	twyulong_info: "当你使用【杀】指定第一个目标后，你可以与一名目标角色拼点。若你此次的拼点牌为：黑色，此【杀】伤害+1；红色，此【杀】不可被响应。此【杀】结算完成后，若你赢且此【杀】造成过伤害，你令此【杀】不计入次数；若你没赢且此【杀】未造成伤害，你获得此【杀】。",
	twjianming: "剑鸣",
	twjianming_info: "锁定技，每回合每种花色限一次，当你使用或打出【杀】时，或你因拼点而失去牌时，你摸一张牌。",
	"#twyulong1": "三尺青锋，为君驭六龙，定九州！",
	"#twyulong2": "十年砺剑，当率千军之众，堪万夫之雄！",
	"#twjianming1": "弹剑作谱，鸣之铮铮。",
	"#twjianming2": "剑鸣凄凄，穿心刺骨。",
	"#xia_wangyue:die": "汉室中兴，不系于吾一人……",
};

export const characterTitle = {
	xia_wangyue: "驭龙在天",
};

export const characterIntro = {
	xia_wangyue: "王越，东汉末年游侠（生卒年不详），乃辽东燕山人士，擅使剑术， 三国时期史阿的师父，曹丕的师公，官职虎贲将军。在史书《典论》中略有记载。",
};

export const rank = "am";

export const rarity = "epic";
