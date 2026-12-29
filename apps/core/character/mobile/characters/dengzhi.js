import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dengzhi: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["jimeng", "shuaiyan"],
	},
};

export const skill = {
	//邓芝
	jimeng: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		direct: true,
		filter(event, player) {
			return game.hasPlayer(function (current) {
				return current.countGainableCards(player, "he") > 0;
			});
		},
		async content(event, trigger, player) {
			const result1 = await player
				.chooseTarget(get.prompt2("jimeng"), function (card, player, target) {
					return target != player && target.countGainableCards(player, "he") > 0;
				})
				.set("ai", function (target) {
					var player = _status.event.player;
					if (player.hp > 1 && get.attitude(player, target) < 2) {
						return 0;
					}
					return get.effect(target, { name: "shunshou" }, player, player);
				})
				.forResult();
			if (!result1.bool) {
				return;
			}
			const target = result1.targets[0];
			player.logSkill("jimeng", target);
			await player.gainPlayerCard(target, "he", true);
			const hs = player.getCards("he");
			if (!(player.hp > 0 && hs.length)) {
				return;
			}
			let cards;
			if (hs.length <= player.hp) {
				cards = hs;
			} else {
				const result2 = await player.chooseCard(player.hp, true, "交给" + get.translation(target) + get.cnNumber(player.hp) + "张牌", "he", true).forResult();
				cards = result2.cards;
			}
			await player.give(cards, target);
		},
	},
	shuaiyan: {
		audio: 2,
		trigger: { player: "phaseDiscardBegin" },
		filter(event, player) {
			return player.countCards("h") > 1;
		},
		check(event, player) {
			return game.hasPlayer(function (current) {
				return current != player && current.countCards("he") && lib.skill.shuaiyan.check2(current, player);
			});
		},
		check2(target, player) {
			if (get.itemtype(player) != "player") {
				player = _status.event.player;
			}
			return -get.attitude(player, target) / target.countCards("he");
		},
		async content(event, trigger, player) {
			player.showHandcards(get.translation(player) + "发动了【率言】");
			const filter = function (card, player, target) {
				return player != target && target.countCards("he") > 0;
			};
			if (
				!game.hasPlayer(function (current) {
					return filter("我约等于白板", player, current);
				})
			) {
				return;
			}
			const result1 = await player.chooseTarget(true, filter, "选择一名其他角色，令其交给你一张牌").set("ai", lib.skill.shuaiyan.check2).forResult();
			const target = result1.targets[0];
			player.line(target, "green");
			const result2 = await target.chooseCard("he", true, "交给" + get.translation(player) + "一张牌").forResult();
			await target.give(result2.cards, player);
		},
	},
};

export const translate = {
	dengzhi: "手杀邓芝",
	dengzhi_prefix: "手杀",
	jimeng: "急盟",
	jimeng_info: "出牌阶段开始时，你可以获得一名其他角色的一张牌，然后交给该角色X张牌（X为你当前体力值）。",
	shuaiyan: "率言",
	shuaiyan_info: "弃牌阶段开始时，若你的手牌数大于1，则你可以展示所有手牌，然后你令一名其他角色交给你一张牌。",
	"#jimeng1": "今日之言，皆是为保两国无虞。",
	"#jimeng2": "天下之势已如水火，还望重修盟好。",
	"#shuaiyan1": "并魏之日，想来便是两国争战之时。",
	"#shuaiyan2": "在下所言，至诚至率。",
	"#dengzhi:die": "使命既成，但死无妨！",
};

export const characterTitle = {
	dengzhi: "绝境外交家",
};

export const characterIntro = {
	dengzhi: "邓芝（178年－251年），字伯苗。义阳郡新野县（今河南新野）人。东汉名将邓禹之后，三国时期蜀汉重臣。邓芝早年曾被预言能位至大将，后被刘备任为郫令，升迁为广汉太守。因任官公廉且有治绩，被征入朝为尚书。刘备逝世后，奉命出使吴国，成功修复两国关系，并深为吴大帝孙权所赏识。建兴六年（228年），丞相诸葛亮策划北伐，命邓芝与大将赵云佯攻郿城，以吸引魏国曹真军主力。建兴十二年（234年），迁前军师、前将军，领兖州刺史，封阳武亭侯，不久督领江州。延熙六年（243年），迁车骑将军，后授假节。又率军平定涪陵叛乱。延熙十四年（251年），邓芝病逝。邓芝性格正直、简单，不刻意修饰情绪。他为将二十多年，赏罚明断，体恤士卒。身上的衣食取自官府，从未经营过私产，妻儿甚至还有忍饥挨饿之时，死时家中也没有多余财物。",
};

export const rank = "s";

export const rarity = "legend";
