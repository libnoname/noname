import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	wangjun: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["zhujian", "duansuo"],
		groupBorder: "jin",
	},
};

export const skill = {
	// 灭霸
	zhujian: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterTarget(card, player, target) {
			return target.countCards("e") > 0;
		},
		selectTarget: [2, Infinity],
		multiline: true,
		multitarget: true,
		filter(event, player) {
			return game.countPlayer(current => current.countCards("e") > 0) >= 2;
		},
		async content(event, trigger, player) {
			const targets = event.targets;
			await game.asyncDraw(targets);
		},
		ai: {
			order: 8,
			result: { target: 1 },
		},
	},
	duansuo: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterTarget(card, player, target) {
			return target.isLinked();
		},
		selectTarget: [1, Infinity],
		multiline: true,
		multitarget: true,
		filter(event, player) {
			return game.countPlayer(current => current.isLinked());
		},
		async content(event, trigger, player) {
			var targets = event.targets.sortBySeat();
			for (var i of targets) {
				await i.link(false);
			}
			for (var i of targets) {
				await i.damage("fire");
			}
		},
		ai: {
			order: 2,
			result: { target: -1 },
		},
	},
};

export const translate = {
	wangjun: "手杀王濬",
	wangjun_prefix: "手杀",
	zhujian: "筑舰",
	zhujian_info: "出牌阶段限一次。你可以令至少两名装备区里有牌的角色各摸一张牌。",
	duansuo: "断索",
	duansuo_info: "出牌阶段限一次。你可以重置任意名处于连环状态的角色，然后对这些角色各造成1点火焰伤害。",
	"#zhujian1": "修橹筑楼舫，伺时补金瓯。",
	"#zhujian2": "连舫披金甲，王气自可收。",
	"#duansuo1": "吾心如炬，无碍寒江铁索。",
	"#duansuo2": "熔金断索，克敌建功！",
	"#wangjun:die": "问鼎金瓯碎，临江铁索寒……",
};

export const characterTitle = {
	wangjun: "顺流长驱",
};

export const characterIntro = {
	wangjun: "王濬（207年～286年），字士治，小名阿童，弘农郡湖县（今河南省灵宝市阌乡）人。西晋时期名将。王濬出身世家，博学多闻，容颜英俊，多谋善战。举秀才出身，起家河东郡从事。泰始八年（272年），担任广汉太守，平定益州叛乱，迁益州刺史。利用长江上游地势之利，修造战船，组建强大的水军。上书晋武帝，促成晋灭吴之战。咸宁六年（280年），率兵顺流而下，熔毁横江铁链，攻克丹阳郡，率先攻取石头城，接受吴末帝孙皓投降，完成西晋统一大业。凭借功勋，拜辅国将军、步兵校尉，册封襄阳侯。为避猜忌，纵情享受，累迁特进、抚军大将军、开府仪同三司、散骑常侍、后军将军等。太康六年十二月（286年1月18日），王濬去世，享年八十岁，谥号为“武”，安葬于柏谷山。",
};

export const rank = "bp";

export const rarity = "rare";
