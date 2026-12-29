import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zhoufang: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["xinfu_duanfa", "xinfu_youdi"],
	},
};

export const skill = {
	xinfu_duanfa: {
		init(player) {
			player.storage.xinfu_duanfa = 0;
		},
		audio: 2,
		enable: "phaseUse",
		position: "he",
		filter(card, player) {
			return player.storage.xinfu_duanfa < player.maxHp;
		},
		filterCard(card, player) {
			if (!lib.filter.cardDiscardable(card, player)) {
				return false;
			}
			return get.color(card) == "black";
		},
		selectCard() {
			var player = _status.event.player;
			return [1, player.maxHp - player.storage.xinfu_duanfa];
		},
		check(card) {
			return 6 - get.value(card);
		},
		delay: false,
		allowChooseAll: true,
		async content(event, trigger, player) {
			const { cards } = event;
			player.draw(cards.length);
			player.storage.xinfu_duanfa += cards.length;
		},
		group: "xinfu_duanfa_clear",
		subSkill: {
			clear: {
				trigger: {
					player: "phaseBefore",
				},
				forced: true,
				silent: true,
				popup: false,
				async content(event, trigger, player) {
					player.storage.xinfu_duanfa = 0;
				},
				sub: true,
			},
		},
		ai: {
			order: 1,
			result: {
				player: 1,
			},
		},
	},
	xinfu_youdi: {
		audio: 2,
		trigger: {
			player: "phaseJieshuBegin",
		},
		direct: true,
		filter(event, player) {
			return player.countCards("h") > 0;
		},
		async content(event, trigger, player) {
			let result = await player
				.chooseTarget(get.prompt2("xinfu_youdi"), function (card, player, target) {
					return player != target;
				})
				.set("ai", function (target) {
					var player = _status.event.player;
					if (player.countCards("h", "sha") > player.countCards("h") / 3 && player.countCards("h", { color: "red" }) > player.countCards("h") / 2) {
						return 0;
					}
					if (target.countCards("he") == 0) {
						return 0.1;
					}
					return -get.attitude(_status.event.player, target);
				})
				.forResult();
			if (result.bool) {
				const delayNext = game.delay();
				player.logSkill("xinfu_youdi", result.targets);
				event.target = result.targets[0];
				const discardNext = event.target.discardPlayerCard(player, "h", true);
				await delayNext;
				const discardResult = await discardNext.forResult();
				if (discardResult) {
					result = discardResult;
				}
				if (get.color(result.links[0]) != "black") {
					await player.draw("nodelay");
				}
				if (result.links[0].name != "sha" && event.target.countCards("he")) {
					await player.gainPlayerCard("he", event.target, true);
				}
			} else {
				event.finish();
			}
		},
		ai: {
			expose: 0.3,
			threaten: 1.4,
		},
	},
};

export const translate = {
	zhoufang: "周鲂",
	xinfu_duanfa: "断发",
	xinfu_duanfa_info: "每回合限X张，出牌阶段，你可以弃置任意张黑色牌，然后摸等量的牌（X为你的体力上限）。",
	xinfu_youdi: "诱敌",
	xinfu_youdi_info: "结束阶段开始时，你可以令一名其他角色弃置你的一张手牌，若此牌：不为黑色，你摸一张牌。不为【杀】，你获得该角色的一张牌。",
	"#xinfu_duanfa1": "身体发肤，受之父母。",
	"#xinfu_duanfa2": "今断发以明志，尚不可证吾之心意？",
	"#xinfu_youdi1": "东吴已容不下我，愿降以保周全。",
	"#xinfu_youdi2": "笺书七条，足以表我归降之心。",
	"#zhoufang:die": "功亏一篑，功亏一篑啊……",
};

export const characterTitle = {
	zhoufang: "下发载义",
};

export const characterIntro = {
	zhoufang: "周鲂（生卒年不详），字子鱼。吴郡阳羡县（今江苏宜兴）人。三国时期吴国将领。周鲂年少时好学，被举为孝廉。历任宁国县长、怀安县长、钱塘侯相，一月之内，便斩杀作乱的彭式及其党羽，因而升任丹阳西部都尉。彭绮率数万人反叛时，周鲂被任命为鄱阳太守，与胡综共同将其生擒，因功加职昭义校尉。后诈降曹休，诱其率军接应，使曹休在石亭之战中一败涂地，战后因功被加职为裨将军，封关内侯。贼帅董嗣凭险骚扰豫章等郡，周鲂派间谍将其诱杀，不费兵卒即安定数郡。周鲂在鄱阳赏罚分明、恩威并施，于任职十三年后去世。",
};

export const rank = "b";

export const rarity = "rare";
