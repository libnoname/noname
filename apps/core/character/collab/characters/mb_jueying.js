import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	mb_jueying: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["mbjiguan", "mbzhengpeng"],
	},
};

export const skill = {
	//绝影
	mbjiguan: {
		audio: 2,
		audioname: ["mb_dilu"],
		trigger: {
			global: "phaseBefore",
			player: "enterGame",
		},
		forced: true,
		filter(event, player) {
			return event.name != "phase" || game.phaseNumber == 0;
		},
		async content(event, trigger, player) {
			const cards = ["cardPile", "discardPile"].map(pos => Array.from(ui[pos].childNodes)).flat();
			const filter = card => ["equip3", "equip4"].includes(get.subtype(card));
			const cardx = cards.filter(filter);
			if (cardx.length) {
				await game.cardsGotoSpecial(cardx);
				game.log(cardx, "被移出了游戏");
			}
			for (const target of game.filterPlayer()) {
				const cards = target.getCards("hej", filter);
				if (cards.length) {
					target.$throw(cards, 1000);
					game.log(cards, "被移出了游戏");
					await target.lose(cards, ui.special);
				}
			}
		},
		mod: {
			maxHandcard(player, num) {
				return num + 2;
			},
		},
	},
	mbzhengpeng: {
		judge(player) {
			let num = 0;
			if (player.hasHistory("damage")) {
				num++;
			}
			if (
				player.hasHistory("lose", evt => {
					return evt.cards2?.some(card => get?.type(card) == "equip");
				})
			) {
				num++;
			}
			if (
				_status.currentPhase != player &&
				player.hasHistory("gain", evt => {
					return evt?.cards?.length;
				})
			) {
				num++;
			}
			return num;
		},
		audio: 2,
		onremove: true,
		trigger: {
			global: "phaseAfter",
		},
		filter(event, player) {
			return game.hasPlayer(current => get.info("mbzhengpeng").judge(current) > 0);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), (card, player, target) => {
					return get.event().targets.includes(target);
				})
				.set(
					"targets",
					game.filterPlayer(current => get.info(event.skill).judge(current) > 0)
				)
				.set("ai", target => {
					const player = get.player();
					return get.info("mbzhengpeng").judge(target) * get.effect(player, { name: "draw" }, player, player) + get.effect(player, { name: "losehp" }, player, player) * player.countMark("mbzhengpeng");
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const skill = event.name;
			player.addMark(skill, 1, false);
			player.when({ global: ["roundStart"] }).step(async () => player.clearMark("mbzhengpeng", false));
			await player.loseHp(player.countMark(skill) - 1);
			const num = get.info(skill).judge(event.targets[0]);
			if (num > 0) {
				await player.draw(num);
			}
			if (num == 3) {
				player.clearMark(skill, false);
				let cards = [];
				for (let type of ["basic", "trick", "equip"]) {
					const card = get.discardPile(card => get.type2(card) == type);
					if (card) {
						cards.push(card);
					}
				}
				if (cards.length) {
					await player.gain(cards, "gain2");
				}
			}
		},
		intro: {
			content: "当前X为：#",
		},
	},
};

export const translate = {
	mb_jueying_prefix: "手杀",
	mb_jueying: "手杀绝影",
	mbjiguan: "骥冠",
	mbjiguan_info: "锁定技，游戏开始时，你将所有坐骑牌移出游戏；你的手牌上限+2。",
	mbzhengpeng: "征蓬",
	mbzhengpeng_info: "一名角色的回合结束后，你可选择一名符合条件的角色并失去X点体力（X为此前本轮本技能发动次数），其于本回合内每满足一项，你摸一张牌：受到过伤害，失去过装备牌，非当前回合角色且获得过牌。乘势：重置本技能的X，然后你获得弃牌堆中每种类型的牌各一张。",
	"#mbjiguan1": "纵横宇内，追风绝影！",
	"#mbjiguan2": "钢筋铁骨，力负千钧！",
	"#mbzhengpeng1": "铁甲展开，护其周身！",
	"#mbzhengpeng2": "我来为主公荡平前路！",
	"#mb_jueying:die": "主公，奔赴美好的明天吧！",
};

export const characterTitle = {
	mb_jueying: "逐电无痕",
};

export const characterIntro = {
	mb_jueying: "绝影，曹魏影系SSS级机甲，曹老板私人定制极速护卫款！暗影涂层+闪避挂双开，极限通过宛城地狱副本测试的史诗级绝版机甲。宛城一役，燃命成神，名列曹魏忠烈榜榜首。主打此身如电，光阴逆斩；影系快递，使命必达!",
};

export const rank = "b";

export const rarity = "rare";
