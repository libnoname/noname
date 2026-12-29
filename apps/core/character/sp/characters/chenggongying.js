import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	chenggongying: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["olkuangxiang"],
		names: "成公|英",
	},
};

export const skill = {
	//成公英
	olkuangxiang: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return game.hasPlayer(target => target.countCards("h") !== 4);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2(event.skill),
					filterTarget(card, player, target) {
						return target.countCards("h") !== 4;
					},
					ai(target) {
						const att = get.attitude(get.player(), target);
						const num = target.countCards("h");
						if (num > 4) {
							return -att * (num - 4);
						}
						return att * Math.max(0, 4 - target.countCards("h"));
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const num = target.countCards("h");
			if (num > 4) {
				await target.chooseToDiscard("h", num - 4, true, "allowChooseAll");
			} else {
				const cards = (await target.draw(4 - num).forResult()).cards;
				if (Array.isArray(cards) && cards.length) {
					const black = cards.filter(card => get.color(card) === "black");
					const red = cards.filter(card => get.color(card) === "red").length;
					if (black.length) {
						target.addSkill("olkuangxiang_effect");
						target.addGaintag(black, "olkuangxiang_effect");
					}
					if (red > 0) {
						target.addSkill("olkuangxiang_buff");
						target.addMark("olkuangxiang_buff", red, false);
					}
				}
			}
		},
		subSkill: {
			effect: {
				charlotte: true,
				trigger: { source: "damageBegin1" },
				filter(event, player) {
					if (!event.card) {
						return false;
					}
					const evt = event.getParent("useCard");
					if (!evt || evt.card !== event.card || evt.cards?.length !== 1) {
						return false;
					}
					return player.hasHistory("lose", evtx => (evtx.relatedEvent || evtx.getParent()) === evt && Object.keys(evtx.gaintag_map).some(i => evtx.gaintag_map[i].includes("olkuangxiang_effect")));
				},
				forced: true,
				logTarget: "player",
				async content(event, trigger, player) {
					trigger.num++;
				},
			},
			buff: {
				charlotte: true,
				onremove: true,
				intro: { content: "下个摸牌阶段少摸#张牌" },
				trigger: { player: "phaseDrawBegin1" },
				filter(event, player) {
					return !event.numFixed;
				},
				forced: true,
				async content(event, trigger, player) {
					trigger.num -= player.countMark(event.name);
					player.removeSkill(event.name);
				},
			},
		},
	},
};

export const translate = {
	chenggongying: "成公英",
	olkuangxiang: "匡襄",
	olkuangxiang_info: "准备阶段，你可令一名角色将手牌数调整至四张。其以此法获得的黑色牌造成的伤害+1；其每以此法获得一张红色牌，下个摸牌阶段少摸一张牌。",
	"#olkuangxiang1": "胜败乃兵家常事，主公不可言弃。",
	"#olkuangxiang2": "我等纵横数十载，必能东山再起。",
	"#chenggongying:die": "假使英本主人在，实不来此也。",
};

export const characterTitle = {
	chenggongying: "尽欢竭忠",
};

export const characterIntro = {
	chenggongying: "成公英（生卒年不详），复姓成公，名英，东汉末金城（治今甘肃永靖西北）人，汉末三国时期将领。成公英于中平末年跟随韩遂为其腹心。韩遂在渭南败于曹操后，又被夏侯渊击破于兴国，从华阴撤退至湟中，部众四散，唯有成公英跟随。时韩遂女婿阎行意图杀死韩遂投降曹操，响应夏侯渊，乘夜攻击韩遂不下。韩遂极为失意，向成公英表示自己打算从羌中撤退至蜀地，依附刘备。成公英反对，并向韩遂献计先躲入羌氐部落中重新招揽部众，等待机会卷土重来。韩遂从计，连同数千名追随者退走羌中，由于韩遂曾经有恩于羌人，遂得到羌人的保护。后夏侯渊回汉中，留下阎行，韩遂结集羌胡数万兵众攻破阎行。之后韩遂逝世，成公英投靠曹操。曹操以成公英为军师，封为列侯。延康、黄初之际，成公英以参军的身份辅佐张既平定河西诸郡的叛乱，战斗中督千余骑挑战，大破叛军，斩首俘虏以万数。后因病死。",
};

export const rank = "c";

export const rarity = "junk";
