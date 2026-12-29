import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	//跟孙邵拼音字母相同了
	pangxi: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["mbxuye", "mbkuangxiang"],
	},
};

export const skill = {
	//庞羲
	mbxuye: {
		audio: 3,
		trigger: { global: "damageEnd" },
		filter(event, player) {
			return event.player.isMinHandcard() && event.player.isAlive();
		},
		usable: 1,
		logTarget: "player",
		check(event, player) {
			return get.attitude(player, event.player) > 0;
		},
		logAudio: index => "mbxuye" + (typeof index === "number" ? index : [1, 3].randomGet()) + ".mp3",
		async content(event, trigger, player) {
			const target = event.targets[0]; //兼容匡襄后续效果才这么写的
			const isMax = target.isMaxHandcard();
			await target.draw(2);
			//player.logSkill("mbxuye", [target], null, null, !isMax && target.isMaxHandcard() && target.countCards("ej") > 0 ? [1] : [get.rand(2, 3)]);
			if (!isMax && target.isMaxHandcard() && target.countCards("hej") > 0) {
				player.logSkill("mbxuye", target, null, null, [2]);
				const result = await player.choosePlayerCard(`蓄业：将${get.translation(target)}场上一张牌置于牌堆顶`, target, "hej", true).forResult();
				const card = result.cards[0];
				target.$throw(card, 1000);
				game.log(player, "将", card, "置于牌堆顶");
				await target.lose(card, ui.cardPile, "insert");
				game.updateRoundNumber();
			}
		},
		ai: { expose: 0.2 },
	},
	mbkuangxiang: {
		audio: 3,
		enable: "phaseUse",
		filter(event, player) {
			return game.hasPlayer(target => {
				return target != player && target.countCards("h") <= player.countCards("h");
			});
		},
		filterTarget(card, player, target) {
			return target != player && target.countCards("h") <= player.countCards("h");
		},
		usable: 1,
		logAudio: index => "mbkuangxiang" + [1, 3].randomGet() + ".mp3",
		async content(event, trigger, player) {
			const target = event.targets[0];
			player.addTempSkill("mbkuangxiang_effect", { player: "phaseUseBegin" });
			player.markAuto("mbkuangxiang_effect", [player, target]);
			await player.swapHandcards(target);
		},
		derivation: "mbxuye",
		//ai待补充
		ai: {
			order: 6,
			result: {
				target(player, target) {
					const hs1 = player.getCards("h"),
						hs2 = target.getCards("h");
					return get.value(hs1, player) - get.value(hs2, target);
				},
			},
		},
		group: ["mbkuangxiang_mark"],
		subSkill: {
			//给交换的牌上标记
			mark: {
				charlotte: true,
				trigger: { global: "loseAsyncBegin" },
				filter(event, player) {
					return event.getParent(2).name == "mbkuangxiang" && event.getParent(2).player == player;
				},
				silent: true,
				firstDo: true,
				async content(event, trigger, player) {
					//考虑场上出现复数个技能的情况
					game.broadcastAll(player => {
						lib.translate["mbkuangxiang_" + player.playerid] = "匡襄";
					}, player);
					trigger.set("gaintag", ["mbkuangxiang_" + player.playerid]);
				},
			},
			effect: {
				charlotte: true,
				onremove(player, skill) {
					game.filterPlayer(target => {
						return player.storage[skill].includes(target);
					}).forEach(target => target.removeGaintag("mbkuangxiang_" + player.playerid));
					delete player.storage[skill];
				},
				intro: { content: "players" },
				audio: "mbkuangxiang2.mp3",
				trigger: { global: ["loseAfter", "equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"] },
				getIndex(event, player) {
					return game
						.filterPlayer2(target => {
							if (!player.getStorage("mbkuangxiang_effect").includes(target)) {
								return false;
							}
							let evt = event.getl(target);
							if (!evt?.hs?.length) {
								return false;
							}
							if (event.name == "lose") {
								return Object.values(event.gaintag_map)
									.flat()
									.includes("mbkuangxiang_" + player.playerid);
							}
							return target.hasHistory("lose", evtx => {
								return (
									evtx.getParent() == event &&
									evtx.hs.length &&
									Object.values(evtx.gaintag_map)
										.flat()
										.includes("mbkuangxiang_" + player.playerid)
								);
							});
						})
						.sortBySeat();
				},
				check: () => true,
				prompt2: "你执行一次〖蓄业〗的效果：摸两张牌，然后若手牌数因此成为全场最多，你将场上的一张牌置于牌堆顶。",
				filter(event, player, triggername, target) {
					return !target.hasCard(card => card.hasGaintag("mbkuangxiang_" + player.playerid), "h");
				},
				async content(event, trigger, player) {
					var next = game.createEvent("mbkuangxiang_xuye");
					next.set("player", player);
					next.set("targets", [player]);
					next.setContent(lib.skill.mbxuye.content);
				},
			},
		},
	},
};

export const translate = {
	pangxi: "势庞羲",
	pangxi_prefix: "势",
	mbxuye: "蓄业",
	mbxuye_info: "每回合限一次，当全场手牌数最少的角色受到伤害后，你可以令其摸两张牌，然后若其手牌数因此成为全场最多，你将其区域里的一张牌置于牌堆顶。",
	mbkuangxiang: "匡襄",
	mbkuangxiang_info: `出牌阶段限一次，你可以与一名手牌数不大于你的其他角色交换手牌，且直到你的下个出牌阶段开始前，你或其失去所有因此获得的手牌后，你可以执行一次${get.poptip("mbxuye")}的效果（不受发动次数影响）。`,
	"#mbkuangxiang1": "吾与益州有通家之好，安忍其诸孙受害？",
	"#mbkuangxiang2": "伐鲁之事，吾可为君之助力。",
	"#mbkuangxiang3": "匡君辅政，丈夫之任也。",
	"#mbxuye1": "今世宜须兵位，且召汉昌賨民为兵。",
	"#mbxuye2": "募兵但为御敌，岂敢怀有贰心？",
	"#mbxuye3": "今天下扰乱，治下岂可无人？",
	"#pangxi:die": "吾救君诸子，广有匡襄，州牧安可疑我？",
};

export const characterTitle = {
	pangxi: "壁玉佐君",
};

export const characterIntro = {
	pangxi: "庞羲（生卒年不详），汉末三国时蜀地官吏。河南（治今河南洛阳）人。一生扎根蜀地，辅佐过刘焉、刘璋、刘备。初为议郎，与刘焉有通家之好。长平观之战后，南下益州，辅佐刘焉、刘璋父子。刘璋、张鲁反目时，出任巴郡太守，抵御张鲁，后改任巴西太守。建安十九年（214年），刘备定成都，任庞羲为左将军司马。建安二十四年（219年）秋，庞羲等人共劝刘备进位汉中王。",
};

export const rank = "b";

export const rarity = "rare";
