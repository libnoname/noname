import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xujing: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["yuxu", "xjshijian"],
	},
};

export const skill = {
	//许靖
	yuxu: {
		audio: 2,
		trigger: { player: "useCardAfter" },
		filter(event, player) {
			var evt = event.getParent("phaseUse");
			if (!evt || evt.player != player) {
				return false;
			}
			return true;
		},
		direct: true,
		async content(event, trigger, player) {
			const draw = !player.hasMark("yuxu_used");
			if (draw) {
				const result = await player
					.chooseBool(get.prompt2("yuxu"))
					.set("ai", () => 1)
					.forResult();
				if (result.bool) {
					player.logSkill("yuxu");
					const next = player.draw();
					player.addMark("yuxu_used", 1, false);
					player.addTempSkill("yuxu_used", "phaseUseAfter");
					await next;
				}
				event.finish();
				return;
			}
			player.logSkill("yuxu");
			player.removeMark("yuxu_used", player.countMark("yuxu_used"), false);
			await player.chooseToDiscard("he", true);
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
			},
		},
	},
	xjshijian: {
		audio: 2,
		trigger: { global: "useCardAfter" },
		direct: true,
		filter(event, player) {
			if (event.player == player) {
				return false;
			}
			var evt = event.getParent("phaseUse");
			if (!evt || evt.player != event.player) {
				return false;
			}
			return (
				event.player
					.getHistory("useCard", function (evtt) {
						return evtt.getParent("phaseUse") == evt;
					})
					.indexOf(event) == 1 && player.countCards("he") > 0
			);
		},
		async content(event, trigger, player) {
			const next = player.chooseToDiscard("he", get.prompt("xjshijian", trigger.player), "弃置一张牌并令其获得技能〖誉虚〗至回合结束");
			next.set("logSkill", ["xjshijian", trigger.player]);
			next.set("check", get.attitude(player, trigger.player) > 0 && trigger.player.countCards("h") > 2);
			next.ai = function (card) {
				if (_status.event.check) {
					return 5 - get.value(card);
				}
				return -1;
			};
			const result = await next.forResult();
			if (result.bool) {
				trigger.player.addTempSkills("yuxu");
			}
		},
		ai: {
			expose: 0.25,
		},
	},
};

export const translate = {
	xujing: "OL许靖",
	xujing_prefix: "OL",
	yuxu: "誉虚",
	yuxu_info: `当你于出牌阶段内使用的牌结算结束后，若你此前于此阶段发动过此技能的次数为：偶数，你可以摸一张牌；奇数，你弃置一张牌。`,
	xjshijian: "实荐",
	xjshijian_info: `一名其他角色于其回合内使用的第二张牌结算完成后，你可弃置一张牌并令其获得技能${get.poptip("yuxu")}直到回合结束。`,
	"#yuxu1": "誉名浮虚，播流四海。",
	"#yuxu2": "誉虚之名，得保一时。",
	"#xjshijian1": "国家安危，在于足下。",
	"#xjshijian2": "行之得道，即社稷用宁。",
	"#xujing:die": "漂薄风波，绝粮茹草……",
};

export const characterTitle = {
	xujing: "选贤拔才",
};

export const characterIntro = {
	xujing: "许靖（？—222年），字文休。汝南郡平舆县（今河南省平舆县）人。汉末至三国蜀汉时期重臣、名士、评论家。许靖因与从弟许邵俱以品评人物而闻名于世。后被刘翊推举为孝廉，任尚书郎。曾先后投奔孔伷、陈祎、许贡、王朗等人，于孙策攻王朗前与家属俱避难交州，受到交趾太守士燮礼待。其后受益州牧刘璋邀请，相继为巴郡、广汉、蜀郡太守。于刘备包围成都时欲越墙叛逃，为刘璋所获。刘备定蜀后欲将其弃用，在法正的建议下方以其为左将军长史。建安二十三年（218年），刘备称汉中王，任命许靖为汉中王傅。章武元年（221年），刘备称帝，任命许靖为司徒，位列三公。章武二年（222年），去世。有文集二卷。",
};

export const rank = "bm";

export const rarity = "rare";
