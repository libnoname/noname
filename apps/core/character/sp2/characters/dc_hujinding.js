import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_hujinding: {
		sex: "female",
		group: "shu",
		hp: 3,
		maxHp: 6,
		skills: ["dcdeshi", "dcwuyuan", "huaizi"],
	},
};

export const skill = {
	//胡金定
	dcdeshi: {
		audio: 2,
		trigger: { player: "damageBegin4" },
		forced: true,
		filter(event, player) {
			return player.isDamaged() && event.card && event.card.name === "sha";
		},
		async content(event, trigger, player) {
			trigger.cancel();
			for (const func of ["discardPile", "cardPile2"]) {
				const card = get[func](card => card.name === "sha");
				if (card) {
					await player.gain({
						cards: [card],
						animate: "gain2",
					});
					break;
				}
			}
			await player.loseMaxHp();
		},
		ai: {
			halfneg: true,
			filterDamage: true,
			skillTagFilter(player, tag, arg) {
				return arg?.card?.name === "sha";
			},
		},
	},
	dcwuyuan: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.hasCards("h", "sha");
		},
		filterCard: { name: "sha" },
		filterTarget: lib.filter.notMe,
		check(card) {
			const player = _status.event.player;
			if (get.color(card) === "red" && game.hasPlayer(current => current !== player && current.isDamaged() && get.attitude(player, current) > 2)) {
				return 2;
			}
			if (get.natureList(card).length) {
				return 1.5;
			}
			return 1;
		},
		discard: false,
		lose: false,
		delay: false,
		async content(event, trigger, player) {
			const cards = event.cards;
			const target = event.target;
			await player.give(cards, target, true);
			await player.recover();
			let num = 1;
			if (get.natureList(cards[0]).length) {
				num++;
			}
			await player.draw({ nodelay: true });
			await target.draw(num);
			if (get.color(cards[0]) === "red") {
				await target.recover();
			}
		},
		ai: {
			order: 1,
			result: {
				player(player, target) {
					return player.isDamaged() ? 1 : 0;
				},
				target(player, target) {
					if (!ui.selected.cards.length) {
						return 1;
					}
					let num = 1;
					if (get.natureList(ui.selected.cards[0]).length) {
						num++;
					}
					if (target.hasSkillTag("nogain")) {
						num = 0;
					}
					if (get.color(ui.selected.cards[0]) === "red") {
						return num + 2;
					}
					return num + 1;
				},
			},
		},
	},
};

export const translate = {
	dc_hujinding: "新杀胡金定",
	dc_hujinding_prefix: "新杀",
	dcdeshi: "德释",
	dcdeshi_info: "锁定技，当你受到【杀】的伤害时，若你已受伤，则你防止此伤害并令系统从弃牌堆/牌堆中检索一张【杀】，你获得此【杀】，然后减1点体力上限。",
	dcwuyuan: "武缘",
	dcwuyuan_info: "出牌阶段限一次。你可将一张【杀】交给一名其他角色，然后你回复1点体力，你与其各摸一张牌。若此【杀】为：红色【杀】，其回复1点体力；属性【杀】，其改为摸两张牌。",
	"#dcdeshi1": "你我素无仇怨，何故欺之太急。",
	"#dcdeshi2": "恃强凌弱，非大丈夫之所为。",
	"#dcwuyuan1": "生为关氏之妇，虽死亦不悔。",
	"#dcwuyuan2": "我夫关长生，乃盖世之英雄。",
	"#dc_hujinding:die": "妾不畏死，唯畏君断情……",
};

export const characterTitle = {
	dc_hujinding: "怀子求怜",
};

export const rank = "bp";

export const rarity = "rare";
