import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_peixiu: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["olremaozhu", "olrejinlan", "olcaifeng"],
		groupBorder: "jin",
	},
};

export const skill = {
	// 推箱子裴秀
	olremaozhu: {
		audio: 2,
		trigger: { player: ["phaseBegin", "maozhuSuccess"] },
		forced: true,
		async content(event, trigger, player) {
			let cards = [],
				suits = player
					.getCards("h")
					.map(card => get.suit(card))
					.unique();
			while (suits.length < 4) {
				const card = get.cardPile(card => !cards.includes(card) && !suits.includes(get.suit(card)), "random");
				if (card) {
					cards.push(card);
					suits.push(get.suit(card));
				} else {
					break;
				}
			}
			if (cards.length) {
				await player.gain(cards, "draw");
			}
			player.addTempSkill("olremaozhu_effect");
			const last = player.getStorage("olremaozhu_effect")[0];
			const { mapData } = get.info("olremaozhu");
			let [map, city] = [...mapData.entries()].filter(item => item[1] && item[0] !== last).randomGet();
			if (!map || !city) {
				return;
			}
			player.setStorage("olremaozhu_effect", [map]);
			event.maozhu_map = map;
			lib.skill.olremaozhu.updateReconnect(player.playerid, get.translation(map), city);
			game.broadcastAll(lib.skill.olremaozhu.createDialog, player.playerid, get.translation(map), city);
			player.addTempSkill("olrejinlan_map");
			player.markAuto("olrejinlan_map", [map]);
		},
		ai: { combo: "olrejinlan" },
		derivation: "olremaozhu_faq",
		group: "olremaozhu_gain",
		subSkill: {
			faq: {},
			effect: {
				charlotte: true,
				init(player, skill) {
					player.storage[skill] ??= [];
				},
				onremove(player, skill) {
					const fun = playerid => {
						if (ui[`olremaozhuMap_${playerid}`]) {
							ui[`olremaozhuMap_${playerid}`].style.display = "none";
						}
						if (ui[`olremaozhuControl_${playerid}`]) {
							ui[`olremaozhuControl_${playerid}`].style.display = "none";
						}
					};
					game.broadcastAll(
						(func, playerid) => {
							func(playerid);
						},
						fun,
						player.playerid
					);
					delete player.storage[skill];
				},
			},
			gain: {
				audio: "olremaozhu",
				trigger: { player: "phaseEnd" },
				filter(event, player) {
					return player.getStorage("olrejinlan_map").length;
				},
				async cost(event, trigger, player) {
					const list = player.getStorage("olrejinlan_map").slice();
					const mapSkill = get.info("olremaozhu").mapSkill;
					for (const map of Array.from(mapSkill.keys())) {
						if (mapSkill.get(map).some(city => list.includes(city))) {
							list.add(map);
						}
					}
					const skills = list.randomGets(3);
					if (!skills.length) {
						return;
					}
					const result = await player
						.chooseButton({
							createDialog: [
								"茂著：获得一个技能直到你的下回合结束",
								[
									skills,
									(item, type, position, noclick, node) => {
										node = ui.create.buttonPresets.skill(item, type, position, noclick);
										node.setBackground("ol_peixiu", "character");
										return node;
									},
								],
							],
							forced: true,
						})
						.forResult();
					event.result = {
						bool: result.bool,
						cost_data: result.links,
					};
				},
				async content(event, trigger, player) {
					await player.addTempSkills(event.cost_data, { player: "phaseEnd" });
				},
			},
		},
		// 最短路线
		bestLine: {
			并州: [
				// 雁门→九泉→祁县→武乡（♦♥♣♠上右下左）
				[
					{ start: "3,1", suit: "diamond" },
					{ start: "3,3", suit: "heart" },
					{ start: "1,3", suit: "club" },
					{ start: "1,2", suit: "spade" },
				],
			],
			冀州: [
				// 常山→渤海→平原→巨鹿（♥♠♦♣♥左右上下左）
				[
					{ start: "3,3", suit: "heart" },
					{ start: "1,3", suit: "spade" },
					{ start: "4,3", suit: "diamond" },
					{ start: "4,4", suit: "club" },
					{ start: "4,2", suit: "heart" },
				],
				// 渤海→平原→巨鹿→常山（♦♠♣♥♥上右下左左）
				[
					{ start: "3,3", suit: "diamond" },
					{ start: "3,4", suit: "spade" },
					{ start: "4,4", suit: "club" },
					{ start: "4,2", suit: "heart" },
					{ start: "2,3", suit: "heart" },
				],
				// 渤海→平原→巨鹿→常山（♠♦♣♥♥右上下左左）
				[
					{ start: "3,3", suit: "spade" },
					{ start: "4,3", suit: "diamond" },
					{ start: "4,4", suit: "club" },
					{ start: "4,2", suit: "heart" },
					{ start: "2,3", suit: "heart" },
				],
			],
			荆州: [
				// 上庸→南阳→江夏→襄阳（♥♦♠♣♠♥左上右下右左）
				[
					{ start: "3,2", suit: "heart" },
					{ start: "1,2", suit: "diamond" },
					{ start: "1,3", suit: "spade" },
					{ start: "4,3", suit: "club" },
					{ start: "4,1", suit: "spade" },
					{ start: "5,1", suit: "heart" },
				],
				// 上庸→南阳→江夏→襄阳（♥♠♦♣♠♥左右上下右左）
				[
					{ start: "3,2", suit: "heart" },
					{ start: "1,2", suit: "spade" },
					{ start: "4,2", suit: "diamond" },
					{ start: "4,3", suit: "club" },
					{ start: "4,1", suit: "spade" },
					{ start: "5,1", suit: "heart" },
				],
				// 南阳→江夏→襄阳→上庸（♦♠♣♠♥♥上右下右左左）
				[
					{ start: "3,2", suit: "diamond" },
					{ start: "3,3", suit: "spade" },
					{ start: "4,3", suit: "club" },
					{ start: "4,1", suit: "spade" },
					{ start: "5,1", suit: "heart" },
					{ start: "2,1", suit: "heart" },
				],
				// 南阳→江夏→襄阳→上庸（♠♦♣♠♥♥右上下右左左）
				[
					{ start: "3,2", suit: "spade" },
					{ start: "4,2", suit: "diamond" },
					{ start: "4,3", suit: "club" },
					{ start: "4,1", suit: "spade" },
					{ start: "5,1", suit: "heart" },
					{ start: "2,1", suit: "heart" },
				],
				// 江夏→襄阳→上庸→南阳（♣♠♥♥♦♠下右左左上右）
				[
					{ start: "3,2", suit: "club" },
					{ start: "3,1", suit: "spade" },
					{ start: "5,1", suit: "heart" },
					{ start: "2,2", suit: "heart" },
					{ start: "1,2", suit: "diamond" },
					{ start: "1,3", suit: "spade" },
				],
				// 江夏→襄阳→上庸→南阳（♣♠♥♥♠♦下右左左右上）
				[
					{ start: "3,2", suit: "club" },
					{ start: "3,1", suit: "spade" },
					{ start: "5,1", suit: "heart" },
					{ start: "2,2", suit: "heart" },
					{ start: "1,2", suit: "spade" },
					{ start: "4,2", suit: "diamond" },
				],
			],
			凉州: [
				[
					// 武威→玉门→居延→敦煌（♦♥♦♥♠♥♣上左上左右左下）
					{ start: "5,1", suit: "diamond" },
					{ start: "5,2", suit: "heart" },
					{ start: "4,2", suit: "diamond" },
					{ start: "4,3", suit: "heart" },
					{
						start: "2,5",
						suit: "spade",
						filter(dialog) {
							return dialog.querySelector(`[data-city-name='pxjuyan']`);
						},
					},
					{
						start: "2,5",
						suit: "heart",
						filter(dialog) {
							return !dialog.querySelector(`[data-city-name='pxjuyan']`);
						},
					},
					{ start: "1,5", suit: "club" },
				],
			],
			梁州: [
				[
					// 绵竹→巴西→汉中→涪陵（♥♦♠♦♠左上右上右）
					{ start: "2,3", suit: "heart" },
					{ start: "1,3", suit: "diamond" },
					{ start: "1,4", suit: "spade" },
					{ start: "3,4", suit: "diamond" },
					{ start: "3,2", suit: "spade" },
				],
			],
			宁州: [
				[
					// 哀牢→句町→滇池→南涪（♣♠♦♣♥下右上下左）
					{ start: "1,4", suit: "club" },
					{ start: "1,2", suit: "spade" },
					{ start: "3,2", suit: "diamond" },
					{ start: "3,3", suit: "club" },
					{ start: "3,1", suit: "heart" },
				],
			],
			秦州: [
				[
					// 陇西→天水→武都→阴平（♥♠♣♥♣♥左右下左下左）
					{
						start: "2,3",
						suit: "heart",
						filter(dialog) {
							return dialog.querySelector(`[data-city-name='pxlongxi']`) && dialog.querySelector(`[data-city-name='pxtianshui']`) && dialog.querySelector(`[data-city-name='pxwudu']`) && dialog.querySelector(`[data-city-name='pxyinping']`);
						},
					},
					{
						start: "2,3",
						suit: "spade",
						filter(dialog) {
							return !dialog.querySelector(`[data-city-name='pxlongxi']`) && dialog.querySelector(`[data-city-name='pxtianshui']`) && dialog.querySelector(`[data-city-name='pxwudu']`) && dialog.querySelector(`[data-city-name='pxyinping']`);
						},
					},
					{
						start: "4,3",
						suit: "club",
						filter(dialog) {
							return !dialog.querySelector(`[data-city-name='pxlongxi']`) && !dialog.querySelector(`[data-city-name='pxtianshui']`) && dialog.querySelector(`[data-city-name='pxwudu']`) && dialog.querySelector(`[data-city-name='pxyinping']`);
						},
					},
					{
						start: "4,2",
						suit: "heart",
						filter(dialog) {
							return !dialog.querySelector(`[data-city-name='pxlongxi']`) && !dialog.querySelector(`[data-city-name='pxtianshui']`) && !dialog.querySelector(`[data-city-name='pxwudu']`) && dialog.querySelector(`[data-city-name='pxyinping']`);
						},
					},
					{ start: "2,2", suit: "club" },
					{ start: "2,1", suit: "heart" },
				],
				[
					// 天水→武都→陇西→阴平（♠♣♦♥♣♥右下上左下左）
					{
						start: "2,3",
						suit: "spade",
						filter(dialog) {
							return dialog.querySelector(`[data-city-name='pxlongxi']`) && dialog.querySelector(`[data-city-name='pxtianshui']`) && dialog.querySelector(`[data-city-name='pxwudu']`) && dialog.querySelector(`[data-city-name='pxyinping']`);
						},
					},
					{
						start: "4,3",
						suit: "club",
						filter(dialog) {
							return dialog.querySelector(`[data-city-name='pxlongxi']`) && !dialog.querySelector(`[data-city-name='pxtianshui']`) && dialog.querySelector(`[data-city-name='pxwudu']`) && dialog.querySelector(`[data-city-name='pxyinping']`);
						},
					},
					{
						start: "4,2",
						suit: "diamond",
						filter(dialog) {
							return dialog.querySelector(`[data-city-name='pxlongxi']`) && !dialog.querySelector(`[data-city-name='pxtianshui']`) && !dialog.querySelector(`[data-city-name='pxwudu']`) && dialog.querySelector(`[data-city-name='pxyinping']`);
						},
					},
					{
						start: "4,3",
						suit: "heart",
						filter(dialog) {
							return dialog.querySelector(`[data-city-name='pxlongxi']`) && !dialog.querySelector(`[data-city-name='pxtianshui']`) && !dialog.querySelector(`[data-city-name='pxwudu']`) && dialog.querySelector(`[data-city-name='pxyinping']`);
						},
					},
					{
						start: "2,3",
						suit: "club",
						filter(dialog) {
							return !dialog.querySelector(`[data-city-name='pxlongxi']`) && !dialog.querySelector(`[data-city-name='pxtianshui']`) && !dialog.querySelector(`[data-city-name='pxwudu']`) && dialog.querySelector(`[data-city-name='pxyinping']`);
						},
					},
					{ start: "2,1", suit: "heart" },
				],
			],
			青州: [
				[
					// 北海→临淄→乐安→东莱（♠♥♦♣♠♦右左上下右上）
					{ start: "2,2", suit: "spade" },
					{ start: "3,3", suit: "heart" },
					{
						start: "1,3",
						suit: "diamond",
						filter(dialog) {
							return dialog.querySelector(`[data-city-name='pxlean']`) && dialog.querySelector(`[data-city-name='pxdonglai']`) && !dialog.querySelector(`[data-city-name='pxlinzi']`) && !dialog.querySelector(`[data-city-name='pxbaihai']`);
						},
					},
					{ start: "1,4", suit: "club" },
					{
						start: "1,3",
						suit: "spade",
						filter(dialog) {
							return !dialog.querySelector(`[data-city-name='pxlean']`) && dialog.querySelector(`[data-city-name='pxdonglai']`) && !dialog.querySelector(`[data-city-name='pxlinzi']`) && !dialog.querySelector(`[data-city-name='pxbaihai']`);
						},
					},
					{
						start: "4,3",
						suit: "diamond",
						filter(dialog) {
							return !dialog.querySelector(`[data-city-name='pxlean']`) && dialog.querySelector(`[data-city-name='pxdonglai']`) && !dialog.querySelector(`[data-city-name='pxlinzi']`) && !dialog.querySelector(`[data-city-name='pxbaihai']`);
						},
					},
				],
				[
					// 北海→东莱→临淄→乐安（♠♠♦♣♥♦右右上下左上）
					{ start: "2,2", suit: "spade" },
					{ start: "3,3", suit: "spade" },
					{
						start: "4,3",
						suit: "diamond",
						filter(dialog) {
							return dialog.querySelector(`[data-city-name='pxlean']`) && dialog.querySelector(`[data-city-name='pxdonglai']`) && dialog.querySelector(`[data-city-name='pxlinzi']`) && !dialog.querySelector(`[data-city-name='pxbaihai']`);
						},
					},
					{ start: "4,5", suit: "club" },
					{
						start: "4,3",
						suit: "heart",
						filter(dialog) {
							return dialog.querySelector(`[data-city-name='pxlean']`) && !dialog.querySelector(`[data-city-name='pxdonglai']`) && dialog.querySelector(`[data-city-name='pxlinzi']`) && !dialog.querySelector(`[data-city-name='pxbaihai']`);
						},
					},
					{
						start: "1,3",
						suit: "diamond",
						filter(dialog) {
							return dialog.querySelector(`[data-city-name='pxlean']`) && !dialog.querySelector(`[data-city-name='pxdonglai']`) && !dialog.querySelector(`[data-city-name='pxlinzi']`) && !dialog.querySelector(`[data-city-name='pxbaihai']`);
						},
					},
				],
			],
			司州: [
				[
					// 温县→弘农→闻喜→邯郸（♣♦♠♦♠下上右上右）
					{ start: "3,3", suit: "club" },
					{ start: "2,1", suit: "diamond" },
					{ start: "2,3", suit: "spade" },
					{ start: "4,3", suit: "diamond" },
					{ start: "4,4", suit: "spade" },
				],
			],
			徐州: [
				[
					// 彭城→琅琊→广陵→东海（♥♠♦♣♦左右上下上）
					{
						start: "3,3",
						suit: "heart",
						filter(dialog) {
							return dialog.querySelector(`[data-city-name='pxpengcheng']`);
						},
					},
					{ start: "1,3", suit: "spade" },
					{
						start: "3,3",
						suit: "diamond",
						filter(dialog) {
							return !dialog.querySelector(`[data-city-name='pxpengcheng']`);
						},
					},
					{ start: "3,5", suit: "club" },
					{ start: "4,1", suit: "diamond" },
				],
			],
			兖州: [
				[
					// 泰山→任城→陈留→鄄城（♠♦♥♦右上左上）
					{ start: "3,2", suit: "spade" },
					{ start: "4,2", suit: "diamond" },
					{ start: "4,1", suit: "heart" },
					{ start: "4,2", suit: "diamond" },
				],
			],
			扬州: [
				[
					// 庐江→合肥→居巢→寿春（♥♣♠♦♥左下右上左）
					{ start: "3,3", suit: "heart" },
					{ start: "1,3", suit: "club" },
					{ start: "1,2", suit: "spade" },
					{ start: "3,2", suit: "diamond" },
					{ start: "3,4", suit: "heart" },
				],
				[
					// 寿春→合肥→庐江→居巢（♦♥♣♥♠上左下左右）
					{ start: "3,3", suit: "diamond" },
					{ start: "3,4", suit: "heart" },
					{ start: "2,4", suit: "club" },
					{ start: "2,1", suit: "heart" },
					{ start: "1,2", suit: "spade" },
				],
			],
			益州: [
				[
					// 临邛→牂牁→朱提→成都（♥♣♠♣♥♦左下右下左上）
					{ start: "3,3", suit: "heart" },
					{ start: "1,3", suit: "club" },
					{ start: "1,2", suit: "spade" },
					{ start: "4,2", suit: "club" },
					{ start: "4,1", suit: "heart" },
					{ start: "2,1", suit: "diamond" },
				],
				[
					// 朱提→成都→临邛→牂牁（♣♥♦♥♣♠下左上左下右）
					{ start: "3,3", suit: "club" },
					{ start: "3,1", suit: "heart" },
					{ start: "2,1", suit: "diamond" },
					{ start: "2,3", suit: "heart" },
					{ start: "1,3", suit: "club" },
					{ start: "1,2", suit: "spade" },
				],
			],
			雍州: [
				[
					// 冯翊→京兆→扶风→安定（♠♦♠♥♣♦右上右左下上）
					{ start: "3,2", suit: "spade" },
					{ start: "4,2", suit: "diamond" },
					{
						start: "4,3",
						suit: "spade",
						filter(dialog) {
							return dialog.querySelector(`[data-city-name='pxfengyi']`);
						},
					},
					{ start: "5,3", suit: "heart" },
					{
						start: "4,3",
						suit: "club",
						filter(dialog) {
							return !dialog.querySelector(`[data-city-name='pxfengyi']`);
						},
					},
					{ start: "2,1", suit: "diamond" },
				],
			],
			幽州: [
				[
					// 范阳→北平→玄菟→带方（♠♦♠♦♣♠♣右上右上下右下）
					{ start: "1,1", suit: "spade" },
					{ start: "2,1", suit: "diamond" },
					{ start: "2,3", suit: "spade" },
					{ start: "4,3", suit: "diamond" },
					{ start: "4,5", suit: "club" },
					{ start: "4,2", suit: "spade" },
					{ start: "5,2", suit: "club" },
				],
			],
			豫州: [
				[
					// 许昌→汝南→沛县→谯县（♥♦♣♠♣左上下右下）
					{ start: "3,3", suit: "heart" },
					{ start: "1,3", suit: "diamond" },
					{
						start: "2,4",
						suit: "club",
						filter(dialog) {
							return !dialog.querySelector(`[data-city-name='pxxuchang']`) && dialog.querySelector(`[data-city-name='pxpeixian']`) && dialog.querySelector(`[data-city-name='pxqiaoxian']`) && dialog.querySelector(`[data-city-name='pxrunan']`);
						},
					},
					{
						start: "2,4",
						suit: "spade",
						filter(dialog) {
							return !dialog.querySelector(`[data-city-name='pxxuchang']`) && dialog.querySelector(`[data-city-name='pxpeixian']`) && dialog.querySelector(`[data-city-name='pxqiaoxian']`) && !dialog.querySelector(`[data-city-name='pxrunan']`);
						},
					},
					{ start: "4,4", suit: "club" },
				],
				[
					// 沛县→许昌→汝南→谯县（♦♥♣♠♣上左下右下）
					{ start: "3,3", suit: "diamond" },
					{ start: "3,4", suit: "heart" },
					{
						start: "2,4",
						suit: "club",
						filter(dialog) {
							return !dialog.querySelector(`[data-city-name='pxxuchang']`) && !dialog.querySelector(`[data-city-name='pxpeixian']`) && dialog.querySelector(`[data-city-name='pxqiaoxian']`) && dialog.querySelector(`[data-city-name='pxrunan']`);
						},
					},
					{
						start: "2,4",
						suit: "spade",
						filter(dialog) {
							return !dialog.querySelector(`[data-city-name='pxxuchang']`) && !dialog.querySelector(`[data-city-name='pxpeixian']`) && dialog.querySelector(`[data-city-name='pxqiaoxian']`) && !dialog.querySelector(`[data-city-name='pxrunan']`);
						},
					},
					{ start: "4,4", suit: "club" },
				],
				[
					// 谯县→许昌→汝南→沛县（♠♥♦♣♠右左上下右）
					{ start: "3,3", suit: "spade" },
					{ start: "5,3", suit: "heart" },
					{ start: "1,3", suit: "diamond" },
					{
						start: "2,4",
						suit: "club",
						filter(dialog) {
							return !dialog.querySelector(`[data-city-name='pxxuchang']`) && dialog.querySelector(`[data-city-name='pxpeixian']`) && !dialog.querySelector(`[data-city-name='pxqiaoxian']`) && dialog.querySelector(`[data-city-name='pxrunan']`);
						},
					},
					{
						start: "2,4",
						suit: "spade",
						filter(dialog) {
							return !dialog.querySelector(`[data-city-name='pxxuchang']`) && dialog.querySelector(`[data-city-name='pxpeixian']`) && !dialog.querySelector(`[data-city-name='pxqiaoxian']`) && !dialog.querySelector(`[data-city-name='pxrunan']`);
						},
					},
				],
				[
					// 谯县→许昌→汝南→沛县（♣♥♥♠♣下左左右下）
					{ start: "3,3", suit: "club" },
					{ start: "3,2", suit: "heart" },
					{
						start: "2,4",
						suit: "heart",
						filter(dialog) {
							return dialog.querySelector(`[data-city-name='pxxuchang']`) && dialog.querySelector(`[data-city-name='pxpeixian']`) && dialog.querySelector(`[data-city-name='pxqiaoxian']`) && !dialog.querySelector(`[data-city-name='pxrunan']`);
						},
					},
					{
						start: "2,4",
						suit: "spade",
						filter(dialog) {
							return !dialog.querySelector(`[data-city-name='pxxuchang']`) && dialog.querySelector(`[data-city-name='pxpeixian']`) && !dialog.querySelector(`[data-city-name='pxqiaoxian']`) && !dialog.querySelector(`[data-city-name='pxrunan']`);
						},
					},
					{ start: "4,4", suit: "club" },
				],
			],
		},
		mapData: new Map([
			// 并州
			["pxbingzhou", "xx(down,2,pxyanmen)x;xooo;o(draw,1,pxjiuyuan)ox;(draw,1,pxqixian)oo(draw,1,pxwuxiang);xxpx"],
			// 冀州
			["pxjizhou", "xoo(draw,2,pxbohai)x;(draw,1,pxchangshan)opox;x(up,1,pxjulu)o(recover,1,pxpingyuan)o;xxoxx"],
			// 荆州
			["pxjingzhou", "ooo(recover,1,pxnanyang)x;(draw,2,pxshangyong)opox;x(up,1,pxxiangyang)oo(draw,1,pxjiangxia)"],
			// 凉州
			["pxliangzhou", "oo(left,1,pxjuyan)xx;(draw,3,pxdunhuang)oxxx;x(up,2,pxyumen)o(draw,2,pxwuwei)x;xoxoo;xoxxp"],
			// 梁州
			["pxliangzhoux", "xo(down,3,pxhanzhong)x;o(draw,1,pxbaxi)ox;(recover,1,pxmianzhu)pox;xoo(draw,2,pxfuling);xxox"],
			// 宁州
			["pxningzhou", "pxxxx;oo(recover,1,pxdianchi)xx;(draw,3,pxailao)oo(left,2,pxquting)o;x(recover,1,pxnanfu)oox"],
			// 秦州
			["pxqinzhou", "oxxx;ooxx;(right,1,pxlongxi)p(draw,1,pxtianshui)o;xoo(recover,1,pxwudu);(draw,2,pxyinping)oxx"],
			// 青州
			["pxqingzhou", "xxxox;(draw,2,pxlean)ox(draw,2,pxdonglai)o;o(draw,1,pxlinzi)oox;xp(up,1,pxbeihai)xx;xoxxx"],
			// 司州
			["pxsizhou", "x(down,1,pxwenxi)xo(draw,2,pxhandan);xopox;o(draw,1,pxhongnong)oxx;oo(left,1,pxwenxian)xx"],
			// 中原第一雄关AKA徐州
			["pxxuzhou", "xxoxx;xx(draw,1,pxlangya)xx;(draw,2,pxpengcheng)opxx;xoo(recover,1,pxdonghai)x;xo(right,1,pxguangling)oo"],
			// 偷袭我的兖州
			["pxyanzhou", "xxx(down,3,pxtaishan);x(draw,2,pxjuancheng)oo;oopo;(right,1,pxchenliu)o(recover,1,pxrencheng)o"],
			// 扬州
			["pxyangzhou", "x(recover,1,pxshouchun)ox;oopo;o(draw,4,pxhefei)o(left,1,pxjuchao);(up,1,pxlujiang)oxx"],
			// 益州
			["pxyizhou", "xoxx;x(down,2,pxchengdu)xx;oopx;(recover,2,pxlinqiong)oo(draw,1,pxzangke);x(draw,1,pxzhuti)oo"],
			// 雍州
			["pxyongzhou", "oxxxx;o(recover,1,pxanding)xxx;xoxo(draw,2,pxfengyi);x(draw,1,pxfufeng)pox;xoo(left,2,pxjingzhao)x"],
			// 幽州
			["pxyouzhou", "xxx(draw,1,pxxuantu)x;xxxox;x(draw,1,pxbeiping)oox;ooxoo;p(draw,1,pxfanyang)xx(draw,2,pxdaifang)"],
			// 豫州
			["pxyuzhou", "(right,1,pxxuchang)o(draw,1,pxpeixian)ox;oop(draw,2,pxqiaoxian)o;x(up,3,pxrunan)oxx;xoxxx"],
		]),
		mapSkill: new Map([
			["pxbingzhou", ["pxqixian", "pxyanmen", "pxjiuyuan", "pxwuxiang"]],
			["pxjizhou", ["pxbohai", "pxchangshan", "pxjulu", "pxpingyuan"]],
			["pxjingzhou", ["pxnanyang", "pxshangyong", "pxxiangyang", "pxjiangxia"]],
			["pxliangzhou", ["pxjuyan", "pxdunhuang", "pxyumen", "pxwuwei"]],
			["pxliangzhoux", ["pxhanzhong", "pxbaxi", "pxmianzhu", "pxfuling"]],
			["pxningzhou", ["pxdianchi", "pxailao", "pxquting", "pxnanfu"]],
			["pxqinzhou", ["pxlongxi", "pxtianshui", "pxwudu", "pxyinping"]],
			["pxqingzhou", ["pxlean", "pxdonglai", "pxlinzi", "pxbeihai"]],
			["pxsizhou", ["pxwenxi", "pxhandan", "pxhongnong", "pxwenxian"]],
			["pxxuzhou", ["pxlangya", "pxpengcheng", "pxdonghai", "pxguangling"]],
			["pxyanzhou", ["pxtaishan", "pxjuancheng", "pxchenliu", "pxrencheng"]],
			["pxyangzhou", ["pxshouchun", "pxhefei", "pxjuchao", "pxlujiang"]],
			["pxyizhou", ["pxchengdu", "pxlinqiong", "pxzangke", "pxzhuti"]],
			["pxyongzhou", ["pxanding", "pxfengyi", "pxfufeng", "pxjingzhao"]],
			["pxyouzhou", ["pxxuantu", "pxbeiping", "pxfanyang", "pxdaifang"]],
			["pxyuzhou", ["pxxuchang", "pxpeixian", "pxqiaoxian", "pxrunan"]],
		]),
		createDialog(playerid, map, city) {
			let dialog = ui[`olremaozhuMap_${playerid}`];
			let init = false;
			if (!dialog) {
				init = true;
				dialog = ui[`olremaozhuMap_${playerid}`] = ui.create.div(".olremaozhuMap.dialog", ui.window);
				dialog.style.position = "absolute";
				dialog.style.left = "50%";
				dialog.style.top = "50%";
				dialog.style.transform = "translate(-50%, -50%)";
				dialog.style.width = "fit-content";
				dialog.style.height = "fit-content";
				dialog.style.display = "flex";
				dialog.style.flexDirection = "column";
				dialog.style.background = "rgba(0,0,0,0.72)";
				dialog.style.gap = "2.5px";
				Object.setPrototypeOf(dialog, lib.element.dialog);
				dialog.ontouchstart = ui.click.dragtouchdialog;
			} else {
				dialog.style.display = "";
				dialog.querySelector(".olremaozhuTitle")?.remove();
				dialog.querySelectorAll(".olremaozhuRow")?.forEach(node => node.remove());
			}
			const title = ui.create.div(".olremaozhuTitle", dialog);
			title.style.position = "relative";
			title.style.textAlign = "center";
			title.innerHTML = map;
			city.split(";").forEach((item, y) => {
				//每一行
				const row = ui.create.div(".olremaozhuRow", dialog);
				row.style.position = "relative";
				row.style.display = "flex";
				row.style.gap = "2.5px";
				let x = 0;
				for (let i = 0; i < item.length; i++) {
					const cell = ui.create.div(".olremaozhuCell", row);
					cell.style.position = "relative";
					//设置大小
					cell.dataset.x = x;
					cell.dataset.y = y;
					cell.style.width = "40px";
					cell.style.height = "40px";
					//让内容居中
					cell.style.display = "flex";
					cell.style.alignItems = "center";
					cell.style.justifyContent = "center";
					cell.style.gap = "2.5px";
					switch (item[i]) {
						//可走格
						case "o":
							cell.style.background = "rgba(255,255,255,0.15)";
							break;
						//不可走格
						case "x":
							cell.style.visibility = "hidden";
							break;
						//特殊事件格
						case "(":
							const j = item.indexOf(")", i);
							const [eventName, score, cityName] = item
								.slice(i + 1, j)
								.split(",")
								.map(str => str.trim());
							cell.style.background = "rgba(255,200,0,0.25)";
							cell.dataset.event = eventName;
							cell.dataset.score = score;
							cell.dataset.cityName = cityName;
							switch (eventName) {
								case "draw":
									cell.setBackgroundImage("image/card/handcard.png");
									cell.style.backgroundRepeat = "no-repeat";
									cell.style.backgroundSize = "contain";
									cell.style.backgroundPosition = "center";
									cell.innerHTML = score;
									break;
								case "recover":
									cell.setBackgroundImage("theme/style/hp/image/glass1.png");
									cell.style.backgroundRepeat = "no-repeat";
									cell.style.backgroundSize = "contain";
									cell.style.backgroundPosition = "center";
									cell.innerHTML = score;
									break;
								default:
									cell.innerHTML = `${{ up: "上", down: "下", left: "左", right: "右" }[eventName] || eventName}${score}`;
									break;
							}
							if (cityName) {
								const cityNode = ui.create.div(".olremaozhuCity", cell);
								cityNode.innerHTML = get.translation(cityName);
								cityNode.style.position = "absolute";
								cityNode.style.right = "0px";
								cityNode.style.bottom = "0px";
								cityNode.style.fontSize = "10px";
								cityNode.style.lineHeight = "1";
								cityNode.style.color = "white";
								cityNode.style.textShadow = "0 0 2px black";
								cityNode.style.pointerEvents = "none";
							}
							i = j;
							break;
						//玩家出生点
						case "p":
							cell.setBackground("ol_peixiu", "character");
							lib.skill.olremaozhu.createArrow(cell);
							dialog.playerPosition = cell;
							break;
						default:
							throw new Error(`请检查棍母地图数据: ${item[i]}`);
					}
					x++;
				}
			});
			if (init) {
				//重新定义位置，这样首次拖动就不会跳动了
				requestAnimationFrame(() => {
					const rect = dialog.getBoundingClientRect();
					const zoom = game.documentZoom || 1;
					dialog.style.transform = "";
					dialog.style.left = rect.left / zoom + "px";
					dialog.style.top = rect.top / zoom + "px";
				});
			}
			if (!ui[`olremaozhuControl_${playerid}`]) {
				const control = ui.create.control(["隐藏地图", "stayleft"]);
				control.custom = function () {
					dialog.classList.toggle("hidden");
					this.classList.toggle("glow");
				};
				ui[`olremaozhuControl_${playerid}`] = control;
			} else {
				ui[`olremaozhuControl_${playerid}`].style.display = "";
			}
		},
		createArrow(cell) {
			const config = [
				["东", "♠", "calc(100% - 8px)", "50%", "translateY(-50%)"],
				["西", "♥", "-8px", "50%", "translateY(-50%)"],
				["南", "♣", "50%", "calc(100% - 8px)", "translateX(-50%)"],
				["北", "♦", "50%", "-8px", "translateX(-50%)"],
			];
			for (const [dir, suit, x, y, transform] of config) {
				const arrow = ui.create.div(".olremaozhuArrow", cell);
				arrow.dataset.dir = dir;
				arrow.innerHTML = suit;
				arrow.style.position = "absolute";
				arrow.style.left = x;
				arrow.style.top = y;
				arrow.style.transform = transform;
				arrow.style.width = "16px";
				arrow.style.height = "16px";
				arrow.style.display = "flex";
				arrow.style.alignItems = "center";
				arrow.style.justifyContent = "center";
				arrow.style.color = "white";
				arrow.style.textShadow = "0 0 2px black";
				arrow.style.pointerEvents = "none";
			}
		},
		updateReconnect(playerid, map, city) {
			// 重连
			_status.onreconnect = [lib.skill.olremaozhu.createDialog, playerid, map, city];
		},
		updateCityString(dialog) {
			const rows = dialog.querySelectorAll(".olremaozhuRow");
			let str = "";
			rows.forEach((row, y) => {
				let rowStr = "";
				const cells = row.querySelectorAll(".olremaozhuCell");
				cells.forEach((cell, x) => {
					// 玩家当前位置
					if (cell === dialog.playerPosition) {
						rowStr += "p";
					}
					// 尚未触发的事件格
					else if (cell.dataset.event) {
						const evt = cell.dataset.event;
						const score = cell.dataset.score;
						const cityName = cell.dataset.cityName;
						rowStr += `(${evt},${score},${cityName})`;
					}
					// 不可走格
					else if (cell.style.visibility === "hidden") {
						rowStr += "x";
					}
					// 普通可走格、触发过的事件格
					else {
						rowStr += "o";
					}
				});
				str += (y > 0 ? ";" : "") + rowStr;
			});
			return str;
		},
	},
	olrejinlan: {
		getCoordinate(player) {
			const dialog = ui[`olremaozhuMap_${player.playerid}`];
			const cell = dialog?.playerPosition;
			if (!dialog || !cell) {
				return null;
			}
			const absX = Number(cell.dataset.x);
			const absY = Number(cell.dataset.y);
			const height = dialog.querySelectorAll(".olremaozhuRow").length;
			const newX = absX + 1;
			const newY = height - absY;
			return `${newX},${newY}`;
		},
		canJinlan(card, player) {
			const dialog = ui[`olremaozhuMap_${player.playerid}`];
			if (!dialog) {
				return false;
			}
			const suit = get.suit(card);
			const pos = lib.skill.olrejinlan.getCoordinate(player);
			const map = dialog?.querySelector(".olremaozhuTitle")?.innerHTML;
			const canUse = (lib.skill.olremaozhu.bestLine[map] || []).some(route => {
				return route.some(step => {
					if (step.start !== pos) {
						return false;
					}
					if (step.suit !== suit) {
						return false;
					}
					if (step.filter && !step.filter(dialog)) {
						return false;
					}
					return true;
				});
			});
			return canUse;
		},
		mod: {
			aiOrder(player, card, num) {
				if (typeof card == "object") {
					if (lib.skill.olrejinlan.canJinlan(card, player) && player === _status.currentPhase) {
						return num + 10;
					}
				}
			},
		},
		locked: false,
		audio: 2,
		trigger: { player: "useCardAfter" },
		filter(event, player) {
			if (player !== _status.currentPhase) return false;
			const dialog = ui[`olremaozhuMap_${player.playerid}`];
			const suit = get.suit(event.card);
			if (!lib.suit.includes(suit) || !dialog?.playerPosition) {
				return false;
			}
			// 黑桃东、红心西、梅花南、方块北
			const list = { spade: [1, 0], heart: [-1, 0], club: [0, 1], diamond: [0, -1] }[suit];
			// 定位
			const cell = dialog.querySelector(`[data-x='${Number(dialog.playerPosition.dataset.x) + list[0]}'][data-y='${Number(dialog.playerPosition.dataset.y) + list[1]}']`);
			return cell && cell.style.visibility !== "hidden";
		},
		prompt2(event, player) {
			const suit = get.suit(event.card);
			const dialog = ui[`olremaozhuMap_${player.playerid}`];
			const map = dialog?.querySelector(".olremaozhuTitle")?.innerHTML || "滚木";
			return `向${{ spade: "东", heart: "西", club: "南", diamond: "北" }[suit]}探索${map}的所有地图`;
		},
		check(event, player) {
			return lib.skill.olrejinlan.canJinlan(event.card, player);
		},
		async content(event, trigger, player) {
			const suit = get.suit(trigger.card);
			const list = { spade: [1, 0], heart: [-1, 0], club: [0, 1], diamond: [0, -1] }[suit];
			const dialog = ui[`olremaozhuMap_${player.playerid}`];
			if (!dialog) {
				return;
			}
			function moveCell(playerid, targetCellX, targetCellY) {
				const dialog = ui[`olremaozhuMap_${playerid}`];
				if (!dialog?.playerPosition) {
					return;
				}
				const old = dialog.playerPosition;
				const targetCell = dialog.querySelector(`[data-x='${targetCellX}'][data-y='${targetCellY}']`);
				if (!targetCell) {
					return;
				}
				// 清除旧格子
				old.innerHTML = "";
				old.style.backgroundImage = "";
				old.style.background = "rgba(255,255,255,0.15)";
				old.querySelectorAll(".olremaozhuArrow").forEach(node => node.remove());
				// 清除新格子的事件标记
				if (targetCell.dataset.event) {
					delete targetCell.dataset.event;
					delete targetCell.dataset.score;
					delete targetCell.dataset.cityName;
				}
				// 更新新格子
				targetCell.innerHTML = "";
				targetCell.style.backgroundImage = "";
				targetCell.setBackground("ol_peixiu", "character");
				lib.skill.olremaozhu.createArrow(targetCell);
				// 更新当前位置记录
				dialog.playerPosition = targetCell;
				const map = dialog.querySelector(".olremaozhuTitle").innerHTML;
				const city = lib.skill.olremaozhu.updateCityString(dialog);
				lib.skill.olremaozhu.updateReconnect(playerid, map, city);
			}
			let effect = [];
			while (true) {
				const oldCell = dialog.playerPosition;
				if (!oldCell) {
					break;
				}
				const cell = dialog.querySelector(`[data-x='${Number(oldCell.dataset.x) + list[0]}'][data-y='${Number(oldCell.dataset.y) + list[1]}']`);
				if (cell && cell.style.visibility !== "hidden") {
					if (cell.dataset.event) {
						effect.push([cell.dataset.event, cell.dataset.score, cell.dataset.cityName]);
						game.log(player, "已绘制", `#g${get.translation(cell.dataset.cityName)}`);
					}
					game.broadcastAll(moveCell, player.playerid, cell.dataset.x, cell.dataset.y);
					await game.delay(0.25);
				} else {
					break;
				}
			}
			let num = 0;
			while (effect[num]) {
				let [eventName, score, cityName] = effect[num];
				player.addTempSkill(event.name + "_map");
				player.markAuto(event.name + "_map", [cityName]);
				num++;
				score = Number(score);
				if (["draw", "recover"].includes(eventName)) {
					await player[eventName](score);
				} else {
					for (let count = 0; count < score; count++) {
						const dialog = ui[`olremaozhuMap_${player.playerid}`];
						if (!dialog) {
							return;
						}
						const oldCell = dialog.playerPosition;
						const list2 = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[eventName];
						const cell = dialog.querySelector(`[data-x='${Number(oldCell.dataset.x) + list2[0]}'][data-y='${Number(oldCell.dataset.y) + list2[1]}']`);
						if (cell && cell.style.visibility !== "hidden") {
							if (cell.dataset.event) {
								effect.push([cell.dataset.event, cell.dataset.score, cell.dataset.cityName]);
								game.log(player, "已绘制", `#g${get.translation(cell.dataset.cityName)}`);
							}
							game.broadcastAll(moveCell, player.playerid, cell.dataset.x, cell.dataset.y);
							await game.delay(0.25);
						} else {
							break;
						}
					}
				}
			}
			if (!ui[`olremaozhuMap_${player.playerid}`]?.querySelector("[data-event]")) {
				await event.trigger("maozhuSuccess");
			}
		},
		ai: {
			combo: "olremaozhu",
			effect: {
				player_use(card, player, target) {
					if (typeof card !== "object" || !lib.skill.olrejinlan.canJinlan(card, player) || player !== _status.currentPhase) {
						return;
					}
					return [1, 0.8];
				},
			},
		},
		subSkill: {
			map: {
				charlotte: true,
				onremove: true,
				intro: {
					content(storage = [], player) {
						if (!storage?.length) {
							return "当前暂未游览任何城市";
						}
						let str = `<li>本回合已触发效果城市：${storage.map(city => get.translation(city)).join("、")}`;
						const list = [];
						const mapSkill = get.info("olremaozhu").mapSkill;
						for (const map of Array.from(mapSkill.keys())) {
							if (mapSkill.get(map).every(city => storage.slice().includes(city))) {
								list.add(map);
							}
						}
						if (list.length) {
							str += `<br><li>本回合已绘制地图：${list.map(map => get.translation(map)).join("、")}`;
						}
						return str;
					},
				},
			},
		},
	},
	olcaifeng: {
		onChooseToUse(event) {
			if (!game.online && !event.olcaifeng) {
				event.set(
					"olcaifeng",
					["cardPile", "discardPile"].flatMap(pos => Array.from(ui[pos].childNodes))
				);
			}
		},
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			const dialog = ui[`olremaozhuMap_${player.playerid}`];
			if (!dialog) {
				return false;
			}
			const map = dialog.querySelector(".olremaozhuTitle").innerHTML;
			if (player.getStorage("olcaifeng_used").includes(map)) {
				return false;
			}
			return player.countDiscardableCards(player, "he") > 0;
		},
		filterCard: lib.filter.cardDiscardable,
		selectCard: [1, Infinity],
		position: "he",
		check(card) {
			const player = get.player();
			const list = get.event().olcaifeng || [];
			if (lib.skill.olrejinlan.canJinlan(card, player) && player.getUseValue(card) > 0) {
				return 0;
			}
			const suits = ui.selected.cards.map(card => get.suit(card, player)).toUniqued();
			if (suits.length >= 3) {
				return 0;
			}
			if (ui.selected.cards.length > list.filter(card => !suits.includes(get.suit(card))).length) {
				return 0;
			}
			return 10 - get.useful(card);
		},
		allowChooseAll: true,
		async content(event, trigger, player) {
			const dialog = ui[`olremaozhuMap_${player.playerid}`];
			if (dialog) {
				const map = dialog.querySelector(".olremaozhuTitle").innerHTML;
				player.addTempSkill(event.name + "_used", "phaseUseAfter");
				player.markAuto(event.name + "_used", [map]);
			}
			const { cards } = event;
			const suits = cards.map(card => get.suit(card, player)).toUniqued();
			const list = [];
			while (list.length < cards.length) {
				const card = get.cardPile(cardx => !suits.includes(get.suit(cardx)) && !list.includes(cardx));
				if (card) {
					list.push(card);
				} else {
					break;
				}
			}
			if (list.length) {
				await player.gain({
					cards: list,
					animate: "gain2",
				});
			}
		},
		ai: {
			combo: "olremaozhu",
			order: 6,
			result: { player: 1 },
		},
		subSkill: {
			used: {
				onremove: true,
				charlotte: true,
				intro: { content: "本阶段已采风地图：$" },
			},
		},
	},
	// 地图
	// 并州
	pxbingzhou: {
		audio: 2,
		trigger: { player: "changeSkillsAfter" },
		filter(event, player) {
			return event.addSkill.includes("pxbingzhou") && player.hasUseTarget({ name: "juedou", isCard: true });
		},
		direct: true,
		async content(event, trigger, player) {
			await player.chooseUseTarget(get.prompt2(event.name), { name: "juedou", isCard: true }).set("logSkill", event.name);
		},
	},
	// 雁门
	pxyanmen: {
		audio: 2,
		trigger: { player: "changeSkillsAfter" },
		filter(event, player) {
			return event.addSkill.includes("pxyanmen");
		},
		forced: true,
		locked: false,
		async content(event, trigger, player) {
			const cards = [];
			const card = get.cardPile2(card => get.subtypes(card).includes("equip4"));
			if (card) {
				cards.push(card);
			}
			const card2 = get.cardPile2(card => get.subtypes(card).includes("equip1"));
			if (card2) {
				cards.push(card2);
			}
			if (cards.length) {
				await player.gain({ cards, animate: "draw" });
			}
		},
	},
	// 九原
	pxjiuyuan: {
		audio: 2,
		trigger: { player: "useCard2" },
		filter(event, player) {
			return (
				event.card?.name == "sha" &&
				game.hasPlayer(target => {
					return target != player && !event.targets.includes(target) && lib.filter.targetEnabled2(event.card, player, target) && lib.filter.targetInRange(event.card, player, target);
				})
			);
		},
		async cost(event, trigger, player) {
			const targets = game.filterPlayer(target => {
				return target != player && !trigger.targets.includes(target) && lib.filter.targetEnabled2(trigger.card, player, target) && lib.filter.targetInRange(trigger.card, player, target);
			});
			event.result = await player
				.chooseTarget({
					prompt: get.prompt(event.skill),
					prompt2: `为${get.translation(trigger.card)}添加任意个目标`,
					selectTarget: [1, Infinity],
					filterTarget(card, player, target) {
						return get.event().targets.includes(target);
					},
					targets,
					ai(target) {
						const player = get.player();
						return get.effect(target, _status.event.getTrigger().card, player);
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const { targets } = event;
			trigger.targets.addArray(targets);
			game.log(targets, "成为了", trigger.card, "的额外目标");
		},
	},
	// 祁县
	pxqixian: {
		audio: 2,
		enable: "chooseToUse",
		filter(event, player) {
			if (["sha", "guohe"].every(name => !event.filterCard(get.autoViewAs({ name }, "unsure"), player, event))) {
				return false;
			}
			return player.hasCards("he", card => {
				return get.type(card) == "equip" && player.canRecast(card);
			});
		},
		usable: 1,
		chooseButton: {
			dialog(event, player) {
				var list = [];
				if (event.filterCard(get.autoViewAs({ name: "sha" }, "unsure"), player, event)) {
					list.push(["基本", "", "sha"]);
				}
				if (event.filterCard(get.autoViewAs({ name: "guohe" }, "unsure"), player, event)) {
					list.push(["锦囊", "", "guohe"]);
				}
				const dialog = ui.create.dialog("祁县", [list, "vcard"]);
				dialog.direct = true;
				return dialog;
			},
			check(button) {
				const player = get.player();
				return _status.event.getParent().type == "phase" ? player.getUseValue({ name: button.link[2] }) : 1;
			},
			backup(links, player) {
				return {
					filterCard(card, player) {
						if (get.type(card) != "equip") {
							return false;
						}
						return lib.filter.cardRecastable.apply(this, arguments);
					},
					log: false,
					popname: true,
					viewAs: {
						name: links[0][2],
						suit: "none",
						number: null,
						isCard: true,
						cards: [],
					},
					position: "he",
					ignoreMod: true,
					ai1(card) {
						const player = get.player();
						return 10 - get.value(card);
					},
					async precontent(event, trigger, player) {
						player.logSkill("pxqixian");
						const cards = event.result.cards;
						await player.recast(cards);
						event.result.card = {
							name: event.result.card.name,
							nature: event.result.card.nature,
							isCard: true,
						};
						event.result.cards = [];
					},
				};
			},
			prompt(links) {
				return "重铸一张装备牌，视为使用【" + get.translation(links[0][2]) + "】";
			},
		},
		hiddenCard(player, name) {
			if (name == "guohe") {
				return player.hasCards("he", card => {
					return (get.type(card) == "equip" && player.canRecast(card)) || _status.connectMode;
				});
			}
		},
		ai: {
			respondSha: true,
			skillTagFilter(player, tag, arg) {
				if (arg == "respond") {
					return false;
				}
				if (
					!player.hasCards("he", card => {
						return (get.type(card) == "equip" && player.canRecast(card)) || _status.connectMode;
					})
				) {
					return false;
				}
			},
			order: 10,
			result: { player: 1 },
		},
	},
	// 武乡
	pxwuxiang: {
		audio: 2,
		trigger: { player: "changeSkillsAfter" },
		filter(event, player) {
			return event.addSkill.includes("pxwuxiang");
		},
		forced: true,
		locked: false,
		async content(event, trigger, player) {
			const card = get.cardPile2("huogong");
			if (card) {
				await player.gain({ cards: [card], animate: "draw" });
			}
		},
	},
	// 冀州
	pxjizhou: {
		audio: 2,
		trigger: { player: "changeSkillsAfter" },
		filter(event, player) {
			return event.addSkill.includes("pxjizhou");
		},
		forced: true,
		locked: false,
		async content(event, trigger, player) {
			const card = get.cardPile2("wanjian");
			if (card) {
				await player.gain({ cards: [card], animate: "draw" });
			}
		},
	},
	// 渤海
	pxbohai: {
		audio: 2,
		trigger: { player: "changeSkillsAfter" },
		filter(event, player) {
			return event.addSkill.includes("pxbohai") && player.hasCards("he", card => get.subtypes(card).includes("equip1"));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseToDiscard({
					prompt: get.prompt2(event.skill),
					filterCard(card, player) {
						return get.subtypes(card).includes("equip1") && lib.filter.cardDiscardable(card, player);
					},
					position: "he",
					chooseonly: true,
					ai(card) {
						const player = get.player();
						let val = get.value(card);
						if (get.position(card) == "e" && val > 0) {
							val--;
						}
						return 10 - val;
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			await player.discard(event.cards);
			await player.draw(2);
		},
	},
	// 常山
	pxchangshan: {
		audio: 2,
		trigger: { player: "changeSkillsAfter" },
		filter(event, player) {
			return event.addSkill.includes("pxchangshan");
		},
		forced: true,
		locked: false,
		async content(event, trigger, player) {
			const cards = [];
			while (cards.length < 2) {
				const card = get.cardPile2(card => !cards.includes(card) && get.name(card) == "shan");
				if (card) {
					cards.push(card);
				} else {
					break;
				}
			}
			if (cards.length) {
				await player.gain({ cards, animate: "draw" });
			}
		},
	},
	// 巨鹿
	pxjulu: {
		audio: 2,
		trigger: {
			player: "loseAfter",
			global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
		},
		usable: 1,
		filter(event, player) {
			const evt = event.getl(player);
			return (
				evt?.player === player &&
				evt.cards2?.some(card => {
					if (get.suit(card) != "spade") {
						return false;
					}
					const number = get.number(card);
					return typeof number == "number" && number >= 2 && number <= 9;
				})
			);
		},
		forced: true,
		locked: false,
		async content(event, trigger, player) {
			await player.draw();
		},
	},
	// 巨鹿
	pxpingyuan: {
		audio: 2,
		trigger: {
			player: "loseAfter",
			global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
		},
		usable: 1,
		filter(event, player) {
			if (player.hasCards("h")) {
				return false;
			}
			const evt = event.getl(player);
			return evt?.player === player && evt.hs?.length > 0;
		},
		forced: true,
		locked: false,
		async content(event, trigger, player) {
			await player.draw();
		},
		ai: {
			threaten: 0.8,
			effect: {
				player_use(card, player, target) {
					if (player.countCards("h") === 1 && !player.getStat().triggerSkill.pxpingyuan) {
						return [1, 0.8];
					}
				},
				target(card, player, target) {
					if (get.tag(card, "loseCard") && target.countCards("h") === 1 && !target.getStat().triggerSkill.pxpingyuan) {
						return 0.5;
					}
				},
			},
			noh: true,
			freeSha: true,
			freeShan: true,
			skillTagFilter(player, tag) {
				if (player.countCards("h") !== 1 || player.getStat().triggerSkill.pxpingyuan) {
					return false;
				}
			},
		},
	},
	// 荆州
	pxjingzhou: {
		audio: 2,
		trigger: { player: "changeSkillsAfter" },
		filter(event, player) {
			return event.addSkill.includes("pxjingzhou") && player.hasCards("h") && game.hasPlayer(current => current != player);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCardTarget({
					prompt: get.prompt2(event.skill),
					filterCard: true,
					position: "h",
					selectCard: [1, Infinity],
					allowChooseAll: true,
					filterTarget: lib.filter.notMe,
					ai1(card) {
						return 6 - get.value(card);
					},
					ai2(target) {
						const player = get.player();
						return get.attitude(player, target);
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
				cards,
			} = event;
			await player.give(cards, target);
		},
	},
	// 南阳
	pxnanyang: {
		audio: 2,
		trigger: { player: "changeSkillsAfter" },
		filter(event, player) {
			return event.addSkill.includes("pxnanyang") && player.hasCards("he", card => get.type2(card) == "trick") && game.hasPlayer(current => current != player);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCardTarget({
					prompt: get.prompt2(event.skill),
					position: "he",
					filterCard(card, player) {
						return get.type2(card) == "trick" && lib.filter.cardRecastable(card, player);
					},
					filterTarget: lib.filter.notMe,
					ai1(card) {
						return 6 - get.value(card);
					},
					ai2(target) {
						const player = get.player();
						return get.recoverEffect(player, player, player) + get.recoverEffect(target, player, player);
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
				cards,
			} = event;
			await player.recast(cards);
			await player.recover();
			await target.recover();
		},
	},
	// 上庸
	pxshangyong: {
		audio: 2,
		trigger: { player: "changeSkillsAfter" },
		filter(event, player) {
			return event.addSkill.includes("pxshangyong") && game.hasPlayer(current => current != player);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2(event.skill),
					filterTarget: lib.filter.notMe,
					ai(target) {
						const player = get.player();
						return get.effect(player, { name: "draw" }, player, player) + get.effect(target, { name: "draw" }, player, player);
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			await game.asyncDraw([player, target]);
		},
	},
	// 襄阳
	pxxiangyang: {
		audio: 2,
		trigger: { player: "changeSkillsAfter" },
		filter(event, player) {
			return event.addSkill.includes("pxxiangyang") && player.canMoveCard();
		},
		direct: true,
		async content(event, trigger, player) {
			await player.moveCard(get.prompt2(event.name)).set("logSkill", event.name);
		},
	},
	// 江夏
	pxjiangxia: {
		audio: 2,
		trigger: { player: "changeSkillsAfter" },
		filter(event, player) {
			return event.addSkill.includes("pxjiangxia") && game.hasPlayer(current => current != player);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2(event.skill),
					filterTarget: lib.filter.notMe,
					ai(target) {
						const player = get.player();
						return get.attitude(player, target);
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			await target.draw(2);
			await target.chooseToGive({
				target: player,
				position: "he",
				forced: true,
			});
		},
	},
	// 凉州
	pxliangzhou: {
		audio: 2,
		enable: "chooseToUse",
		viewAsFilter(player) {
			return player.hasCards("hes", card => get.color(card) === "black");
		},
		filterCard(card, player) {
			return get.color(card) === "black";
		},
		viewAs: { name: "sha" },
		position: "hes",
		prompt: "你可以将一张黑色牌当【杀】使用。",
		ai: {
			respondSha: true,
			skillTagFilter(player, tag, arg) {
				if (arg == "respond") {
					return false;
				}
				if (
					!player.hasCards("hes", card => {
						return get.color(card) === "black";
					})
				) {
					return false;
				}
			},
			order: 10,
			result: { player: 1 },
		},
	},
	// 居延
	pxjuyan: {
		audio: 2,
		trigger: { player: "changeSkillsAfter" },
		filter(event, player) {
			return event.addSkill.includes("pxjuyan");
		},
		forced: true,
		locked: false,
		async content(event, trigger, player) {
			const cards = [];
			const list = [];
			while (cards.length < 3) {
				const card = get.cardPile2(cardx => get.subtype(cardx, player) == "equip1" && !cards.includes(cardx) && !list.includes(1 - (get.info(cardx).distance?.attackFrom || 0)));
				if (card) {
					cards.push(card);
					list.push(1 - (get.info(card).distance?.attackFrom || 0));
				} else {
					break;
				}
			}
			if (cards.length) {
				await player.gain({ cards, animate: "gain2" });
			}
		},
	},
	// 敦煌
	pxdunhuang: {
		audio: 2,
		trigger: { player: "shaMiss" },
		forced: true,
		locked: false,
		async content(event, trigger, player) {
			await player.draw();
		},
	},
	// 玉门
	pxyumen: {
		targetprompt2: target => {
			const player = get.player(),
				card = get.card();
			if (get.type(card) == "trick" || (get.type(card) == "basic" && !["shan", "tao", "jiu", "du"].includes(card.name))) {
				if (target !== player && target.isLinked()) {
					return "不可响应";
				}
			}
		},
		onChooseToUse(event) {
			event.targetprompt2.add(lib.skill.pxyumen.targetprompt2);
		},
		onChooseTarget(event) {
			event.targetprompt2.add(lib.skill.pxyumen.targetprompt2);
		},
		audio: 2,
		trigger: { player: "useCard" },
		filter(event, player) {
			return game.hasPlayer(current => current.isLinked());
		},
		forced: true,
		locked: false,
		async content(event, trigger, player) {
			trigger.directHit.addArray(game.filterPlayer(current => current.isLinked()));
		},
		ai: {
			directHit_ai: true,
			skillTagFilter(player, tag, arg) {
				return arg?.target?.isLinked();
			},
		},
	},
	// 武威
	pxwuwei: {
		audio: 2,
		trigger: { player: "useCard2" },
		filter(event, player) {
			return (
				get.is.damageCard(event.card) &&
				game.hasPlayer(target => {
					return !event.targets.includes(target) && lib.filter.targetEnabled2(event.card, player, target) && lib.filter.targetInRange(event.card, player, target);
				})
			);
		},
		usable: 1,
		async cost(event, trigger, player) {
			const targets = game.filterPlayer(target => {
				return !trigger.targets.includes(target) && lib.filter.targetEnabled2(trigger.card, player, target) && lib.filter.targetInRange(trigger.card, player, target);
			});
			event.result = await player
				.chooseTarget({
					prompt: get.prompt(event.skill),
					prompt2: `为${get.translation(trigger.card)}额外指定一个目标`,
					filterTarget(card, player, target) {
						return get.event().targets.includes(target);
					},
					targets,
					ai(target) {
						const player = get.player();
						return get.effect(target, _status.event.getTrigger().card, player);
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const { targets } = event;
			trigger.targets.addArray(targets);
			game.log(targets, "成为了", trigger.card, "的额外目标");
		},
	},
	// 梁州
	pxliangzhoux: {
		audio: 2,
		trigger: { target: "useCardToTargeted" },
		filter(event, player) {
			return event.card?.name == "sha" && event.player.hasCards("he") && event.player.isIn();
		},
		forced: true,
		locked: false,
		logTarget: "player",
		async content(event, trigger, player) {
			await event.targets[0].chooseToDiscard({ position: "he", forced: true });
		},
	},
	// 汉中
	pxhanzhong: {
		audio: 2,
		trigger: { player: "changeSkillsAfter" },
		filter(event, player) {
			return event.addSkill.includes("pxhanzhong") && game.hasPlayer(current => current != player && current.countCards("h") + player.countCards("h") > 0);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2(event.skill),
					filterTarget(card, player, target) {
						return target != player && target.countCards("h") + player.countCards("h") > 0;
					},
					ai(target) {
						const player = get.player();
						return (target.countCards("h") - player.countCards("h")) * -get.attitude(player, target);
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			await player.swapHandcards(event.targets[0]);
		},
	},
	// 巴西
	pxbaxi: {
		audio: 2,
		trigger: { player: "changeSkillsAfter" },
		filter(event, player) {
			return event.addSkill.includes("pxbaxi") && game.hasPlayer(current => current != player && current.hasCards("h"));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2(event.skill),
					filterTarget(card, player, target) {
						return target != player && target.hasCards("h");
					},
					ai(target) {
						const player = get.player();
						return get.attitude(player, target);
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			target.addSkill(`${event.name}_effect`);
			target.addGaintag(target.getCards("h"), `${event.name}_effect`);
		},
		subSkill: {
			effect: {
				charlotte: true,
				onremove(player, skill) {
					player.removeGaintag(skill);
				},
				mod: {
					cardUsable(card, player) {
						if ([card].concat(card.cards || []).some(cardx => get.itemtype(cardx) === "card" && cardx.hasGaintag("pxbaxi_effect"))) {
							return Infinity;
						}
					},
				},
			},
		},
	},
	// 绵竹
	pxmianzhu: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		forced: true,
		locked: false,
		async content(event, trigger, player) {
			const cards = get.cards(3, true);
			const result = await player
				.chooseButton({
					createDialog: ["绵竹：你可以获得其中类型不同的牌各一张", cards],
					selectButton: [1, 3],
					filterButton(button) {
						const card = button.link;
						const type = get.type2(card, false);
						const types = ui.selected.buttons.map(btn => get.type2(btn.link, false));
						return !types.includes(type);
					},
				})
				.forResult();
			if (result?.bool) {
				await player.gain({ cards: result.links, animate: "gain2" });
			}
		},
	},
	// 涪陵
	pxfuling: {
		mod: {
			canBeDiscarded(card, player, target) {
				if (get.position(card) == "e" && player != target) {
					return false;
				}
			},
		},
		locked: false,
		audio: 2,
	},
	// 宁州
	pxningzhou: {
		audio: 2,
		trigger: {
			player: "useCard",
			source: "damageBefore",
		},
		filter(event, player) {
			return event.card?.name == "sha";
		},
		forced: true,
		locked: false,
		async content(event, trigger, player) {
			if (trigger.name == "useCard") {
				trigger.customArgs.default.directHit2 = true;
				game.log(trigger.card, "不能被抵消");
			} else {
				trigger.cancel();
				await trigger.player.loseHp(trigger.num);
			}
		},
		ai: { jueqing: true },
	},
	// 滇池
	pxdianchi: {
		audio: 2,
		trigger: { source: "damageEnd" },
		filter(event, player) {
			return event.player.isIn() && event.hasNature("fire");
		},
		usable: 1,
		check(event, player) {
			return get.effect(event.player, { name: "losehp" }, player, player) > 0;
		},
		logTarget: "player",
		prompt2(event, player) {
			return `令${get.translation(event.player)}失去1点体力`;
		},
		async content(event, trigger, player) {
			await event.targets[0].loseHp();
		},
	},
	// 哀牢
	pxailao: {
		audio: 2,
		trigger: { player: "changeSkillsAfter" },
		filter(event, player) {
			return event.addSkill.includes("pxailao");
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2(event.skill),
					ai(target) {
						const player = get.player();
						return -get.attitude(player, target);
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const result =
				target.countCards("he") < 2
					? { bool: false }
					: await target
							.chooseToDiscard({
								prompt: `${get.translation(player)}对你发动了【哀牢】`,
								prompt2: `是否弃置两张牌？或者点击“取消”失去1点体力`,
								selectCard: 2,
								ai(card) {
									if (get.event().goon) {
										return 0;
									}
									return 6.5 - get.value(card);
								},
								goon: get.effect(target, { name: "losehp" }, target, target) > 0,
							})
							.forResult();
			if (!result?.bool) {
				await target.loseHp();
			}
		},
	},
	// 句町
	pxquting: {
		audio: 2,
		trigger: { player: "changeSkillsAfter" },
		filter(event, player) {
			return event.addSkill.includes("pxquting");
		},
		check(event, player) {
			return get.effect(event.player, { name: "losehp" }, player, player) > 0 || player.hp >= 2;
		},
		prompt2: "失去1点体力，然后摸三张牌",
		async content(event, trigger, player) {
			await player.loseHp();
			await player.draw(3, "nodelay");
		},
	},
	// 南涪
	pxnanfu: {
		audio: 2,
		trigger: { player: "changeSkillsAfter" },
		filter(event, player) {
			return event.addSkill.includes("pxnanfu");
		},
		check(event, player) {
			if (get.effect(event.player, { name: "losehp" }, player, player) > 0) {
				return true;
			}
			return player.hp >= 2 && player.hasValueTarget({ name: "sha" }, false);
		},
		prompt2: "失去1点体力，然后视为使用一张【杀】",
		async content(event, trigger, player) {
			await player.loseHp();
			await player.chooseUseTarget({ name: "sha", isCard: true }, true, false);
		},
	},
	// 秦州
	pxqinzhou: {
		audio: 2,
		trigger: { player: "changeSkillsAfter" },
		filter(event, player) {
			return event.addSkill.includes("pxqinzhou") && game.hasPlayer(current => current != player);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2(event.skill),
					filterTarget: lib.filter.notMe,
					ai(target) {
						const player = get.player();
						return (1 + target.countCards("h")) * -get.attitude(player, target);
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			target.addSkill(event.name + "_effect");
			target.markAuto(event.name + "_effect", [player]);
		},
		subSkill: {
			effect: {
				charlotte: true,
				onremove: true,
				intro: { content: "使用的下一张牌对$无效" },
				trigger: { player: "useCard1" },
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					trigger.excluded.addArray(player.getStorage(event.name));
					player.removeSkill(event.name);
				},
			},
		},
	},
	// 陇西
	pxlongxi: {
		audio: 2,
		trigger: { player: "changeSkillsAfter" },
		filter(event, player) {
			return event.addSkill.includes("pxlongxi");
		},
		forced: true,
		locked: false,
		async content(event, trigger, player) {
			const card = get.cardPile2(cardx => get.subtypes(cardx).includes("equip3"));
			if (card) {
				await player.gain({ cards: [card], animate: "draw" });
			}
		},
	},
	// 天水
	pxtianshui: {
		audio: 2,
		trigger: { player: "changeSkillsAfter" },
		filter(event, player) {
			return event.addSkill.includes("pxtianshui") && game.hasPlayer(current => current.hasDiscardableCards(player, "h"));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2(event.skill),
					filterTarget(card, player, target) {
						return target.hasDiscardableCards(player, "h");
					},
					ai(target) {
						const player = get.player();
						return get.effect(target, { name: "guohe_copy", position: "h" }, player, player) > 0;
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const result = await player
				.discardPlayerCard({
					target,
					position: "h",
					forced: true,
				})
				.forResult();
			if (result?.links?.length) {
				if (get.name(result.links[0], target) !== "sha") {
					await player.draw(2);
				}
			}
		},
	},
	// 武都
	pxwudu: {
		mark: true,
		intro: { content: "使用牌无任何次数限制" },
		mod: {
			cardUsable(card, player, num) {
				return Infinity;
			},
		},
		audio: 2,
		trigger: { player: "useCard1" },
		forced: true,
		locked: false,
		filter(event, player) {
			return event.addCount !== false;
		},
		async content(event, trigger, player) {
			trigger.addCount = false;
			const stat = player.getStat().card,
				name = trigger.card.name;
			if (typeof stat[name] == "number") {
				stat[name]--;
			}
		},
	},
	// 阴平
	pxyinping: {
		mark: true,
		intro: { content: "其他角色计算与你的距离+1" },
		mod: {
			globalTo(from, to, distance) {
				return distance + 1;
			},
		},
	},
	// 青州
	pxqingzhou: {
		trigger: { player: "changeSkillsAfter" },
		filter(event, player) {
			if (!event.addSkill.includes("pxqingzhou")) {
				return false;
			}
			const hs = player.getCards("h");
			if (!hs.length) {
				return false;
			}
			return hs.every(card => lib.filter.cardDiscardable(card, player, "pxqingzhou"));
		},
		prompt2(event, player) {
			const cards = player.getCards("h");
			return `弃置${get.translation(cards)}摸${get.cnNumber(cards.length)}张牌`;
		},
		async content(event, trigger, player) {
			const cards = player.getCards("h");
			await player.discard(cards);
			await player.draw(cards.length);
		},
	},
	// 乐安
	pxlean: {
		audio: 2,
		trigger: { player: "changeSkillsAfter" },
		filter(event, player) {
			return event.addSkill.includes("pxlean");
		},
		forced: true,
		locked: false,
		async content(event, trigger, player) {
			const cards = [];
			const card = get.cardPile2(cardx => get.name(cardx, false) == "sha" && get.natureList(cardx).length > 0);
			if (card) {
				cards.push(card);
			}
			const card2 = get.cardPile2(cardx => get.name(cardx, false) == "tiesuo");
			if (card2) {
				cards.push(card2);
			}
			if (cards.length) {
				await player.gain({ cards, animate: "draw" });
			}
		},
	},
	// 东莱
	pxdonglai: {
		audio: 2,
		trigger: { player: "changeSkillsAfter" },
		filter(event, player) {
			return event.addSkill.includes("pxdonglai");
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2(event.skill),
					ai(target) {
						const player = get.player();
						return (1 + target.countCards("h")) * get.attitude(player, target);
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			target.addSkill(event.name + "_effect");
		},
		subSkill: {
			effect: {
				charlotte: true,
				mark: true,
				intro: { content: "使用下一张牌无距离和次数限制" },
				mod: {
					targetInRange(card, player, target) {
						return true;
					},
					cardUsable(card, player, num) {
						return Infinity;
					},
				},
				trigger: { player: "useCard1" },
				filter(event, player) {
					return event.addCount !== false;
				},
				forced: true,
				popup: false,
				silent: true,
				firstDo: true,
				async content(event, trigger, player) {
					player.removeSkill(event.name);
					if (trigger.addCount !== false) {
						trigger.addCount = false;
						const stat = player.getStat().card,
							name = trigger.card.name;
						if (typeof stat[name] === "number") {
							stat[name]--;
						}
					}
				},
			},
		},
	},
	// 临淄
	pxlinzi: {
		audio: 2,
		trigger: { player: "changeSkillsAfter" },
		filter(event, player) {
			return event.addSkill.includes("pxlinzi");
		},
		forced: true,
		locked: false,
		async content(event, trigger, player) {
			const cards = [];
			while (cards.length < 3) {
				const card = get.discardPile(cardx => get.suit(cardx, false) == "club" && !cards.includes(cardx), "random");
				if (card) {
					cards.push(card);
				} else {
					break;
				}
			}
			if (cards.length) {
				await player.gain({ cards, animate: "gain2" });
			}
		},
	},
	// 北海
	pxbeihai: {
		audio: 2,
		trigger: { player: "changeSkillsAfter" },
		filter(event, player) {
			return event.addSkill.includes("pxbeihai") && player.countCards("h") < player.maxHp;
		},
		forced: true,
		locked: false,
		async content(event, trigger, player) {
			await player.drawTo(player.maxHp);
		},
	},
	// 司州
	pxsizhou: {
		audio: 2,
		trigger: { player: "changeSkillsAfter" },
		filter(event, player) {
			return event.addSkill.includes("pxsizhou") && game.hasPlayer(current => current != player && current.hasGainableCards(player, "h"));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2(event.skill),
					filterTarget(card, player, target) {
						return target != player && target.hasGainableCards(player, "h");
					},
					ai(target) {
						const player = get.player();
						return get.effect(target, { name: "shunshou_copy", position: "h" }, player, player);
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			await player.gainPlayerCard({
				target,
				position: "h",
				forced: true,
			});
		},
	},
	// 闻喜
	pxwenxi: {
		audio: 2,
		trigger: { player: "useCardAfter" },
		filter(event, player) {
			const suit = get.suit(event.card);
			return player.getHistory("useCard", evt => get.suit(evt.card) == suit).indexOf(event) == 0;
		},
		forced: true,
		locked: false,
		async content(event, trigger, player) {
			await player.draw();
		},
	},
	// 邯郸
	pxhandan: {
		audio: 2,
		trigger: { player: "useCardAfter" },
		filter(event, player) {
			if (get.type(event.card) != "trick" || get.is.damageCard(event.card)) {
				return false;
			}
			return event.cards.someInD();
		},
		usable: 1,
		async cost(event, trigger, player) {
			const cards = trigger.cards.filterInD();
			event.result = await player
				.chooseTarget({
					prompt: get.prompt(event.skill),
					prompt2: `令一名角色获得${get.translation(cards)}`,
					ai(target) {
						const player = get.player();
						if (target.hasJudge("lebu")) {
							return 0;
						}
						let att = get.attitude(player, target),
							name = _status.event.cards[0].name;
						if (att < 3) {
							return 0;
						}
						if (target.hasSkillTag("nogain")) {
							att /= 10;
						}
						if (name === "wuxie" && target.needsToDiscard(_status.event.cards)) {
							att /= 5;
						}
						return att / (1 + get.distance(player, target, "absolute"));
					},
					cards,
				})
				.forResult();
		},
		async content(event, trigger, player) {
			await event.targets[0].gain(trigger.cards.filterInD(), "gain2");
		},
	},
	// 弘农
	pxhongnong: {
		audio: 2,
		trigger: { player: "changeSkillsAfter" },
		filter(event, player) {
			return event.addSkill.includes("pxhongnong") && player.hasCards("he", card => get.type(card) == "equip");
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCard({
					prompt: get.prompt2(event.skill),
					selectCard: [1, Infinity],
					filterCard(card, player) {
						return get.type(card) == "equip" && lib.filter.cardRecastable(card, player);
					},
					ai(card) {
						return 8 - get.value(card);
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			await player.recast(event.cards);
			await player.recover();
		},
	},
	// 温县
	pxwenxian: {
		audio: 2,
		trigger: { player: "changeSkillsAfter" },
		filter(event, player) {
			return event.addSkill.includes("pxwenxian");
		},
		forced: true,
		locked: false,
		async content(event, trigger, player) {
			await player.gainMaxHp();
			await player.recover();
			const card = game.createCard("xuwangzhimian", "club", 4);
			await player.gain({ cards: [card] });
		},
	},
	// 徐州
	pxxuzhou: {
		audio: 2,
		trigger: { player: "changeSkillsAfter" },
		filter(event, player) {
			return event.addSkill.includes("pxxuzhou") && game.hasPlayer(current => current != player);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2(event.skill),
					filterTarget: lib.filter.notMe,
					ai(target) {
						const player = get.player();
						return get.attitude(player, target);
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			target.addSkill(event.name + "_effect");
		},
		subSkill: {
			effect: {
				charlotte: true,
				mark: true,
				intro: { content: "你于回合外使用牌后，摸一张牌" },
				trigger: { player: "useCardAfter" },
				filter(event, player) {
					return player != _status.currentPhase;
				},
				forced: true,
				async content(event, trigger, player) {
					await player.draw();
				},
			},
		},
	},
	// 琅琊
	pxlangya: {
		audio: 2,
		trigger: { player: "changeSkillsAfter" },
		filter(event, player) {
			return event.addSkill.includes("pxlangya");
		},
		forced: true,
		locked: false,
		async content(event, trigger, player) {
			await player.chooseToGuanxing(5);
		},
	},
	// 彭城
	pxpengcheng: {
		audio: 2,
		trigger: { player: "changeSkillsAfter" },
		filter(event, player) {
			return event.addSkill.includes("pxpengcheng") && game.hasPlayer(current => current != player && current.hasCards("he"));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2(event.skill),
					filterTarget(card, player, target) {
						return target != player && target.hasCards("he");
					},
					ai(target) {
						const player = get.player();
						let att = get.attitude(player, target);
						if (att < 0 && target.isHealthy()) {
							att--;
						}
						if (att > 0 && target.isDamaged()) {
							att++;
						}
						return att;
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			await target.chooseToGive({
				target: player,
				position: "he",
				forced: true,
			});
			await target.recover();
		},
	},
	// 东海
	pxdonghai: {
		audio: 2,
		trigger: { player: "changeSkillsAfter" },
		filter(event, player) {
			return event.addSkill.includes("pxdonghai");
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2(event.skill),
					ai(target) {
						const player = get.player();
						return get.attitude(player, target);
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			target.addSkill(event.name + "_effect");
		},
		subSkill: {
			effect: {
				charlotte: true,
				mark: true,
				intro: { content: "下个摸牌阶段多摸一张牌" },
				trigger: { player: "phaseDrawBegin2" },
				filter(event, player) {
					return !event.numFixed;
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					player.removeSkill(event.name);
					trigger.num++;
				},
			},
		},
	},
	// 广陵
	pxguangling: {
		audio: 2,
		enable: "chooseToUse",
		viewAsFilter(player) {
			return player.countCards("hes") > 1;
		},
		filterCard: true,
		selectCard: 2,
		viewAs: { name: "wugu" },
		position: "hes",
		prompt: "你可以将两张牌当【五谷丰登】使用。",
	},
	// 兖州
	pxyanzhou: {
		audio: 2,
		trigger: { player: "recoverAfter" },
		usable: 1,
		forced: true,
		locked: false,
		async content(event, trigger, player) {
			await player.draw();
		},
	},
	// 泰山
	pxtaishan: {
		audio: 2,
		trigger: { player: "changeSkillsAfter" },
		filter(event, player) {
			return event.addSkill.includes("pxtaishan");
		},
		forced: true,
		locked: false,
		async content(event, trigger, player) {
			const card = game.createCard("chiwenyupei", "diamond", 4);
			await player.gain({ cards: [card], animate: "gain2" });
		},
	},
	// 螭纹玉佩
	chiwenyupei: {
		equipSkill: true,
		trigger: { player: ["phaseUseEnd", "phaseDrawBegin2"] },
		filter(event, player) {
			if (event.name == "phaseUse") {
				return player.isDamaged();
			}
			return player.isHealthy() && !event.numFixed;
		},
		forced: true,
		async content(event, trigger, player) {
			if (trigger.name == "phaseUse") {
				await player.recover();
			} else {
				trigger.num += 2;
			}
		},
	},
	// 鄄城
	pxjuancheng: {
		audio: 2,
		trigger: { player: "changeSkillsAfter" },
		filter(event, player) {
			return event.addSkill.includes("pxjuancheng");
		},
		forced: true,
		locked: false,
		async content(event, trigger, player) {
			const cards = [];
			while (true) {
				const judgeEvent = player.judge({
					judge: card => {
						if (get.color(card) == "black") {
							return 1.5;
						}
						return -1.5;
					},
					judge2: result => result.bool,
				});
				if (get.mode() != "guozhan" && !player.hasSkillTag("rejudge")) {
					judgeEvent.set("callback", async event => {
						if (event.judgeResult.color == "black" && get.position(event.card, true) == "o") {
							await player.gain(event.card, "gain2");
						}
					});
				} else {
					judgeEvent.set("callback", async event => {
						if (event.judgeResult.color == "black") {
							event.getParent().orderingCards.remove(event.card);
						}
					});
				}
				const result = await judgeEvent.forResult();
				if (result?.bool && result?.card) {
					cards.push(result.card);
				} else {
					break;
				}
			}
			if (cards.someInD()) {
				await player.gain({
					cards: cards.filterInD(),
					animate: "gain2",
				});
			}
		},
	},
	// 陈留
	pxchenliu: {
		audio: 2,
		trigger: { player: "phaseDiscardBefore" },
		forced: true,
		locked: false,
		async content(event, trigger, player) {
			trigger.cancel();
		},
	},
	// 任城
	pxrencheng: {
		mod: {
			maxHandcard(player, num) {
				return num + player.countCards("h", card => get.name(card) == "sha");
			},
		},
		locked: false,
	},
	// 扬州
	pxyangzhou: {
		audio: 2,
		trigger: { player: "changeSkillsAfter" },
		filter(event, player) {
			return event.addSkill.includes("pxyangzhou") && game.hasPlayer(current => current != player && current.isDamaged());
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2(event.skill),
					filterTarget(card, player, target) {
						return target != player && target.isDamaged();
					},
					ai(target) {
						const player = get.player();
						return get.recoverEffect(target, player, player);
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			await event.targets[0].recover();
		},
	},
	// 寿春
	pxshouchun: {
		audio: 2,
		trigger: { player: "changeSkillsAfter" },
		filter(event, player) {
			return event.addSkill.includes("pxshouchun");
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2(event.skill),
					ai(target) {
						const player = get.player();
						return get.attitude(player, target);
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			await event.targets[0].gainMaxHp();
		},
	},
	// 合肥
	pxhefei: {
		audio: 2,
		trigger: { player: "changeSkillsAfter" },
		filter(event, player) {
			return event.addSkill.includes("pxhefei") && player.hasCards("he");
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseToDiscard({
					prompt: get.prompt2(event.skill),
					position: "he",
					selectCard: [1, 2],
					ai(card) {
						return 6.5 - get.value(card);
					},
					chooseonly: true,
				})
				.forResult();
		},
		async content(event, trigger, player) {
			await player.discard(event.cards);
			await player.draw(event.cards.length);
		},
	},
	// 居巢
	pxjuchao: {
		audio: 2,
		trigger: { player: "changeSkillsAfter" },
		filter(event, player) {
			return event.addSkill.includes("pxjuchao") && game.hasPlayer(current => current.hasDiscardableCards(player, "he"));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2(event.skill),
					filterTarget(card, player, target) {
						return target.hasDiscardableCards(player, "he");
					},
					ai(target) {
						const player = get.player();
						return get.effect(target, { name: "guohe_copy2" }, player, player);
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			for (const target of [player, event.targets[0]].sortBySeat()) {
				await player.discardPlayerCard({
					target,
					position: "he",
					forced: true,
				});
			}
		},
	},
	// 庐江
	pxlujiang: {
		audio: 2,
		trigger: { player: "changeSkillsAfter" },
		filter(event, player) {
			return event.addSkill.includes("pxlujiang") && game.hasPlayer(current => player.canCompare(current));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2(event.skill),
					filterTarget(card, player, target) {
						return player.canCompare(target);
					},
					ai(target) {
						const { player, goon } = get.event();
						if (!goon) {
							return 0;
						}
						return -get.attitude(player, target);
					},
				})
				.set(
					"goon",
					player.needsToDiscard() ||
						player.hasCards("h", card => {
							const val = get.value(card);
							if (val < 0) {
								return true;
							}
							if (val <= 5) {
								return card.number >= 11;
							}
							if (val <= 6) {
								return card.number >= 12;
							}
							return false;
						})
				)
				.forResult();
		},
		async content(event, trigger, player) {
			const result = await player.chooseToCompare(event.targets[0]).forResult();
			if (result?.winner?.isIn()) {
				await result.winner?.draw(2);
			}
		},
	},
	// 益州
	pxyizhou: {
		mod: {
			targetEnabled(card, player, target, result) {
				if (get.type(card, null, player) == "delay") {
					return false;
				}
			},
		},
		locked: false,
	},
	// 成都
	pxchengdu: {
		audio: 2,
		trigger: { player: "useCardAfter" },
		filter(event, player) {
			return event.targets?.includes(player);
		},
		usable: 1,
		forced: true,
		locked: false,
		async content(event, trigger, player) {
			await player.draw();
		},
	},
	// 临邛
	pxlinqiong: {
		audio: 2,
		trigger: { player: "changeSkillsAfter" },
		filter(event, player) {
			return event.addSkill.includes("pxlinqiong") && game.hasPlayer(current => current.hasCards("he"));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt(event.skill),
					prompt2: "令任意名角色同时弃置一张牌",
					selectTarget: [1, Infinity],
					filterTarget(card, player, target) {
						return target.hasCards("he");
					},
					ai(target) {
						const player = get.player();
						return -get.attitude(player, target);
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const targets = event.targets.sortBySeat();
			const result = await player
				.chooseCardOL(targets, "he", true, "临邛：选择弃置一张牌", function (card, player) {
					return lib.filter.cardDiscardable(card, player, "pxlinqiong");
				})
				.set("ai", get.unuseful)
				.forResult();
			const lose_list = [];
			for (let i = 0; i < result.length; i++) {
				const current = targets[i],
					card = result[i].cards[0];
				lose_list.push([current, result[i].cards]);
			}
			await game.loseAsync({ lose_list }).setContent("discardMultiple");
		},
	},
	// 牂牁
	pxzangke: {
		audio: 2,
		trigger: { player: "damageEnd" },
		filter(event, player) {
			if (!event.source?.isIn()) {
				return false;
			}
			return player.hasCards("he", card => {
				return lib.filter.cardDiscardable(card, player, "pxzangke");
			});
		},
		async cost(event, trigger, player) {
			const { source: target } = trigger;
			event.result = await player
				.chooseToDiscard({
					prompt: get.prompt(event.skill, target),
					position: "he",
					prompt2: "弃置你与其的各一张牌",
					ai(card) {
						return _status.event.goon ? 6 - get.value(card) : 0;
					},
				})
				.set("chooseonly", true)
				.set(
					"goon",
					get.attitude(player, target) < 0 ||
						player
							.getCards("h")
							.concat(target.getCards("h"))
							.filter(card => get.value(card) < 5.5).length >= 2
				)
				.forResult();
		},
		async content(event, trigger, player) {
			const { source: target } = trigger;
			await player.discard(event.cards);
			await player.discardPlayerCard({
				target,
				position: "he",
				forced: true,
			});
		},
	},
	// 朱提
	pxzhuti: {
		audio: 2,
		trigger: { player: "damageBefore" },
		filter(event, player) {
			return event.hasNature();
		},
		usable: 1,
		forced: true,
		locked: false,
		async content(event, trigger, player) {
			trigger.cancel();
			await player.recover(trigger.num);
		},
	},
	// 雍州
	pxyongzhou: {
		audio: 2,
		trigger: { player: "changeSkillsAfter" },
		filter(event, player) {
			return event.addSkill.includes("pxyongzhou");
		},
		prompt2(event, player) {
			let str = "摸两张牌";
			const num = player.countCards("h") + 2 - player.getHandcardLimit();
			if (num > 0) {
				str += `，然后弃置${get.cnNumber(num)}张牌`;
			}
			str += "。";
			return str;
		},
		check(event, player) {
			const num = player.countCards("h") + 2 - player.getHandcardLimit();
			return num <= 0;
		},
		async content(event, trigger, player) {
			await player.draw({ num: 2 });
			const num = player.countCards("h") - player.getHandcardLimit();
			const disnum = num > 0 ? Math.min(num, player.countDiscardableCards(player, "h")) : 0;
			if (disnum > 0) {
				await player.chooseToDiscard({
					prompt: "将手牌弃至手牌上限",
					selectCard: disnum,
					forced: true,
					allowChooseAll: true,
				});
			}
		},
	},
	// 安定
	pxanding: {
		audio: 2,
		trigger: { player: "damageBegin4" },
		filter(event, player) {
			return event.hasNature() && !event.notLink();
		},
		forced: true,
		locked: false,
		async content(event, trigger, player) {
			trigger.cancel();
		},
	},
	// 冯翊
	pxfengyi: {
		audio: 2,
		trigger: { player: "changeSkillsAfter" },
		filter(event, player) {
			return event.addSkill.includes("pxfengyi") && player.isDamaged();
		},
		prompt2: "你可以回复1点体力",
		check(event, player) {
			return get.recoverEffect(player, player, player) > 0;
		},
		async content(event, trigger, player) {
			await player.recover();
		},
	},
	// 扶风
	pxfufeng: {
		audio: 2,
		trigger: { player: "changeSkillsAfter" },
		filter(event, player) {
			return event.addSkill.includes("pxfufeng");
		},
		forced: true,
		locked: false,
		async content(event, trigger, player) {
			const types = player
				.getCards("h")
				.map(card => get.type2(card))
				.toUniqued();
			const card = get.cardPile2(cardx => !types.includes(get.type2(cardx)));
			if (card) {
				await player.gain({ cards: [card], animate: "gain2" });
			}
		},
	},
	// 京兆
	pxjingzhao: {
		audio: 2,
		trigger: { target: "useCardToTargeted" },
		filter(event, player) {
			if (get.name(event.card, false) == "sha") {
				return game.hasGlobalHistory("useCard", evt => get.type(evt.card, null, false) == "trick" && get.is.damageCard(evt.card) && evt.targets?.includes(player));
			} else if (get.type(event.card, null, false) == "trick" && get.is.damageCard(event.card)) {
				return game.hasGlobalHistory("useCard", evt => evt.card.name == "sha" && evt.targets?.includes(player));
			}
		},
		forced: true,
		locked: false,
		async content(event, trigger, player) {
			trigger.getParent().excluded.add(player);
		},
	},
	// 幽州
	pxyouzhou: {
		audio: 2,
		trigger: { player: "changeSkillsAfter" },
		filter(event, player) {
			return event.addSkill.includes("pxyouzhou");
		},
		forced: true,
		locked: false,
		async content(event, trigger, player) {
			await player.gainMaxHp();
		},
	},
	// 玄菟
	pxxuantu: {
		audio: 2,
		trigger: { global: "dying" },
		usable: 1,
		filter(event, player) {
			return event.reason?.cards?.someInD();
		},
		forced: true,
		locked: false,
		prompt2(event, player) {
			return `获得${get.translation(event.reason.cards.filterInD())}`;
		},
		async content(event, trigger, player) {
			const cards = trigger.reason.cards.filterInD();
			await player.gain({ cards, animate: "gain2" });
		},
	},
	// 北平
	pxbeiping: {
		audio: 2,
		trigger: { player: "changeSkillsAfter" },
		filter(event, player) {
			return event.addSkill.includes("pxbeiping");
		},
		forced: true,
		locked: false,
		async content(event, trigger, player) {
			const cards = [];
			while (cards.length < 2) {
				const card = get.cardPile2(cardx => get.name(cardx) == "sha" && !cards.includes(cardx));
				if (card) {
					cards.push(card);
				} else {
					break;
				}
			}
			if (cards.length) {
				await player.gain({ cards, animate: "draw" });
			}
		},
	},
	// 范阳
	pxfanyang: {
		audio: 2,
		trigger: { player: "changeSkillsAfter" },
		filter(event, player) {
			return event.addSkill.includes("pxfanyang") && game.hasPlayer(current => player.inRange(current));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2(event.skill),
					filterTarget(card, player, target) {
						return player.inRange(target);
					},
					ai(target) {
						const player = get.player();
						return get.damageEffect(target, player, player);
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			await event.targets[0].damage();
		},
	},
	// 带方
	pxdaifang: {
		targetprompt2: target => {
			const player = get.player(),
				card = get.card();
			if (card?.name == "sha" && game.hasNature(card)) {
				return "不可响应";
			}
		},
		onChooseToUse(event) {
			event.targetprompt2.add(lib.skill.pxdaifang.targetprompt2);
		},
		onChooseTarget(event) {
			event.targetprompt2.add(lib.skill.pxdaifang.targetprompt2);
		},
		audio: 2,
		trigger: { player: "useCard" },
		filter(event, player) {
			return event.card.name == "sha" && game.hasNature(event.card);
		},
		forced: true,
		locked: false,
		async content(event, trigger, player) {
			trigger.directHit.addArray(game.players);
			game.log(player, "令", trigger.card, "不可响应");
		},
		ai: {
			directHit_ai: true,
			skillTagFilter(player, tag, arg) {
				return arg?.card?.name == "sha" && game.hasNature(arg.card);
			},
		},
	},
	// 豫州
	pxyuzhou: {
		audio: 2,
		trigger: { player: "changeSkillsAfter" },
		filter(event, player) {
			return event.addSkill.includes("pxyuzhou") && !player.isLinked() && game.hasPlayer(current => current.getHp() < player.getHp() && current.isDamaged());
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2(event.skill),
					filterTarget(card, player, target) {
						return target.getHp() < player.getHp() && target.isDamaged();
					},
					ai(target) {
						const player = get.player();
						return get.recoverEffect(target, player, player);
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			await player.link(true);
			await target.recover();
		},
	},
	// 许昌
	pxxuchang: {
		audio: 2,
		trigger: { player: "changeSkillsAfter" },
		filter(event, player) {
			return event.addSkill.includes("pxxuchang") && game.hasPlayer(current => current.getAttackRange() < player.getAttackRange());
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2(event.skill),
					filterTarget(card, player, target) {
						return target.getAttackRange() < player.getAttackRange();
					},
					ai(target) {
						const player = get.player();
						return get.attitude(player, target);
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			const num = player.getAttackRange();
			const num2 = target.getAttackRange();
			if (num2 < num) {
				target.addSkill(event.name + "_effect");
				target.addMark(event.name + "_effect", num - num2, false);
			}
		},
		subSkill: {
			effect: {
				charlotte: true,
				onremove: true,
				intro: { content: "攻击范围+#" },
				mod: {
					attackRange(player, num) {
						return num + player.countMark("pxxuchang_effect");
					},
				},
				markimage: "image/card/attackRange.png",
			},
		},
	},
	// 沛县
	pxpeixian: {
		targetprompt2: target => {
			const player = get.player(),
				card = get.card();
			if (card && get.type(card) == "trick") {
				return "不可响应";
			}
		},
		onChooseToUse(event) {
			event.targetprompt2.add(lib.skill.pxpeixian.targetprompt2);
		},
		onChooseTarget(event) {
			event.targetprompt2.add(lib.skill.pxpeixian.targetprompt2);
		},
		audio: 2,
		trigger: { player: "useCard" },
		filter(event, player) {
			return get.type(event.card) == "trick";
		},
		forced: true,
		locked: false,
		async content(event, trigger, player) {
			trigger.directHit.addArray(game.players);
			game.log(player, "令", trigger.card, "不可响应");
		},
		ai: {
			directHit_ai: true,
			skillTagFilter(player, tag, arg) {
				return arg?.card && get.type(arg.card) == "trick";
			},
		},
	},
	// 谯县
	pxqiaoxian: {
		audio: 2,
		trigger: { player: "damageEnd" },
		prompt2: "摸一张牌",
		async content(event, trigger, player) {
			await player.draw();
		},
	},
	// 汝南
	pxrunan: {
		audio: 2,
		trigger: { player: "changeSkillsAfter" },
		filter(event, player) {
			return event.addSkill.includes("pxrunan") && player.getHandcardLimit() > 0;
		},
		async cost(event, trigger, player) {
			const num = player.getHandcardLimit();
			event.result = await player
				.chooseTarget({
					prompt: get.prompt(event.skill),
					prompt2: `令一名角色摸${get.cnNumber(num)}张牌`,
					ai(target) {
						const player = get.player();
						return get.effect(target, { name: "draw" }, player, player);
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			await event.targets[0].draw(player.getHandcardLimit());
		},
	},
	xuwangzhimian: {
		equipSkill: true,
		trigger: { player: "phaseDrawBegin2" },
		forced: true,
		filter(event, player) {
			return !event.numFixed;
		},
		async content(event, trigger, player) {
			trigger.num += 2;
		},
		mod: {
			maxHandcard(player, num) {
				return num - 1;
			},
		},
	},
	shufazijinguan_skill: {
		equipSkill: true,
		trigger: {
			player: "phaseZhunbeiBegin",
		},
		direct: true,
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget(get.prompt("shufazijinguan"), "对一名其他角色造成1点伤害", function (card, player, target) {
					return player != target;
				})
				.set("ai", function (target) {
					return get.damageEffect(target, player, player);
				})
				.forResult();
			if (result.bool) {
				player.logSkill("shufazijinguan_skill", result.targets[0]);
				await result.targets[0].damage();
			}
		},
	},
};

export const translate = {
	shufazijinguan_skill: "束发紫金冠",
	xuwangzhimian: "虚妄之冕",
	xuwangzhimian_info: "锁定技，摸牌阶段，你令额定摸牌数+2；你的手牌上限-1。",
	ol_peixiu: "裴秀",
	olremaozhu: "茂著",
	olremaozhu_info: `锁定技，回合开始时，或你绘制了一幅“地图”的所有城市，你将手牌中的花色补至4，并展开一幅“地图”。回合结束时，你获得一个本回合已展开的“地图”技能，直到你下回合结束。`,
	olremaozhu_faq: "关于【茂著】“地图”",
	olrejinlan: "尽览",
	olrejinlan_info: "当你于回合内使用♠/♥/♣/♦牌后，你可以绘制东/西/南/北方位的所有“地图”。你绘制一处城市后，执行对应城市的效果。",
	olcaifeng: "采风",
	olcaifeng_info: "出牌阶段每张地图限一次，你可以弃置任意张牌，然后从牌堆或弃牌堆中随机获得等量张其余花色的牌。",
	// 并州
	pxbingzhou: "并州",
	pxbingzhou_info: "当你获得此技能后，你可以视为使用一张【决斗】。",
	pxyanmen: "雁门",
	pxyanmen_info: "当你获得此技能后，你从牌堆中获得一张武器牌和一张进攻坐骑牌。",
	pxjiuyuan: "九原",
	pxjiuyuan_info: "你使用【杀】可以额外指定任意名目标。",
	pxqixian: "祁县",
	pxqixian_info: "每回合限一次。你可以重铸一张装备牌，视为使用一张【杀】或【过河拆桥】。",
	pxwuxiang: "武乡",
	pxwuxiang_info: "当你获得此技能后，你从牌堆中获得一张【火攻】。",
	// 冀州
	pxjizhou: "冀州",
	pxjizhou_info: "当你获得此技能后，你从牌堆中获得一张【万箭齐发】。",
	pxbohai: "渤海",
	pxbohai_info: "当你获得此技能后，你可以弃置一张武器牌，然后摸两张牌。",
	pxchangshan: "常山",
	pxchangshan_info: "当你获得此技能后，你从牌堆中获得两张【闪】。",
	pxjulu: "巨鹿",
	pxjulu_info: "每回合限一次。当你失去点数为黑桃2-9的牌后，你摸一张牌。",
	pxpingyuan: "平原",
	pxpingyuan_info: "每回合限一次。当你失去最后的手牌后，你摸一张牌。",
	// 荆州
	pxjingzhou: "荆州",
	pxjingzhou_info: "当你获得此技能后，你可以交给一名角色任意张手牌。",
	pxnanyang: "南阳",
	pxnanyang_info: "当你获得此技能后，你可以重铸一张锦囊牌，与一名角色各回复1点体力。",
	pxshangyong: "上庸",
	pxshangyong_info: "当你获得此技能后，你可以与一名其他角色各摸一张牌。",
	pxxiangyang: "襄阳",
	pxxiangyang_info: "当你获得此技能后，你可以移动场上一张牌。",
	pxjiangxia: "江夏",
	pxjiangxia_info: "当你获得此技能后，你可以令一名其他角色摸两张牌，然后交给你一张牌。",
	// 凉州
	pxliangzhou: "凉州",
	pxliangzhou_info: "你可以将一张黑色牌当【杀】使用。",
	pxjuyan: "居延",
	pxjuyan_info: "当你获得此技能后，你从牌堆中获得三张攻击范围各不相同的武器牌。",
	pxdunhuang: "敦煌",
	pxdunhuang_info: "你的【杀】被抵消后，你摸一张牌。",
	pxyumen: "玉门",
	pxyumen_info: "已连环的角色不能响应你的牌。",
	pxwuwei: "武威",
	pxwuwei_info: "每回合限一次。你使用伤害牌时可以额外指定一个目标。",
	// 梁州
	pxliangzhoux: "梁州",
	pxliangzhoux_info: "当你成为【杀】的目标后，使用者弃置一张牌。",
	pxhanzhong: "汉中",
	pxhanzhong_info: "当你获得此技能后，你可以与一名其他角色交换手牌。",
	pxbaxi: "巴西",
	pxbaxi_info: "当你获得此技能后，你可以指定一名其他角色，其使用当前手牌无次数限制。",
	pxmianzhu: "绵竹",
	pxmianzhu_info: "结束阶段，你观看牌堆顶三张牌，然后可以获得其中类型不同的牌各一张。",
	pxfuling: "涪陵",
	pxfuling_info: "你的装备牌不能被其他角色弃置。",
	// 宁州
	pxningzhou: "宁州",
	pxningzhou_info: "你使用的【杀】不能被抵消，且造成的伤害均视为体力流失。",
	pxdianchi: "滇池",
	pxdianchi_info: "每回合限一次。一名角色受到火焰伤害后，你可以令其失去1点体力。",
	pxailao: "哀牢",
	pxailao_info: "当你获得此技能后，你可以令一名角色选择一项：1.弃置两张牌；2.失去1点体力。",
	pxquting: "句町",
	pxquting_info: "当你获得此技能后，你可以失去1点体力，然后摸三张牌。",
	pxnanfu: "南涪",
	pxnanfu_info: "当你获得此技能后，你可以失去1点体力，然后视为使用一张【杀】。",
	// 秦州
	pxqinzhou: "秦州",
	pxqinzhou_info: "当你获得此技能后，你可以选择一名其他角色，其使用的下一张牌对你无效。",
	pxlongxi: "陇西",
	pxlongxi_info: "当你获得此技能后，你从牌堆中获得一张防御坐骑牌。",
	pxtianshui: "天水",
	pxtianshui_info: "当你获得此技能后，你可以弃置一名角色一张手牌，若此牌不为【杀】，你摸两张牌。",
	pxwudu: "武都",
	pxwudu_info: "你使用牌无次数限制。",
	pxyinping: "阴平",
	pxyinping_info: "其他角色计算与你的距离+1。",
	// 青州
	pxqingzhou: "青州",
	pxqingzhou_info: "当你获得此技能后，你可以弃置所有手牌，然后摸等量的牌。",
	pxlean: "乐安",
	pxlean_info: "当你获得此技能后，你从牌堆获得一张属性【杀】和一张【铁索连环】。",
	pxdonglai: "东莱",
	pxdonglai_info: "当你获得此技能后，你可以令一名角色使用的下一张牌无距离和任何次数限制。",
	pxlinzi: "临淄",
	pxlinzi_info: "当你获得此技能后，你获得弃牌堆中三张随机的梅花牌。",
	pxbeihai: "北海",
	pxbeihai_info: "当你获得此技能后，你将手牌摸至体力上限。",
	// 司州
	pxsizhou: "司州",
	pxsizhou_info: "当你获得此技能后，你可以获得一名角色一张手牌。",
	pxwenxi: "闻喜",
	pxwenxi_info: "当你每回合首次使用一个花色的牌后，你摸一张牌。",
	pxhandan: "邯郸",
	pxhandan_info: "每回合限一次。当你使用一张非伤害普通锦囊后，你令一名角色获得此牌。",
	pxhongnong: "弘农",
	pxhongnong_info: "当你获得此技能后，你可以重铸任意张装备牌并回复1点体力。",
	pxwenxian: "温县",
	pxwenxian_info: "当你获得此技能后，你加1点体力上限并回复1点体力，然后获得一张【虚妄之冕】。",
	// 徐州
	pxxuzhou: "徐州",
	pxxuzhou_info: "当你获得此技能后，你可以令一名其他角色获得以下效果：当其于其的回合外使用牌后，其摸一张牌。",
	pxlangya: "琅琊",
	pxlangya_info: "当你获得此技能后，你观看牌堆顶的五张牌，然后以任意顺序置于牌堆顶或牌堆底。",
	pxpengcheng: "彭城",
	pxpengcheng_info: "当你获得此技能后，你可以令一名其他角色交给你一张牌，然后其回复1点体力。",
	pxdonghai: "东海",
	pxdonghai_info: "当你获得此技能后，你令一名角色下个摸牌阶段多摸一张牌。",
	pxguangling: "广陵",
	pxguangling_info: "你可以将两张牌当一张【五谷丰登】使用。",
	// 兖州
	pxyanzhou: "兖州",
	pxyanzhou_info: "每回合限一次。当你回复体力后，你摸一张牌。",
	pxtaishan: "泰山",
	pxtaishan_info: "当你获得此技能后，你将一张【螭纹玉佩】置入手牌。",
	chiwenyupei: "螭纹玉佩",
	chiwenyupei_info: "锁定技，出牌阶段结束时，你回复1点体力；摸牌阶段，若你未受伤，你多摸两张牌。",
	pxjuancheng: "鄄城",
	pxjuancheng_info: "当你获得此技能后，你判定，若为黑色，你获得判定牌并重复此流程。",
	pxchenliu: "陈留",
	pxchenliu_info: "你跳过弃牌阶段。",
	pxrencheng: "任城",
	pxrencheng_info: "你的手牌上限+X（X为你【杀】的数量）。",
	// 扬州
	pxyangzhou: "扬州",
	pxyangzhou_info: "当你获得此技能后，你可以令一名其他角色回复1点体力。",
	pxshouchun: "寿春",
	pxshouchun_info: "当你获得此技能后，你可以令一名角色增加1点体力上限。",
	pxlujiang: "庐江",
	pxlujiang_info: "当你获得此技能后，你可以拼点，赢的角色摸两张牌。",
	pxhefei: "合肥",
	pxhefei_info: "当你获得此技能后，你可以弃置至多两张牌，然后摸等量的牌。",
	pxjuchao: "居巢",
	pxjuchao_info: "当你获得此技能后，你可以弃置你与一名角色各一张牌。",
	// 益州
	pxyizhou: "益州",
	pxyizhou_info: "你不能成为延时锦囊牌的目标。",
	pxchengdu: "成都",
	pxchengdu_info: "每回合限一次。当你对自己使用牌后，你摸一张牌。",
	pxlinqiong: "临邛",
	pxlinqiong_info: "当你获得此技能后，你可以令任意名角色同时弃置一张牌。",
	pxzangke: "牂牁",
	pxzangke_info: "当你受到伤害后，你可以弃置你与伤害来源各一张牌。",
	pxzhuti: "朱提",
	pxzhuti_info: "每回合限一次。当你受到属性伤害时，你改为回复等量体力。",
	// 雍州
	pxyongzhou: "雍州",
	pxyongzhou_info: "当你获得此技能后，你可以摸两张牌，然后将手牌弃至手牌上限。",
	pxanding: "安定",
	pxanding_info: "当你因传导受到的属性伤害时，防止之。",
	pxfengyi: "冯翊",
	pxfengyi_info: "当你获得此技能后，你可以回复1点体力。",
	pxfufeng: "扶风",
	pxfufeng_info: "当你获得此技能后，你从牌堆获得一张你手牌中未拥有类型的牌。",
	pxjingzhao: "京兆",
	pxjingzhao_info: "若有角色本回合对你使用过：【杀】/伤害锦囊牌，伤害锦囊牌/【杀】对你无效。",
	// 幽州
	pxyouzhou: "幽州",
	pxyouzhou_info: "当你获得此技能后，你增加1点体力上限。",
	pxxuantu: "玄菟",
	pxxuantu_info: "每回合限一次。一名角色进入濒死状态时，你获得使其进入此濒死状态的牌。",
	pxbeiping: "北平",
	pxbeiping_info: "当你获得此技能后，你从牌堆中获得两张【杀】。",
	pxfanyang: "范阳",
	pxfanyang_info: "当你获得此技能后，你可以对攻击范围内的一名角色造成1点伤害。",
	pxdaifang: "带方",
	pxdaifang_info: "你的属性【杀】不能被响应。",
	// 豫州
	pxyuzhou: "豫州",
	pxyuzhou_info: "当你获得此技能后，你可以进入连环状态，令一名体力值小于你的角色回复1点体力。",
	pxxuchang: "许昌",
	pxxuchang_info: "当你获得此技能后，你可令一名其他角色攻击范围增加至与你相同。",
	pxpeixian: "沛县",
	pxpeixian_info: "你的普通锦囊牌不能被响应。",
	pxqiaoxian: "谯县",
	pxqiaoxian_info: "当你受到伤害后，你可以摸一张牌。",
	pxrunan: "汝南",
	pxrunan_info: "当你获得此技能后，你可以令一名角色摸X张牌（X为你的手牌上限）。",
	"#olremaozhu1": "登东堂综文宣艺，忝作儒林之丈。",
	"#olremaozhu2": "身负可育之材，当以栋梁处之。",
	"#olrejinlan1": "绘湖海于一苇，览山河于一叶。",
	"#olrejinlan2": "堪舆之经纬，国家之方圆。",
	"#olcaifeng1": "世皆吾师，当道法自然。",
	"#olcaifeng2": "言天下之事，形四方之风，吾道不穷。",
	"#ol_peixiu:die": "此酒微寒，不妨入腹……",
};

export const characterTitle = {
	ol_peixiu: "玄静守真",
};

export const rank = "bm";

export const rarity = "junk";
