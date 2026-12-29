import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	wangshuang: {
		sex: "male",
		group: "wei",
		hp: 8,
		skills: ["spzhuilie"],
	},
};

export const skill = {
	//王双
	spzhuilie: {
		mod: {
			targetInRange(card) {
				if (card.name === "sha") {
					return true;
				}
			},
		},
		audio: 2,
		trigger: { player: "useCardToTargeted" },
		filter(event, player) {
			return event.card && event.card.name === "sha" && !player.inRange(event.target);
		},
		forced: true,
		logTarget: "target",
		async content(event, trigger, player) {
			const next = player.judge(card => {
				const type = get.subtype(card);
				return ["equip1", "equip4", "equip3", "equip6"].includes(type) ? 6 : -6;
			});
			next.judge2 = function (result) {
				return result.bool;
			};
			const result = await next.forResult();
			if (trigger.getParent().addCount !== false) {
				trigger.getParent().addCount = false;
				const stat = player.getStat();
				if (stat && stat.card && stat.card.sha) {
					stat.card.sha--;
				}
			}
			if (result.bool === true) {
				const map = trigger.customArgs;
				const id = trigger.target.playerid;
				if (!map[id]) {
					map[id] = {};
				}
				if (typeof map[id].extraDamage !== "number") {
					map[id].extraDamage = 0;
				}
				map[id].extraDamage += trigger.target.hp - 1;
			} else if (result.bool === false && get.type(result.card) !== "basic") {
				await player.loseHp();
				await player.gain(result.card);
			}
		},
		group: "spzhuilie_sha",
		subSkill: {
			sha: {
				silent: true,
				charlotte: true,
				trigger: { player: "useCardToTargeted" },
				filter(event, player) {
					return event.card && event.card.name === "sha";
				},
				async content(event, trigger, player) {
					trigger.target.addTempSkill("qinggang2");
					trigger.target.storage.qinggang2.add(trigger.card);
					trigger.target.markSkill("qinggang2");
				},
			},
		},
	},
	spzhuilie2: {
		onremove: true,
		intro: {
			content: "使用【杀】的次数上限+#",
		},
		mod: {
			cardUsable(card, player, num) {
				if (card.name === "sha") {
					return num + player.countMark("spzhuilie2");
				}
			},
		},
	},
};

export const translate = {
	wangshuang: "王双",
	spzhuilie: "追猎",
	spzhuilie2: "追猎",
	spzhuilie_info: "锁定技，你使用【杀】无距离限制和无视防具；当你使用【杀】指定目标后，若其不在你的攻击范围内，此【杀】不计入使用次数限制且你判定。若判定结果为武器牌或坐骑牌，此【杀】的伤害基数改为X（X为其体力值）。若为其他非基本牌，你失去1点体力并获得判定牌。",
	"#spzhuilie1": "哈哈！我喜欢，猎夺沙场的快感！",
	"#spzhuilie2": "追敌夺魂，猎尽贼寇。",
	"#wangshuang:die": "我居然，被蜀军所击倒……",
};

export const characterTitle = {
	wangshuang: "遏北的悍锋",
};

export const characterIntro = {
	wangshuang: "王双（？-228年），三国时期曹魏将领。蜀汉建兴六年（228年）冬，诸葛亮出散关，攻陈仓，后粮尽而退。王双率领骑兵追击蜀军，但在与蜀军的交战中被击败，王双也被蜀军所斩。在《三国演义》中，王双字子全，是陇西郡狄道县（今甘肃临洮县）人，有万夫不当之勇。在诸葛亮北伐期间，被魏延所斩。",
};

export const rank = "b";

export const rarity = "rare";
