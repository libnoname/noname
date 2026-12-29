import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	gongsundu: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["dczhenze", "dcanliao"],
		names: "公孙|度",
	},
};

export const skill = {
	//公孙度
	dczhenze: {
		audio: 2,
		trigger: { player: "phaseDiscardBegin" },
		direct: true,
		async content(event, trigger, player) {
			const getCond = player => Math.sign(player.countCards("h") - Math.max(0, player.hp));
			const me = getCond(player);
			const recovers = game.filterPlayer(current => getCond(current) == me);
			const loses = game.filterPlayer().removeArray(recovers);
			const list = [];
			if (loses.length) {
				list.push("选项一");
			}
			if (recovers.length) {
				list.push("选项二");
			}
			list.push("cancel2");
			const sign = [
				["≥", "＜"],
				["≠", "＝"],
				["≤", "＞"],
			];
			const choiceList = ["令所有手牌数" + sign[me + 1][0] + "体力值的角色失去1点体力" + (loses.length ? "（" + get.translation(loses) + "）" : ""), "令所有手牌数" + sign[me + 1][1] + "体力值的角色回复1点体力" + (recovers.length ? "（" + get.translation(recovers) + "）" : "")];
			if (!loses.length) {
				choiceList[0] = '<span style="opacity:0.5">' + choiceList[0] + "</span>";
			}
			if (!recovers.length) {
				choiceList[1] = '<span style="opacity:0.5">' + choiceList[1] + "</span>";
			}
			const result = await player
				.chooseControl(list)
				.set("choiceList", choiceList)
				.set("prompt", get.prompt("dczhenze"))
				.set("ai", () => _status.event.choice)
				.set(
					"choice",
					(() => {
						let eff1 = loses.reduce((prev, i) => prev + get.effect(i, { name: "losehp" }, player, player), 0),
							eff2 = recovers.reduce((prev, i) => prev + get.recoverEffect(i, player, player), 0),
							max = Math.max(0, eff1, eff2);
						if (max === 0) {
							return "cancel2";
						}
						if (eff1 > eff2) {
							return "选项一";
						}
						return "选项二";
					})()
				)
				.forResult();
			if (result.control == "cancel2") {
				return;
			}
			const lose = result.control == "选项一";
			const targets = lose ? loses : recovers;
			player.logSkill("dczhenze", targets);
			for (const i of targets) {
				await i[lose ? "loseHp" : "recover"]();
			}
		},
	},
	dcanliao: {
		audio: 2,
		enable: "phaseUse",
		usable(skill, player) {
			return game.countPlayer(current => current.group == "qun");
		},
		filter(event, player) {
			return game.hasPlayer(target => lib.skill.dcanliao.filterTarget(null, player, target));
		},
		filterTarget(card, player, target) {
			return target.countCards("he");
		},
		async content(event, trigger, player) {
			const { target } = event;
			const result = await player
				.choosePlayerCard(target, "he", true)
				.set("filterButton", button => {
					const card = button.link;
					const owner = get.owner(card);
					return !owner || owner.canRecast(card, _status.event.player);
				})
				.set("ai", card => {
					if (get.attitude(_status.event.player, _status.event.getParent().target) >= 0) {
						return -get.buttonValue(card);
					}
					return get.buttonValue(card);
				})
				.forResult();
			if (result.bool) {
				target.recast(result.links);
			}
		},
		ai: {
			expose: 0.1,
			result: {
				target(player, target) {
					if (target.hasCard(card => get.value(card) >= 6, "e") && get.attitude(player, target) < 0) {
						return -1;
					}
					return 1;
				},
			},
		},
	},
};

export const translate = {
	gongsundu: "公孙度",
	dczhenze: "震泽",
	dczhenze_info: "弃牌阶段开始时，你可以选择一项：1.令所有手牌数与体力值大小关系与你不同的角色失去1点体力；2.令所有手牌数和体力值关系与你相同的角色回复1点体力。",
	dcanliao: "安辽",
	dcanliao_info: "出牌阶段限X次（X为群势力角色数）。你可以重铸一名角色的一张牌。",
	"#dczhenze1": "名震千里，泽被海东。",
	"#dczhenze2": "施威除暴，上下咸服。",
	"#dcanliao1": "地阔天高，大有可为。",
	"#dcanliao2": "水草丰沛，当展宏图。",
	"#gongsundu:die": "为何都不愿出仕！",
};

export const characterTitle = {
	gongsundu: "雄张海东",
};

export const characterIntro = {
	gongsundu: "公孙度 （？－204年），字升济，辽东襄平（今辽宁辽阳）人，东汉末年辽东太守。少随父迁居玄菟郡。初为玄菟小吏，建宁二年（169年），继升尚书郎、冀州刺史，后被免官。初平元年（190年），经同乡徐荣推荐，被董卓任命为辽东太守。公孙度到任后，厉行严刑峻法，打击豪强势力，使令行政通，羽翼渐丰。不久，中原地区董卓乱起，各地军阀无暇东顾。公孙度趁机自立为辽东侯、平州牧。继则东伐高句丽，西击乌桓，南取辽东半岛，越海取胶东半岛北部东莱诸县，开疆扩土；又招贤纳士，设馆开学，广招流民，威行海外，俨然以辽东王自居。建安九年（204年）病逝，子公孙康继承其位由于公孙度的锐意进取和苦心经营，使辽东地区在汉末三国的战乱年代，获得了暂时的安宁，推动了当地生产技术和封建文化的发展。",
};

export const rank = "b";

export const rarity = "rare";
