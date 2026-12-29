import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	mushun: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["dcjinjian", "dcshizhao"],
	},
};

export const skill = {
	//穆顺
	dcjinjian: {
		audio: 2,
		trigger: {
			player: "damageEnd",
			source: "damageSource",
		},
		forced: true,
		locked: false,
		filter(event, player, name) {
			return name === "damageSource" || (event.source && event.source !== player && event.source.isIn());
		},
		async content(event, trigger, player) {
			player.addMark("dcjinjian", 1);
			await game.delayx();
			const source = trigger.source;
			if (!source || source === player || !source.isIn() || !player.canCompare(source)) {
				return;
			}
			const goon = (player.countCards("h") === 1 || player.hasCard(card => get.value(card) <= 5 || get.number(card) > 10)) && (get.attitude(player, source) <= 0 || source.countCards("h") >= 4);
			const result = await player
				.chooseBool({
					prompt: `是否和${get.translation(source)}拼点？`,
					prompt2: "若你赢，则你恢复1点体力",
					ai: () => _status.event.goon,
				})
				.set("goon", goon)
				.forResult();
			if (!result.bool) {
				return;
			}
			player.line(source, "green");
			const result2 = await player.chooseToCompare(source).forResult();
			if (result2.bool) {
				await player.recover();
			}
		},
		intro: {
			name2: "劲",
			content: "mark",
		},
		mod: {
			attackRange(player, num) {
				return num + player.countMark("dcjinjian");
			},
		},
	},
	dcshizhao: {
		audio: 2,
		usable: 1,
		trigger: {
			player: ["loseAfter"],
			global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
		},
		forced: true,
		filter(event, player) {
			return player !== _status.currentPhase && !player.hasCards("h") && event.getl(player).hs.length > 0;
		},
		async content(event, trigger, player) {
			if (!player.hasMark("dcjinjian")) {
				player.addTempSkill("dcshizhao_effect");
				player.addMark("dcshizhao_effect", 1, false);
				await game.delayx();
				return;
			}
			player.removeMark("dcjinjian", 1);
			await player.draw(2);
		},
		subSkill: {
			effect: {
				audio: "dcshizhao",
				charlotte: true,
				onremove: true,
				trigger: { player: "damageBegin1" },
				forced: true,
				async content(event, trigger, player) {
					trigger.num += player.countMark(event.name);
					player.removeSkill(event.name);
				},
			},
		},
		ai: {
			combo: "dcjinjian",
			halfneg: true,
		},
	},
};

export const translate = {
	mushun: "穆顺",
	dcjinjian: "劲坚",
	dcjinjian_info: "①当你受到其他角色造成的伤害后或造成伤害后，你获得一枚“劲”。然后你可以和伤害来源拼点，若你赢，你恢复1点体力。②你的攻击范围+X（X为“劲”数）。",
	dcshizhao: "失诏",
	dcshizhao_info: "锁定技，每回合限一次，当你于回合外失去手牌后，若你没有手牌，且你：有“劲”，则你移去一枚“劲”并摸两张牌；没有“劲”，则你本回合下一次受到的伤害+1。",
	"#dcjinjian1": "卑微之人，脊中亦有七寸硬骨！",
	"#dcjinjian2": "目不识丁，胸中却含三分浩气！",
	"#dcshizhao1": "并无夹带，阁下多心了。",
	"#dcshizhao2": "将军多虑，顺安有忤逆之心？",
	"#mushun:die": "这，何来的大风？",
};

export const characterTitle = {
	mushun: "疾风劲草",
};

export const characterIntro = {
	mushun: "穆顺，小说《三国演义》中的人物，男，东汉末宦官。献帝欲修书与国舅伏完，共谋图曹公。因顺为宦官中之忠义可托者，乃命顺往送书。顺藏书于发中，潜出禁宫，径至完宅，将书呈上。及完回书付顺，顺乃藏于头髻内，辞完回宫。然公闻信，先于宫门等候，顺回遇公，公喝左右，遍搜身上，并无夹带，放行。忽然风吹落其帽。公又唤回，取帽视之，遍观无物，还帽令戴。顺双手倒戴其帽。公心疑，令左右搜其头发中，搜出伏完书来。公见书大怒，执下顺于密室问之，顺不肯招。当晚将顺、完等宗族二百余口，皆斩于市。",
};

export const rank = "c";

export const rarity = "junk";
