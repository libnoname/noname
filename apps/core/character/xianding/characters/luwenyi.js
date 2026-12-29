import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	luwenyi: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["dccaiyun", "dcqieyan"],
		names: "陆|null",
	},
};

export const skill = {
	//陆文漪
	dccaiyun: {
		audio: 2,
		usable: 1,
		enable: "phaseUse",
		filterTarget: lib.filter.notMe,
		async content(event, trigger, player) {
			const target = event.targets[0];
			const types = lib.inpile.map(name => get.type2(name)).unique();
			const { control } = await player
				.chooseControl({
					prompt: `才韵：与${get.translation(target)}各获得一张指定类型的牌`,
					controls: types,
					ai: () => {
						return "trick";
					},
				})
				.forResult();
			for (const i of [player, target]) {
				const card = get.cardPile2(card => get.type2(card) === control, "random");
				if (card) {
					await i.gain(card, "gain2");
				} else {
					i.chat("没牌");
				}
			}
			for (const i of [player, target]) {
				i.addSkill("dccaiyun_eff");
				i.storage["dccaiyun_eff"] = [control, 2];
			}
			player.when({ player: "phaseBegin" }).step(() => {
				player.removeSkill("dccaiyun_eff");
				target.removeSkill("dccaiyun_eff");
			});
		},
		subSkill: {
			eff: {
				charlotte: true,
				forced: true,
				trigger: { player: "useCard" },
				filter(event, player) {
					const type = player.getStorage("dccaiyun_eff")[0];
					return get.type2(event.card) === type && player.getStorage("dccaiyun_eff")[1] > 0;
				},
				async content(event, trigger, player) {
					const type = player.getStorage("dccaiyun_eff")[0];
					const cards = [];
					for (const i of [0, 1]) {
						const card = get.cardPile2(card => get.type2(card) !== type && !cards.includes(card), "random");
						if (card) {
							cards.push(card);
						}
					}
					if (cards.length) {
						await player.gain(cards, "gain2");
					} else {
						player.chat("无牌");
					}
					player.storage["dccaiyun_eff"][1]--;
				},
				mark: true,
				intro: {
					onremove: true,
					content(storage, player) {
						return `使用${get.translation(storage[0])}牌后，随机获得牌堆中与之类型不同的两张牌。（剩余${get.cnNumber(storage[1])}次）`;
					},
				},
			},
		},
		ai: {
			order: 10,
			result: {
				target: 1,
			},
		},
	},
	dcqieyan: {
		audio: 2,
		forced: true,
		trigger: {
			global: ["useCard", "useCardAfter"],
		},
		filter(event, player, name) {
			const target = event.player;
			if (target === player) {
				return false;
			}
			if (name === "useCard") {
				return event.card && (get.type(event.card) === "trick" || (get.type(event.card) === "basic" && !["shan", "tao", "jiu", "du"].includes(event.card.name))) && get.distance(target, player) <= 1;
			} else {
				//同步新杀结算，延时锦囊不计算
				return event.targets?.includes(player) && get.type(event.card) !== "delay";
			}
		},
		async content(event, trigger, player) {
			if (event.triggername === "useCard") {
				trigger.directHit.add(player);
			} else {
				const target = trigger.player;
				const bool1 = target.inRange(player);
				target.addTempSkill("dcqieyan_distance");
				const map = target.getStorage("dcqieyan_distance", new Map());
				const num = (map.has(player) ? map.get(player) : 0) + 1;
				map.set(player, num);
				target.setStorage("dcqieyan_distance", map, true);
				const bool2 = target.inRange(player);
				if (bool1 && !bool2) {
					await player.recover();
					await player.draw(2);
				}
			}
		},
		subSkill: {
			distance: {
				charlotte: true,
				onremove: true,
				intro: {
					markcount: () => null,
					content(storage, player) {
						const map = player.getStorage("dcqieyan_distance", new Map());
						if (!map.size) {
							return "无效果";
						}
						return Array.from(map.keys())
							.map(current => `计算与${get.translation(current)}的距离+${map.get(current)}`)
							.join("<br>");
					},
				},
				mod: {
					globalFrom(from, to, num) {
						const map = from.getStorage("dcqieyan_distance", new Map());
						if (map.has(to)) {
							return num + map.get(to);
						}
					},
				},
			},
		},
	},
};

export const translate = {
	luwenyi: "陆文漪",
	dccaiyun: "才韵",
	dccaiyun_info: "出牌阶段限一次，你可选择一名其他角色并指定一种牌的类型，你与其各从牌堆随机获得一张该类型的牌，然后直到你的下个回合开始，你与其使用该类型的牌时，从牌堆随机获得两张与使用的牌类型不同的牌（每人至多两次）。",
	dcqieyan: "怯言",
	dcqieyan_info: "锁定技，你不能响应与你距离为1的角色使用的牌。其他角色使用牌（延时锦囊除外）指定你为目标结算完毕后，本回合其与你计算距离+1，若你因此脱离其攻击范围，你回复1点体力并摸两张牌。",
	"#dccaiyun1": "女，女子无才，非宜家之德。",
	"#dccaiyun2": "昭、琰之贤在册，当为行止之表。",
	"#dcqieyan1": "公、公子为何，这般看人家…",
	"#dcqieyan2": "想汝读过圣贤书，怎的如此轻薄。",
	"#luwenyi:die": "陆！伯！言！",
};

export const characterTitle = {
	luwenyi: "卷中避世",
};

export const characterIntro = {
	luwenyi: "陆文漪（生卒年不详），即陆逊之姐陆氏，嫁于吴国大臣顾邵。<br>陆文潏生性温静，寡于言辞，自幼好读书，经史子集无不涉猎，常闭户独坐，手不释卷。然性极羞怯，每遇生人便垂首避视，面颊飞红，言语嗫嚅不能成句。<br>与顾邵成亲后，生子顾谭、顾承，顾谭后为太子四友之一。",
};

export const rank = "ap";

export const rarity = "legend";
