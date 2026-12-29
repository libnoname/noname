import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_wangrong: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["olfengzi", "oljizhan", "olfusong"],
	},
};

export const skill = {
	//王荣
	olfengzi: {
		audio: 2,
		trigger: { player: "useCard" },
		usable: 1,
		filter(event, player) {
			if (event.olfengzi_buff || !event.targets.length || !player.isPhaseUsing() || player.hasSkill("olfengzi_buff")) {
				return false;
			}
			const type = get.type(event.card, null, false);
			if (type != "basic" && type != "trick") {
				return false;
			}
			return player.hasCard(i => {
				if (_status.connectMode) {
					return true;
				}
				return get.type2(i, player) == type;
			}, "h");
		},
		async cost(event, trigger, player) {
			if (player != game.me && !player.isUnderControl() && !player.isOnline()) {
				await game.delayx();
			}
			const type = get.type(trigger.card, null, false);
			event.result = await player
				.chooseToDiscard("h", get.prompt(event.name.slice(0, -5)), `弃置一张${get.translation(type)}牌，令${get.translation(trigger.card)}结算两次`, (card, player) => {
					return get.type2(card, player) == get.event().type;
				})
				.set("type", type)
				.set("ai", card => {
					const player = get.player();
					const trigger = get.event().getTrigger();
					if (trigger.card.name == "tiesuo") {
						return 0;
					}
					let num = 0;
					for (const i of trigger.targets) {
						num += get.effect(i, trigger.card, player, player);
					}
					if (num <= 0) {
						return 0;
					}
					return 7 - get.value(card);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			trigger.effectCount++;
		},
		/*subSkill:{
			buff:{
				trigger:{global:'useCardToTargeted'},
				forced:true,
				charlotte:true,
				popup:false,
				lastDo:true,
				filter:function(event,player){
					return (event.parent.olfengzi_buff==player&&event.targets.length==event.parent.triggeredTargets4.length);
				},
				content:function(){
					trigger.getParent().targets=trigger.getParent().targets.concat(trigger.targets);
					trigger.getParent().triggeredTargets4=trigger.getParent().triggeredTargets4.concat(trigger.targets);
				},
				onremove:function(player){
					delete player.storage.counttrigger.olfengji;
				},
			},
		},*/
	},
	oljizhan: {
		audio: 2,
		trigger: { player: "phaseDrawBegin1" },
		filter(event, player) {
			return !event.numFixed;
		},
		async content(event, trigger, player) {
			trigger.changeToZero();
			const cards = [];
			const card = get.cards()[0];
			await game.cardsGotoOrdering(card);
			cards.push(card);
			event.num = get.number(card, false);
			await player.showCards(card, get.translation(player) + "发动了【吉占】");
			while (true) {
				const str = get.strNumber(event.num);
				const result = await player
					.chooseControl("大于" + str, "小于" + str)
					.set("prompt", "吉占：猜测下一张牌的点数")
					.set("ai", () => (get.event().getParent().num < 7 ? 0 : 1))
					.forResult();
				const choice = result.index == 0 ? "大于" : "小于";
				player.popup(choice, "water");
				game.log(player, "猜测", "#y" + choice);
				const card = get.cards()[0];
				await game.cardsGotoOrdering(card);
				cards.push(card);
				const num = get.number(card, false);
				await player.showCards(card, get.translation(player) + "发动了【吉占】");
				if ((result.index == 0 && num > event.num) || (result.index == 1 && num < event.num)) {
					event.num = num;
				} else {
					if (num == event.num) {
						player.chat("什么对子我说？");
					}
					if (cards.length < 4) {
						player.chat(cards.length == 2 ? "连英姿都没有？！" : "明牌英姿…");
					}
					break;
				}
			}
			if (cards.length) {
				await player.gain(cards, "gain2");
			}
		},
	},
	olfusong: {
		audio: 2,
		forceDie: true,
		trigger: { player: "die" },
		skillAnimation: true,
		animationColor: "gray",
		filter(event, player) {
			return game.hasPlayer(current => current.maxHp > player.maxHp);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), (card, player, target) => {
					return target.maxHp > player.maxHp;
				})
				.set("forceDie", true)
				.set("ai", target => get.attitude(get.player(), target))
				.forResult();
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			const { control } = await target
				.chooseControl("olfengzi", "oljizhan")
				.set("prompt", "获得其中一个技能")
				.set("ai", () => (Math.random() > 0.5 ? 0 : 1))
				.forResult();
			if (!control) {
				return;
			}
			await target.addSkills(control);
		},
		derivation: ["olfengzi", "oljizhan"],
	},
};

export const translate = {
	ol_wangrong: "OL王荣",
	ol_wangrong_prefix: "OL",
	olfengzi: "丰姿",
	olfengzi_info: "出牌阶段限一次。当你使用有目标的基本牌或普通锦囊牌时，你可弃置一张与此牌类型相同的牌，然后令此牌结算两次。",
	oljizhan: "吉占",
	oljizhan_info: "摸牌阶段开始时，你可以放弃摸牌。你亮出牌堆顶的一张牌，并猜测牌堆顶的下一张牌点数大于或小于此牌。若你猜对，你可继续重复此流程。然后你获得以此法展示的所有牌。",
	olfusong: "赋颂",
	olfusong_info: `当你死亡时，你可以选择一名体力上限大于你的其他角色。其选择获得${get.poptip("oljizhan")}或${get.poptip("olfengzi")}。`,
	"#olfengzi1": "丰姿秀丽，礼法不失。",
	"#olfengzi2": "倩影姿态，悄然入心。",
	"#oljizhan1": "得吉占之兆，延福运之气。",
	"#oljizhan2": "吉占逢时，化险为夷。",
	"#olfusong1": "陛下垂爱，妾身方有此位。",
	"#olfusong2": "长情颂，君王恩。",
	"#ol_wangrong:die": "只求吾儿，一生平安……",
};

export const characterTitle = {
	ol_wangrong: "灵怀皇后",
};

export const rank = "am";

export const rarity = "epic";
