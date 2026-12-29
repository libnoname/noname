import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	caimaozhangyun: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["lianzhou", "jinglan"],
		names: "蔡|瑁-张|允",
	},
};

export const skill = {
	//蔡瑁张允
	lianzhou: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		forced: true,
		filter(event, player) {
			if (!player.isLinked()) {
				return true;
			}
			return game.hasPlayer(function (current) {
				return current != player && current.hp == player.hp && !current.isLinked();
			});
		},
		async content(event, trigger, player) {
			let result;

			// step 0
			if (!player.isLinked()) {
				await player.link();
			}
			// step 1
			const num = game.countPlayer(current => {
				return current != player && current.hp == player.hp && !current.isLinked();
			});
			if (num <= 0) {
				return;
			}
			result = await player
				.chooseTarget([1, num], "选择横置任意名体力值等于你的角色", function (card, player, current) {
					return current != player && current.hp == player.hp && !current.isLinked();
				})
				.set("ai", function (target) {
					const player = _status.event.player;
					return get.effect(target, { name: "tiesuo" }, player, player);
				})
				.forResult();
			// step 2
			if (result.bool) {
				const targets = result.targets.sortBySeat();
				player.line(targets, "green");
				for (const i of targets) {
					i.link();
				}
			}
		},
		ai: { halfneg: true },
	},
	jinglan: {
		audio: 2,
		trigger: { source: "damageSource" },
		forced: true,
		async content(event, trigger, player) {
			var delta = player.countCards("h") - player.hp;
			if (delta > 0) {
				player.chooseToDiscard("h", 4, true);
			} else if (delta == 0) {
				player.chooseToDiscard("he", true);
				player.recover();
			} else {
				player.damage("fire", "nosource");
				player.draw(5);
			}
		},
		ai: { halfneg: true },
	},
};

export const translate = {
	caimaozhangyun: "蔡瑁张允",
	lianzhou: "连舟",
	lianzhou_info: "锁定技，准备阶段，你横置你的武将牌。然后你可横置任意名体力值等于你的角色。",
	jinglan: "惊澜",
	jinglan_info: "锁定技，当你造成伤害后，若你的手牌数：大于体力值，你弃置四张手牌；等于体力值，你弃置一张牌并回复1点体力；小于体力值，你受到1点无来源火焰伤害并摸五张牌。",
	"#lianzhou1": "操练水军，以应东吴。",
	"#lianzhou2": "连锁环舟，方能共济。",
	"#jinglan1": "潮生潮落，风浪不息。",
	"#jinglan2": "狂风舟起，巨浪滔天。",
	"#caimaozhangyun:die": "丞相，冤枉，冤枉啊！",
};

export const characterTitle = {
	caimaozhangyun: "乘雷潜狡",
};

export const characterIntro = {
	caimaozhangyun: "蔡瑁，字德珪，生卒年不详。襄阳蔡州人，东汉末年荆州名士。少年时与曹操交好。初平元年（公元190年），刘表为荆州刺史。时宗贼猖獗，蔡瑁协助刘表诛杀宗贼，平定荆州之地，蔡瑁因此得刘表重用，并在刘表任镇南将军时担任他的军师。刘表病亡后，蔡瑁拥护刘表幼子刘琮继位，并逼迫他投降南征的曹操。蔡瑁在曹操麾下历任从事中郎、司马、长水校尉，受封汉阳亭侯。张允，生卒年不详，荆州牧刘表的外甥，与蔡瑁一样是刘表幼子刘琮的党羽。刘表病重之时，张允害怕刘表会把州牧之位传给长子刘琦，于是将远赴而来的刘琦阻于门外，不准他与刘表相见。曹操大军到达新野时，张允也随蔡瑁一同投降曹操。之后便隐没于历史之中，并无记载。在《三国演义》中，蔡瑁张允擅长水战，是东吴心腹大患。周瑜用反间计诱骗曹操除掉二人，使得曹军再无能够统领水军的大将。",
};

export const rank = "c";

export const rarity = "junk";
