import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xiangxue_liushan: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["xiangxue", "zhiyong"],
	},
};

export const skill = {
	//想学刘禅
	xiangxue: {
		audio: 5,
		logAudio: index => (typeof index == "number" ? `xiangxue${index}.mp3` : 2),
		init(player, skill) {
			player.addSkill(skill + "_mark");
		},
		onremove(player, skill) {
			player.removeSkill(skill + "_mark");
		},
		forced: true,
		trigger: { player: "useCard" },
		filter(event, player) {
			const names = player
				.getAllHistory("useCard", evt => evt != event)
				.flatMap(evt => evt.card.name)
				.unique();
			const bool1 = !!player.storage.xiangxue2 === names.includes(event.card.name);
			const bool2 = player.storage.xiangxue1 || player.getStorage("xiangxue_mark").length % 2 === 0;
			return bool1 && bool2;
		},
		async content(event, trigger, player) {
			const num = player.storage.xiangxue1 ? 2 : 1;
			player.addMark(event.name, player.storage.xiangxue1 ? 1 : 2);
			await player.draw({ num });
			if (player.countMark(event.name) == 6) {
				player.logSkill(event.name, null, null, null, [3]);
				player.setStorage(event.name + "1", true, true);
			}
			if (player.countMark(event.name) == 9) {
				player.logSkill(event.name, null, null, null, [4]);
				player.setStorage(event.name + "2", true, true);
			}
			if (player.countMark(event.name) == 12) {
				player.logSkill(event.name, null, null, null, [5]);
				await player.removeSkills(event.name);
			}
		},
		marktext: "惘",
		intro: {
			name: "惘",
			content: "mark",
		},
		subSkill: {
			mark: {
				charlotte: true,
				silent: true,
				popup: false,
				firstDo: true,
				init(player, skill) {
					const names = player
						.getAllHistory("useCard")
						.flatMap(evt => evt.card.name)
						.unique();
					if (names.length) {
						player.setStorage(skill, names, true);
					}
				},
				onremove: true,
				intro: {
					content: "本局游戏已使用过：$",
				},
				trigger: { player: "useCard" },
				filter(event, player) {
					return !player.getStorage("xiangxue_mark").includes(event.card.name);
				},
				async content(event, trigger, player) {
					player.markAuto(event.name, [trigger.card.name]);
				},
			},
		},
	},
	zhiyong: {
		audio: 2,
		enable: "chooseToUse",
		filter(event, player) {
			const nums = [];
			if (!player.getStorage("zhiyong").includes("hs")) {
				nums.push(player.countCards("h"));
			}
			if (!player.getStorage("zhiyong").includes("2")) {
				nums.push(2);
			}
			if (!player.getStorage("zhiyong").includes("wang")) {
				nums.push(player.countMark("xiangxue"));
			}
			const card = get.autoViewAs({ name: "sha", isCard: true }, "unsure");
			return player.countCards("he") >= Math.min(...nums) && event.filterCard(card, player, event);
		},
		filterCard: lib.filter.cardDiscardable,
		position: "he",
		ignoreMod: true,
		check(card) {
			return 5 - get.value(card);
		},
		selectCard() {
			const nums = [],
				player = get.player();
			if (!player.getStorage("zhiyong").includes("hs")) {
				nums.push(player.countCards("h"));
			}
			if (!player.getStorage("zhiyong").includes("2")) {
				nums.push(2);
			}
			if (!player.getStorage("zhiyong").includes("wang")) {
				nums.push(player.countMark("xiangxue"));
			}
			return [Math.min(...nums), Math.max(...nums)];
		},
		complexCard: true,
		filterOk() {
			const nums = [],
				player = get.player();
			if (!player.getStorage("zhiyong").includes("hs")) {
				nums.push(player.countCards("h"));
			}
			if (!player.getStorage("zhiyong").includes("2")) {
				nums.push(2);
			}
			if (!player.getStorage("zhiyong").includes("wang")) {
				nums.push(player.countMark("xiangxue"));
			}
			return nums.includes(ui.selected.cards.length);
		},
		viewAs: {
			name: "sha",
			isCard: true,
			suit: "none",
			number: null,
			color: "none",
		},
		async precontent(event, trigger, player) {
			const { cards } = event.result;
			const num = cards?.length ?? 0;
			const skill = "zhiyong";
			event.result.cards = [];
			if (num == player.countCards("h")) {
				player.markAuto(skill, "hs");
			}
			if (num == 2) {
				player.markAuto(skill, "2");
			}
			if (num == player.countMark("xiangxue")) {
				player.markAuto(skill, "wang");
			}
			if ([1, 2, 3].includes(num)) {
				const result = await player
					.chooseTarget({
						prompt: `致用：弃置一名其他角色${get.cnNumber(num)}张牌或点“取消”摸${get.cnNumber(num)}张牌`,
						filterTarget(card, player, target) {
							return player != target && target.hasCards("he");
						},
						ai(target) {
							const { num, player } = get.event();
							return get.effect(target, { name: "guohe_copy", position: "he" }, player, player) * num - get.effect(player, { name: "draw" }, player, player) * num;
						},
					})
					.set("num", num)
					.forResult();
				if (result?.bool && result.targets?.length) {
					const target = result.targets[0];
					player.line(target);
					await player.discardPlayerCard({ target, forced: true, position: "he", selectButton: num });
				} else {
					await player.draw({ num });
				}
			} else {
				if (cards?.length) {
					await player.modedDiscard({ cards });
				}
			}
		},
		intro: {
			content(storage, player) {
				let str = "本局游戏已触发过：";
				if (storage.includes("hs")) {
					str += "[手牌数]";
				}
				if (storage.includes("2")) {
					str += "[2]";
				}
				if (storage.includes("wang")) {
					str += "[“惘”数]";
				}
				return str;
			},
		},
		hiddenCard(player, name) {
			const nums = [];
			if (!player.getStorage("zhiyong").includes("hs")) {
				nums.push(player.countCards("h"));
			}
			if (!player.getStorage("zhiyong").includes("2")) {
				nums.push(2);
			}
			if (!player.getStorage("zhiyong").includes("wang")) {
				nums.push(player.countMark("xiangxue"));
			}
			return name == "sha" && player.countCards("he") >= Math.min(...nums);
		},
		ai: {
			order: 5,
			respondSha: true,
			skillTagFilter(player, tag, arg) {
				if (arg == "respond") {
					return false;
				}
				const name = "sha";
				return lib.skill["zhiyong"].hiddenCard(player, name);
			},
			result: {
				player: 1,
			},
		},
	},
};

export const translate = {
	xiangxue_liushan: "刘禅",
	xiangxue_liushan_ab: "想学刘禅",
	xiangxue: "想学",
	xiangxue_info: "锁定技，你每使用两张未使用过的牌名的牌，获得等量个“惘”标记并摸一张牌，然后若“惘”数为：6，交换上文中的两个数字；9，删除上文中的未；12，失去此技能。",
	zhiyong: "致用",
	zhiyong_info: "每局游戏每项限一次，你可弃置对应数量张牌，视为使用一张普通【杀】：1.手牌数；2.2；3.“惘”数。若弃置牌数等于序号数，改为弃置一名其他角色对应数量张牌或摸等量张牌。",
	"#xiangxue1": "学而思之，则朕必不罔矣。",
	"#xiangxue2": "五年罔怠，三年思学，朕当为好学之人。",
	"#xiangxue3": "愈思则愈清，愈学则愈明。",
	"#xiangxue4": "此前所学之事，再思当可行之。",
	"#xiangxue5": "朕早有言在先，此生必能学会。",
	"#zhiyong1": "如今学业终成，朕可大显身手。",
	"#zhiyong2": "相父曾言学以致用，今日朕当理事！",
	"#xiangxue_liushan:die": "还是先睡一觉再学吧……",
};

export const dynamicTranslate = {
	xiangxue(player, skill) {
		const bool1 = player.storage.xiangxue1,
			bool2 = player.storage.xiangxue2;
		return `锁定技，你每使用${bool1 ? "一" : "两"}张${bool2 ? "" : "未"}使用过的牌名的牌，获得等量个“惘”标记并摸${bool1 ? "两" : "一"}张牌，然后若“惘”数为：6，交换上文中的两个数字；9，删除上文中的未；12，失去此技能。`;
	},
};

export const characterTitle = {
	xiangxue_liushan: "学海无涯",
};

export const characterIntro = {
	xiangxue_liushan: "刘禅凤怀学志，意欲致用；居尊秉政，行止多疏。早聆相试，常怀治国之念；久处深宫，少明济世之方。徒诵先贤之训，未施治乱之谋；空存守业之心，罕有兴邦之举。想学存志而不笃，致用乏术而难施。继昭烈之遗绪，守巴蜀之旧疆，身托安乐，名留后章。",
};

export const rank = "a";

export const rarity = "legend";
