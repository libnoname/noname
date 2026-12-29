import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	mp_xiangxiu: {
		sex: "male",
		group: "jin",
		hp: 3,
		skills: ["mpmiaoxi", "mpsijiu"],
		doubleGroup: ["wei", "jin"],
	},
};

export const skill = {
	//向秀
	mpmiaoxi: {
		audio: 2,
		enable: "phaseUse",
		usable(skill, player) {
			return 1 + (player.hasSkill(skill + "_rewrite", null, null, false) ? 1 : 0);
		},
		filterCard: true,
		position: "h",
		filterTarget(card, player, target) {
			return target.countCards("h") && target != player;
		},
		discard: false,
		lose: false,
		delay: false,
		async content(event, trigger, player) {
			const target = event.target;
			const carda = event.cards[0];
			const result = await player.choosePlayerCard(target, "h", true).forResult();
			if (result.bool) {
				const cardb = result.cards[0];
				player.$throw(carda);
				target.$throw(cardb);
				game.log(player, "展示了", player, "的", carda, "和", target, "的", cardb);
				await player.showCards([carda, cardb], get.translation(player) + "发动了【妙析】");
				if (get.color(carda) == get.color(cardb)) {
					await player.gain(cardb, "gain2");
				}
				if (get.suit(carda) == get.suit(cardb)) {
					await target.loseHp();
				}
				if (get.number(carda) == get.number(cardb) && !player.hasSkill("mpmiaoxi_rewrite", null, null, false)) {
					player.addTempSkill("mpmiaoxi_rewrite");
				}
			}
		},
		ai: {
			order: 5,
			result: {
				target: -1,
			},
		},
		subSkill: { rewrite: { charlotte: true } },
	},
	mpsijiu: {
		audio: 2,
		trigger: {
			player: "phaseEnd",
		},
		filter(event, player) {
			return game.hasPlayer(current => {
				if (current == player) {
					return false;
				}
				return (
					current.getHistory("lose", evt => {
						let evtx = evt.getParent();
						if (!evtx.getg) {
							return false;
						}
						var cards = evtx.getg(player);
						if (!cards.length) {
							return false;
						}
						var cards2 = evt.cards2;
						for (var card of cards2) {
							if (cards.includes(card)) {
								return true;
							}
						}
						return false;
					}).length > 0
				);
			});
		},
		frequent: true,
		async content(event, trigger, player) {
			await player.draw();
			const result = await player
				.chooseTarget("是否观看一名角色的手牌？", function (card, player, target) {
					return target != player && target.countCards("h");
				})
				.set("ai", target => {
					return 11 - get.attitude(get.player(), target);
				})
				.forResult();
			if (result.bool) {
				const target = result.targets[0];
				await player.viewHandcards(target);
			}
		},
	},
};

export const translate = {
	mp_xiangxiu: "向秀",
	mpmiaoxi: "妙析",
	mpmiaoxi_info: `出牌阶段限一次，你可以同时展示你和一名其他角色的一张手牌，若这两张牌：颜色相同，获得对方的展示牌；花色相同，令其失去1点体力；点数相同，本回合此技能发动次数+1，然后此项本回合失效。`,
	mpsijiu: "思旧",
	mpsijiu_info: "回合结束时，若你本回合获得过其他角色的牌，你可以摸一张牌并观看一名角色的手牌。",
	"#mpmiaoxi1": "物各自造而无所待焉，此天地之正也。",
	"#mpmiaoxi2": "天性所受，各有本分，不可逃，亦不可加。",
	"#mpsijiu1": "悼嵇生之永辞兮，顾日影而弹琴。",
	"#mpsijiu2": "托运遇于领会兮，寄余命于寸阴。",
	"#mp_xiangxiu:die": "无为民自化，丧我与物齐。",
};

export const characterTitle = {
	mp_xiangxiu: "出尘窥冥",
};

export const rank = "bp";

export const rarity = "rare";
