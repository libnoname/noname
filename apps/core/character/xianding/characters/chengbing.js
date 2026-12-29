import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	chengbing: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["dcjingzao", "dcenyu"],
	},
};

export const skill = {
	//程秉
	dcjingzao: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			if (3 + player.countMark("dcjingzao_add") - player.countMark("dcjingzao_ban") <= 0) {
				return false;
			}
			return game.hasPlayer(current => lib.skill.dcjingzao.filterTarget(null, player, current));
		},
		filterTarget(card, player, target) {
			return player !== target && !target.hasSkill("dcjingzao_temp");
		},
		async content(event, trigger, player) {
			const { target } = event;
			target.addTempSkill("dcjingzao_temp");
			const cards = get.cards(3 + player.countMark("dcjingzao_add") - player.countMark("dcjingzao_ban"), true);
			event.cards = cards;
			game.log(player, "亮出了", event.cards);
			event.videoId = lib.status.videoId++;
			game.broadcastAll(
				(player, target, id, cards) => {
					const str = `${get.translation(player)}对${target === game.me ? "你" : get.translation(target)}发动了【经造】`;
					const dialog = ui.create.dialog(str, cards);
					dialog.videoId = id;
				},
				player,
				target,
				event.videoId,
				event.cards
			);
			game.addVideo("showCards", player, [`${get.translation(player)}发动了【经造】`, get.cardsInfo(event.cards)]);
			await game.delay();
			const next = target.chooseToDiscard({
				position: "he",
				prompt: false,
				filterCard: card => {
					const names = _status.event.getParent().cards.map(card => card.name);
					return names.includes(get.name(card));
				},
				ai: card => {
					const target = _status.event.player;
					const player = _status.event.getParent().player;
					const att = get.attitude(target, player);
					const val = get.value(card);
					if (!lib.skill.dcjingzao.filter(null, player)) {
						if (att > 0) {
							return 0;
						}
						return 6 - val;
					}
					if (att > 0) {
						return 4 - val;
					}
					return 0;
				},
			});
			const update = (id, source) => {
				const dialog = get.idDialog(id);
				if (dialog) {
					const div = ui.create.div("", dialog.content, 1);
					const name = get.translation(source);
					div.innerHTML = `弃置一张满足条件的牌，然后${name}〖经造〗本回合亮出牌数+1；或点“取消”令${name}随机获得每种牌名的牌各一张，且〖经造〗本回合失效`;
					ui.update();
				}
			};
			if (target === game.me) {
				update(event.videoId, player);
			} else if (target.isOnline()) {
				target.send(update, event.videoId, player);
			}
			const result = await next.forResult();
			game.broadcastAll("closeDialog", event.videoId);
			if (result.bool) {
				player.addTempSkill("dcjingzao_add");
				player.addMark("dcjingzao_add", 1, false);
			} else {
				const cards2 = [];
				for (const card of cards.randomSort()) {
					if (!cards2.some(current => current.name === card.name)) {
						cards2.push(card);
					}
				}
				if (cards2.length) {
					await player.gain({ cards: cards2, animate: "gain2" });
				}
				player.addTempSkill("dcjingzao_ban");
				player.addMark("dcjingzao_ban", cards2.length, false);
			}
		},
		ai: {
			order: 7,
			result: {
				player: 1,
			},
		},
		subSkill: {
			add: { charlotte: true, onremove: true },
			ban: { charlotte: true, onremove: true },
			temp: { charlotte: true },
		},
	},
	dcenyu: {
		audio: 2,
		trigger: { target: "useCardToTargeted" },
		forced: true,
		filter(event, player) {
			return (
				event.player !== player &&
				game.hasPlayer2(current => {
					return current.hasHistory("useCard", evt => {
						return evt.card.name === event.card.name && evt !== event.getParent() && evt.targets && evt.targets.includes(player);
					});
				}) &&
				(event.card.name === "sha" || get.type(event.card) === "trick")
			);
		},
		async content(event, trigger, player) {
			trigger.getParent().excluded.add(player);
		},
		ai: {
			effect: {
				target(card, player, target) {
					if (player === target) {
						return;
					}
					if (
						game.hasPlayer2(current => {
							return current.hasHistory("useCard", evt => evt.card.name === card.name && evt.targets && evt.targets.includes(target));
						}) &&
						(card.name === "sha" || get.type(card) === "trick")
					) {
						return "zeroplayertarget";
					}
				},
			},
		},
	},
};

export const translate = {
	chengbing: "程秉",
	dcjingzao: "经造",
	dcjingzao_info: `出牌阶段每名角色限一次，你可以选择一名其他角色并展示牌堆顶三张牌，其选择一项：1.弃置一张牌名与这些牌的其中一张牌名相同的牌，然后你本回合发动此技能展示的牌数+1；2.令你随机获得这些牌中每种牌名的牌各一张，然后你本回合发动此技能展示的牌数-X（X为你获得的牌数）。`,
	dcenyu: "恩遇",
	dcenyu_info: "锁定技，当你成为其他角色使用【杀】或普通锦囊牌的目标后，若你本回合成为过此牌名的牌的目标，此牌对你无效。",
	"#dcjingzao1": "闭门绝韦编，造经教世人。",
	"#dcjingzao2": "著文成经，可教万世之人。",
	"#dcenyu1": "君以国士待我，我必国士报之。",
	"#dcenyu2": "吾本乡野腐儒，幸隆君之大恩。",
	"#chengbing:die": "著经未成，此憾事也……",
};

export const characterTitle = {
	chengbing: "通达五经",
};

export const characterIntro = {
	chengbing: "程秉（生卒年不详），字德枢，汝南南顿（今河南项城西）人。三国时期吴国官员、儒学家。起初跟随郑玄，后来北方荒乱而到交州避难，期间与刘熙考究五经大义，因此通绕五经。后来交趾太守士燮任命程秉为长史。吴大帝孙权听闻程秉的名声，于是以礼征召他，程秉到后，被任命为太子太傅。黄武四年（225年），孙权为太子孙登娶周瑜之女为妃，程秉以太常身份于吴郡迎候，孙权亲身上程秉的船，可见孙权对他的极为礼待。程秉又教诲孙登对婚后相处要尊重儒家礼教。后来因病在任职期间逝世。著有《周易摘》、《尚书驳》、《论语弼》，凡三万余言。",
};

export const rank = "am";

export const rarity = "rare";
