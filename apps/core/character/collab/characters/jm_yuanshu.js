import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jm_yuanshu: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["mbjimi", "mbmaodie"],
	},
};

export const skill = {
	//哈基术
	mbjimi: {
		audio: 4,
		forced: true,
		trigger: {
			global: "phaseBefore",
			player: "enterGame",
		},
		filter(event, player) {
			return event.name != "phase" || game.phaseNumber == 0;
		},
		logTarget: () => game.players,
		logAudio: () => 2,
		async content(event, trigger, player) {
			const { targets } = event;
			const map = new Map();
			targets.forEach(target =>
				map.set(
					target,
					target.getCards("h", card => !["tao", "jiu"].includes(get.name(card)))
				)
			);
			await game.loseAsync({ lose_list: Array.from(map.entries()) }).setContent("chooseToCompareLose");
			await game.doAsyncInOrder(
				targets.sortBySeat(game.findPlayer(i => i.getSeatNum() == 1)),
				async target => {
					const cards = [];
					const list = [[], []];
					const hs = map.get(target);
					while (cards.length < hs.length) {
						const card = get.cardPile(card => ["tao", "jiu"].includes(get.name(card)) && !cards.includes(card));
						if (card) {
							cards.push(card);
							if (get.position(card) == "c") {
								list[0].push(hs[list[0].length]);
								list[1].push(card);
							}
						} else {
							break;
						}
					}
					if (list[0].length) {
						await game.cardsGotoPile(list[0], (event, card) => event.list[1][event.list[0].indexOf(card)]).set("list", list);
					}
					if (cards.length) {
						target._start_cards = target.getCards("h").concat(cards);
						return target.gain(cards, "draw").set("delay", false);
					}
				},
				() => false
			);
		},
		group: "mbjimi_gain",
		subSkill: {
			gain: {
				audio: ["mbjimi3.mp3", "mbjimi4.mp3"],
				forced: true,
				trigger: {
					global: ["loseAfter", "loseAsyncAfter", "cardsDiscardAfter", "equipAfter"],
				},
				filter(event, player) {
					if (event.name == "cardsDiscard") {
						const evt = event.getParent();
						if ((evt.relatedEvent || evt.getParent()).name == "useCard") {
							return false;
						}
					}
					return event.getd?.().some(card => ["tao", "jiu"].includes(get.name(card)));
				},
				async content(event, trigger, player) {
					const num = get.discarded().filter(card => ["tao", "jiu"].includes(get.name(card))).length;
					const card = get.cardPile(card => get.is.damageCard(card) && get.cardNameLength(card) == num);
					if (card) {
						await player.gain(card, "gain2");
					} else {
						player.chat("哈基米哦南北路多");
					}
				},
			},
		},
	},
	mbmaodie: {
		audio: 4,
		forced: true,
		trigger: { player: "useCardAfter" },
		filter(event, player) {
			if (player.hasHistory("sourceDamage", evt => evt.card == event.card)) {
				return true;
			}
			return player.countMark(`mbmaodie_used`) < 2 && get.info("mbmaodie").getCards(player, event.targets || []).length > 0;
		},
		getCards(player, targets) {
			return targets.flatMap(target => (target._start_cards || []).filter(card => "cdhej".includes(get.position(card)) && get.owner(card) !== player));
		},
		logAudio: (event, player) => (player.hasHistory("sourceDamage", evt => evt.card == event.card) ? 2 : ["mbmaodie3.mp3", "mbmaodie4.mp3"]),
		async content(event, trigger, player) {
			if (player.hasHistory("sourceDamage", evt => evt.card == trigger.card)) {
				player.addTempSkill(`${event.name}_limit`);
				player.setStorage(`${event.name}_limit`, get.cardNameLength(trigger.card), true);
			} else {
				player.addTempSkill(`${event.name}_used`);
				player.addMark(`${event.name}_used`, 1, false);
				const card = get.info(event.name).getCards(player, trigger.targets).randomGet();
				if (card) {
					let animate = ["gain2"];
					if (get.owner(card)) {
						animate = [get.owner(card), "giveAuto"];
					}
					await player.gain(card, ...animate);
					return;
				}
			}
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
			},
			limit: {
				charlotte: true,
				onremove: true,
				silent: true,
				trigger: { player: "useCard1" },
				filter(event, player) {
					return get.is.damageCard(event.card);
				},
				async content(event, trigger, player) {
					player.removeSkill(event.name);
				},
				mod: {
					cardEnabled(card, player) {
						const storage = player.storage.mbmaodie_limit;
						if (!storage || typeof storage != "number" || !get.is.damageCard(card)) {
							return;
						}
						return get.cardNameLength(card) > storage;
					},
				},
				intro: {
					markcount: storage => storage,
					content: "下一次使用的伤害牌字数需大于#",
				},
			},
		},
	},
};

export const translate = {
	jm_yuanshu: "集蜜袁术",
	jm_yuanshu_prefix: "集蜜",
	mbjimi: "集蜜",
	mbjimi_info: "锁定技，游戏开始时，所有角色将所有手牌替换为等量张【桃】或【酒】。当有【桃】或【酒】不因使用进入弃牌堆后，你获得一张字数为X的伤害牌(X为本回合【桃】、【酒】进入弃牌堆的张数)。",
	mbmaodie: "冒迭",
	mbmaodie_info: "锁定技，你使用牌后，若造成伤害，你本回合下一次使用的伤害牌需大于此牌字数；每回合限两次，若未造成伤害，你获得一张目标角色的初始手牌。",
	"#mbjimi1": "归附于朕之人，都有蜜吃！",
	"#mbjimi2": "上等之蜜，当配南北绿豆，岂可草草食之？",
	"#mbjimi3": "啊，此蜜甚是甘甜，让朕精力无限呐！",
	"#mbjimi4": "不汲天下之蜜，何显朕天子之威！",
	"#mbmaodie1": "哈！朕，要闹得天翻地覆！",
	"#mbmaodie2": "敢抢朕的蜜？朕看你是不想活了！",
	"#mbmaodie3": "按理来说，汝这个级别，还无权对朕哈气。",
	"#mbmaodie4": "朕未到耄耋之年，又怎会冒跌行事？",
	"#jm_yuanshu:die": "朕集的蜜哪里去了？",
};

export const characterTitle = {
	jm_yuanshu: "基米",
};

export const characterIntro = {
	jm_yuanshu: "集蜜袁术，淮南纯血干饭哈基米，乱世顶级馋蜜显眼包。出身四世三公豪华配置，手握玉玺王炸底牌，却偏把争霸剧本变成了《败家一百零一式》。打仗？不存在的！正经军阀谁随身带蜜罐啊喂！最终众叛亲离、家底败光，还不忘捶床大叫: “蜜呢！我的蜜呢！”主打一个人菜瘦还大，死了都要甜。",
};

export const rank = "bp";

export const rarity = "rare";
