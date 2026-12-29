import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zhugejing: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["dcyanzuo", "dczuyin", "dcpijian"],
		names: "诸葛|京",
		clans: ["琅琊诸葛氏"],
	},
};

export const skill = {
	//诸葛京
	dcyanzuo: {
		audio: 2,
		enable: "phaseUse",
		usable(skill, player) {
			return 1 + player.countMark("dcyanzuo_add");
		},
		filter(event, player) {
			return player.countCards("he");
		},
		filterCard: true,
		check(card) {
			const player = _status.event.player;
			const val = ["trick", "basic"].includes(get.type(card, player)) ? player.getUseValue(card) : 0;
			let now = 0;
			player.getExpansions("dcyanzuo").forEach(i => {
				if (!["trick", "basic"].includes(get.type(i))) {
					return;
				}
				now = Math.max(now, player.getUseValue(i));
			});
			if (val > now) {
				return val + 3;
			}
			if (now <= 0) {
				return val;
			}
			return now * 2 - get.value(card);
		},
		position: "he",
		lose: false,
		discard: false,
		async content(event, trigger, player) {
			const next = player.addToExpansion(event.cards, player, "give");
			next.gaintag.add("dcyanzuo");
			await next;
			const cards = player.getExpansions("dcyanzuo").filter(i => ["trick", "basic"].includes(get.type(i)));
			if (!cards.length) {
				return;
			}
			const result = await player
				.chooseButton(["是否视为使用其中一张牌？", cards])
				.set("filterButton", button => {
					const player = _status.event.player;
					const card = {
						name: get.name(button.link),
						suit: get.suit(button.link),
						// nature: get.nature(button.link),
						nature: button.link.nature,
						isCard: true,
					};
					return player.hasUseTarget(card);
				})
				.set("ai", button => {
					const player = _status.event.player;
					const card = {
						name: get.name(button.link),
						suit: get.suit(button.link),
						nature: get.nature(button.link),
						isCard: true,
					};
					return player.getUseValue(card);
				})
				.forResult();
			if (result.bool) {
				const card = {
					name: get.name(result.links[0]),
					suit: get.suit(result.links[0]),
					nature: get.nature(result.links[0]),
					isCard: true,
				};
				await player.chooseUseTarget(card, true, false);
			}
		},
		ai: {
			order: 9,
			result: {
				player: 1,
			},
		},
		onremove(player, skill) {
			player.removeSkill(`${skill}_add`, false);
			const cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile(cards);
			}
		},
		intro: {
			markcount: "expansion",
			content: "expansion",
			mark(dialog, storage, player) {
				const marks = player.countMark("dcyanzuo_add");
				if (marks > 0) {
					dialog.addText(`〖研作〗发动次数+${marks}`);
				}
				const cards = player.getExpansions("dcyanzuo");
				if (cards.length) {
					dialog.addSmall(cards);
				}
			},
		},
		subSkill: {
			add: {
				charlotte: true,
				onremove: true,
			},
		},
	},
	dczuyin: {
		audio: 2,
		forced: true,
		trigger: {
			target: "useCardToTargeted",
		},
		filter(event, player) {
			if (event.player === player) {
				return false;
			}
			return event.card.name === "sha" || get.type(event.card) === "trick";
		},
		async content(event, trigger, player) {
			const cards = player.getExpansions("dcyanzuo");
			if (cards.some(card => card.name === trigger.card.name)) {
				trigger.getParent().all_excluded = true;
				const discards = cards.filter(card => card.name === trigger.card.name);
				if (discards.length) {
					await player.loseToDiscardpile(discards);
				}
			} else {
				if (player.countMark("dcyanzuo_add") < 2 && player.hasSkill("dcyanzuo", null, null, false)) {
					player.addSkill("dcyanzuo_add");
					player.addMark("dcyanzuo_add", 1, false);
				}
				const card = get.cardPile(card => card.name === trigger.card.name);
				if (card) {
					const next = player.addToExpansion(card, "gain2");
					next.gaintag.add("dcyanzuo");
					await next;
				}
			}
		},
	},
	dcpijian: {
		audio: 2,
		trigger: {
			player: "phaseEnd",
		},
		filter(event, player) {
			return player.getExpansions("dcyanzuo").length >= game.countPlayer();
		},
		locked: true,
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), true)
				.set("ai", target => {
					const player = _status.event.player;
					return get.damageEffect(target, player, player);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			await player.loseToDiscardpile(player.getExpansions("dcyanzuo"));
			const target = event.targets[0];
			await target.damage(2);
		},
		ai: {
			combo: "dcyanzuo",
		},
	},
};

export const translate = {
	zhugejing: "诸葛京",
	dcyanzuo: "研作",
	dcyanzuo_info: "出牌阶段限一次，你可以将一张牌置于武将牌上，然后视为使用一张“研作”中包含的基本牌或普通锦囊牌。",
	dczuyin: "祖荫",
	dczuyin_info: `锁定技，你成为其他角色使用【杀】或普通锦囊牌的目标后，若你有与此牌同名的“研作”牌，令此牌无效并弃置所有同名“研作”牌；否则令${get.poptip("dcyanzuo")}发动次数+1（至多为3），然后从牌堆或弃牌堆中将一张同名牌作为“研作”牌置于武将牌上。`,
	dcpijian: "辟剑",
	dcpijian_info: "锁定技，结束阶段，若你的“研作”牌数不小于存活人数，你弃置这些牌，对一名角色造成2点伤害。",
	"#dcyanzuo1": "提笔欲续出师表，何日重登蜀道？",
	"#dcyanzuo2": "我族以诗书传家，苑中未绝琅琅。",
	"#dczuyin1": "蒙先祖之佑，未觉春秋之寒。",
	"#dczuyin2": "我本孺子，幸得父祖遮风挡雨。",
	"#dcpijian1": "神思凝慧剑，当悬宵小之颈。",
	"#dcpijian2": "仗剑凌天下，汝忘武侯否！",
	"#zhugejing:die": "子孙不肖，徒遗泪胡尘。",
};

export const characterTitle = {
	zhugejing: "武侯遗秀",
};

export const characterIntro = {
	zhugejing: "诸葛京（生卒年不详），字行宗；三国名臣诸葛亮之孙，诸葛瞻次子。诸葛瞻与诸葛京之兄诸葛尚在绵竹抗击魏军战死后，与诸葛亮有直系血缘关系的仅存诸葛京一脉。蜀汉灭亡之后，他与诸葛攀之子诸葛显于咸熙元年（264年）内移河东，初任郿县令，后任江州刺史。",
};

export const rank = "c";

export const rarity = "junk";
