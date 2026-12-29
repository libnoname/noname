import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tengfanglan: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["luochong", "aichen"],
	},
};

export const skill = {
	//滕芳兰
	luochong: {
		audio: 2,
		trigger: { player: ["phaseZhunbeiBegin", "damageEnd"] },
		filter(event, player) {
			if (event.name == "damage") {
				var history = player.getHistory("damage");
				if (history.indexOf(event) != 0) {
					return false;
				}
			}
			var storage1 = player.storage.luochong_round,
				storage2 = player.getStorage("luochong");
			if (!storage1) {
				storage1 = [[], []];
			}
			for (var i = 0; i < 4; i++) {
				if (
					!storage1[0].includes(i) &&
					!storage2.includes(i) &&
					game.hasPlayer(function (current) {
						return !storage1[1].includes(current) && lib.skill.luochong.filterx[i](current);
					})
				) {
					return true;
				}
			}
			return false;
		},
		filterx: [target => target.isDamaged(), () => true, target => target.countCards("he") > 0, () => true],
		onremove: true,
		async cost(event, trigger, player) {
			let choiceList = ["令一名角色回复1点体力。", "令一名角色失去1点体力。", "令一名角色弃置两张牌。", "令一名角色摸两张牌。"],
				list = [];
			let storage1 = player.getStorage("luochong_round", null),
				storage2 = player.getStorage("luochong");
			if (!storage1) {
				storage1 = [[], []];
			}
			for (let i = 0; i < 4; i++) {
				if (storage2.includes(i)) {
					choiceList[i] = ["deleted", `<span style="text-decoration: line-through; opacity:0.5; ">${choiceList[i]}</span>`];
				} else if (
					storage1[0].includes(i) ||
					!game.hasPlayer(function (current) {
						return !storage1[1].includes(current) && lib.skill.luochong.filterx[i](current);
					})
				) {
					choiceList[i] = ["used", `<span style="opacity:0.5;">${choiceList[i]}</span>`];
				} else {
					choiceList[i] = [i, choiceList[i]];
					list.push(i);
				}
			}
			if (!list.length) {
				return;
			}
			list.push("cancel2");
			let gett = choice => {
				if (choice == "cancel2") {
					return 0.1;
				}
				let max = 0,
					func = [
						target => {
							if (target.isDamaged()) {
								max = Math.max(max, get.recoverEffect(target, player, player));
							}
						},
						target => {
							max = Math.max(max, get.effect(target, { name: "losehp" }, player, player));
						},
						target => {
							let num = target.countDiscardableCards(player, "he");
							if (num > 0) {
								max = Math.max(max, Math.sqrt(Math.min(2, num)) * get.effect(target, { name: "guohe_copy2" }, player, player));
							}
						},
						target => {
							max = Math.max(max, 2 * get.effect(target, { name: "draw" }, player, player));
						},
					][choice];
				game.countPlayer(current => {
					if (!storage1[1].includes(current)) {
						func(current);
					}
				});
				return max;
			};
			const choice = list.sort((a, b) => {
				return gett(b) - gett(a);
			})[0];
			const { bool, targets, links } = await player
				.chooseButtonTarget({
					createDialog: [get.prompt(event.skill), [choiceList, "textbutton"]],
					filterButton(button) {
						return typeof button.link == "number";
					},
					choice: choice,
					targetx: storage1[1],
					complexTarget: true,
					filterTarget(card, player, target) {
						const { targetx: targets } = get.event(),
							buttons = ui.selected.buttons;
						if (!buttons?.length || typeof buttons[0].link != "number") {
							return false;
						}
						const filter = get.info("luochong")?.filterx[buttons[0].link];
						return !targets.includes(target) && filter(target);
					},
					ai1(button) {
						if (button.link == get.event().choice) {
							return 1;
						}
						return 0;
					},
					ai2(target) {
						const buttons = ui.selected.buttons;
						if (!buttons?.length || typeof buttons[0].link != "number") {
							return 0;
						}
						let filter = [
							(player, target) => {
								return get.recoverEffect(target, player, player);
							},
							(player, target) => {
								return get.effect(target, { name: "losehp" }, player, player);
							},
							(player, target) => {
								return get.effect(target, { name: "guohe_copy2" }, player, player) * Math.sqrt(Math.min(2, target.countCards("he")));
							},
							(player, target) => {
								return 2 * get.effect(target, { name: "draw" }, player, player);
							},
						][buttons[0].link];
						return filter(get.player(), target);
					},
				})
				.forResult();
			event.result = {
				bool: bool,
				targets: targets,
				cost_data: links,
			};
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
				cost_data: [index],
			} = event;
			if (player != target) {
				player.addExpose(0.2);
			}
			player.addTempSkill("luochong_round", "roundStart");
			if (!player.getStorage("luochong_round", null)) {
				player.setStorage("luochong_round", [[], []]);
			}
			player.storage.luochong_round[0].push(index);
			player.storage.luochong_round[1].push(target);
			switch (index) {
				case 0:
					await target.recover();
					break;
				case 1:
					await target.loseHp();
					break;
				case 2:
					await target.chooseToDiscard(true, "he", 2);
					break;
				case 3:
					await target.draw(2);
					break;
			}
		},
		subSkill: {
			round: {
				charlotte: true,
				onremove: true,
			},
		},
	},
	aichen: {
		audio: 2,
		trigger: { player: "dying" },
		forced: true,
		filter(event, player) {
			return player.hasSkill("luochong", null, null, false) && player.getStorage("luochong").length < 3;
		},
		async content(event, trigger, player) {
			//var num=1-player.hp;
			//if(num>0) player.recover(num);
			const list = [];
			const choiceList = ["令一名角色回复1点体力。", "令一名角色失去1点体力。", "令一名角色弃置两张牌。", "令一名角色摸两张牌。"];
			const storage2 = player.getStorage("luochong");
			for (let i = 0; i < 4; i++) {
				if (storage2.includes(i)) {
					choiceList[i] = '<span style="text-decoration: line-through; opacity:0.5; ">' + choiceList[i] + "</span>";
				} else {
					list.push("选项" + get.cnNumber(i + 1, true));
				}
			}
			const result = await player
				.chooseControl(list)
				.set("prompt", "哀尘：选择移去一个〖落宠〗的选项")
				.set("choiceList", choiceList)
				.set("ai", function () {
					var controls = _status.event.controls.slice(0);
					var list = ["选项三", "选项四", "选项二", "选项一"];
					for (var i of list) {
						if (controls.includes(i)) {
							return i;
						}
					}
					return 0;
				})
				.forResult();
			const index = ["选项一", "选项二", "选项三", "选项四"].indexOf(result.control);
			player.markAuto("luochong", [index]);
			game.log(player, "移去了", "#g【落宠】", "的", "#y" + ["令一名角色回复1点体力", "令一名角色失去1点体力", "令一名角色弃置两张牌", "令一名角色摸两张牌"][index], "的选项");
		},
		ai: {
			combo: "luochong",
			neg: true,
		},
	},
};

export const translate = {
	tengfanglan: "OL滕芳兰",
	tengfanglan_prefix: "OL",
	luochong: "落宠",
	luochong_info: "准备阶段开始时/当你于一回合内首次受到伤害后，你可选择本轮内未选择过的一项（每名角色每轮限选一次）：⒈令一名角色回复1点体力。⒉令一名角色失去1点体力。⒊令一名角色弃置两张牌。⒋令一名角色摸两张牌。",
	aichen: "哀尘",
	aichen_info: `锁定技，当你进入濒死状态时，若${get.poptip("luochong")}中的剩余选项数大于1，则你选择移去${get.poptip("luochong")}中的一个选项。`,
	"#luochong1": "宠至莫言非，思移难恃貌。",
	"#luochong2": "君王一时情，安有恩长久。",
	"#aichen1": "泪干红落面，心结发垂头。",
	"#aichen2": "思君一叹息，苦泪无言垂。",
	"#tengfanglan:die": "封侯归命，夫妻同归……",
};

export const dynamicTranslate = {
	luochong(player) {
		var storage = player.getStorage("luochong");
		var str = "准备阶段开始时/当你于一回合首次受到伤害后，你可选择本轮内未选择过的一项（每名角色每轮限选一次）：";
		var choiceList = ["⒈令一名角色回复1点体力。", "⒉令一名角色失去1点体力。", "⒊令一名角色弃置两张牌。", "⒋令一名角色摸两张牌。"];
		for (var i = 0; i < 4; i++) {
			if (storage.includes(i)) {
				choiceList[i] = '<span style="text-decoration: line-through;">' + choiceList[i] + "</span>";
			}
			str += choiceList[i];
		}
		return str;
	},
};

export const characterTitle = {
	tengfanglan: "铃兰凋落",
};

export const characterIntro = {
	tengfanglan: "滕芳兰，生卒年不详，北海剧县（今山东省寿光市）人，太常滕胤的族女，滕牧的女儿，吴末帝孙皓的皇后。永安元年（258年），孙皓为乌程侯时被聘为妃。元兴元年（264年），孙皓登基后被立为皇后。孙吴灭亡后，随孙皓迁居洛阳。",
};

export const rank = "am";

export const rarity = "epic";
