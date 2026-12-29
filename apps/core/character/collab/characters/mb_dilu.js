import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	mb_dilu: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["mbjiguan", "mbyuetan"],
	},
};

export const skill = {
	//的卢
	mbyuetan: {
		group: "mbyuetan_recover",
		audio: 2,
		trigger: {
			global: "useCardToTargeted",
		},
		filter: function (event, player) {
			return get.is.damageCard(event.card, true) && get.distance(player, event.target) <= 1;
		},
		check: function (event, player) {
			return get.attitude(player, event.target) >= 0;
		},
		logTarget: "target",
		async cost(event, trigger, player) {
			const target = trigger.target;
			if (target == player) {
				event.result = await player
					.chooseBool(`###${get.prompt(event.skill, target)}###此牌结算结束后若其未受到伤害，你摸一张牌。`)
					.set("choice", true)
					.forResult();
			} else {
				event.result = await player
					.chooseCard("he", `###${get.prompt(event.skill, target)}###你可交给其一张牌且此牌结算结束后若其未受到伤害，你摸一张牌。`)
					.set("ai", card => {
						if (get.attitude(player, get.event().target) < 0) {
							return 0;
						}
						return 6 - get.value(card);
					})
					.set("target", target)
					.forResult();
			}
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
				cards,
			} = event;
			if (cards?.length) {
				await player.give(cards, target);
				await game.delay();
			}
			player
				.when({ global: "useCardAfter" })
				.filter(evt => evt.card == trigger.card)
				.step(async (event, trigger, player) => {
					if (!target.hasHistory("damage", evt => evt.card == trigger.card)) {
						await player.draw();
					}
				});
		},
		subSkill: {
			recover: {
				audio: "mbyuetan",
				trigger: {
					global: ["gainAfter"],
				},
				locked: false,
				forced: true,
				filter(event, player) {
					const evt = event.getl?.(player);
					const evtx = event.getParent();
					if (!evt?.cards2?.length || evtx?.name != "mbyuetan" || evt?.cards2[0] != evtx?.cards[0]) {
						return false;
					}
					return (
						player.isDamaged() &&
						(player
							.getAllHistory("lose", evt => {
								return evt.cards2?.length && evt.getParent().name == "gain" && evt.getParent(2).name == "mbyuetan";
							})
							.map(evt => evt.getParent())
							.indexOf(event) +
							1) %
							2 ==
							0
					);
				},
				async content(event, trigger, player) {
					await player.recover();
				},
			},
		},
	},
};

export const translate = {
	mb_dilu_prefix: "手杀",
	mb_dilu: "手杀的卢",
	mbyuetan: "跃檀",
	mbyuetan_info: "与你距离1以内的角色成为伤害牌的目标后，你可交给其一张牌，此牌结算结束后，若其未受到伤害，你摸一张牌。你每以此法失去两张牌，你回复1点体力。",
	"#mbyuetan1": "上跃九天之堑，下渡万仞之渊！",
	"#mbyuetan2": "让这一跃，震惊天地！",
	"#mb_dilu:die": "我果然，妨主了吗… ",
	"#mbjiguan_mb_dilu1": "凡间之马，怎能翱翔于天际战场？",
	"#mbjiguan_mb_dilu2": "全力启动，必为主公拿下胜利！",
};

export const characterTitle = {
	mb_dilu: "绝境飞虹",
};

export const characterIntro = {
	mb_dilu: "的卢，荆襄重氪顶配机甲，蜀汉颜值战力双天花板！自带阴间妨主BUG，历任机师必翻车，坠涧遇伏一条龙，无一幸免。全三国机甲榜常年霸榜，却轻易无人敢碰的随机彩蛋款。主打实力封神，全靠命硬；名声在外，有市无驾!",
};

export const rank = "b";

export const rarity = "rare";
