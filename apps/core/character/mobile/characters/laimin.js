import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	laimin: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["laishou", "luanqun"],
	},
};

export const skill = {
	//来敏
	laishou: {
		audio: 3,
		trigger: { player: ["damageBegin4", "phaseZhunbeiBegin"] },
		filter(event, player) {
			var num = 9;
			if (event.name == "damage") {
				return event.num >= player.getHp() && player.maxHp < num;
			}
			return player.maxHp >= num;
		},
		forced: true,
		logAudio(event, player) {
			if (event.name == "damage") {
				return 2;
			}
			return "laishou3.mp3";
		},
		async content(event, trigger, player) {
			if (trigger.name == "damage") {
				await player.gainMaxHp(trigger.num);
				trigger.cancel();
			} else {
				await player.die();
			}
		},
	},
	luanqun: {
		audio: 2,
		enable: "phaseUse",
		manualConfirm: true,
		filter(event, player) {
			return player.countCards("h");
		},
		usable: 1,
		async contentBefore(event, trigger, player) {
			player.line(game.filterPlayer(current => current.countCards("h")));
		},
		async content(event, trigger, player) {
			const targets = game.filterPlayer(current => current.countCards("h")).sortBySeat();
			const next = player
				.chooseCardOL(targets, "乱群：请选择要展示的牌", true)
				.set("ai", function (card) {
					return -get.value(card);
				})
				.set("source", player);
			next.aiCard = function (target) {
				var hs = target.getCards("h");
				return { bool: true, cards: [hs.randomGet()] };
			};
			next._args.remove("glow_result");
			const result = await next.forResult();
			const cards = result.map(i => i.cards[0]);
			await player
				.showCards(cards, get.translation(player) + "发动了【乱群】")
				.set("customButton", button => {
					const target = get.owner(button.link);
					if (target) {
						button.node.gaintag.innerHTML = target.getName();
					}
				})
				.set("delay_time", 4)
				.set("multipleShow", true);
			const card = cards[targets.indexOf(player)];
			const cardx = cards.filter(cardy => cardy != card && get.color(cardy, targets[cards.indexOf(cardy)]) == get.color(card, player));
			if (cardx.length) {
				const num = get.mode() == "identity" ? 4 : 2;
				const result = await player
					.chooseButton(["乱群：是否获得其中至多" + get.cnNumber(num) + "张牌", cardx])
					.set("forceAuto", true)
					.set("ai", function (button) {
						var cards = _status.event.list[0];
						var targets = _status.event.list[1];
						var player = _status.event.player;
						if (get.attitude(player, targets[cards.indexOf(button.link)]) > 0) {
							return 0;
						}
						return get.value(button.link, player);
					})
					.set("selectButton", [1, num])
					.set("list", [cards, targets])
					.forResult();
				if (result?.links?.length) {
					await player.gain(result.links, "give");
				}
			}
			const targetsx = targets.filter(target => get.color(cards[targets.indexOf(target)], target) != get.color(card, player));
			if (targetsx.length) {
				player.line(targetsx);
				targetsx.forEach(target => {
					target.addTempSkill("luanqun_effect", { player: "phaseUseAfter" });
					target.markAuto("luanqun_effect", [player]);
					target.addTempSkill("luanqun_directHit", { player: "phaseEnd" });
					target.markAuto("luanqun_directHit", [player]);
				});
			}
		},
		ai: {
			order: 9,
			result: {
				player(player, target) {
					if (player.hasSkill("laishou")) {
						return 1;
					}
					return player.hp >= 2 ? 1 : 0;
				},
			},
		},
		subSkill: {
			effect: {
				charlotte: true,
				onremove: true,
				mod: {
					playerEnabled(card, player, target) {
						if (!player.isPhaseUsing()) {
							return;
						}
						if (card.name == "sha" && !player.getStorage("luanqun_effect").includes(target)) {
							return false;
						}
					},
				},
				trigger: { player: "useCard1" },
				filter(event, player) {
					return player.isPhaseUsing() && event.card.name == "sha";
				},
				firstDo: true,
				forced: true,
				async content(event, trigger, player) {
					player.removeSkill("luanqun_effect");
				},
			},
			directHit: {
				charlotte: true,
				onremove: true,
				intro: { content: "出牌阶段第一张【杀】只能指定$为目标，且其不可响应你回合内使用的【杀】" },
				trigger: { player: "useCardToPlayered" },
				filter(event, player) {
					return (
						player === _status.currentPhase &&
						event.card.name == "sha" &&
						player.getStorage("luanqun_directHit").some(tar => {
							return event.targets.includes(tar);
						})
					);
				},
				forced: true,
				logTarget(event, player) {
					return player.getStorage("luanqun_directHit");
				},
				async content(event, trigger, player) {
					trigger.directHit.addArray(player.getStorage("luanqun_directHit"));
				},
				ai: {
					directHit_ai: true,
					skillTagFilter(player, tag, arg) {
						if (tag === "directHit_ai") {
							return player.getStorage("luanqun_directHit").includes(arg.target);
						}
					},
				},
			},
		},
	},
};

export const translate = {
	laimin: "来敏",
	laishou: "来寿",
	laishou_info: "锁定技。①当你受到伤害值大于等于你的体力值的伤害时，若你的体力上限小于9，你防止此伤害并增加等量体力上限。②准备阶段，若你的体力上限不小于9，你死亡。",
	luanqun: "乱群",
	luanqun_info: "出牌阶段限一次，若你有手牌，则你可以令所有有手牌的角色同时展示一张手牌，然后你可以获得其中至多两张与你展示的牌颜色相同的展示牌，所有本次展示牌颜色与你展示的牌颜色不同的角色的下个出牌阶段使用的第一张【杀】只能对你使用，且你无法响应其于回合内使用的【杀】。",
	luanqun_info_identity: "出牌阶段限一次，若你有手牌，则你可以令所有有手牌的角色同时展示一张手牌，然后你可以获得其中至多四张与你展示的牌颜色相同的展示牌，所有本次展示牌颜色与你展示的牌颜色不同的角色的下个出牌阶段使用的第一张【杀】只能对你使用，且你无法响应其于回合内使用的【杀】。",
	"#laishou1": "黄耇鲐背，谓之永年。",
	"#laishou2": "养怡和之福，得乔松之寿。",
	"#laishou3": "福寿将终，竟未得期颐！",
	"#luanqun1": "年过杖朝，自是从心所欲，何来逾矩之理？",
	"#luanqun2": "位居执慎，博涉多闻，更应秉性而论！",
	"#laimin:die": "狂嚣之言，一言十过啊……",
};

export const characterTitle = {
	laimin: "悖骴乱群",
};

export const characterIntro = {
	laimin: "来敏（165年—261年），字敬达，义阳新野人，东汉太中大夫来歙之后，司空来艳之子，三国时期蜀汉官员。东汉末年，逢董卓之乱，来敏跟随姐夫黄琬到荆州避难，黄琬是刘璋祖母的侄子，来敏又与姐姐来氏入蜀，被刘璋引为宾客。来敏喜欢读书，尤其喜欢《左氏春秋》。刘备平定益州后，以来敏为典学校尉，后立太子，来敏为家令。刘禅继位后，任命来敏为虎贲中郎将，诸葛亮驻汉中，请来敏为军祭酒、辅军将军。却因其口出狂言而被罢官，诸葛亮死后，来敏历任大长秋、光禄大夫、执慎将军等职，期间多次因说错话而被免官，蜀汉景耀年间，来敏去世，时年九十七岁。",
};

export const rank = "bm";

export const rarity = "junk";
