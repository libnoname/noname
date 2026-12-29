import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	o_sunquan: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["mbshizhong", "mbcaowei"],
	},
};

export const skill = {
	//OP孙权
	mbshizhong: {
		audio: 3,
		logAudio: () => 2,
		trigger: { player: ["phaseJieshuBegin", "phaseZhunbeiBegin"] },
		filter(event, player) {
			return event.name === "phaseJieshu" || player.hasCard(card => card.hasGaintag("mbshizhong"), "h");
		},
		forced: true,
		async content(event, trigger, player) {
			if (trigger.name === "phaseJieshu") {
				await player.draw();
				const hs = player.getCards("h");
				if (hs.length > 0) {
					player.addGaintag(hs, event.name);
					player.storage[event.name] = hs.length;
					player.markSkill(event.name);
					player.addTip(event.name, `${get.translation(event.name)} ${hs.length}张`);
					await player.showCards(hs, `${get.translation(player)}发动了【${get.translation(event.name)}】`);
				}
			} else {
				const num = player.countCards("h", card => card.hasGaintag(event.name));
				await player.draw(num);
				const goon = typeof player.storage[event.name] === "number" && num === player.storage[event.name];
				player.unmarkSkill(event.name);
				if (goon) {
					player.addTempSkill(`${event.name}_oht`); //One hundred thousand
				}
			}
		},
		intro: {
			content: "上一次因此展示了#张牌",
			onunmark(storage, player, skill) {
				lib.skill[skill].onremove(player, skill);
			},
		},
		onremove(player, skill) {
			player.removeTip(skill);
			delete player.storage[skill];
		},
		subSkill: {
			oht: {
				charlotte: true,
				mark: true,
				intro: { content: "十万！十万！十万！" },
				audio: "mbshizhong3.mp3",
				trigger: { source: "damageBegin1" },
				forced: true,
				async content(event, trigger, player) {
					trigger.num = 114514; //十万有余（确信）
				},
			},
		},
	},
	mbcaowei: {
		audio: 2,
		trigger: { player: "damageEnd" },
		filter(event, player) {
			const types = player
				.getCards("he")
				.map(i => get.type2(i))
				.unique();
			return types.some(type => {
				const cards = player.getCards("he", card => get.type2(card) === type);
				return cards.every(card => player.canRecast(card));
			});
		},
		forced: true,
		async content(event, trigger, player) {
			let types = player
				.getCards("he")
				.map(i => get.type2(i))
				.unique();
			types = types.filter(type => {
				const cards = player.getCards("he", card => get.type2(card) === type);
				return cards.every(card => player.canRecast(card));
			});
			const result =
				types.length > 1
					? await player
							.chooseButton([`###${get.translation(event.name)}###<div class="text center">选择重铸至少一个类别的所有牌</div>`, [types.map(type => [type, `${get.translation(type)}牌`]), "tdnodes"]], [1, types.length], true)
							.set("ai", button => {
								const player = get.player();
								return player.getCards("he", card => get.type2(card) === button.link).reduce((sum, card) => sum + lib.skill.zhiheng.check(card), 0);
							})
							.forResult()
					: { bool: true, links: types };
			if (result?.bool && result.links?.length) {
				await player.recast(player.getCards("he", card => result.links.includes(get.type2(card))));
				await player.draw();
			}
		},
	},
};

export const translate = {
	o_sunquan: "缘孙权",
	o_sunquan_prefix: "缘",
	mbshizhong: "势众",
	mbshizhong_info: "锁定技，结束阶段，你摸一张牌并展示所有手牌；准备阶段，你摸X张牌（X为你手牌中剩余以此法展示过的牌数），若X与你上次以此法展示牌数相等，本回合你造成伤害时，将伤害值改为十万！",
	mbcaowei: "操微",
	mbcaowei_info: "锁定技，当你受到伤害后，你重铸至少一个类别的所有牌并摸一张牌。",
	"#mbshizhong1": "孤率大军亲征，今日誓破此城！",
	"#mbshizhong2": "今以众凌寡，岂有不克之理？",
	"#mbshizhong3": "而今兵临城下，尔等唯死而已！",
	"#mbcaowei1": "张辽不过死士八百，何敢逆我十万雄兵！",
	"#mbcaowei2": "敌军寡弱，卿等围而击之！",
	"#o_sunquan:die": "大业未成，当整军再战！",
};

export const characterTitle = {
	o_sunquan: "合肥战神",
};

export const rank = "am";

export const rarity = "legend";
