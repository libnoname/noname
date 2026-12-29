import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ggbond: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["tangguo", "kangzhang"],
		names: "null|null",
	},
};

export const skill = {
	//🐷🐷侠
	tangguo: {
		audio: 2,
		forced: true,
		locked: false,
		trigger: { player: "useCardToPlayered" },
		filter(event, player) {
			return event.target == player || player.countMark("tangguo") > event.target.countCards("h");
		},
		logTarget: "target",
		async content(event, trigger, player) {
			if (player == trigger.target) {
				player.addMark(event.name, 1);
			} else {
				trigger.directHit.add(trigger.target);
				game.log(trigger.target, "不可响应", trigger.card);
			}
		},
		intro: { content: "mark" },
		onremove: true,
		group: "tangguo_draw",
		subSkill: {
			draw: {
				enable: "phaseUse",
				usable: 1,
				filter(event, player) {
					return player.hasMark("tangguo");
				},
				chooseButton: {
					dialog(event, player) {
						return ui.create.dialog("出牌阶段限一次，你可移去任意数量的“糖果”并摸等量张牌", "hidden");
					},
					chooseControl(event, player) {
						const choices = Array.from(Array(player.countMark("tangguo"))).map((v, i) => i + 1);
						return [...choices, "cancel2"];
					},
					check(event, player) {
						return player.countMark("tangguo");
					},
					backup(result, player) {
						return {
							audio: "tangguo",
							control: result.control,
							async content(event, trigger, player) {
								const { control: num } = get.info(event.name);
								player.removeMark("tangguo", num);
								await player.draw(num);
							},
						};
					},
					prompt(result, player) {
						return "移去任意数量的“糖果”并摸等量张牌";
					},
				},
				ai: {
					order: 1,
					result: { player: 1 },
				},
			},
			draw_backup: {},
		},
	},
	kangzhang: {
		audio: 2,
		trigger: { source: "damageSource" },
		filter(event, player) {
			return player != event.player && player.hasCards("h");
		},
		async cost(event, trigger, player) {
			const target = trigger.player;
			event.result = await player
				.chooseCard({
					prompt: `亢掌：将一张♠️手牌当做无次数限制的【杀】对${get.translation(target)}使用或将一张♥️手牌当做【桃】对自己使用`,
					position: "h",
					filterCard(card, player) {
						const { target } = get.event();
						if (!["spade", "heart"].includes(get.suit(card, player)) || !game.checkMod(card, player, "unchanged", "cardEnabled2", player)) return false;
						const cardx = get.autoViewAs({ name: get.suit(card, player) == "spade" ? "sha" : "tao", cards: [card] }, [card]);
						const targetx = get.suit(card, player) == "spade" ? target : player;
						return player.canUse(cardx, targetx, false, false);
					},
					ai(card) {
						const { player, target } = get.event();
						if (player.isDamaged() && get.suit(card) == "heart") return 1;
						if (get.effect(target, { name: "sha" }, player, player) > 0 && get.suit(card) == "heart") return 7 - get.value(card);
						return 0;
					},
				})
				.set("target", target)
				.forResult();
			if (event.result?.bool) {
				event.result.targets = [get.suit(event.result.cards[0]) == "spade" ? target : player];
			}
		},
		async content(event, trigger, player) {
			const {
				targets,
				cards: [card],
			} = event;
			const cardx = get.autoViewAs({ name: get.suit(card, player) == "spade" ? "sha" : "tao", cards: [card] }, [card]);
			await player.useCard({ card: cardx, targets, cards: [card], addCount: false });
		},
	},
};

export const translate = {
	ggbond: "猪猪侠",
	tangguo: "糖果",
	tangguo_info: "你使用牌指定自己为目标后，获得一个“糖果”标记。你使用牌指定其他角色为目标后，若“糖果”数大于其手牌数，其不能响应此牌。出牌阶段限一次，你可移去任意数量的“糖果”并摸等量张牌。",
	kangzhang: "亢掌",
	kangzhang_info: "当你对其他角色造成伤害后，你可将一张♠️手牌当做无次数限制的【杀】对其使用或将一张♥️手牌当做【桃】对自己使用。",
	"#tangguo1": "人生就像一盒糖果，每天都是好味道！",
	"#tangguo2": "我有好多棒棒糖！",
	"#kangzhang1": "吃我一招，降龙十巴掌！",
	"#kangzhang2": "这一掌，会很疼！",
	"#ggbond:die": "啊，我又变胖啦！",
};

export const characterTitle = {
	//注：此包武将称号多取自于线下制图，可能存在版本差异，线上暂无较统一的版本称号或暂缺）
	ggbond: "坚毅勇敢",
};

export const characterIntro = {
	ggbond: "猪猪侠（GG Bond），国产3D动画《猪猪侠》系列男主角，由广东咏声动漫打造，诞生于2005年。他是一只身披中国红披风、头戴虎头帽的小猪英雄，年龄8岁，性格善良勇敢、爱打抱不平，虽喜欢偷懒、耍小聪明，但内心极具正义感，口头禅是“我就是人见人爱、花见花开的猪猪侠”。不同系列中身份多变，曾任五灵卫、变身战队成员、星际特工等，为童话世界的草根英雄，与菲菲关系密切。",
};

export const rank = "a";

export const rarity = "legend";
