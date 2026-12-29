import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	gongsunyuan: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["huaiyi"],
		names: "公孙|渊",
	},
};

export const skill = {
	huaiyi: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		delay: false,
		filter(event, player) {
			return player.countCards("h") > 0;
		},
		async content(event, trigger, player) {
			await player.showHandcards();

			const hs = player.getCards("h");
			const color = get.color(hs[0], player);
			if (hs.length === 1 || !hs.some((card, index) => index > 0 && get.color(card) !== color)) {
				return;
			}

			const colors = [];
			const bannedList = [];
			const indexs = Object.keys(lib.color);
			for (const card of player.getCards("h")) {
				const color = get.color(card, player);
				colors.add(color);
				if (!lib.filter.cardDiscardable(card, player, "huaiyi")) {
					bannedList.add(color);
				}
			}
			colors.removeArray(bannedList);
			colors.sort((a, b) => indexs.indexOf(a) - indexs.indexOf(b));

			let result;
			if (!colors.length) {
				return;
			}
			if (colors.length === 1) {
				result = { control: colors[0] };
			} else {
				result = await player
					.chooseControl({
						controls: colors.map(color => `${color}2`),
						prompt: "请选择弃置一种颜色的所有手牌",
						ai() {
							const player = get.player();
							if (player.countCards("h", { color: "red" }) == 1 && player.countCards("h", { color: "black" }) > 1) {
								return 1;
							}
							return 0;
						},
					})
					.forResult();
			}

			const control = result.control.slice(0, result.control.length - 1);
			const cards = player.getCards("h", { color: control });
			const num = cards.length;
			await player.discard({ cards });

			result = await player
				.chooseTarget({
					prompt: `请选择至多${get.cnNumber(num)}名有牌的其他角色，获得这些角色的各一张牌。`,
					filterTarget(card, player, target) {
						return target !== player && target.countCards("he") > 0;
					},
					selectTarget: [1, num],
					ai(target) {
						return -get.attitude(get.player(), target) + 0.5;
					},
				})
				.forResult();
			if (!result.bool || !result.targets?.length) {
				return;
			}
			const targets = result.targets;
			player.line(targets, "green");
			let gained = 0;
			for (const target of targets.sortBySeat()) {
				if (!player.isIn() || !target.countCards("he")) {
					continue;
				}
				const result = await player
					.gainPlayerCard({
						target,
						position: "he",
						forced: true,
					})
					.forResult();
				if (result.bool && result.cards?.length) {
					gained += result.cards.length;
				}
			}

			if (gained > 1) {
				await player.loseHp();
			}
		},
		ai: {
			order(item, player) {
				if (player.countCards("h", { color: "red" }) == 1) {
					return 10;
				}
				if (player.countCards("h", { color: "black" }) == 1) {
					return 10;
				}
				return 1;
			},
			result: {
				player: player => {
					if (get.color(player.getCards("h")) != "none") {
						return 0;
					}
					return 1;
				},
			},
		},
	},
};

export const translate = {
	gongsunyuan: "公孙渊",
	huaiyi: "怀异",
	huaiyi_info: "出牌阶段限一次，你可以展示所有手牌，若这些牌的颜色不全部相同，则你选择一种颜色并弃置该颜色的所有手牌，然后你可以获得至多X名其他角色的各一张牌（X为你以此法弃置的手牌数）。若你以此法得到的牌不少于两张，则你失去1点体力。",
	"#huaiyi1": "一生纵横，怎可对他人称臣！",
	"#huaiyi2": "此等小利，焉能安吾雄心？",
	"#gongsunyuan:die": "天不容我公孙家……",
};

export const characterTitle = {
	gongsunyuan: "狡徒悬海",
};

export const characterIntro = {
	gongsunyuan: "辽东太守公孙度之孙，辽东割据首领。趁魏、吴骚乱之际自称燕王，发动叛乱，与魏对抗。败给司马懿率领的讨伐大军，被围困后乞降不被接受，与子修在欲出城逃跑时被斩杀。",
};

export const rank = "d";

export const rarity = "junk";
