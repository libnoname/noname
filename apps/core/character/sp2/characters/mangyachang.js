import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	mangyachang: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["spjiedao"],
		names: "null|null",
	},
};

export const skill = {
	//和沙摩柯一起上线的新服三将
	spjiedao: {
		audio: 2,
		trigger: { source: "damageBegin1" },
		filter(event, player) {
			return player.isDamaged() && game.getGlobalHistory("everything", evt => evt.name === "damage" && evt.source === player, event).indexOf(event) === 0 && event.player.isIn();
		},
		logTarget: "player",
		check(trigger, player) {
			if (get.attitude(player, trigger.player) >= -1) {
				return false;
			}
			return !trigger.player.hasSkillTag("filterDamage", null, {
				player: player,
				card: trigger.card,
			});
		},
		async cost(event, trigger, player) {
			const num = player.getDamagedHp();
			const map = {};
			const controls = [];
			for (let i = 1; i <= num; i++) {
				const cn = get.cnNumber(i, true);
				map[cn] = i;
				controls.push(cn);
			}
			controls.push("cancel2");
			const result = await player
				.chooseControl({
					controls,
					prompt: get.prompt2(event.skill, trigger.player),
					ai: () => {
						if (!lib.skill.spjiedao.check(_status.event.getTrigger(), player)) {
							return "cancel2";
						}
						return get.cnNumber(_status.event.goon, true);
					},
				})
				.set("goon", num)
				.forResult();
			event.result = {
				bool: result.control !== "cancel2",
				cost_data: map[result.control] || 1,
			};
		},
		async content(event, trigger, player) {
			const selectedNum = event.cost_data;
			trigger.num += selectedNum;
			player
				.when({ global: "damageEnd" })
				.filter(evt => evt === trigger)
				.step(async (event, trigger, player) => {
					if (!trigger.player.isIn()) {
						return;
					}
					await player.chooseToDiscard({
						selectCard: selectedNum,
						forced: true,
						position: "he",
					});
				});
		},
	},
};

export const translate = {
	mangyachang: "忙牙长",
	spjiedao: "截刀",
	spjiedao_info: "当你每回合第一次造成伤害时，你可令此伤害至多+X（X为你损失的体力值）。然后若受到此伤害的角色没有死亡，你弃置等同于此伤害加值的牌。",
	"#spjiedao1": "我这大刀，可是不看情面的。",
	"#spjiedao2": "截头大刀的威力，你来尝尝？",
	"#mangyachang:die": "黄骠马也跑不快了……",
};

export const characterTitle = {
	mangyachang: "截头蛮锋",
};

export const characterIntro = {
	mangyachang: "南蛮王孟获的部将，使一口截头大刀，骑一匹黄骠马。率军与蜀军交战，战败王平。后被平北将军马岱斩杀。只出现在《三国演义》里，正史中无此人。",
};

export const rank = "bm";

export const rarity = "junk";
