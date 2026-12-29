import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	huan_zhouyu: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["twdumou", "twhantian"],
	},
};

export const skill = {
	// 幻周瑜
	twdumou: {
		audio: 2,
		trigger: {
			player: ["loseAfter", "gainAfter"],
			global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
		},
		frequent: true,
		filter(event, player) {
			if (!event.getl(player).cards2.length && !event.getg(player).length) {
				return false;
			}
			const rawEvts = game.getAllGlobalHistory("everything", evt => {
				return ["lose", "gain", "loseAsync", "equip", "addJudge", "addToExpansion"].includes(evt.name);
			});
			return lib.phaseName.some(phase => {
				const evts = [];
				for (const evt of rawEvts) {
					if (evts.some(evt2 => evt2 == evt.getl(player) || evt2 == evt.getg(player))) {
						continue;
					}
					if (evt.getParent("phase") != event.getParent("phase") || evt.getParent(phase) != event.getParent(phase)) {
						continue;
					}
					if (evt.getl(player)?.cards2?.length || evt.getg(player)?.length) {
						const evt2 = evt.relatedEvent || evt.getParent();
						if (evt2.name === "useCard" && evt2.player === player && get.type(evt2.card, null, false) === "equip") {
							continue;
						}
						evts.push(evt);
					}
				}
				return evts.indexOf(event) === 0;
			});
		},
		async cost(event, trigger, player) {
			const dialog = [["give", "展示牌堆顶的一张牌并令一名角色获得之"]];
			if (game.hasPlayer(current => current.hasCards("he", card => lib.filter.cardRecastable(card, player)))) {
				dialog.push(["recast", "重铸一名角色的三张牌"]);
			}
			const result = await player
				.chooseButton({
					createDialog: [`###${get.prompt(event.skill)}###<div class='text center'>你可以选择一项…</div>`, [dialog, "textbutton"]],
					ai(button) {
						const player = get.player();
						if (button.link === "give") {
							return Math.random();
						}
						return 0.9;
					},
					event2: event,
				})
				.forResult();
			if (result?.bool && result.links?.length) {
				event.result = {
					bool: result.bool,
					cost_data: {
						link: result.links[0],
					},
				};
			}
		},
		async content(event, trigger, player) {
			const { link } = event.cost_data;
			const targetPrompt = "督鍪：" + (link === "give" ? "展示牌堆顶的一张牌并令一名角色获得之" : "重铸一名角色的三张牌");
			if (link === "recast") {
				const targetResult = await player
					.chooseTarget({
						filterTarget(card, player, target) {
							return target.hasCards("he", card => lib.filter.cardRecastable(card, player));
						},
						prompt: targetPrompt,
						ai(target) {
							const player = get.player();
							// 回合内瞅准一个人打
							if (player.getStorage("twdumou")[1] == get.event().getParent("phase")) {
								return 666 * (target === player.getStorage("twdumou")[0]);
							}
							return get.damageEffect(target, player, player, "fire");
						},
						forced: true,
					})
					.forResult();
				if (!targetResult?.bool || !targetResult.targets?.length) return;
				const thisTarget = targetResult.targets[0];
				const phase = get.copy(event.getParent("phase"));
				if (thisTarget !== player) player.setStorage("twdumou", [thisTarget, phase]);
				if (!targetResult || !thisTarget.countCards("he", card => lib.filter.cardRecastable(card, player))) {
					return;
				}
				let cards;
				if (thisTarget.countCards("he", card => lib.filter.cardRecastable(card, player)) <= 3) {
					cards = thisTarget.getCards("he", card => lib.filter.cardRecastable(card, player));
				} else {
					const cardResult = await player
						.choosePlayerCard({
							forced: true,
							prompt: "督鍪：重铸该角色的三张牌",
							target: targetResult.targets[0],
							selectButton: 3,
							allowChooseAll: true,
							filterButton(button) {
								return lib.filter.cardRecastable(button.link, get.player());
							},
							ai(button) {
								if (get.event().target === get.player()) {
									return _status.currentPhase === player ? -player.getUseValue(button.link) : -get.value(button.link);
								}
								return Math.random();
							},
						})
						.forResult();
					cards = cardResult?.cards;
				}
				if (cards?.length) {
					await thisTarget.recast(cards, void 0, player => (player.draw(cards.length).set("log", false).gaintag = ["twdumou_tag"]));
				}
			} else if (link === "give") {
				const card = get.cards(1);
				if (!card) return;
				await player.showCards(card);
				const targetResult = await player
					.chooseTarget({
						filterTarget: () => true,
						prompt: `督鍪：令一名角色获得${get.translation(card)}`,
						forced: true,
						ai(target) {
							return target === get.player();
						},
					})
					.forResult();
				if (targetResult?.targets.length) {
					const next = targetResult.targets[0].gain(card, "gain2");
					next.gaintag = ["twdumou_tag"];
					await next;
				}
			}
		},
		group: "twdumou_losehp",
		subSkill: {
			losehp: {
				trigger: { global: "phaseEnd" },
				direct: true,
				async content(event, trigger, player) {
					const gainMap = {};
					for (const current of game.filterPlayer()) {
						let num = 0;
						current.getHistory("gain").forEach(evt => {
							if (evt.gaintag?.includes("twdumou_tag")) {
								num += evt.cards.length;
							}
						});
						gainMap[current.name] = [current, num];
					}
					let maxNum = 0;
					let maxCurrent;
					for (const currentName in gainMap) {
						if (gainMap[currentName][1] === maxNum) {
							maxCurrent = false;
						}
						if (gainMap[currentName][1] > maxNum) {
							maxNum = gainMap[currentName][1];
							maxCurrent = gainMap[currentName][0];
						}
						gainMap[currentName][0].removeGaintag("twdumou_tag");
					}
					if (maxCurrent) {
						player.logSkill("twdumou");
						await maxCurrent.loseHp();
					}
				},
			},
		},
	},
	twhantian: {
		audio: 2,
		enable: "phaseUse",
		locked: false,
		usable: 1,
		selectCard: -1,
		filterCard: () => false,
		viewAs: {
			name: "huogong",
			isCard: true,
			storage: {
				twhantian: true,
			},
		},
		ai: {
			fireAttack: true,
			order(item, player) {
				if (!player.hasSkill("twdumou")) return get.order({ name: "huogong" });
				if (
					!player.getHistory("useSkill", evt => {
						return evt.event.getParent("phaseUse").name && evt.event.getParent("phaseUse") === get.event().getParent("phaseUse") && evt.skill === "twdumou";
					}).length
				) {
					return 0;
				}
				return get.order({ name: "huogong" });
			},
			effect: {
				player(card, player, target, current) {
					if (!get.tag(card, "fireDamage") || target === player) {
						return 1;
					}
					const num = target.getHistory("gain").length + 1;
					return [1, 0, num, 0];
				},
			},
		},
		mod: {
			aiOrder(player, card, num) {
				if (get.suit(card) !== "none" && player.getCards("h", card2 => get.suit(card2) === get.suit(card)).length < 2) {
					return num - 2;
				}
				if (get.tag(card, "fireDamage")) return num;
				// 鼓励屯牌算法，照搬手杀界钟会的少牌情况，考虑火伤牌
				if (player.countCards("h") === player.hp + 1) {
					if (get.type(card) == "equip" && !["equip2", "equip3"].includes(get.subtype(card))) {
						return 0;
					}
					let eff = 6 + player.hp;
					if (!get.tag(card, "gain") && !get.tag(card, "draw")) {
						eff += 3;
					}
					if (player.getUseValue(card) < eff) {
						return 0;
					}
				} else {
					return num;
				}
			},
			aiUseful(player, card, num) {
				if (get.tag(card, "fireDamage") || card.name === "tiesuo") {
					return num + 5;
				} else return num;
			},
		},
		group: ["twhantian_effect", "twhantian_fire"],
		subSkill: {
			effect: {
				trigger: { player: "huogongBegin" },
				direct: true,
				filter(event, player) {
					return event.card.storage?.twhantian;
				},
				async content(event, trigger, player) {
					trigger.set("chooseToShow", async (event, player, target) => {
						const position = event.showPosition ?? "h";
						const cards = target.getCards(position);
						if (cards.length === 1) {
							return { bool: true, cards };
						}
						const gained = cards.filter(card => target.hasHistory("gain", evt => evt.cards.includes(card)));
						return target
							.chooseCard({
								forced: true,
								position,
								prompt: "请选择【火攻】要展示的牌",
								filterCard(card) {
									const { gained } = get.event();
									return !gained.length || gained.includes(card);
								},
								ai(card) {
									return get.event().getRand() < 0.5 ? Math.random() : get.value(card);
								},
							})
							.set("gained", gained)
							.forResult();
					});
				},
			},
			fire: {
				forced: true,
				trigger: { source: "damageBegin1" },
				filter(event, player) {
					return event.hasNature("fire");
				},
				async content(event, trigger, player) {
					const target = trigger.player;
					if (!target) return;
					const num = target.getHistory("gain").length;
					game.log("撼天：", target, "受到火焰伤害增加", num, "点");
					trigger.num += num;
				},
			},
		},
	},
};

export const translate = {
	huan_zhouyu: "幻周瑜",
	huan_zhouyu_prefix: "幻",
	twdumou: "督鍪",
	twdumou_info: "你每阶段首次{获得或失去牌（因你使用装备失去之除外）}后，可选择一项并选择一名角色：1.展示牌堆顶的一张牌并令其获得之；2.重铸其三张牌（数量不足亦可）。每回合结束时，本回合因此技能获得牌唯一最多的存活角色失去1点体力。",
	twdumou_tag: "督鍪",
	twhantian: "撼天",
	twhantian_info: "出牌阶段限一次，你可视为使用一张【火攻】，此牌目标须优先展示其本回合获得的牌。你造成的火焰伤害+X（X为受到伤害角色本回合获得的牌的次数）。",
	"#twdumou1": "大军浮江百万，今欲亮其锋！",
	"#twdumou2": "选锋择将，练我东吴雄师！",
	"#twhantian1": "熯天焚江，焰吞万里！",
	"#twhantian2": "此火仅为小诫，再犯必不留情！",
	"#huan_zhouyu:die": "伯符之业，瑜虽身死亦当佑之…… ",
};

export const characterTitle = {
	huan_zhouyu: "幻焰浮瑛",
};

export const characterIntro = {
	huan_zhouyu: "200年，孙策遇刺之谋败露时，周瑜正领兵巡视巴丘。闻知许贡门客伏于丹徒旧道，他连夜赶回吴郡，见孙策安然无恙，先是大笑，继而怒而掷剑。周瑜直言，纵有万人为孙策冲锋陷阵，也挡不住他一次轻身犯险。孙策本欲以笑遮过，周瑜却第一次没有退让：“伯符，我可替你破敌，却不能替你受尽天下暗箭。”自此，孙策出行必设亲卫，周瑜亦开始明白，他们所争的已不再是少年人的功名，而是整个江东的未来。<br>201年，孙策肃清许贡余党，江东士族人人自危。周瑜赞同大乔“诛首恶而安余众”之言，亲自接管后续军务，只诛参与谋逆者，不牵连宗族乡里。他又以军中名籍收纳山越壮士，使原本可能流散为寇之人转为江东兵卒。有人认为周瑜出身世家，必会袒护豪族，他却将私通许贡的周氏远亲一并治罪。自此，江东方知周郎之雅并非软弱，其用法如琴弦，看似从容，却寸步不乱。<br>202年，袁绍病亡，北方诸子相争。周瑜与孙策于灯下展开天下舆图，从江东水道一直推演至荆州、益州与关中。孙策主张趁乱北进，周瑜却第一次劝他按下锋芒，提出“先据长江，后争天下”：东定江淮，西取荆益，外联可用之人，内积舟师粮秣，待北方有变，再迎天子而制诸侯。两人争论至天明，孙策最终收剑入鞘。周瑜望着熄灭的灯火，知道那个只凭一骑一刀横扫江东的小霸王，终于开始学会等待。<br>207年，曹操北征乌桓，许都空虚。周瑜判断此为十年难遇之机，力主北出合肥、袭许迎帝。孙策采纳其策，亲率精锐北进，周瑜统领水陆诸军接应。然而曹仁、李典据险固守，江淮连日暴雨，吴军粮道受阻，前锋最终止步合肥。撤军之际，周瑜亲率后军拒敌，将帅印系于腕上，三日未解甲。回到江东后，他主动请罪，孙策却将请罪书投入火中：“谋天下者，岂能因一败便不敢再谋？”<br>此战使周瑜第一次看清，奇策可以撼动中原，却不能仅凭一场豪赌决定天下。他开始重新整编水军、修筑濡须口，并提拔在撤军中先登断后的徐盛。往日的周瑜求的是一战惊天下，此后的周瑜，所求的是让江东即使败上一阵，也仍有再争天下的根基。<br>208年，曹操挥军南下，荆州不战而降。江东朝堂多有降意，周瑜却以北军不习水战、疫病已生、粮运难继三事断定曹军可破。他解下佩剑置于孙策案前，只言：“给我精兵三万，我替伯符烧尽这百万之势。”<br>孙策没有亲临前线，也没有越过周瑜号令诸军，而是坐镇建业，将江东所有船、粮与兵马尽交其手。赤壁风起之夜，周瑜立于楼船之上，看万点火舟照亮长江。他知道这一战烧掉的不只是曹操的连营，也烧掉了江东群臣心中对北方的畏惧。<br>曹军败退后，周瑜乘胜西进，亲冒矢石攻取江陵。流矢穿透甲胄，他仍披衣巡营，不使军心稍乱。江陵城破之日，孙策亲赴城下迎他。二人隔着满江残火相视而笑，仿佛又回到当年舒县初见之时。只是此刻，他们身后已不再是数百少年，而是足以与天下争衡的江东大军。<br>209年，周瑜驻守江陵，开始筹备西取益州。他遣人探查巴蜀山川，暗中联络张松、法正，又向孙策进献“取蜀并张鲁，结马超以抗曹操”之策。与此同时，赤壁旧伤与多年征战积下的病症一同发作。医者劝他静养，周瑜却仍每日登楼观阅军报，唯恐西进之机稍纵即逝。<br>鲁肃数次劝他返回建业，周瑜只答：“伯符已经学会不再轻身犯险，我又怎能在天下将定之时先惜此身？”然而当他伏案咳血，看见血迹落在益州舆图之上时，才忽然明白，自己所犯的正是孙策当年的旧错——总以为只要意志足够坚定，血肉之躯便不会倒下。<br>210年，周瑜行至巴丘，病势骤然加重。孙策闻讯后欲亲自赶来，周瑜却命人封锁消息，只召鲁肃入帐，将荆州军务、西取益州的路线以及江东诸将可用之处分作三卷，逐一交代。他请孙策以鲁肃继其任，又告诫诸将不可因赤壁一胜便轻视北方。<br>临终前，周瑜命人取琴，却已无力奏完一曲。他望着帐外长江，忽然想起十年前那个在丹徒山前险些死于伏弩的少年。那时他以为，只要自己始终站在孙策身旁，二人便能并辔走到天下尽头。直到此刻他才明白，真正的知己并非一定要陪对方走完一生，而是即使自己先行离去，也要为他留下能够继续走下去的道路。<br>周瑜将未竟之曲交给鲁肃，只留下最后一句：“告诉伯符，公瑾未负江东，只恨不能与他共看洛阳。”琴声未终，周瑜病逝于巴丘，年仅三十六岁。孙策接到遗书后，独坐一夜，既未痛哭，也未召群臣，只命人将周瑜留下的益州舆图悬于书房正中。从此建业宫中再无人敢奏周郎旧曲。<br>214年，孙策依周瑜遗策西取益州。成都城开之日，他没有先入州府，而是在城外设下一席，置酒两杯，将周瑜留下的残谱焚于蜀中长风之中。火光掠过舆图上那道由江陵通往成都的旧墨，正与周瑜当年亲手标下的路线分毫不差。众将皆贺孙氏已据三州，孙策却只望着西方低声道：“公瑾，此局终究还是你赢了。”<br>220年，孙策北伐，洛阳城破。群臣劝进之时，他命人将周瑜遗琴与古锭刀一同置于殿侧，又将玉圭置于案前。大殿之外忽有风过，琴弦无故自鸣，声如长江夜潮。<br>孙策恍惚间仿佛又见舒县桥头，白衣少年抱琴而立，笑问他胸中可有天下。二十年征伐、赤壁烈火、巴丘遗恨，皆在这一声弦鸣中重归旧日。孙策执起玉圭，面向群臣，却将第一杯祭酒洒在无人落座的右席之前。<br>世人皆道周瑜英年早逝，未能亲见孙氏定鼎天下。可自赤壁燃起的那一夜开始，江东的每一艘战船、益州的每一条军道、洛阳殿前响起的每一声礼乐，都仍在续写他未奏完的那支曲子。<br>江山虽非周瑜所有，江山之中，却处处皆有周郎余音。",
};

export const rank = "a";

export const rarity = "rare";
