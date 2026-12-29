import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	mb_sunjun: {
		sex: "male",
		hp: 3,
		group: "wu",
		skills: ["mbxiongtu", "mbxianshuai"],
	},
};

export const skill = {
	//孙峻
	mbxiongtu: {
		audio: 4,
		logAudio: index => (typeof index === "number" ? `mbxiongtu${index}.mp3` : 2),
		enable: "phaseUse",
		usable(skill, player) {
			return player.hasSkill(skill + "_double") ? 2 : 1;
		},
		filter(event, player) {
			return game.hasPlayer(target => target.hasCards("h") && target != player);
		},
		filterTarget(card, player, target) {
			return target.hasCards("h") && target != player;
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			if (!target.hasCards("h")) {
				return;
			}
			const result = await player.choosePlayerCard(`凶图：请展示${get.translation(target)}的一张手牌`, target, "h", true).forResult();
			if (result?.cards?.length) {
				const card = result.cards[0];
				await player.showCards(card, `${get.translation(player)}发动了【${get.translation(event.name)}】`);
				const num = lib.suit.slice(0).removeArray(
					get
						.discarded()
						.map(card => get.suit(card))
						.unique()
				).length;
				const resultx =
					num > 0
						? await player
								.chooseToDiscard({
									prompt: `凶图：弃置${num}张牌对${get.translation(target)}造成1点伤害或取消并弃置${get.translation(card)}`,
									position: "he",
									selectCard: num,
									ai(card) {
										if (get.event().num > 2) {
											return 0;
										}
										return 6 - get.value(card);
									},
								})
								.set("num", num)
								.forResult()
						: await player
								.chooseBool({
									prompt: `凶图：对${get.translation(target)}造成1点伤害或取消并弃置${get.translation(card)}`,
									ai() {
										const { player, target } = get.event();
										if (get.damageEffect(target, player, player) > 0) return true;
										return false;
									},
								})
								.set("target", target)
								.forResult();
				if (resultx?.bool) {
					player.logSkill("mbxiongtu", [target], null, null, [get.rand(3, 4)]);
					await target.damage();
				} else {
					await target.modedDiscard(card, player);
				}
				player.addTempSkill(event.name + "_effect");
			}
		},
		ai: {
			order: 1,
			result: {
				target: -1,
			},
		},
		subSkill: {
			effect: {
				audio: "mbxiongtu",
				charlotte: true,
				forced: true,
				trigger: {
					source: "damageSource",
				},
				filter(event, player) {
					return event.getParent().name != "mbxiongtu";
				},
				async content(event, trigger, player) {
					player.removeSkill(event.name);
					player.addTempSkill("mbxiongtu_double", "phaseChange");
					await player.draw();
				},
				mark: true,
				intro: {
					content: "下次不因此技能造成伤害后，摸一张牌并改为限两次",
				},
			},
			double: {
				charlotte: true,
			},
		},
	},
	mbxianshuai: {
		audio: 2,
		init(player, skill) {
			player.addSkill(skill + "_record");
		},
		onremove(player, skill) {
			player.removeSkill(skill + "_record");
		},
		mod: {
			cardUsable(card, player, num) {
				if (_status.currentPhase != player) {
					return;
				}
				const cards = card.cards;
				if (cards.length == 1) {
					if (player.getCards("h").includes(cards[0]) && !player.getStorage("mbxianshuai_record").includes(get.suit(cards[0], player))) {
						return Infinity;
					}
				}
				return;
			},
		},
		trigger: { player: "useCard1" },
		filter(event, player) {
			if (_status.currentPhase != player) {
				return false;
			}
			return event.mbxianshuai && event.addCount !== false;
		},
		forced: true,
		async content(event, trigger, player) {
			trigger.addCount = false;
			const stat = player.getStat().card,
				name = trigger.card.name;
			if (typeof stat[name] === "number") {
				stat[name]--;
			}
		},
		subSkill: {
			record: {
				init(player, skill) {
					if (_status.currentPhase != player) {
						return;
					}
					const suits = player
						.getHistory("lose", evt => {
							if ((evt.relatedEvent || evt.getParent()).name != "useCard") {
								return false;
							}
							return evt.cards.length == 1 && evt.hs?.length == 1;
						})
						.map(evt => get.suit(evt.getParent()?.card))
						.unique();
					if (suits.length) {
						player.addTempSkill("mbxianshuai_clear");
						player.markAuto(
							skill,
							suits.sort((a, b) => lib.suit.indexOf(a) - lib.suit.indexOf(b))
						);
						player.addTip(skill, `${get.translation(skill)} ${player.getStorage(skill).reduce((str, suit) => (str += get.translation(suit)), "")}`);
					}
				},
				trigger: { player: "useCard0" },
				charlotte: true,
				silent: true,
				filter(event, player) {
					if (_status.currentPhase != player) {
						return false;
					}
					return (
						event.cards.length == 1 &&
						!player.getStorage("mbxianshuai_record").includes(get.suit(event.card)) &&
						player.hasHistory("lose", evt => {
							const evtx = evt.relatedEvent || evt.getParent();
							return evtx == event && evt.hs?.length == 1;
						})
					);
				},
				async content(event, trigger, player) {
					trigger.set("mbxianshuai", true);
					player.addTempSkill("mbxianshuai_clear");
					player.markAuto(event.name, get.suit(trigger.card));
					player.storage[event.name] = player.getStorage(event.name).sort((a, b) => lib.suit.indexOf(a) - lib.suit.indexOf(b));
					player.addTip(event.name, `${get.translation(event.name)} ${player.getStorage(event.name).reduce((str, suit) => (str += get.translation(suit)), "")}`);
				},
				intro: {
					content: "已使用过的花色:$",
				},
			},
			clear: {
				onremove(player, skill) {
					delete player.storage.mbxianshuai_record;
					player.unmarkSkill("mbxianshuai_record");
					player.removeTip("mbxianshuai_record");
				},
				charlotte: true,
			},
		},
	},
};

export const translate = {
	mb_sunjun: "势孙峻",
	mb_sunjun_prefix: "势",
	mbxiongtu: "凶图",
	mbxiongtu_info: "出牌阶段限一次，你可以展示一名其他角色的一张手牌并选择一项：1.弃置此牌：2.弃置X张牌并对其造成1点伤害（X为本回合未进入过弃牌堆的花色数）。若如此做，本回合你不因此技能造成伤害后，你摸一张牌，然后此技能本阶段改为限两次。",
	mbxianshuai: "先率",
	mbxianshuai_info: "锁定技，你于回合内使用手牌中每个花色的首张牌不计入次数限制且无次数限制。",
	"#mbxiongtu1": "明日置酒设宴，还望使君勿醉。",
	"#mbxiongtu2": "使君病未善平，有带服药酒，可取之。",
	"#mbxiongtu3": "诸葛恪民心尽失，此实为大好之机。",
	"#mbxiongtu4": "诸葛恪跋扈自恣，峻请为陛下除之。",
	"#mbxianshuai1": "吾不为陛下分忧，谁为陛下分忧？",
	"#mbxianshuai2": "臣即率兵马，征伐曹魏。",
	"#mb_sunjun:die": "啊啊，诸葛恪，汝生时吾尚且不惧，更况死乎？",
};

export const characterTitle = {
	mb_sunjun: "横逆自固",
};

export const rank = "am";

export const rarity = "epic";
