import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tianchou: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["olshandao"],
	},
};

export const skill = {
	//田畴
	olshandao: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			return game.hasPlayer(target => lib.skill.olshandao.filterTarget(null, player, target));
		},
		filterTarget(card, player, target) {
			return target.countCards("hej");
		},
		usable: 1,
		selectTarget: [1, Infinity],
		multitarget: true,
		multiline: true,
		async content(event, trigger, player) {
			const wugu = new lib.element.VCard({ name: "wugu", isCard: true });
			const wanjian = new lib.element.VCard({ name: "wanjian", isCard: true });
			const targets = game.filterPlayer(target => {
					if (target == player) {
						return false;
					}
					return !event.targets.includes(target) && player.canUse(wanjian, target, false);
				}),
				targetx = event.targets.sortBySeat();
			let dialog = ["将这些角色的各一张牌置于牌堆顶，然后视为对这些角色使用【五谷丰登】"];
			for (const target of targetx) {
				const name = target == player ? "你" : get.translation(target);
				if (target.countCards("h")) {
					dialog.add('<div class="text center">' + name + "的手牌区</div>");
					if (player.hasSkillTag("viewHandcard", null, target, true) || player == target) {
						dialog.push(target.getCards("h"));
					} else {
						dialog.push([target.getCards("h"), "blank"]);
					}
				}
				if (target.countCards("e")) {
					dialog.addArray(['<div class="text center">' + name + "的装备区</div>", target.getCards("e")]);
				}
				if (target.countCards("j")) {
					dialog.addArray(['<div class="text center">' + name + "的判定区</div>", target.getCards("j")]);
				}
			}
			const { bool, links } = await player
				.chooseButton(dialog, event.targets.length, true)
				.set("filterButton", button => {
					return !ui.selected.buttons.some(but => get.owner(but.link) == get.owner(button.link));
				})
				.set("ai", button => 1 / (get.value(button.link, get.owner(button.link)) || 0.5))
				.forResult();
			if (bool) {
				const cards = links.sort((a, b) => targetx.indexOf(get.owner(a)) - targetx.indexOf(get.owner(b)));
				for (const card of cards) {
					const target = get.owner(card);
					target.$throw(1, 1000);
					await target.lose([card], ui.cardPile, "insert");
				}
				const targety = targetx.filter(target => player.canUse(wugu, target, false));
				if (targety.length) {
					await player.useCard(wugu, targety, false);
				}
				if (targets.length) {
					await player.useCard(wanjian, targets, false);
				}
			}
		},
		ai: {
			order: 9,
			result: { target: 1 },
		},
	},
};

export const translate = {
	tianchou: "田畴",
	olshandao: "善刀",
	olshandao_info: "出牌阶段限一次，你可以选择任意名角色，你选择这些角色区域里的各一张牌，依次将这些牌放置到牌堆顶，然后你视为对这些角色使用【五谷丰登】，然后你视为对这些角色外的所有其他角色使用【万箭齐发】。",
	"#olshandao1": "君子藏器，待天时而动。",
	"#olshandao2": "善刀而藏之，可解充栋之牛。",
	"#tianchou:die": "吾罪大矣，何堪封侯之荣……",
};

export const characterTitle = {
	tianchou: "乱世族隐",
};

export const characterIntro = {
	tianchou: "田畴（169年或170年-214年或216年），字子泰，东汉右北平郡无终人，东汉末年隐士。田畴好文习武。汉初平年间，其受刘虞派遣去长安，呈送指控公孙赞奏章，献帝大悦，封为骑都尉，田畴不受。携诏返回时，刘虞已被公孙所杀，田畴到刘墓祭拜，被公孙所提，不久释放。田畴回故乡后率家族及随从数百人隐居徐无山，致力农桑，数年间增至5000家。制定法条，兴建学校，一时民风良好，乌桓、鲜卑纷纷与其结交。汉建安二十年（207年），曹操北征乌桓，田畴请为向导。上徐无山、出卢龙、过平冈、登白狼堆、至柳城，曹军大胜，封田畴为亭侯，坚辞不受。曹念田功，四次封赏，终不受，乃拜为议郎。建安二十一年（216年），田畴去世。",
};

export const rank = "bp";

export const rarity = "rare";
