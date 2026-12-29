import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zhujun: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["gongjian", "kuimang"],
	},
};

export const skill = {
	gongjian: {
		audio: 2,
		trigger: { global: "useCardToPlayered" },
		usable: 1,
		logTarget(event) {
			return event.parent.gongjian_targets.filter(target => event.targets.includes(target) && target.hasCards("he"));
		},
		filter(event, player) {
			if (event.card.name !== "sha" || !event.isFirstTarget) {
				return false;
			}
			return event.parent.gongjian_targets?.some(target => event.targets.includes(target) && target.hasCards("he")) === true;
		},
		check(event, player) {
			const targets = event.parent.gongjian_targets.filter(target => event.targets.includes(target) && target.hasCards("he"));
			let attitude = 0;
			for (const target of targets) {
				attitude += get.attitude(player, target);
			}
			return attitude < 0;
		},
		async content(event, trigger, player) {
			const targets = trigger.parent.gongjian_targets.filter(target => trigger.targets.includes(target));
			for (const target of targets) {
				await player
					.discardPlayerCard({
						target,
						forced: true,
						position: "he",
						selectButton: [1, 2],
					})
					.set("forceAuto", true);
			}
			const cards = game
				.getGlobalHistory("cardMove", evt => evt.player && evt.hs && evt.type === "discard" && evt.getParent(3) === event)
				.map(evt => [evt.hs, evt.player])
				.flatMap(([cards, playerx]) => cards.filter(card => get.name(card, playerx) === "sha" && get.position(card, true) === "d"));
			if (cards.length) {
				await player.gain({
					cards,
					animate: "gain2",
				});
			}
		},
		group: "gongjian_count",
		subSkill: {
			count: {
				trigger: { global: "useCard1" },
				silent: true,
				firstDo: true,
				filter(event, player) {
					return event.card && event.card.name === "sha";
				},
				async content(event, trigger, player) {
					if (player.storage.gongjian) {
						trigger.gongjian_targets = player.storage.gongjian;
					}
					player.storage.gongjian = trigger.targets;
				},
			},
		},
	},
	kuimang: {
		audio: 2,
		trigger: { global: "dieAfter" },
		forced: true,
		filter(event, player) {
			return player.getAllHistory("sourceDamage", damage => damage.player === event.player).length > 0;
		},
		async content(event, trigger, player) {
			await player.draw(2);
		},
	},
};

export const translate = {
	zhujun: "朱儁",
	gongjian: "攻坚",
	gongjian_info: "每回合限一次，当有角色使用【杀】指定第一个目标后，若此【杀】的目标和本局游戏内被使用的上一张【杀】的目标的交集A不为空，则你可以依次弃置A中所有角色的至多两张牌，然后获得以此法弃置的所有【杀】。",
	kuimang: "溃蟒",
	kuimang_info: "锁定技，一名角色死亡后，若你对其造成过伤害，你摸两张牌。",
	"#gongjian1": "善攻者，敌不知其所守。",
	"#gongjian2": "围解自出，势必意散。",
	"#kuimang1": "黄巾流寇，不过如此。",
	"#kuimang2": "黄巾作乱，奉旨平叛！",
	"#zhujun:die": "乞降不受，愿一战！",
};

export const characterTitle = {
	zhujun: "征无疑虑",
};

export const characterIntro = {
	zhujun: "朱儁（？－195年），字公伟。会稽郡上虞县（今浙江绍兴上虞区）人。东汉末年名将。朱儁出身寒门，赡养母亲，以好义轻财闻名，受乡里敬重。后被太守徐珪举为孝廉，任兰陵令，颇有治绩。再升任交州刺史，以家兵五千大破叛军，平定交州。战后以功封都亭侯，入朝为谏议大夫。光和七年（184年），黄巾起义爆发，朱儁以右中郎将、持节平定三郡之地，以功进封西乡侯，迁镇贼中郎将。又率军讨平黄巾，“威声满天下”。中平二年（185年），进拜右车骑将军，更封钱塘侯。后为河内太守，击退进逼的张燕。权臣董卓秉政时，想任朱儁为副手，遭其婉拒。其后出逃荆州，更屯军中牟，徐州刺史陶谦等欲推举他为太师，并传檄各州牧伯，相邀讨伐李傕、奉迎天子。但朱儁却奉诏入京任太仆。初平三年（192年），升任太尉、录尚书事。兴平元年（194年），行骠骑将军事，持节镇关东，因故未成行。兴平二年（195年），李傕与郭汜相互攻杀，郭汜扣留朱儁作为人质。朱儁性格刚烈，即日发病而死。",
};

export const rank = "b";

export const rarity = "junk";
