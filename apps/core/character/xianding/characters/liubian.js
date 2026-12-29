import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	liubian: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["shiyuan", "dushi", "yuwei"],
		isZhugong: true,
	},
};

export const skill = {
	//刘辩
	shiyuan: {
		audio: 2,
		trigger: { target: "useCardToTargeted" },
		frequent: true,
		filter(event, player) {
			let num = 1;
			if (_status.currentPhase && _status.currentPhase !== player && _status.currentPhase.group === "qun" && player.hasZhuSkill("yuwei", _status.currentPhase)) {
				num = 2;
			}
			return (
				player !== event.player &&
				player.getHistory("gain", evt => {
					return evt.getParent(2).name === "shiyuan" && evt.cards.length === 2 + get.sgn(event.player.hp - player.hp);
				}).length < num
			);
		},
		async content(event, trigger, player) {
			player.draw(2 + get.sgn(trigger.player.hp - player.hp));
		},
		ai: {
			effect: {
				target_use(card, player, target) {
					if (get.itemtype(player) !== "player" || player === target) {
						return 1;
					}
					let num = 1;
					const ds = 2 + get.sgn(player.hp - target.hp);
					if (player === _status.currentPhase && _status.currentPhase?.group === "qun" && target.hasZhuSkill("yuwei", player)) {
						num = 2;
					}
					if (
						target.getHistory("gain", evt => {
							return evt.getParent(2).name === "shiyuan" && evt.cards.length === ds;
						}).length >= num
					) {
						return 1;
					}
					const name = get.name(card);
					if (get.tag(card, "lose") || name === "huogong" || name === "juedou" || name === "tiesuo") {
						return [1, ds];
					}
					if (!target.hasFriend()) {
						return 1;
					}
					return [1, 0.5 * ds];
				},
			},
		},
	},
	dushi: {
		audio: 2,
		global: "dushi2",
		locked: true,
		trigger: { player: "die" },
		forceDie: true,
		direct: true,
		skillAnimation: true,
		animationColor: "gray",
		filter(event, player) {
			return game.hasPlayer(current => current !== player);
		},
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget({
					prompt: "请选择【毒逝】的目标",
					prompt2: "选择一名其他角色，令其获得技能【毒逝】",
					forced: true,
					filterTarget: lib.filter.notMe,
					ai: target => -get.attitude(player, target),
				})
				.set("forceDie", true)
				.forResult();
			if (!result.bool) {
				return;
			}
			const target = result.targets[0];
			player.logSkill("dushi", target);
			target.markSkill("dushi");
			target.addSkills("dushi");
		},
		intro: { content: "您已经获得弘农王的诅咒" },
	},
	dushi2: {
		mod: {
			cardSavable(card, player, target) {
				if (card.name === "tao" && target !== player && target.hasSkill("dushi")) {
					return false;
				}
			},
		},
	},
	yuwei: {
		trigger: { player: "shiyuanBegin" },
		filter(event, player) {
			return _status.currentPhase && _status.currentPhase.group === "qun";
		},
		zhuSkill: true,
		forced: true,
		async content(event, trigger, player) {},
		ai: { combo: "shiyuan" },
	},
};

export const translate = {
	liubian: "刘辩",
	shiyuan: "诗怨",
	shiyuan_info: "每回合每项限一次，当你成为其他角色使用牌的目标后：①若其体力值大于你，你摸三张牌。②若其体力值等于你，你摸两张牌。③若其体力值小于你，你摸一张牌。",
	dushi: "毒逝",
	dushi_info: `锁定技，你处于濒死状态时，其他角色不能对你使用【桃】。你死亡时，你选择一名其他角色获得此技能。`,
	yuwei: "余威",
	yuwei_info: `主公技，锁定技，其他群雄角色的回合内，你将${get.poptip("shiyuan")}改为“每回合每项限两次”。`,
	"#shiyuan1": "感怀诗于前，绝怨赋于后。",
	"#shiyuan2": "汉宫楚歌起，四面无援矣。",
	"#dushi1": "孤无病，此药无需服。",
	"#dushi2": "辟恶之毒，为最毒。",
	"#liubian:die": "侯非侯，王非王……",
};

export const characterTitle = {
	liubian: "弘农怀王",
};

export const characterIntro = {
	liubian: "刘辩（176年－190年3月6日），是汉灵帝刘宏与何皇后的嫡长子。刘辩在灵帝驾崩后继位为帝，史称少帝，由于年幼，实权掌握在临朝称制的母亲何太后和母舅大将军何进手中。少帝在位时期，东汉政权已经名存实亡，他即位后不久即遭遇以何进为首的外戚集团和以十常侍为首的内廷宦官集团这两大敌对政治集团的火并，被迫出宫，回宫后又受制于以“勤王”为名进京的凉州军阀董卓，终于被废为弘农王，成为东汉唯一被废黜的皇帝，其同父异母弟陈留王刘协继位为帝，是为汉献帝。被废黜一年之后，刘辩在董卓胁迫下自尽，时年仅十五岁（一说十八岁），其弟献帝追谥他为怀王。中国古代的史书中称刘辩为皇子辩、少帝和弘农王等。因为在位不逾年，传统上称东汉共十二帝，刘辩与东汉另一位少帝刘懿都不在其中，亦皆无本纪；不过，现代史学界也有观点承认两位少帝均是汉朝皇帝，则刘辩为东汉第十三位皇帝。",
};

export const rank = "b";

export const rarity = "rare";
