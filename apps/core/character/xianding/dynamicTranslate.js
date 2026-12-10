import { lib, game, ui, get, ai, _status } from "noname";

const dynamicTranslates = {
	dckaiji(player, skill) {
		const bool = player.storage[skill];
		let yang = "摸X张牌",
			yin = "弃置至多X张牌";
		if (bool) {
			yin = `<span class="bluetext">${yin}</span>`;
		} else {
			yang = `<span class="firetext">${yang}</span>`;
		}
		const start = `转换技，出牌阶段限一次，你可以：`,
			end = `（X为你的体力上限且至多为5）。`;
		return `${start}阳：${yang}；阴：${yin}${end}`;
	},
	dcranlv(player, skill) {
		if (!player.storage[skill]?.length) {
			return lib.translate[skill + "_info"];
		}
		let list = ["横置或重置至多四名角色", "摸三张牌", "弃置一名角色两张牌"];
		for (let i in list) {
			if (player.storage[skill][i] === false) {
				list[i] = `<span style="text-decoration: line-through;">${list[i]}</span>`;
			}
		}
		return `有角色受到非属性伤害后，你可选择一项执行后移除：1.${list[0]}；2.${list[1]}；3.${list[2]}。`;
	},
	dcsbxieshu(player, skill) {
		const usable = player.storage[skill] ? "" : "每回合限一次，";
		return `${usable}你使用牌指定其他角色为目标后，你可令此牌对其中一个目标无效并获得其一张牌。`;
	},
	dcsbjingmou(player) {
		const bool = player.storage.dcsbjingmou;
		let yang = "你可令此牌无效并弃置牌堆顶一张牌，若与此牌花色一致对其造成1点火焰伤害",
			yin = "此牌结算后将其交给任意一名角色";
		if (bool) {
			yin = `<span class="bluetext">${yin}</span>`;
		} else {
			yang = `<span class="firetext">${yang}</span>`;
		}
		const start = `转换技。①游戏开始时，你可以转换此技能状态；②任意角色出牌阶段开始时，若你未有记录的花色或牌类型，你可弃置任意张牌并秘密记录其中包含的至多三种花色与牌类型。有角色使用与你记录的花色或类型相同的牌时，移除该记录。`,
			end = `。若你移除过所有花色与类型，你获得${get.poptip("dcsbdingnan")}。`;
		return `${start}阳：${yang}；阴：${yin}${end}`;
	},
	dcsbzhubo(player, skill) {
		let awaken1 = false,
			awaken2 = false;
		if (player.storage["dcsbzhubo"]) {
			({ awaken1, awaken2 } = player.storage["dcsbzhubo"]);
		}
		let str = "有角色于其出牌阶段外造成伤害时";
		if (awaken2) str = "你于出牌阶段外造成或受到伤害时";
		else if (awaken1) str = "有角色于其出牌阶段外受到伤害时";
		let str2 = awaken2 ? "" : "失去1点体力并";
		let str3 = awaken2 ? "自己" : "其";
		return `每回合限一次，${str}，你可以${str2}选择一项：1.你与${str3}各摸两张牌；2.此伤害+1。`;
	},
	fengliao(player) {
		const bool = player.storage.fengliao;
		let yang = "你令其摸一张牌",
			yin = "你对其造成1点火焰伤害";
		if (bool) {
			yin = `<span class='bluetext'>${yin}</span>`;
		} else {
			yang = `<span class='firetext'>${yang}</span>`;
		}
		let start = "锁定技，转换技，你使用牌指定唯一目标后，",
			end = "。";
		return `${start}阳：${yang}；阴：${yin}${end}`;
	},
	dcquanshi(player, skill) {
		const bool = player.storage[skill];
		let yang = "摸此牌名字数张牌，若此牌造成伤害此技能视为未发动过",
			yin = "弃此牌名字数张牌，若此牌未造成伤害此技能视为未发动过";
		if (bool) {
			yin = `<span class="bluetext">${yin}</span>`;
		} else {
			yang = `<span class="firetext">${yang}</span>`;
		}
		const start = `转换技，每回合限一次，你使用牌时可令此牌不可响应，`,
			end = "。";
		return `${start}阳：${yang}；阴：${yin}${end}`;
	},
	dcsbyinmou(player) {
		const bool = player.storage.dcsbyinmou;
		let yang = "摸体力值张牌（至多摸五）",
			yin = "其弃置体力值张手牌";
		if (bool) {
			yin = `<span class="bluetext">${yin}</span>`;
		} else {
			yang = `<span class="firetext">${yang}</span>`;
		}
		const start = `转换技。①游戏开始时，你可以转换此技能状态；②每个回合结束时，若本回合有角色失去手牌数不小于其当前手牌数，你可观看牌堆顶三张牌并交给其中一名角色其中一张，此牌离开其手牌区时，`,
			end = "。";
		return `${start}阳：${yang}；阴：${yin}${end}`;
	},
	dcsbjunmou(player) {
		const bool = player.storage.dcsbjunmou;
		let yang = "此牌视为无距离次数限制的火【杀】并摸一张牌（你可额外摸一张牌并令此技能本阶段失效）",
			yin = "令你此颜色的当前手牌不计入手牌上限并可横置一名角色（你可额外横置一名角色并令此技能本阶段失效）";
		if (bool) {
			yin = `<span class="bluetext">${yin}</span>`;
		} else {
			yang = `<span class="firetext">${yang}</span>`;
		}
		const start = `转换技。①游戏开始时，你可以转换此技能状态；②一张牌结算结束后，若此牌的目标包括你，你可以选择一张手牌，`,
			end = "。";
		return `${start}阳：${yang}；阴：${yin}${end}`;
	},
	y_dc_dianhua(player) {
		let num = get.cnNumber(1 + player.countMark("y_dc_zhenyi"));
		return `准备阶段或结束阶段，你可以观看牌堆顶${num}张牌，然后获得其中一张牌，将其余牌以任意顺序放回牌堆顶。`;
	},
	dcsbjuemou(player) {
		const bool = player.storage.dcsbjuemou;
		let yang = "对自己造成1点伤害并摸已损失体力值数张牌",
			yin = "令一名角色弃置另一名角色一张牌并受到其造成的1点伤害";
		if (bool) {
			yin = `<span class="bluetext">${yin}</span>`;
		} else {
			yang = `<span class="firetext">${yang}</span>`;
		}
		const start = `转换技。①游戏开始时，你可以转换此技能状态；②当你使用锦囊牌时，${player.storage.dcsbjuemou_rewrite ? "或回合开始/结束时，" : ""}你可以：`,
			end = "。若你因此技能进入濒死，你将体力值回复至1点。";
		return `${start}阳：${yang}；阴：${yin}${end}`;
	},
	dcyuzhi(player) {
		let str = `1.弃置一张装备区内的牌，于下次需要使用【闪】响应此【杀】时视为使用之并失去此选项至你的回合开始；`;
		if (player.hasSkill("dcyuzhi_delete")) {
			str = `<span style="text-decoration:line-through;">${str}</span>`;
		}
		return `锁定技，当你成为【杀】的目标时，需选择一项执行：${str}2.此【杀】伤害+1。`;
	},
	dcdianlun(player) {
		let str = lib.translate["dcdianlun_info"];
		if (player.hasSkill("dcdianlun_double")) {
			str = str.replace("等量", "两倍");
		}
		return str;
	},
	dcsbshimou(player) {
		const bool = player.storage.dcsbshimou;
		let yang = "手牌数全场最低的角色",
			yin = "手牌数全场最高的角色";
		if (bool) {
			yin = `<span class='bluetext'>${yin}</span>`;
		} else {
			yang = `<span class='firetext'>${yang}</span>`;
		}
		let start = "转换技。①游戏开始可自选阴阳状态。②出牌阶段限一次，你可令一名",
			end = "将手牌调整至体力上限（至多摸五张）并视为使用一张仅指定单目标的普通锦囊牌（此牌牌名与目标由你指定）。若以此法摸牌，此牌可额外增加一个目标；若以此法弃牌，此牌额外结算一次。";
		return `${start}阳：${yang}；阴：${yin}${end}`;
	},
	old_dcsbkongwu(player) {
		const bool = player.storage.old_dcsbkongwu;
		let yang = "弃置其至多等量张牌",
			yin = "视为对其使用等量张【杀】";
		if (bool) {
			yin = `<span class='bluetext'>${yin}</span>`;
		} else {
			yang = `<span class='firetext'>${yang}</span>`;
		}
		let start = "转换技，出牌阶段限一次，你可以弃置至多体力上限张牌，选择一名其他角色：",
			end = "。此阶段结束时，若其手牌数和体力值均不大于你，其下回合摸牌阶段摸牌数-1且装备区里的所有牌失效。";
		return `${start}阳：${yang}；阴：${yin}${end}`;
	},
	dckengqiang(player) {
		let str = player.storage.dcshangjue ? "每回合每项各限一次" : "每回合限一次";
		str += "，当你使用伤害牌时，你可以选择一项：1.摸体力上限张牌；2.令此牌伤害+1且于此牌造成伤害时获得此牌对应的所有实体牌。";
		return str;
	},
	xinlvli(player) {
		var str = "每回合限一次";
		if (player.storage.choujue) {
			str += "（自己的回合内则改为限两次）";
		}
		str += "，当你造成";
		if (player.storage.beishui) {
			str += "或受到";
		}
		str += "伤害后，你可选择：1，若你的体力值大于你的手牌数，你摸X张牌；2，若你的手牌数大于你的体力值且你已受伤，你回复X点体力（X为你的手牌数与体力值之差）。";
		return str;
	},
	lvli(player) {
		var str = "每名角色的回合限一次";
		if (player.storage.choujue) {
			str += "（自己的回合内则改为限两次）";
		}
		str += "，你可以声明一个基本牌或普通锦囊牌的牌名，有随机概率视为使用之（装备区里的牌数越多，成功概率越大）";
		if (player.storage.beishui) {
			str += "。当你受到伤害后，你也可以以此法使用一张牌。";
		}
		return str;
	},
	bazhan(player) {
		const bool = player.storage.bazhan;
		let yang = "你可以将至多两张手牌交给一名其他角色",
			yin = "你可以获得一名其他角色的至多两张手牌";
		if (bool) {
			yin = `<span class='bluetext'>${yin}</span>`;
		} else {
			yang = `<span class='firetext'>${yang}</span>`;
		}
		let start = "转换技，出牌阶段限一次。",
			end = "。若以此法移动的牌包含【酒】或♥牌，则你可令得到此牌的角色执行一项：①回复1点体力。②复原武将牌。";
		return `${start}阳：${yang}；阴：${yin}${end}`;
	},
	zhiren(player) {
		return "当你于" + (player.hasSkill("yaner_zhiren") ? "一" : "你的") + "回合内使用第一张非转化牌时，你可依次执行以下选项中的前X项：①卜算X。②可弃置场上的一张" + (get.mode() == "guozhan" ? "牌" : "装备牌和延时锦囊牌") + "。③回复1点体力。④摸" + (get.mode() == "guozhan" ? "两" : "三") + "张牌。（X为此牌的名称的字数）。";
	},
	yuqi(player) {
		var info = lib.skill.yuqi.getInfo(player);
		return "每回合限两次。当有角色受到伤害后，若你至其的距离不大于<span class=thundertext>" + info[0] + "</span>，则你可以观看牌堆顶的<span class=firetext>" + info[1] + "</span>张牌。你将其中至多<span class=greentext>" + info[2] + "</span>张牌交给受伤角色，然后可以获得剩余牌中的至多<span class=yellowtext>" + info[3] + "</span>张牌，并将其余牌以原顺序放回牌堆顶。（所有具有颜色的数字至多为5）。";
	},
	caiyi(player) {
		const bool = player.storage.caiyi,
			list = player.storage.caiyi_info || [[], []],
			list1 = ["⒈回复X+1点体力。", "⒉摸X+2张牌。", "⒊复原武将牌。", "⒋随机执行一个已经移除过的阳选项"],
			list2 = ["⒈受到X+1点伤害。", "⒉弃置X+2张牌。", "⒊翻面并横置。", "⒋随机执行一个已经移除过的阴选项"];
		let yang = "",
			yin = "";
		for (let i = 0; i < 4; i++) {
			let clip1 = list1[i],
				clip2 = list2[i];
			if (list[0].includes(i)) {
				clip1 = '<span style="text-decoration:line-through;">' + clip1 + "</span>";
			}
			if (list[1].includes(i)) {
				clip2 = '<span style="text-decoration:line-through;">' + clip2 + "</span>";
			}
			yang += clip1;
			yin += clip2;
		}
		if (bool) {
			yin = `<span class='bluetext'>${yin}</span>`;
		} else {
			yang = `<span class='firetext'>${yang}</span>`;
		}
		let start = "转换技，结束阶段，你可令一名角色选择并执行一项，然后移除此选项。",
			end = "。（X为该阴阳态剩余选项的数量）。";
		return `${start}阳：${yang}；阴：${yin}${end}`;
	},
	dchuishu(player) {
		var list = lib.skill.dchuishu.getList(player);
		return "摸牌阶段结束时，你可以摸[" + list[0] + "]张牌。若如此做：你弃置[" + list[1] + "]张手牌，且当你于本回合内弃置第[" + list[2] + `]+1张牌后，你从弃牌堆中随机获得${get.poptip("dchuishu")}第三个括号数字张非基本牌。`;
	},
	dcshoutan(player) {
		const bool = player.storage.dcshoutan;
		let yang = "你可以弃置一张不为黑色的手牌",
			yin = "你可以弃置一张黑色手牌";
		if (bool) {
			yin = `<span class='bluetext'>${yin}</span>`;
		} else {
			yang = `<span class='firetext'>${yang}</span>`;
		}
		let start = "转换技，出牌阶段限一次，",
			end = "。";
		return `${start}阳：${yang}；阴：${yin}${end}`;
	},
	dcluochong(player) {
		return "每轮开始时，你可以弃置任意名角色区域里的共计至多[" + (4 - player.countMark("dcluochong")) + "]张牌，然后若你以此法弃置了一名角色的至少三张牌，则你方括号内的数字-1。";
	},
	dczhangcai(player) {
		return "当你使用或打出" + (player.hasSkill("dczhangcai_all") ? "" : "点数为8的") + "牌时，你可以摸X张牌（X为你手牌区里" + (player.hasSkill("dczhangcai_all") ? "与此牌点数相同" : "点数为8") + "的牌数且至少为1）。";
	},
	dcsbmengmou(player) {
		const bool = player.storage.dcsbmengmou;
		let yang = "你可以令该角色使用至多X张【杀】，且其每以此法造成1点伤害，你与其回复1点体力",
			yin = "你可令该角色打出至多X张【杀】，然后其失去Y点体力";
		if (bool) {
			yin = `<span class='bluetext'>${yin}</span>`;
		} else {
			yang = `<span class='firetext'>${yang}</span>`;
		}
		let start = "转换技。①游戏开始时，你可以转换此技能状态；②每回合每项各限一次，当你得到其他角色的牌后，或其他角色得到你的牌后：",
			end = "（X为你的体力上限，Y为X-其打出【杀】数）。";
		return `${start}阳：${yang}；阴：${yin}${end}`;
	},
	dcsbyingmou(player) {
		const bool = player.storage.dcsbyingmou;
		let yang = "你将手牌数摸至与其相同（至多摸五张），然后视为对其使用一张【火攻】",
			yin = "令一名手牌数为全场最大的角色对其使用手牌中所有的【杀】和伤害类锦囊牌（若其没有可使用的牌则将手牌数弃至与你相同）";
		if (bool) {
			yin = `<span class='bluetext'>${yin}</span>`;
		} else {
			yang = `<span class='firetext'>${yang}</span>`;
		}
		let start = "转换技。①游戏开始时，你可以转换此技能状态；②每回合限一次，你对其他角色使用牌后，你可以选择其中一名目标角色：",
			end = "。若其未因此受到伤害，你对其造成1点火焰伤害。";
		return `${start}阳：${yang}；阴：${yin}${end}`;
	},
	dcsbquanmou(player) {
		const bool = player.storage.dcsbquanmou;
		let yang = "当你于本阶段内下次对其造成伤害时，取消之",
			yin = "当你于本阶段内下次对其造成伤害后，你可以选择除其外的至多三名其他角色，对这些角色依次造成1点伤害";
		if (bool) {
			yin = `<span class='bluetext'>${yin}</span>`;
		} else {
			yang = `<span class='firetext'>${yang}</span>`;
		}
		let start = "转换技。①游戏开始时，你可以转换此技能状态；②出牌阶段每名角色限一次，你可以令一名攻击范围内的其他角色交给你一张牌。",
			end = "。";
		return `${start}阳：${yang}；阴：${yin}${end}`;
	},
	dcshouzhi(player) {
		let skillName = "dcshouzhi";
		if (player.storage.dcshouzhi_modified) {
			skillName += "_modified";
		}
		return lib.translate[`${skillName}_info`];
	},
	dcsbfumou(player) {
		const bool = player.storage.dcsbfumou;
		let yang = "并将这些牌交给另一名其他角色B，然后你与A各摸X张牌（X为A以此法失去的手牌数）",
			yin = "令A依次使用这些牌中所有其可以使用的牌（无距离限制且不可被响应）";
		if (bool) {
			yin = `<span class='bluetext'>${yin}</span>`;
		} else {
			yang = `<span class='firetext'>${yang}</span>`;
		}
		let start = "转换技。①游戏开始时，你可以转换此技能状态；②出牌阶段限一次，你可以观看一名其他角色A的手牌并展示其至多一半手牌：",
			end = "。";
		return `${start}阳：${yang}；阴：${yin}${end}`;
	},
	dcjueyan(player, skill) {
		let storage = player.storage[skill];
		let str = lib.translate[skill + "_info"];
		if (!storage) {
			return str;
		}
		let regex = /\[\d+\]/g;
		let index = 0;
		let result = str.replace(regex, (match, offset, string) => {
			if (index < storage.length - 1) {
				const resultx = `[${storage[index]}]`;
				index++;
				return resultx;
			}
			return match;
		});
		if (storage[3]) {
			result = result.replace("{与其拼点，若你赢，你}", "").replace("若你已经选择过所有选项，则你修改此技能，删除描述中{ }的内容。", "");
		}
		return result;
	},
	dcrejueyan(player, skill) {
		let storage = player.storage[skill];
		let str = lib.translate[skill + "_info"];
		if (!storage) {
			return str;
		}
		let regex = /\[\d+\]/g;
		let index = 0;
		let result = str.replace(regex, (match, offset, string) => {
			if (index < storage.length) {
				const resultx = `[${storage[index]}]`;
				index++;
				return resultx;
			}
			return match;
		});
		return result;
	},
	rencheng(player, skill) {
		const storage = player.storage[skill];
		if (!storage) {
			return lib.translate["rencheng_info"];
		}
		return lib.translate["rencheng_rewrite_info"];
	},
};
export default dynamicTranslates;
