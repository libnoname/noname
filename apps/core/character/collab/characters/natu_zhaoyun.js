import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	natu_zhaoyun: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["natulie", "natuheng"],
	},
};

export const skill = {
	//那兔
	natulie: {
		audio: 2,
		trigger: { player: "useCardAfter" },
		filter(event, player) {
			if (get.type(event.card) != "basic") {
				return false;
			}
			const num = Math.min(5, player.countHistory("useSkill", evt => evt.skill == "natulie") + 1);
			//手杀奇妙小巧思
			//return player.countCards("h") != num;
			return true;
		},
		prompt2(event, player) {
			const num = Math.min(5, player.countHistory("useSkill", evt => evt.skill == "natulie") + 1);
			return `将手牌调整至${num}，若你因此弃置了牌，你可对一名角色造成1点伤害`;
		},
		check(event, player) {
			const num = Math.min(5, player.countHistory("useSkill", evt => evt.skill == "natulie") + 1);
			return player.countCards("h") < num || (player.countCards("h") - num <= 2 && game.hasPlayer(current => get.damageEffect(current, player, player)));
		},
		async content(event, trigger, player) {
			const num = Math.min(
				5,
				player.countHistory("useSkill", evt => evt.skill == "natulie")
			);
			if (player.countCards("h") < num) {
				await player.drawTo(num);
			} else if (player.countCards("h") > num) {
				const result = await player.chooseToDiscard({ forced: true, position: "h", selectCard: player.countCards("h") - num }).forResult();
				if (result?.bool && result.cards?.length) {
					const result = await player
						.chooseTarget({
							prompt: "烈：你可对一名角色造成1点伤害",
							ai(target) {
								return get.damageEffect(target, get.player(), get.player());
							},
						})
						.forResult();
					if (result?.bool && result.targets?.length) {
						const target = result.targets[0];
						player.line(target);
						await target.damage();
					}
				}
			}
		},
	},
	natuheng: {
		audio: 2,
		enable: ["chooseToUse", "chooseToRespond"],
		locked: false,
		mod: {
			cardUsable(card) {
				if (card?.storage?.natuheng) {
					return Infinity;
				}
			},
		},
		filter(event, player) {
			if (player.hasSkill("natuheng_round")) {
				return false;
			}
			return (!player.hasCards("h", card => !get.is.damageCard(card)) && event.filterCard(get.autoViewAs({ name: "shan", isCard: true }, "unsure"), player, event)) || (!player.hasCards("h", card => get.is.damageCard(card)) && event.filterCard(get.autoViewAs({ name: "sha", isCard: true, storage: { natuheng: true } }, "unsure"), player, event));
		},
		chooseButton: {
			dialog(event, player) {
				const list = get.inpileVCardList(info => {
					if (!["sha", "shan"].includes(info[2])) {
						return false;
					}
					if (info[2] == "sha" && player.hasCards("h", card => get.is.damageCard(card))) {
						return false;
					}
					if (info[2] == "shan" && player.hasCards("h", card => !get.is.damageCard(card))) {
						return false;
					}
					return event.filterCard(
						get.autoViewAs(
							{
								name: info[2],
								nature: info[3],
								storage: { natuheng: true },
							},
							"unsure"
						),
						player,
						event
					);
				});
				return ui.create.dialog("恒", [list, "vcard"]);
			},
			filter(button, player) {
				return _status.event.getParent().filterCard(
					{
						name: button.link[2],
						storage: { natuheng: true },
					},
					player,
					_status.event.getParent()
				);
			},
			check(button) {
				if (_status.event.getParent().type != "phase") {
					return 1;
				}
				const player = get.player();
				return player.getUseValue({
					name: button.link[2],
					nature: button.link[3],
					storage: { natuheng: true },
				});
			},
			backup(links, player) {
				return {
					audio: "natuheng",
					filterCard: () => false,
					selectCard: -1,
					popname: true,
					viewAs: {
						name: links[0][2],
						nature: links[0][3],
						storage: { natuheng: true },
					},
					log: false,
					async precontent(event, trigger, player) {
						player.logSkill("natuheng");
						event.getParent().addCount = false;
						player.addTempSkill("natuheng_round", "roundStart");
					},
				};
			},
			prompt(links, player) {
				return "视为使用一张" + (get.translation(links[0][3]) || "") + get.translation(links[0][2]);
			},
		},
		hiddenCard(player, name) {
			if (!lib.inpile.includes(name) || player.hasSkill("natuheng_round")) {
				return false;
			}
			return (name == "shan" && !player.hasCards("h", card => !get.is.damageCard(card))) || (name == "sha" && !player.hasCards("h", card => get.is.damageCard(card)));
		},
		subSkill: {
			round: { charlotte: true, mark: true, intro: { content: "本轮已使用" } },
			backup: {},
		},
		ai: {
			respondSha: true,
			respondShan: true,
			skillTagFilter(player, tag) {
				const name = tag == "respondSha" ? "sha" : "shan";
				return get.info("natuheng").hiddenCard(player, name);
			},
			order: 1,
			result: {
				player: 1,
			},
		},
	},
};

export const translate = {
	natu_zhaoyun: "那兔赵云",
	natu_zhaoyun_prefix: "那兔",
	natulie: "烈",
	natulie_info: "你使用基本牌后，你可将手牌数调整至X张（X为本回合本技能发动次数+1且至多为5），若你因此弃置了牌，你可对一名角色造成1点伤害。",
	natuheng: "恒",
	natuheng_info: "每轮限一次，若你的手牌中没有：1.非伤害牌，你可视为使用或打出一张【闪】；2.伤害牌，你可视为使用或打出一张无次数限制的任意【杀】。",
	"#natulie1": "奉劝亲们一句，还是闪开点好。",
	"#natulie2": "想打败我，亲们还是一起上吧。",
	"#natuheng1": "一生为了汉室，一心为了主公。",
	"#natuheng2": "纵有千难万险，这颗心也不会变！",
	"#natu_zhaoyun:die": "身后的亲们，为了汉室继续冲啊！",
};

export const characterTitle = {
	natu_zhaoyun: "长坂救主",
};

export const characterIntro = {
	natu_zhaoyun: "白马银枪，一身是胆，赵云兔是蜀兔家最靠谱的王牌。那年长坂坡上，赵云兔拎着本命长枪开启孤勇单刷模式。七次疯狂贴脸输出，最终完成极限护镖。一生执着于割草，物理超度刺猬家无数高手。他用极致的烈，捍卫了蜀兔家的威严！",
};

export const rank = "a";

export const rarity = "legend";
