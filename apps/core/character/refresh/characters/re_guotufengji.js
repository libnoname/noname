import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_guotufengji: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["rejigong", "shifei"],
		names: "郭|图-逢|记",
	},
};

export const skill = {
	//界郭图逢纪
	rejigong: {
		audio: 2,
		direct: true,
		trigger: { player: "phaseUseBegin" },
		async content(event, trigger, player) {
			const result = await player
				.chooseControl("一张", "两张", "三张", "cancel2")
				.set("prompt", get.prompt2("rejigong"))
				.set("ai", () => "三张")
				.forResult();
			if (result.control != "cancel2") {
				player.logSkill("rejigong");
				player.addTempSkill("rejigong2");
				player.draw(1 + result.index);
			}
		},
	},
	rejigong2: {
		audio: "rejigong",
		mod: {
			maxHandcardBase(player) {
				if (game.online) {
					return player.getStat("damage") || 0;
				}
				var num = 0;
				player.getHistory("sourceDamage", function (evt) {
					num += evt.num;
				});
				return num;
			},
		},
		trigger: { player: "phaseUseEnd" },
		forced: true,
		charlotte: true,
		sourceSkill: "rejigong",
		filter(event, player) {
			if (player.isHealthy()) {
				return false;
			}
			var num = 0;
			player.getHistory("sourceDamage", function (evt) {
				num += evt.num;
			});
			if (!num) {
				return false;
			}
			var num2 = 0;
			player.getHistory("gain", function (evt) {
				var evtx = evt.getParent(2);
				if (evtx.name == "rejigong" && evtx.player == player) {
					num2 += evt.cards.length;
				}
			});
			return num >= num2;
		},
		async content(event, trigger, player) {
			await player.recover();
		},
	},
};

export const translate = {
	re_guotufengji: "界郭图逢纪",
	re_guotufengji_prefix: "界",
	rejigong: "急攻",
	rejigong2: "急攻",
	rejigong_info: `出牌阶段开始时，你可以摸至多三张牌。若如此做，你本回合的手牌上限基数改为X，且此阶段结束时，若X不小于Y，则你回复1点体力。（X为你本回合内造成的伤害值之和，Y为你本回合内因此技能摸牌而得到的牌的数量总和）。`,
	"#rejigong1": "此时不战，更待何时！",
	"#rejigong2": "箭在弦上，不得不发！",
	"#re_guotufengji:die": "主公，我还有一计啊！",
	"#shifei_re_guotufengji1": "若依吾计而行，许昌旦夕可破！",
	"#shifei_re_guotufengji2": "先锋怯战，非谋策之过。",
};

export const characterTitle = {
	re_guotufengji: "凶蛇两端",
};

export const rank = "bp";

export const rarity = "rare";
