import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zhangkai: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["dcxiangshu"],
	},
};

export const skill = {
	//张闿
	dcxiangshu: {
		audio: 2,
		trigger: { global: "phaseUseBegin" },
		direct: true,
		filter(event, player) {
			return event.player != player && event.player.countCards("h") >= event.player.hp;
		},
		async content(event, trigger, player) {
			let result;
			const list = [0, 1, 2, 3, 4, 5, "cancel2"];
			result = await player
				.chooseControl(list)
				.set("prompt", get.prompt2("dcxiangshu"))
				.set("ai", () => {
					return _status.event.choice;
				})
				.set(
					"choice",
					(function () {
						if (get.attitude(player, trigger.player) > 0) {
							return "cancel2";
						}
						const cards = trigger.player.getCards("h");
						let num = 0;
						for (const card of cards) {
							if (!trigger.player.hasValueTarget(card)) {
								num++;
								if (num >= 5) {
									break;
								}
							}
						}
						if (cards.length >= 3 && Math.random() < 0.5) {
							num = Math.max(0, num - 1);
						}
						return num;
					})()
				)
				.forResult();
			if (result?.control == "cancel2") {
				return;
			}
			player.logSkill("dcxiangshu", trigger.player);
			const num = result.index;
			player.storage.dcxiangshu_lottery = num;
			player.addTempSkill("dcxiangshu_lottery", "phaseUseAfter");
			result = await player
				.chooseToDiscard("相鼠：是否弃置一张手牌不公布此数字？", "h")
				.set("ai", card => 2 - get.value(card))
				.forResult();
			if (!result?.bool) {
				const lotteryNum = player.storage.dcxiangshu_lottery;
				player.markSkill("dcxiangshu_lottery");
				player.popup(lotteryNum);
				game.log(player, "选择了数字", "#g" + lotteryNum);
			}
		},
		subSkill: {
			lottery: {
				audio: "dcxiangshu",
				trigger: { global: "phaseUseEnd" },
				charlotte: true,
				forced: true,
				onremove: true,
				logTarget: "player",
				filter(event, player) {
					return typeof player.storage.dcxiangshu_lottery == "number" && Math.abs(event.player.countCards("h") - player.storage.dcxiangshu_lottery) <= 1;
				},
				async content(event, trigger, player) {
					const delt = Math.abs(trigger.player.countCards("h") - player.storage.dcxiangshu_lottery);
					if (delt <= 1 && trigger.player.countGainableCards("he", player) > 0) {
						await player.gainPlayerCard(trigger.player, "he", true);
					}
					if (delt == 0) {
						await trigger.player.damage(player);
					}
				},
				intro: { content: "猜测的数字为#" },
			},
		},
	},
};

export const translate = {
	zhangkai: "张闿",
	dcxiangshu: "相鼠",
	dcxiangshu_info: "其他角色的出牌阶段开始时，若其手牌数不小于其体力值，你可以选择一个不大于5的非负整数，然后你弃置一张手牌或声明此数字。若如此做，此阶段结束时，若其手牌数与你选择的数字：差值不大于1，你获得其一张牌；相等，你对其造成1点伤害。",
	"#dcxiangshu1": "要财还是要命，选一个吧！",
	"#dcxiangshu2": "有什么好东西，都给我交出来！",
	"#zhangkai:die": "报应竟来得这么快……",
};

export const characterTitle = {
	zhangkai: "无餍狍鸮",
};

export const characterIntro = {
	zhangkai: "张闿，陶谦的手下都尉。奉命截杀曹操之父曹嵩，杀死曹嵩，夺去财宝逃往淮南投奔袁术，并担任刺杀陈王刘宠和陈国相骆俊的任务。",
};

export const rank = "bp";

export const rarity = "rare";
