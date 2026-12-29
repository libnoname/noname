import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_cuiyan: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["olshutong", "olzhijie"],
	},
};

export const skill = {
	//崔琰
	olshutong: {
		audio: 2,
		forced: true,
		trigger: { player: "useCardToPlayered" },
		filter(event, player) {
			return event.isFirstTarget;
		},
		logTarget: "targets",
		async content(event, trigger, player) {
			const { targets } = event;
			const suit = get.suit(trigger.card);
			[player].concat(targets.sortBySeat()).forEach(target => {
				target.addTempSkill(`${event.name}_debuff`);
				target.markAuto(`${event.name}_debuff`, suit);
			});
			if (targets.every(target => target.getHp() == player.getHp())) {
				await player.draw();
			}
		},
		subSkill: {
			debuff: {
				charlotte: true,
				onremove: true,
				silent: true,
				trigger: { player: "useCard1" },
				async content(event, trigger, player) {
					player.removeSkill(event.name);
				},
				intro: {
					content: "使用的下张牌花色不能为：$",
				},
				mod: {
					cardEnabled(card, player) {
						if (player.getStorage("olshutong_debuff").includes(get.suit(card))) {
							return false;
						}
					},
					cardSavable(card, player) {
						if (player.getStorage("olshutong_debuff").includes(get.suit(card))) {
							return false;
						}
					},
				},
			},
		},
	},
	olzhijie: {
		audio: 2,
		trigger: { global: "phaseEnd" },
		filter(event, player) {
			return (player.hasHistory("useCard") || player.hasHistory("respond")) && game.hasGlobalHistory("useCard", evt => evt.targets.includes(player)) && game.hasPlayer(target => player.inRange(target));
		},
		locked: true,
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(`###${get.translation(event.skill)}###${get.skillInfoTranslation(event.skill, player)}`, true, (card, player, target) => {
					return player.inRange(target);
				})
				.set("ai", target => get.damageEffect(target, get.player(), get.player()))
				.forResult();
		},
		async content(event, trigger, player) {
			const { targets } = event;
			await targets[0].damage();
		},
	},
};

export const translate = {
	ol_cuiyan: "OL崔琰",
	ol_cuiyan_prefix: "OL",
	olshutong: "束统",
	olshutong_info: "锁定技，你使用一张牌指定目标后，本回合你与目标角色使用的下一张牌不能为此花色。若目标角色均与你体力值相同，你摸一张牌。",
	olzhijie: "直节",
	olzhijie_info: "锁定技，每回合结束时，若你此回合使用或打出过牌，且你成为过牌的目标，你对攻击范围内的一名角色造成1点伤害。",
	"#olshutong1": "宜循春秋之义，秉承正统。",
	"#olshutong2": "整束古仁人之礼，统饬今世。",
	"#olzhijie1": "今邦国殄瘁，唯世子慎以行正。",
	"#olzhijie2": "校计甲兵，不问风俗，真大负众望！",
	"#ol_cuiyan:die": "时乎时乎，会当有变时……",
};

export const characterTitle = {
	ol_cuiyan: "时乎时乎",
};

export const rank = "a";

export const rarity = "epic";
