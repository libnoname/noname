import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	weiqing: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["dcbeijin"],
	},
};

export const skill = {
	//卫青
	dcbeijin: {
		enable: "phaseUse",
		manualConfirm: true,
		async content(event, trigger, player) {
			player.addSkill("dcbeijin_effect");
			player.addSkill("dcbeijin_effect2");
			player.addTempSkill("dcbeijin_buff");
			await player.draw({ gaintag: ["dcbeijin_effect"] });
		},
		ai: {
			order: 20,
			result: {
				player(player) {
					return player.hasCard(card => card.hasGaintag("dcbeijin_effect"), "h") ? 0 : 1;
				},
			},
		},
		locked: false,
		mod: {
			aiValue(player, card, num) {
				if (card.name === "zhangba") {
					return num + 1145141919810;
				}
			},
		},
		subSkill: {
			effect: {
				charlotte: true,
				mod: {
					cardUsable(card) {
						if (get.number(card) === "unsure" || card.cards?.some(card => card.hasGaintag("dcbeijin_effect"))) {
							return Infinity;
						}
					},
					aiOrder(player, card, num) {
						const cards = (get.itemtype(card) === "card" ? [card] : card.cards) ?? [];
						if (player.getHp() === 1 && player.hasSkill("dcbeijin_buff")) {
							if (player.hasCard(card => card.hasGaintag("dcbeijin_effect") && !cards.includes(card), "h") && !player.hasCard(card => player.canSaveCard(card, player) && !cards.includes(card), "hs")) {
								return 0;
							}
						}
						if (cards.some(card => card.hasGaintag("dcbeijin_effect"))) {
							return num + 100;
						}
						return num / (get.tag(card, "recover") ? 1 : 1145141919810);
					},
				},
				trigger: { player: "useCard1" },
				filter(event, player) {
					return (
						event.addCount !== false &&
						player.hasHistory("lose", evt => {
							const evtx = evt.relatedEvent || evt.getParent();
							if (evtx !== event) {
								return false;
							}
							return Object.values(evt.gaintag_map).flat().includes("dcbeijin_effect");
						})
					);
				},
				forced: true,
				popup: false,
				firstDo: true,
				async content(event, trigger, player) {
					trigger.addCount = false;
					const stat = player.getStat().card;
					const name = trigger.card.name;
					if (typeof stat[name] === "number") {
						stat[name]--;
					}
				},
			},
			//这是一个永久效果
			effect2: {
				forced: true,
				popup: false,
				charlotte: true,
				trigger: { player: "dcbeijinBegin" },
				filter(event, player) {
					return player.hasCard(card => card.hasGaintag("dcbeijin_effect"));
				},
				async content(event, trigger, player) {
					await player.loseHp();
				},
			},
			buff: {
				charlotte: true,
				trigger: { player: ["useCard"] },
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					player.removeSkill(event.name);
					if (player.hasCard(card => card.hasGaintag("dcbeijin_effect"))) {
						await player.loseHp();
					}
				},
				mark: true,
				intro: { content: "本回合下次使用牌时，若手牌中有因【北进】得到的牌，你失去1点体力" },
			},
		},
	},
};

export const translate = {
	weiqing: "卫青",
	dcbeijin: "北进",
	dcbeijin_info: "出牌阶段，你可以摸一张牌（此牌使用时无次数限制）。若如此做，本回合你下次使用牌或发动此技能时，若你的手牌中有以此法得到的牌，则你失去1点体力。",
};

export const characterTitle = {
	weiqing: "决北锋驰",
};

export const characterIntro = {
	weiqing: "卫青（？－前106年），字仲卿。河东郡平阳县（今山西省临汾市）人。中国西汉时期军事家，民族英雄。汉武帝皇后卫子夫之弟、大司马骠骑将军霍去病之舅。卫青从小为牧童，受尽苦楚。成年后，在平阳公主府中为骑奴。后因卫子夫被选入宫，而受到武帝青睐，被提为建章监、侍中。后迁太中大夫。元光六年（前129年），升任车骑将军，在抵抗匈奴入侵的四路汉军三路均遭失利的情况下，于龙城之战大胜而归，得封关内侯。元朔二年（前127年），率军突袭匈奴，发起河南战役，一举收复河套地区，置朔方郡。因功进封为长平侯。元朔五年（前124年），匈奴分三路大举南下，卫青利用匈奴右贤王傲慢轻敌、麻痹大意的弱点，乘夜奔袭，围追堵杀，又获大胜。战后进拜大将军。次年，两度统领公孙敖等六将军出定襄，重创匈奴单于主力。元狩四年（前119年），与霍去病分兵北伐，在大漠遭遇单于主力，力战破敌，并追逐至赵信城，烧其积粟而还。此战后，匈奴远遁，“漠南无王庭”。卫青因功加拜大司马大将军，与霍去病同掌军政。元封五年（前106年），卫青病故。武帝赐谥号“烈”，允许其陪葬茂陵，并按照阴山形状为其修筑墓冢。卫青虽战功卓著，地位尊崇，但不以权势树党，不干预朝政。他勤恤士卒，颇得人心。一生七次出击匈奴，收取河南地，为汉武帝时期汉朝在汉匈战争中所取得的胜利作出巨大的贡献。其指挥骑兵集团进行沙漠作战的军事实践所反映的军事思想，具有创造性，受到后人重视。",
};

export const rank = "bp";

export const rarity = "epic";
