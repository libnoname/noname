import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	lijue: {
		sex: "male",
		group: "qun",
		hp: 4,
		maxHp: 6,
		skills: ["xinfu_langxi", "xinfu_yisuan"],
	},
};

export const skill = {
	xinfu_langxi: {
		audio: 2,
		trigger: {
			player: "phaseZhunbeiBegin",
		},
		filter(event, player) {
			return game.hasPlayer(function (current) {
				return current != player && current.hp <= player.hp;
			});
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt(event.name.slice(0, -5)), "对一名体力值不大于你的其他角色造成0-2点随机伤害", (card, player, target) => {
					return target !== player && target.hp <= player.hp;
				})
				.set("ai", target => {
					const player = get.event().player,
						att = get.attitude(player, target);
					if (att > 0) {
						return 0;
					}
					return get.damageEffect(target, player, player);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			if (get.mode() !== "identity" || player.identity !== "nei") {
				player.addExpose(0.3);
			}
			event.num = get.rand(1, 6);
			const num = Math.ceil(event.num / 2 - 1);
			player.popup(num ? get.cnNumber(num) + "点" : "🐏袭");
			await target.damage(Math.ceil(event.num / 2 - 1));
		},
		ai: {
			threaten: 1.7,
		},
	},
	xinfu_yisuan: {
		usable: 1,
		audio: 2,
		trigger: {
			player: "useCardEnd",
		},
		check(event, player) {
			return get.value(event.cards) + player.maxHp * 2 - 18 > 0;
		},
		prompt2(event, player) {
			return `你可以减1点体力上限，然后获得${get.translation(event.cards.filterInD())}。`;
		},
		filter(event, player) {
			return player.isPhaseUsing() && get.type(event.card) === "trick" && event.cards.filterInD().length > 0;
		},
		async content(event, trigger, player) {
			await player.loseMaxHp();
			await player.gain({
				cards: trigger.cards.filterInD(),
				animate: "gain2",
				log: true,
			});
		},
	},
};

export const translate = {
	lijue: "李傕",
	xinfu_langxi: "狼袭",
	xinfu_langxi_info: "准备阶段，你可以对一名体力小于或等于你的其他角色造成0～2点随机伤害。",
	xinfu_yisuan: "亦算",
	xinfu_yisuan_info: "出牌阶段限一次。当你于出牌阶段内使用的锦囊牌结算结束后，你可以减1点体力上限并获得此牌对应的所有实体牌。",
	"#xinfu_langxi1": "袭夺之势，如狼噬骨。",
	"#xinfu_langxi2": "引吾至此，怎能不袭掠之？",
	"#xinfu_yisuan1": "吾亦能善算谋划。",
	"#xinfu_yisuan2": "算计人心，我也可略施一二。",
	"#lijue:die": "若无内讧，也不至如此……",
};

export const characterTitle = {
	lijue: "奸谋恶勇",
};

export const characterIntro = {
	lijue: "李傕（一说“傕”读音“què”）（？—198年），字稚然。北地郡泥阳县（今陕西省耀县）人，汉末群雄之一。东汉末年汉献帝时的军阀、权臣，官至大司马、车骑将军、开府、领司隶校尉、假节。<br>李傕本为董卓部将，后被董卓的女婿牛辅派遣至中牟与朱儁交战，大破朱儁，进而至陈留、颍川等地劫掠。初平三年（192年）董卓和牛辅被杀后，李傕归无所依，于是采用贾诩之谋，伙同郭汜、张济、樊稠等原董卓部曲将攻向长安。击败吕布，杀死王允等人，占领长安，把持朝廷大权。后诸将不和，李傕在会议上杀死了樊稠，又与郭汜分别劫持了汉献帝和众臣，相互交战，张济率兵赶来和解，于是二人罢兵，李傕出屯池阳黄白城，郭汜、张济等人随汉献帝东归前往弘农。<br>后来，李傕、郭汜、张济反悔，联合起来追击汉献帝，与杨奉、董承等人几番交战。汉献帝一路逃亡，狼狈不堪，到达安邑，与李傕等人讲和。不久，汉献帝被曹操迎往许都。建安三年（198年），曹操派谒者仆射裴茂召集关西诸将段煨等人征讨李傕，灭其三族。",
};

export const rank = "bp";

export const rarity = "epic";
