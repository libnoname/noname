import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	cuilie: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["dczijue", "dcchibi"],
	},
};

export const skill = {
	//崔烈
	dczijue: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterTarget: lib.filter.notMe,
		async content(event, trigger, player) {
			const { target, name } = event;
			const result = await target
				.chooseControl("两张", "三张", "四张")
				.set("prompt", "声明一个数字")
				.set("ai", () => {
					return get.event().resultx;
				})
				.set(
					"resultx",
					(() => {
						if (get.attitude(target, player) > 0 && player.getDamagedHp() < 2) {
							return "四张";
						}
						return "两张";
					})()
				)
				.forResult();
			target.popup(result.control, "wood");
			const num = result.index + 2;
			game.log(target, "声明的数字为", `#y${num}`);
			const result2 = await player
				.chooseToGive(target, "he", num, `交给${get.translation(target)}${get.cnNumber(num)}张牌，否则你摸${get.cnNumber(num)}张牌`)
				.set("ai", card => {
					const { player } = get.event();
					if (player.getDamagedHp() < 2) {
						return 0;
					}
					return 7 - get.value(card);
				})
				.forResult();
			if (result2?.bool && result2.cards?.length) {
				await player.recover();
				player.addTempSkill(`${name}_effect`, { player: "phaseBegin" });
				player.addMark(`${name}_effect`, num, false);
			} else {
				await player.draw(num);
			}
		},
		subSkill: {
			effect: {
				audio: "dczijue",
				charlotte: true,
				onremove: true,
				forced: true,
				locked: false,
				intro: { content: "其他角色计算与你的距离和你的拼点点数+#且你拼点时摸一张牌" },
				trigger: {
					player: "compare",
					target: "compare",
				},
				filter(event, player, name) {
					if (player != event.target && event.iwhile) {
						return false;
					}
					return player.countMark("dczijue_effect");
				},
				async content(event, trigger, player) {
					const key = player == trigger.player ? "num1" : "num2";
					trigger[key] = Math.min(13, trigger[key] + player.countMark(event.name));
					game.log(player, "的拼点牌点数+", player.countMark(event.name));
					await player.draw();
				},
				mod: {
					globalTo(from, to, num) {
						return num + to.countMark("dczijue_effect");
					},
				},
			},
		},
		ai: {
			order: 8,
			result: {
				target(player, target) {
					if (game.hasPlayer(current => get.attitude(player, current) > 0)) {
						return 1;
					}
					return get.sgnAttitude(player, target);
				},
				player: 1,
			},
		},
	},
	dcchibi: {
		audio: 2,
		trigger: { global: "useCardToPlayer" },
		filter(event, player) {
			if (event.player == player || event.player == event.target) {
				return false;
			}
			return get.distance(event.player, event.target) > 1 && player.canCompare(event.player);
		},
		logTarget: "player",
		check(event, player) {
			if (event.target != player && get.tag(event.card, "damage") && player.hp < 2) {
				return false;
			}
			return get.effect(event.target, event.card, event.player, player) < -2;
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const result = await player.chooseToCompare(target).forResult();
			const evt = trigger.getParent();
			if (result.bool) {
				evt.targets.length = 0;
				evt.all_excluded = true;
				if (evt.cards?.someInD()) {
					await player.gain(evt.cards.filterInD(), "gain2");
				}
			} else {
				player.tempBanSkill(event.name);
				if (!["basic", "trick"].includes(get.type(evt.card))) {
					return;
				}
				if (evt.targets.includes(player)) {
					return;
				}
				if (!lib.filter.targetEnabled2(evt.card, evt.player, player)) {
					return;
				}
				evt.targets.add(player);
			}
		},
	},
};

export const translate = {
	cuilie: "崔烈",
	dczijue: "赀爵",
	dczijue_info: "出牌阶段限一次，你可令一名其他角色声明2-4中的一个数字，你可交给其X张牌并回复1点体力，然后其他角色计算与你的距离和你的拼点牌点数+X直到你的下回合开始且你拼点时摸一张牌；若你未交给其牌，则你摸X张牌（X为其声明的数字）。",
	dcchibi: "斥避",
	dcchibi_info: "其他角色使用牌指定其计算距离大于1的角色为目标时，你可与其拼点：若你赢，你令此牌无效并获得此牌；若你没赢，你成为此牌的额外目标且此技能本回合失效。",
	"#dczijue1": "恨朱紫有价，怨寒门无阶。",
	"#dczijue2": "吾一腔才学，不当五百万钱否? ",
	"#dcchibi1": "凉州鄙夫，安敢立马君前! ",
	"#dcchibi2": "退! 退! 退! ",
	"#cuilie:die": "唉，尔以吾为瞽叟也。",
};

export const characterTitle = {
	cuilie: "镇纲责僭",
};

export const characterIntro = {
	cuilie: "崔烈（？—192年6月28日），字威考，冀州博陵郡安平县（今河北省安平县）人。东汉大臣、名士。中平二年（185年），耗费五百万钱，担任司徒。中平四年，迁太尉。初平元年（190年），受累于儿子崔钧讨伐董卓，逮捕入狱。初平三年（192年）四月，董卓受诛，崔烈释放出狱，担任城门校尉。同年六月，李傕与郭汜率领凉州军攻破长安，崔烈战死。崔烈有文才，所著诗、书、教、颂等凡四篇。",
};

export const rank = "bp";

export const rarity = "rare";
