import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_fuhuanghou: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["rezhuikong", "olqiuyuan"],
	},
};

export const skill = {
	//OL界伏皇后
	olqiuyuan: {
		inherit: "qiuyuan",
		filter(event, player) {
			const { card } = event;
			return (
				(card.name == "sha" || (get.type(card) == "trick" && get.tag(card, "damage") && get.type(card) != "delay")) &&
				game.hasPlayer(current => {
					return current != player && !event.targets.includes(current) && lib.filter.targetEnabled(card, event.player, current);
				})
			);
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			const { card } = trigger;
			const name = get.name(card),
				type = get.type2(card);
			const result = await target
				.chooseToGive(
					(card, player) => {
						const name = get.name(card, player);
						return name != get.event().namex && get.type2(name) == get.event().type;
					},
					`交给${get.translation(player)}一张不为【${get.translation(name)}】的${get.translation(type)}牌，或成为${get.translation(card)}的额外目标`,
					player
				)
				.set("ai", card => {
					const { player, target } = get.event();
					return Math.sign(Math.sign(get.attitude(player, target)) - 0.5) * get.value(card);
				})
				.set("namex", name)
				.set("type", type)
				.forResult();
			if (!result?.bool) {
				trigger.getParent().targets.push(target);
				trigger.getParent().triggeredTargets2.push(target);
				game.log(target, "成为了", card, "的额外目标");
			}
		},
	},
};

export const translate = {
	ol_fuhuanghou: "OL界伏寿",
	ol_fuhuanghou_prefix: "OL界",
	olqiuyuan: "求援",
	olqiuyuan_info: "当你成为【杀】或伤害锦囊牌的目标时，你可以令另一名其他角色选择一项：1.交给你一张与此牌同类型且不同牌名的牌；2.成为此牌的额外目标。",
	"#olqiuyuan1": "我父伏完常有杀操之心，今当修书一封，秘密图之。",
	"#olqiuyuan2": "中朝能称忠义者，莫当黄门穆顺。",
	"#ol_fuhuanghou:die": "只恨邪风不静，不能杀了老贼……",
	"#rezhuikong_ol_fuhuanghou1": "曹贼一日不除，旦夕如不终日。",
	"#rezhuikong_ol_fuhuanghou2": "见许田曹瞒骖乘，叫人如芒在背。",
};

export const characterTitle = {
	ol_fuhuanghou: "巾帼拚生",
};

export const rank = "bp";

export const rarity = "rare";
