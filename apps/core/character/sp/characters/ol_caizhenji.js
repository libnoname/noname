import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_caizhenji: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["olkedi", "olcunze"],
	},
};

export const skill = {
	//OL蔡贞姬
	olkedi: {
		audio: 2,
		trigger: { player: "useCardAfter" },
		filter(event, player) {
			if (!player.hasHistory("lose", evtx => evtx?.hs?.length && (evtx.relatedEvent || evtx.getParent()) == event)) {
				return false;
			}
			return (
				player.getHistory(
					"useCard",
					evt => {
						return player.hasHistory("lose", evtx => evtx?.hs?.length && (evtx.relatedEvent || evtx.getParent()) == evt);
					},
					event
				).length <= 2
			);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2(event.skill),
					filterTarget: (card, player, target) => target.hasCards("he", card => target.canRecast(card)),
					ai(target) {
						const player = get.player();
						return get.attitude(player, target) * target.countCards("he");
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0],
				prompt = `柯笛：重铸一张牌`,
				result = await target
					.chooseCard({
						position: "he",
						prompt,
						filterCard: lib.filter.cardRecastable,
						ai(card) {
							const { suit, source, player } = get.event(),
								bool1 = get.suit(card) == suit && source.hasValueTarget(card),
								bool2 = get.attitude(player, source) > 0;
							if (bool1 == bool2) {
								return 20 - get.value(card);
							}
							return 7 - get.value(card);
						},
					})
					.set("suit", get.suit(trigger.card))
					.set("source", player)
					.forResult();
			if (result?.cards) {
				await target.recast(result.cards);
				const card = result.cards[0];
				if (player.hasUseTarget(card) || (get.info(card).notarget && lib.filter.cardEnabled(card, player))) {
					await player.chooseUseTarget({ card, addCount: false });
				}
			}
		},
	},
	olcunze: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill))
				.set("ai", target => {
					let att = get.attitude(get.player(), target);
					if (att > 0) {
						return att + 1;
					}
					if (att == 0) {
						return Math.random();
					}
					return att;
				})
				.forResult();
		},
		async content(event, trigger, player) {
			player.removeSkill(event.name + "_effect");
			const target = event.targets[0];
			player.addTempSkill(event.name + "_effect", { player: "dieAfter" });
			player.markAuto(event.name + "_effect", target);
		},
		subSkill: {
			effect: {
				audio: "olcunze",
				onremove: true,
				charlotte: true,
				mod: {
					playerEnabled(card, player, target) {
						if (get.name(card) == "tao" && player != target) {
							return false;
						}
					},
				},
				trigger: {
					global: "dying",
				},
				filter(event, player) {
					return player.getStorage("olcunze_effect").includes(event.player) && event.player.hp < 1;
				},
				forced: true,
				logTarget: "player",
				async content(event, trigger, player) {
					//player.unmarkAuto(event.name, [trigger.player]);
					player.removeSkill(event.name);
					await trigger.player.recoverTo(1);
				},
				marktext: "存",
				intro: {
					name: "存择",
					content: "$下次进入濒死时，你令其回复体力至1点且期间你不能对其他角色使用【桃】",
				},
			},
		},
	},
};

export const translate = {
	ol_caizhenji: "OL蔡贞姬",
	ol_caizhenji_prefix: "OL",
	olkedi: "柯笛",
	olkedi_info: "当你每回合前两次使用手牌结算后，你可令一名角色重铸一张牌。你可使用以此法重铸的牌直到你的下回合。",
	olkedi_append: "<li>不知道它怎么用的，先搁置，改成重铸之后直接能用一次",
	olcunze: "存择",
	olcunze_info: "结束阶段，你可选择一名角色。直到你下次发动此技能，其下次进入濒死时，回复至1体力。你于此期间不能对其他角色使用【桃】。",
	"#olkedi1": "至音一叠分十二，此来已去十二年。",
	"#olkedi2": "竹生云梦之南，鉴在柯亭之下。",
	"#olcunze1": "既离症孽，不可使受三冬之寒。",
	"#olcunze2": "手心手背，俱是为娘的至亲骨肉。",
	"#ol_caizhenji:die": "承儿，娘还能再看看你吗……",
};

export const characterTitle = {
	//ol_yangfeng: "忠勇半途", //暂无称号
	ol_caizhenji: "半翳春晖",
};

export const rank = "b";

export const rarity = "rare";
