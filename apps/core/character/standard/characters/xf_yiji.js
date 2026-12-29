import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xf_yiji: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["xinfu_jijie", "xinfu_jiyuan"],
	},
};

export const skill = {
	xinfu_jijie: {
		enable: "phaseUse",
		usable: 1,
		audio: 2,
		async content(event, trigger, player) {
			const card = get.bottomCards()[0];
			game.cardsGotoOrdering(card);
			event.card = card;
			const { bool, targets } = await player
				.chooseTarget({
					forced: true,
					ai(target) {
						let att = get.attitude(_status.event.player, target);
						if (_status.event.du) {
							if (target.hasSkillTag("nodu")) {
								return 0.5;
							}
							return -att;
						}
						if (att > 0) {
							if (_status.event.player != target) {
								att += 2;
							}
							return att + Math.max(0, 5 - target.countCards("h"));
						}
						return att;
					},
				})
				.set("du", event.card.name === "du")
				.set("createDialog", ["机捷：选择一名角色获得此牌", [card]])
				.forResult();
			if (bool && targets?.length) {
				const target = targets[0];
				player.line(target, "green");
				const gainEvent = target.gain({
					cards: [card],
					animate: "draw",
				});
				gainEvent.giver = player;
				await gainEvent;
			}
		},
		ai: {
			order: 7.2,
			result: {
				player: 1,
			},
		},
	},
	xinfu_jiyuan: {
		trigger: {
			global: ["dying", "gainAfter", "loseAsyncAfter"],
		},
		audio: 2,
		getIndex(event, player) {
			if (event.name !== "loseAsync") {
				return [event.player];
			} else {
				return game.filterPlayer(current => current !== player && event.getg(current).length > 0).sortBySeat();
			}
		},
		filter(event, player, triggername, target) {
			if (!target?.isIn()) {
				return false;
			}
			if (event.name === "dying") {
				return true;
			}
			if (event.giver !== player) {
				return false;
			}
			if (event.name === "gain") {
				return event.player != player && event.getg(target).length > 0;
			}
			return game.hasPlayer(current => current != player && event.getg(current).length > 0);
		},
		logTarget(event, player, triggername, target) {
			return target;
		},
		check(event, player, triggername, target) {
			return get.attitude(player, target) > 0;
		},
		async content(event, trigger, player) {
			await event.targets[0].draw();
		},
	},
};

export const translate = {
	xf_yiji: "伊籍",
	xinfu_jijie: "机捷",
	xinfu_jijie_info: "出牌阶段限一次。你可以观看牌堆底的一张牌，然后将其交给一名角色。",
	xinfu_jiyuan: "急援",
	xinfu_jiyuan_info: "当有角色进入濒死状态时，或你将牌交给一名其他角色后，你可以令该角色摸一张牌。",
	"#xinfu_jijie1": "一拜一起，未足为劳。",
	"#xinfu_jijie2": "识言观行，方能雍容风议。",
	"#xinfu_jiyuan1": "公若辞，必遭蔡瑁之害矣。",
	"#xinfu_jiyuan2": "形势危急，还请速行。",
	"#xf_yiji:die": "未能，救得刘公脱险……",
};

export const characterTitle = {
	xf_yiji: "礼仁同渡",
};

export const characterIntro = {
	xf_yiji: "伊籍，字机伯，生卒年不详，兖州山阳郡（今山东金乡县）人，三国时期蜀汉官员。年少时依附于同乡刘表。刘备落难到荆州时，伊籍时常拜访，托请刘备照顾。建安十三年（208年），刘表病死，伊籍便转投刘备，一起渡江南下。建安十六年（211年），刘备入蜀帮助刘璋，伊籍亦有跟随。随后刘备和刘璋双方决裂。建安十九年（214年），刘备平定益州，任命伊籍为左将军从事中郎，其待遇次于简雍、孙乾等。后升任昭文将军，并与诸葛亮、法正、刘巴、李严共同编制《蜀科》。",
};

export const rank = "bm";

export const rarity = "rare";
