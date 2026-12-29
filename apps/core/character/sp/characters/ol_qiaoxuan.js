import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_qiaoxuan: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["oltingji", "olxuanliu"],
	},
};

export const skill = {
	//桥玄
	oltingji: {
		audio: 2,
		mod: {
			inRange(from, to) {
				if (_status.currentPhase == from && !to.isDamaged()) {
					return true;
				}
			},
		},
		trigger: { global: "useCardToTargeted" },
		filter(event, player) {
			return event.target !== player && event.target.isIn() && !event.target.isDamaged() && _status.currentPhase === player;
		},
		forced: true,
		popup: false,
		async content(event, trigger, player) {
			trigger.getParent().directHit.add(trigger.target);
		},
	},
	olxuanliu: {
		audio: 2,
		trigger: {
			player: "phaseUseEnd",
		},
		filter(event, player) {
			return player.getHistory("sourceDamage", evt => {
				return evt.getParent("phaseUse") == event;
			}).length;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), (card, player, target) => {
					return target !== player;
				})
				.set("ai", target => {
					return get.attitude(get.player(), target);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			let target = event.targets[0];
			while (true) {
				await target.draw();
				const result = await target
					.chooseToUse({
						filterCard(card) {
							if (get.itemtype(card) != "card" || (get.position(card) != "h" && get.position(card) != "s")) {
								return false;
							}
							return lib.filter.filterCard.apply(this, arguments);
						},
						prompt: "是否使用一张手牌",
						addCount: false,
					})
					.forResult();
				if (
					result?.bool &&
					result.card &&
					player.getHistory("useCard", evt => {
						const card = evt.card;
						return !player.getStorage(event.name + "_save").includes(get.name(result.card, target)) && get.name(result.card, target) === get.name(card, target) && evt.getParent("phaseUse") === trigger;
					}).length
				) {
					player.markAuto(event.name + "_save", [get.name(result.card, target)]);
					player.addTempSkill(event.name + "_save");
				} else {
					return;
				}
			}
		},
		subSkill: {
			save: {
				charlotte: true,
				onremove: true,
			},
		},
	},
};

export const translate = {
	ol_qiaoxuan: "OL桥玄",
	ol_qiaoxuan_prefix: "OL",
	oltingji: "霆击",
	oltingji_info: "锁定技，你的回合内，未受伤的其他角色视为在你攻击范围内，且不能响应牌。",
	olxuanliu: "旋流",
	olxuanliu_info: "出牌阶段结束时，若你此阶段造成过伤害，你指定一名其他角色，其摸一张牌并可使用一张手牌。若其使用的牌与你此阶段使用过的牌同名，其重复此流程，每回合每牌名限一次。",
	"#oltingji1": "翦之恶暴，其怒如动发雷音，当振大汉天声。",
	"#oltingji2": "玄岂以一子之命，而纵国贼！",
	"#olxuanliu1": "彼之贤才，其涌如通流大川，当趋源头活水。",
	"#olxuanliu2": "玄岂以一己之私，而误忠良！",
	"#ol_qiaoxuan:die": "瞒小子，你可听到鹿鸣呦呦？",
};

export const characterTitle = {
	ol_qiaoxuan: "泛爱博容",
};

export const rank = "bm";
