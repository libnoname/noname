import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sunlang: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["dctingxian", "dcbenshi"],
	},
};

export const skill = {
	//孙狼
	dctingxian: {
		audio: 2,
		trigger: { player: "useCardToPlayered" },
		usable: 1,
		filter(event, player) {
			return event.card.name === "sha" && event.getParent()?.triggeredTargets3.length === event.targets.length;
		},
		async content(event, trigger, player) {
			const num = player.countCards("e") + 1;
			await player.draw(num);
			const maxTargets = Math.min(trigger.targets.length, num);
			const result = await player
				.chooseTarget({
					prompt: `铤险：是否令此杀对其中至多${get.cnNumber(maxTargets)}个目标无效？`,
					selectTarget: [1, maxTargets],
					filterTarget: (card, player, target) => _status.event.getTrigger().targets.includes(target),
					ai: target => 1 - get.effect(target, _status.event.getTrigger().card, _status.event.player, _status.event.player),
				})
				.forResult();
			if (!result.bool) {
				return;
			}
			player.line(result.targets);
			trigger.getParent()?.excluded.addArray(result.targets);
		},
	},
	dcbenshi: {
		audio: 2,
		forced: true,
		trigger: { player: "useCard1" },
		filter(event, player) {
			if (event.card.name !== "sha") {
				return false;
			}
			const card = event.card;
			const info = get.info(card);
			const select = get.copy(info.selectTarget);
			let range;
			if (select === undefined) {
				if (info.filterTarget === undefined) {
					return false;
				}
				range = [1, 1];
			} else if (typeof select === "number") {
				range = [select, select];
			} else if (get.itemtype(select) === "select") {
				range = select;
			} else if (typeof select === "function") {
				range = select(card, player);
				if (typeof range === "number") {
					range = [range, range];
				}
			}
			game.checkMod(card, player, range, "selectTarget", player);
			return range[1] === -1;
		},
		async content(event, trigger, player) {},
		mod: {
			attackRange(player, num) {
				return num + 1;
			},
			selectTarget(card, player, range) {
				if (card.name === "sha") {
					range[0] = -1;
					range[1] = -1;
				}
			},
		},
	},
};

export const translate = {
	sunlang: "孙狼",
	dctingxian: "铤险",
	dctingxian_info: "每回合限一次。当你使用【杀】指定最后一个目标后，你可以摸X张牌，然后可以令此【杀】对其中至多X个目标无效（X为你装备区的牌数+1）。",
	dcbenshi: "奔矢",
	dcbenshi_info: "锁定技。①你的攻击范围+1。②由你使用的【杀】的牌面信息中的“使用目标”产生的规则改为“攻击范围内的所有角色”。",
	"#dctingxian1": "大争之世，当举兵行义。",
	"#dctingxian2": "聚兵三千众，可为天下先。",
	"#dcbenshi1": "今，或为鱼肉，或为刀俎。",
	"#dcbenshi2": "所征徭者必死，可先斩之。",
	"#sunlang:die": "为关将军死，无憾……",
};

export const characterTitle = {
	sunlang: "恶惮远役",
};

export const characterIntro = {
	sunlang: "孙狼（生卒年不详），东汉末农民起义军首领。建安二十三年（218）陆浑（今河南嵩县东北）县长张固发民服徭役，百姓惶俱，狼等乘机发动起义，杀县主簿，攻破县城，后南下投奔蜀将关羽。",
};

export const rank = "b";

export const rarity = "rare";
