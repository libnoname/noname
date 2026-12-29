import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tianji: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["dcweiji", "dcsaima"],
	},
};

export const skill = {
	//田忌
	dcweiji: {
		audio: 2,
		trigger: { player: "useCardToPlayered" },
		filter(event, player) {
			return event.isFirstTarget && event.targets.some(i => i !== player);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), (card, player, target) => {
					return target !== player && get.event().getTrigger().targets.includes(target);
				})
				.set("ai", target => {
					const player = get.player();
					return 2 + Math.sign(get.attitude(player, target)) + Math.random();
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0],
				numbers = Array.from({ length: 3 }).map((_, i) => (i + 1).toString());
			const { control: num1 } = await player
				.chooseControl(numbers)
				.set("ai", () => {
					const { player, target } = get.event().getParent();
					if (get.attitude(player, target) > 0 || get.attitude(target, player) > 0) {
						return 2;
					}
					return get.rand(0, 2);
				})
				.set("prompt", "请选择你给" + get.translation(target) + "设下的难题")
				.forResult();
			game.log(player, "选择了一个数字");
			player.chat("我选的" + [1, 2, 3, 114514, 1919810].randomGet() + "，你信吗");
			await game.delayx();
			const { control: num2 } = await target
				.chooseControl(numbers)
				.set("ai", () => {
					const { player, target } = get.event().getParent();
					if (get.attitude(player, target) > 0 || get.attitude(target, player) > 0) {
						return 0;
					}
					return get.rand(0, 2);
				})
				.set("prompt", "请猜测" + get.translation(player) + "选择的数字")
				.forResult();
			target.chat("我猜是" + num2 + "！");
			await game.delayx();
			player.chat(num1 === num2 ? "悲" : "喜");
			await game.delayx();
			if (num1 !== num2) {
				player.popup("洗具");
				player.chat("孩子们，这很好笑");
				await player.draw(parseInt(num1));
			} else {
				player.popup("杯具");
				player.chat("孩子们，这不好笑");
			}
		},
	},
	dcsaima: {
		audio: 2,
		trigger: { player: "useCardAfter" },
		filter(event, player) {
			const card = event.card;
			if (get.type(card) !== "equip" || ![3, 4, 6].map(str => "equip" + str).some(item => get.subtypes(card).includes(item))) {
				return false;
			}
			return game.hasPlayer(target => player.canCompare(target));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), (card, player, target) => {
					return player.canCompare(target);
				})
				.set("ai", target => {
					const player = get.player();
					return get.damageEffect(target, player, player) + Math.max(3, target.countCards("h")) * get.effect(target, { name: "guohe_copy", position: "h" }, player, player);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			let num = 0,
				win = 0;
			while (num < 3) {
				num++;
				const { bool } = await player.chooseToCompare(target).forResult();
				if (bool) {
					win++;
					game.log("双方拼点剩余", "#y" + (3 - num), "场，", player, "已赢", "#g" + win, "场");
				}
			}
			if (win >= 2) {
				if (win === 2) {
					player.chat("今以吾之下驷与君上驷，取吾驷与君中驷，取吾中驷与君下驷。则吾一不胜而再胜");
				}
				player.line(target);
				await target.damage();
			}
		},
	},
};

export const translate = {
	tianji: "田忌",
	dcweiji: "围计",
	dcweiji_info: "当你使用牌指定其他角色为目标后，你可以从1-3中选择一个数字，然后令一名其他目标角色从1-3中选择一个数字，若你与其选择的数字不同，则你摸你选择数字张牌。",
	dcsaima: "赛马",
	dcsaima_info: "当你使用坐骑牌后，你可以选择一名其他角色，与其进行三次拼点，若你至少赢两次，则你对其造成1点伤害。",
	"#dcweiji1": "哈哈哈哈哈！庞涓当死于此树之下！",
	"#dcweiji2": "围魏救赵，急袭大梁，攻敌所必救。",
	"#dcsaima1": "便依军师之言，以下驷取彼上驷。",
	"#dcsaima2": "驰马重射，三局两胜，买定离手！",
};

export const characterTitle = {
	tianji: "桂马伏枭",
};

export const characterIntro = {
	tianji: "田忌，妫姓，田氏，名忌，字子期，陈郡（今河南淮阳县）人。战国时期齐国名将，封地于徐州（今山东滕州市），故又称徐州子期。出身贵族，赏识孙膑的才能，收为门客，参加赛马活动。参加桂陵之战，听从孙膑的参谋，以“围魏救赵”大胜魏军。参加马陵之战，听从孙膑谋略，采用“减灶之计”，诱杀魏将庞涓。屡立军功，受到国相邹忌陷害，逃亡于楚国，受封江南之地。齐宣王即位，返回齐国，恢复官职。",
};

export const rank = "a";

export const rarity = "legend";
