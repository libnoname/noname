import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	qiuliju: {
		sex: "male",
		group: "qun",
		hp: 4,
		maxHp: 6,
		skills: ["koulve", "qljsuiren"],
		names: "null|null",
	},
};

export const skill = {
	//丘力居
	koulve: {
		audio: 2,
		trigger: { source: "damageSource" },
		logTarget: "player",
		filter(event, player) {
			return event.player.isDamaged() && event.player.countCards("h") > 0 && player.isPhaseUsing();
		},
		check(event, player) {
			if (player.hp === 1 && player.isHealthy()) {
				return false;
			}
			return get.attitude(player, event.player) <= 0;
		},
		async content(event, trigger, player) {
			const target = trigger.player;
			const result = await player
				.choosePlayerCard({
					target,
					position: "h",
					forced: true,
					selectButton: target.getDamagedHp(),
				})
				.forResult();
			if (!result.bool || !result.cards?.length) {
				return;
			}
			const cards = result.cards;
			await player.showCards(cards, `${get.translation(player)}发动了【宼略】`);
			const gains = [];
			let red = false;
			for (const card of cards) {
				const type = get.type2(card, target);
				if ((type === "basic" || type === "trick") && get.tag(card, "damage") > 0) {
					gains.push(card);
				}
				if (!red && get.color(card, target) === "red") {
					red = true;
				}
			}
			if (gains.length) {
				await player.gain({ cards: gains, animate: "give" });
			}
			if (!red) {
				return;
			}
			if (player.isDamaged()) {
				await player.loseMaxHp();
			} else {
				await player.loseHp();
			}
			await player.draw(2);
		},
	},
	qljsuiren: {
		audio: 2,
		trigger: { player: "die" },
		forceDie: true,
		skillAnimation: true,
		animationColor: "gray",
		filter(event, player) {
			return player.hasCards("h", card => {
				const type = get.type(card, null, player);
				return (type === "basic" || type === "trick") && get.tag(card, "damage") > 0;
			});
		},
		async cost(event, trigger, player) {
			const filterCard = card => {
				const type = get.type(card, null, player);
				return (type === "basic" || type === "trick") && get.tag(card, "damage") > 0;
			};
			const cards = player.getCards("h", filterCard);
			event.result = await player
				.chooseTarget({
					filterTarget: lib.filter.notMe,
					prompt: get.prompt(event.skill),
					prompt2: "将所有伤害性基本牌和锦囊牌交给一名其他角色",
					ai: target => {
						let att = get.attitude(player, target);
						if (att <= 0) {
							return 0;
						}
						if (target.hasSkillTag("nogain")) {
							att /= 100;
						}
						let num = 0.1;
						for (const card of cards) {
							num += Math.max(0, target.getUseValue(card));
						}
						return num * att;
					},
				})
				.set("forceDie", true)
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const filterCard = card => {
				const type = get.type(card, null, player);
				return (type === "basic" || type === "trick") && get.tag(card, "damage") > 0;
			};
			await player.give(player.getCards("h", filterCard), target, "give");
		},
	},
};

export const translate = {
	qiuliju: "丘力居",
	koulve: "寇略",
	koulve_info: "当你于出牌阶段内对其他角色造成伤害后，你可以展示其X张手牌（X为其已损失的体力值）。若这些牌中：有带有伤害标签的基本牌或锦囊牌，则你获得之；有红色牌，则你失去1点体力（若已受伤则改为减1点体力上限），然后摸两张牌。",
	qljsuiren: "随认",
	qljsuiren_info: "当你死亡时，你可以将手牌中所有的带有伤害标签的基本牌或锦囊牌交给一名其他角色。",
	"#koulve1": "兵强马壮，时出寇略。",
	"#koulve2": "饥则寇略，饱则弃馀。",
	"#qljsuiren1": "就交给你了。",
	"#qljsuiren2": "我的财富，收好！",
	"#qiuliju:die": "乌丸危矣！",
};

export const characterTitle = {
	qiuliju: "乌丸王",
};

export const characterIntro = {
	qiuliju: "丘力居，东汉末年的辽西乌丸大人。拉拢中山太守张纯反叛东汉，寇略青、徐、幽、冀四州，杀略吏民。死时认为儿子楼班年幼，于是让从子蹋顿总摄三王部。",
};

export const rank = "c";

export const rarity = "junk";
