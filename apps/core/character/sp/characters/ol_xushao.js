import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_xushao: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["olshilun", "olzhuoming"],
	},
};

export const skill = {
	//OL许劭
	olshilun: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		createDialog(gid, data, ownerid) {
			const exist = get.idDialog(gid);
			if (exist) return exist;
			const dialog = ui.create.dialog("hidden");
			dialog.videoId = gid;
			dialog.classList.add("olshilun-window", "fixed");
			dialog.ASSET = lib.assetURL + "image/olxushao/";
			dialog.gid = gid;
			dialog.data = data;
			dialog.ownerid = ownerid;
			dialog.size = data.size || 6;
			dialog.selected = [];
			dialog.found = [];
			dialog.used = {};
			dialog.hiddenCells = {};
			dialog.glow = [];
			dialog.glows = [];
			dialog.clock = null;
			dialog.autoTimer = null;
			dialog.result = null;
			dialog.finish = null;
			dialog.asset = function (file) {
				return `url("${this.ASSET}${file}")`;
			};
			dialog.screenScale = function () {
				const width = this.offsetWidth;
				return width ? this.getBoundingClientRect().width / width : 1;
			};
			dialog.stagePoint = function (cx, cy) {
				const stage = this.stage.getBoundingClientRect();
				const zoom = this.screenScale() * (this.zoom || 1);
				return {
					left: (cx - stage.left) / zoom,
					top: (cy - stage.top) / zoom,
				};
			};
			dialog.elementCenter = function (el) {
				if (!el || !this.stage) return this.stagePoint(0, 0);
				const rect = el.getBoundingClientRect();
				return this.stagePoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
			};
			dialog.wordPoint = function (cells) {
				if (!this.stage) return null;
				if (!cells || !cells.length) {
					const box = this.stage.getBoundingClientRect();
					return this.stagePoint(box.left + box.width / 2, box.top + box.height / 2);
				}
				const first = this.cells[cells[0]];
				const last = this.cells[cells[cells.length - 1]];
				if (!first || !last) return null;
				const a = first.getBoundingClientRect();
				const b = last.getBoundingClientRect();
				return this.stagePoint((a.left + a.width / 2 + b.left + b.width / 2) / 2, (a.top + a.height / 2 + b.top + b.height / 2) / 2);
			};
			dialog.flySkill = function (name, start, target, done) {
				const wrap = ui.create.div(".olshilun-skill-flywrap", this.stage);
				const fly = ui.create.div(".olshilun-skill-fly", wrap);
				fly.innerHTML = get.translation(name);
				fly.style.backgroundImage = this.asset("btnn1.png");
				wrap.style.transition = "none";
				wrap.style.left = start.left + "px";
				wrap.style.top = start.top + "px";
				wrap.style.transform = "translate(-50%, -50%) scale(0)";
				void wrap.offsetWidth;
				wrap.style.transition = "transform 0.32s ease-out";
				wrap.style.transform = "translate(-50%, -50%) scale(1)";
				const win = this;
				const finishFx = () => {
					if (target) target.classList.remove("olshilun-pending");
					if (done) done();
				};
				setTimeout(() => {
					if (!win.node || !win.node.parentNode) {
						wrap.remove();
						return finishFx();
					}
					const end = win.elementCenter(target);
					wrap.style.transition = "left 0.56s linear, top 0.56s linear";
					wrap.style.left = end.left + "px";
					wrap.style.top = end.top + "px";
					setTimeout(() => {
						wrap.remove();
						finishFx();
					}, 560);
				}, 320);
			};
			dialog.playObtainSkillFx = function (title) {
				const skills = title && title.skills ? title.skills.slice() : [];
				if (!skills.length || !this.stage || !this.panel) return;
				const start = this.wordPoint(title.cells);
				if (!start) return;
				const win = this;
				const run = index => {
					if (!win.node || !win.node.parentNode || index >= skills.length) return;
					const name = skills[index];
					const item = ui.create.div(".olshilun-skill-item olshilun-pending", win.panel);
					item.innerHTML = get.translation(name);
					item.style.backgroundImage = win.asset("btnn1.png");
					win.flySkill(name, start, item, () => run(index + 1));
				};
				run(0);
			};
			dialog.paint = function () {
				const data = this.data;
				for (let i = 0; i < this.cells.length; i++) {
					const cell = this.cells[i];
					const isSelected = this.selected.includes(i);
					const isUsed = !!this.used[i];
					const isHidden = !!this.hiddenCells[i];
					const isGlow = this.glow.includes(i);
					const char = cell.querySelector(".olshilun-char");
					cell.classList.toggle("olshilun-on", isSelected && !isUsed);
					cell.classList.toggle("done", !!isUsed);
					let bg = "pingjian_item_bg.png";
					if (isUsed) bg = "pingjian_item_bg_help.png";
					else if (isSelected) bg = "pingjian_item_bg_link.png";
					else if (isGlow) bg = "pingjian_item_bg_help.png";
					cell.style.backgroundImage = this.asset(bg);
					let frame = cell.querySelector(".olshilun-select");
					if (isSelected && !isUsed) {
						if (!frame) {
							frame = ui.create.div(".olshilun-select", cell);
							frame.style.backgroundImage = this.asset("skill_pingjian_selected.png");
						}
					} else if (frame) frame.remove();
					if (char) {
						char.innerHTML = isHidden && !isUsed ? "" : data.chars[i];
						char.classList.toggle("olshilun-hint", i === data.hint || (isGlow && !isUsed && !isSelected));
					}
					let egg = cell.querySelector(".olshilun-egg");
					if (isHidden) {
						if (!egg) {
							egg = ui.create.div(".olshilun-egg", cell);
							egg.style.backgroundImage = this.asset("skill_pingjian_unknown.png");
						}
					} else if (egg) egg.remove();
				}
			};
			dialog._createProgressBar = function () {
				this.progressBar = ui.create.div(".olshilun-progressbar", this.node);
				this.bar = this.progressBar;
				this.progressBar.style.transition = "none";
				this.progressBar.style.visibility = "hidden";
				this.progressBar.style.setProperty("--olshilun-bar-bottom", "54px");
				this.progressBar.style.setProperty("--olshilun-bar-width", "510px");
				this.progressBar.style.setProperty("--olshilun-bar-height", "10px");
				this.progressBar.style.setProperty("--progress-bar-height", "80%");
				this.progressBar.style.setProperty("--progress-bar-left", "0.2%");
				this.progressBar.style.setProperty("--progress-bar-top", "10%");
				this.hint = ui.create.div(".olshilun-status", this.progressBar);
				this.hint.innerHTML = this.foundText();
				this._alignProgressBar();
				const win = this;
				requestAnimationFrame(() => {
					win._alignProgressBar();
					if (win.progressBar) win.progressBar.style.visibility = "";
				});
			};
			dialog._alignProgressBar = function () {
				const bar = this.progressBar;
				const grid = this.grid;
				if (!bar || !grid || !this.node) return;
				const host = this.node.getBoundingClientRect();
				const box = grid.getBoundingClientRect();
				const scale = this.screenScale();
				bar.style.left = (box.left - host.left) / scale + (box.width / scale - 510) / 2 + "px";
				bar.style.top = (box.bottom - host.top) / scale + 80 + "px";
				bar.style.bottom = "auto";
			};
			dialog.runCountdown = function (totalSec, callback) {
				const el = this.progressBar;
				const start = Date.now();
				const frame = 1000 / 30;
				let isCancelled = false;
				let timeoutId = null;
				const tick = () => {
					if (!el || isCancelled || !this.node || !this.node.parentNode) return;
					const left = Math.max(0, totalSec - (Date.now() - start) / 1000);
					el.style.setProperty("--clip", "inset(0 " + (1 - left / totalSec) * 100 + "% 0 0)");
					if (left > 0) timeoutId = setTimeout(tick, frame);
					else if (callback) callback();
				};
				tick();
				return {
					cancel() {
						isCancelled = true;
						if (timeoutId) clearTimeout(timeoutId);
					},
				};
			};
			dialog.reloadBar = function (sec) {
				if (!this.progressBar) return;
				if (this.countdown) {
					this.countdown.cancel();
					this.countdown = null;
				}
				this.progressBar.style.setProperty("--clip", "inset(0 0 0 0)");
				this.countdown = this.runCountdown(sec);
			};
			dialog.foundText = function () {
				const n = this.found?.length || 0;
				return n ? "您已经完成了" + n + "个战功" : "请连线出完整战功";
			};
			dialog.say = function (text) {
				if (this.hint) this.hint.innerHTML = text || "";
			};
			dialog.sayOwner = function (text) {
				const me = game.me;
				if (me && me.playerid && this.ownerid && me.playerid !== this.ownerid) {
					this.say("请等待" + ((this.data && this.data.ownerName) || "") + "连线出完整战功");
					return;
				}
				this.say(text);
			};
			dialog.keepGlow = function (entry) {
				const gid = this.gid;
				if (entry.timer) clearTimeout(entry.timer);
				entry.timer = setTimeout(() => {
					const later = get.idDialog(gid);
					if (!later || !later.glows) return;
					later.glows = later.glows.filter(item => item !== entry);
					later.glow = later.glows.flatMap(item => item.cells);
					later.paint();
				}, 6000);
			};
			dialog.light = function (index) {
				if (this.found.includes(index)) return;
				const title = this.data.titles[index];
				if (!title) return;
				if (!this.glows) this.glows = [];
				if (this.glows.some(entry => entry.index === index)) return;
				const entry = { index, cells: title.cells.slice(), timer: null };
				this.glows.push(entry);
				this.glow = this.glows.flatMap(item => item.cells);
				this.paint();
				this.keepGlow(entry);
			};
			dialog.dark = function (index) {
				this.hiddenCells[index] = true;
				this.paint();
			};
			dialog.applySelect = function (list) {
				this.selected = (list || []).slice();
				if (this.glows) {
					for (const entry of this.glows) {
						if (entry.cells.some(cell => this.selected.includes(cell))) this.keepGlow(entry);
					}
				}
				this.paint();
				this.sayOwner(this.foundText());
			};
			dialog.applyFound = function (index) {
				const title = this.data.titles[index];
				if (!title || this.found.includes(index)) return;
				this.found.push(index);
				for (const cell of title.cells) this.used[cell] = true;
				this.selected = [];
				if (this.glows) {
					for (const entry of this.glows) {
						if (entry.index === index && entry.timer) clearTimeout(entry.timer);
					}
					this.glows = this.glows.filter(entry => entry.index !== index);
				}
				this.glow = this.glows ? this.glows.flatMap(entry => entry.cells) : [];
				this.paint();
				this.playObtainSkillFx(title);
				this.sayOwner(this.foundText());
			};
			dialog.showFinish = function (text) {
				if (this.clock) {
					clearInterval(this.clock);
					this.clock = null;
				}
				this.say(text || "");
				this.reloadBar(2);
			};
			dialog.closeWindow = function () {
				if (this.clock) clearInterval(this.clock);
				if (this.autoTimer) clearInterval(this.autoTimer);
				if (this.countdown) {
					this.countdown.cancel();
					this.countdown = null;
				}
				if (this.olshilunMask) this.olshilunMask.remove();
				if (this.helper) this.helper.remove();
				ui.dialogs.remove(this);
				this.remove();
			};
			dialog.addHelper = function (data) {
				const me = game.me;
				const gid = this.gid;
				const ownerid = this.ownerid;
				if (!(me && me.playerid && me.playerid !== ownerid && (!me.isIn || me.isIn()) && !this.helper)) return;
				const helper = ui.create.div(".olshilun-btns", this.stage);
				this.helper = helper;
				const helperButtons = [];
				let helperUsed = false;
				const lockHelper = () => {
					helperUsed = true;
					for (const button of helperButtons) {
						button.dataset.olshilunDisabled = "1";
						button.style.filter = "grayscale(1)";
						button.style.boxShadow = "none";
					}
				};
				const pickTitle = () => {
					const current = get.idDialog(gid);
					const list = [];
					for (let i = 0; i < data.titles.length; i++) {
						if (!current || !current.found.includes(i)) list.push(i);
					}
					return list.randomGet();
				};
				const pickCell = () => {
					const current = get.idDialog(gid);
					const list = [];
					for (let i = 0; i < data.chars.length; i++) {
						if (current && (current.used[i] || current.hiddenCells[i])) continue;
						list.push(i);
					}
					return list.randomGet();
				};
				const addButton = (file, key, action) => {
					const button = ui.create.div(".olshilun-btn", helper);
					button.style.backgroundImage = this.asset(file);
					button.addEventListener(lib.config.touchscreen ? "touchend" : "click", () => {
						if (helperUsed || _status.dragged || _status.justdragged) return;
						if (action === "glow" ? pickTitle() == null : pickCell() == null) return;
						if (game.online) {
							game.requestSkillData("olshilun_sync", key, 5000, gid);
						} else {
							lib.skill.olshilun.helperAction(game.me, gid, action);
						}
						lockHelper();
					});
					helperButtons.push(button);
				};
				addButton("pingjian_btn_help.png", "assist", "glow");
				addButton("pingjian_btn_hide.png", "hinder", "hide");
			};
			dialog.init = function () {
				const data = this.data;
				const gid = this.gid;
				const size = this.size;
				const ASSET = this.ASSET;
				const mask = ui.create.div(".olshilun-mask", ui.window);
				const node = this;
				node.olshilunMask = mask;
				this.node = node;
				const stage = ui.create.div(".olshilun-stage", node);
				this.stage = stage;
				this.zoom = 0.75;
				const scroll = ui.create.div(".olshilun-scroll", stage);
				const heading = ui.create.div(".olshilun-title", scroll);
				heading.innerHTML = "评鉴";
				const field = ui.create.div(".olshilun-grid", scroll);
				this.grid = field;
				const cells = [];
				for (let y = 0; y < size; y++) {
					for (let x = 0; x < size; x++) {
						const index = y * size + x;
						const cell = ui.create.div(".olshilun-cell", field);
						cell.dataset.index = String(index);
						cell.style.gridColumn = String(x + 1);
						cell.style.gridRow = String(y + 1);
						cell.style.backgroundImage = `url("${ASSET}pingjian_item_bg.png")`;
						const char = ui.create.div(".olshilun-char", cell);
						char.innerHTML = data.chars[index];
						cells[index] = cell;
					}
				}
				this.cells = cells;
				const sidebar = ui.create.div(".olshilun-skills", stage);
				sidebar.style.borderImage = `url("${ASSET}pingjian_skillitem_bg.png") 40 4 4 4 fill stretch`;
				const sidebarTitle = ui.create.div(".olshilun-skills-title", sidebar);
				sidebarTitle.innerHTML = "获取技能";
				this.panel = ui.create.div(".olshilun-skill-list", sidebar);
				this._createProgressBar();
				this.paint();
				this.sayOwner(this.foundText());
				this.addHelper(data);
			};
			dialog.init();
			if (!ui.dialogs.includes(dialog)) ui.dialogs.unshift(dialog);
			if (!dialog.parentNode) ui.window.appendChild(dialog);
			dialog.style.left = "0";
			dialog.style.top = "0";
			dialog.style.width = "100%";
			dialog.style.height = "100%";
			dialog.style.transform = "none";
			dialog.style.opacity = "1";
			dialog.style.transition = "none";
			return dialog;
		},
		async content(event, trigger, player) {
			const SIZE = 6;
			const TITLE_MIN = 2;
			const TITLE_MAX = 6;
			const TIME_LIMIT = 45;
			function plainTitle(title) {
				let str = title == null ? "" : String(title);
				if (str.includes("<") || str.includes(">")) str = get.plainText(str);
				return str.replace(/#[a-zA-Z0-9]/g, "").trim();
			}
			function checkSkill(name, type) {
				const info = lib.skill[name];
				if (!info || info.charlotte || info.silent || info.juexingji || info.hiddenSkill || info.dutySkill) return false;
				if (info.zhuSkill) {
					const owner = _status.event && _status.event.player ? _status.event.player : game.me;
					if (!owner || typeof owner.isZhu2 !== "function" || !owner.isZhu2()) return false;
				}
				if (type === "phaseUse") {
					let enables = info.enable;
					if (!enables) return false;
					if (!Array.isArray(enables)) enables = [enables];
					return enables.includes("phaseUse");
				}
				let triggers = info.trigger && info.trigger.player;
				if (!triggers) return false;
				if (!Array.isArray(triggers)) triggers = [triggers];
				return triggers.includes(type);
			}
			function initTitles() {
				if (_status.characterTitleInited) return;
				_status.characterTitleInited = {};
				game.initCharacterList();
				const allList = _status.characterlist.slice();
				for (const target of game.filterPlayer2()) {
					for (const name of get.nameList(target)) {
						if (name && lib.character[name] && !name.startsWith("gz_shibing") && !name.startsWith("gz_jun_")) allList.add(name);
					}
				}
				for (const name of allList) {
					if (!lib.characterTitle[name]) continue;
					const skills2 = lib.character[name] && lib.character[name].skills;
					if (!skills2 || !skills2.length) continue;
					const skills = [];
					for (const skill2 of skills2) {
						const list = [skill2];
						game.expandSkills(list);
						if (list.some(skill => ["phaseUse", "phaseJieshuBegin", "damageEnd"].some(type => checkSkill(skill, type)))) {
							skills.add(skill2);
						}
					}
					if (skills.length) _status.characterTitleInited[lib.characterTitle[name]] = skills;
				}
			}
			function getTitlePool() {
				const pool = [];
				for (const title of Object.keys(_status.characterTitleInited || {})) {
					const chars = Array.from(plainTitle(title));
					if (chars.length < TITLE_MIN || chars.length > TITLE_MAX) continue;
					if (!chars.every(char => /[\u4e00-\u9fff]/.test(char))) continue;
					pool.push({ title, plain: chars.join(""), chars });
				}
				return pool;
			}
			function findPath(cells, length, prefer) {
				const dirs = prefer
					? [prefer, [prefer[0] ? 0 : 1, prefer[1] ? 0 : 1]]
					: [
							[1, 0],
							[0, 1],
						].randomSort();
				const starts = [];
				for (let i = 0; i < SIZE * SIZE; i++) {
					if (!cells[i]) starts.push(i);
				}
				if (starts.length < length) return null;
				starts.randomSort();
				for (const dir of dirs) {
					for (const start of starts) {
						const x = start % SIZE;
						const y = Math.floor(start / SIZE);
						const path = [start];
						let nx = x;
						let ny = y;
						for (let step = 1; step < length; step++) {
							nx += dir[0];
							ny += dir[1];
							if (nx >= SIZE || ny >= SIZE) break;
							const index = ny * SIZE + nx;
							if (cells[index]) break;
							path.push(index);
						}
						if (path.length === length) return path;
					}
				}
				return null;
			}
			function tryCreateBoard(pool) {
				const total = SIZE * SIZE;
				const cells = new Array(total).fill(null);
				const titles = [];
				for (const item of pool.randomSort()) {
					const path = findPath(cells, item.chars.length);
					if (!path) continue;
					path.forEach((cell, index) => {
						cells[cell] = { char: item.chars[index] };
					});
					titles.push({ title: item.title, plain: item.plain, cells: path.slice(), skills: _status.characterTitleInited[item.title] });
				}
				if (!titles.length) return null;
				const fillChars = titles.flatMap(item => Array.from(item.plain));
				const chars = [];
				for (let i = 0; i < total; i++) chars[i] = cells[i] ? cells[i].char : fillChars.randomGet();
				const hintTitle = titles.randomGet();
				const hint = hintTitle && hintTitle.cells.length ? hintTitle.cells[0] : null;
				return { size: SIZE, chars, titles, hint, timeLimit: TIME_LIMIT };
			}
			function createBoard() {
				initTitles();
				const pool = getTitlePool();
				if (!pool.length) return null;
				for (let i = 0; i < 30; i++) {
					const data = tryCreateBoard(pool);
					if (data) return data;
				}
				return null;
			}
			function board(action, gid, a, b) {
				if (action === "create") {
					if (get.idDialog(gid)) return;
					lib.skill.olshilun.createDialog(gid, a, b);
					return;
				}
				const win = get.idDialog(gid);
				if (action === "close") {
					if (win) win.closeWindow();
					return;
				}
				if (!win) return;
				if (action === "select") return win.applySelect(a);
				if (action === "found") return win.applyFound(a);
				if (action === "glow") return win.light(a);
				if (action === "hide") return win.dark(a);
				if (action === "finish") return win.showFinish(b);
			}
			function play(player, gid, data, board, auto) {
				if (!get.idDialog(gid)) board("create", gid, data, player.playerid);
				const state = get.idDialog(gid);
				if (!state) {
					game.resume();
					return;
				}
				const currentEvent = _status.event;
				const send = function (action, ...args) {
					if (game.online) board(action, gid, ...args);
					else game.broadcastAll(board, action, gid, ...args);
				};
				let finished = false;
				const clean = function (text) {
					return String(text == null ? "" : text).replace(/#[a-zA-Z0-9]/g, "");
				};
				const finish = function () {
					if (finished) return;
					finished = true;
					if (state.clock) {
						clearInterval(state.clock);
						state.clock = null;
					}
					if (state.autoTimer) {
						clearInterval(state.autoTimer);
						state.autoTimer = null;
					}
					if (state.countdown) {
						state.countdown.cancel();
						state.countdown = null;
					}
					const list = state.found.map(index => data.titles[index].title);
					const result = { bool: list.length > 0, list };
					state.result = result;
					const text = list.length ? "评鉴完成：获得 " + list.map(name => "『" + clean(name) + "』").join("") : "评鉴失败";
					if (game.online && currentEvent) currentEvent._result = result;
					send("finish", result, text);
					game.resume();
					_status.imchoosing = false;
				};
				state.finish = finish;
				state.countdown = state.runCountdown(data.timeLimit || 45, function () {
					if (!finished) finish();
				});
				const adjacent = function (a, b) {
					const size = state.size;
					return Math.abs((a % size) - (b % size)) + Math.abs(Math.floor(a / size) - Math.floor(b / size)) === 1;
				};
				const straight = function (a, b) {
					const size = state.size;
					return a % size === b % size || Math.floor(a / size) === Math.floor(b / size);
				};
				const doFound = function (index) {
					if (finished) return;
					const title = data.titles[index];
					if (!title || state.found.includes(index)) return;
					send("found", index);
					if (game.online) game.requestSkillData("olshilun_sync", "found", 5000, gid, index);
					if (!game.online) {
						game.log(player, "完成称号", "#g" + title.plain);
						if (player && typeof player.popup === "function") player.popup(title.plain, "fire");
					}
					if (state.found.length >= data.titles.length) finish();
				};
				const publish = function (list) {
					state.selected = list;
					send("select", list.slice());
				};
				const isLine = function (list) {
					for (let i = 1; i < list.length; i++) {
						if (!adjacent(list[i - 1], list[i]) || !straight(list[0], list[i])) return false;
					}
					return true;
				};
				const tryMatch = function () {
					if (finished) return;
					const list = state.selected;
					if (!list.length || !isLine(list)) return;
					const text = list.map(cell => data.chars[cell]).join("");
					const reverse = text.split("").reverse().join("");
					for (let i = 0; i < data.titles.length; i++) {
						if (state.found.includes(i)) continue;
						if (data.titles[i].plain === text || data.titles[i].plain === reverse) {
							doFound(i);
							return;
						}
					}
				};
				const selectCell = function (index, options) {
					if (finished || autoMode || index == null || state.used[index]) return false;
					const list = state.selected.slice();
					const pos = list.indexOf(index);
					if (options && options.toggle && pos >= 0) {
						publish(list.slice(0, pos));
						return true;
					}
					if (options && options.slide && pos >= 0) {
						if (pos >= list.length - 1) return false;
						publish(list.slice(0, pos + 1));
						return true;
					}
					if (pos >= 0) return false;
					let next;
					if (!list.length || (adjacent(list[list.length - 1], index) && straight(list[0], index))) next = list.concat(index);
					else next = [index];
					publish(next);
					return true;
				};
				let autoMode = false;
				const autoState = { order: [], index: 0, step: 0, wait: 0 };
				const isAuto = function () {
					return !!auto || (player === game.me && !!_status.auto);
				};
				const stopClock = function () {
					if (!state.clock) return;
					clearInterval(state.clock);
					state.clock = null;
				};
				const startAuto = function () {
					if (finished || autoMode) return;
					autoMode = true;
					stopClock();
					autoState.order = data.titles.map((title, index) => index).randomSort();
					autoState.index = 0;
					autoState.step = 0;
					autoState.wait = 0;
					for (const cell of state.cells) cell.style.cursor = "default";
					if (closeBtn) closeBtn.style.display = "none";
					state.clock = setInterval(function () {
						if (finished || !autoMode) return;
						if (!get.idDialog(gid)) {
							finish();
							return;
						}
						if (autoState.wait > 0) {
							autoState.wait--;
							return;
						}
						if (autoState.index >= autoState.order.length) {
							finish();
							return;
						}
						const title = data.titles[autoState.order[autoState.index]];
						state.selected = title.cells.slice(0, ++autoState.step);
						send("select", state.selected.slice());
						if (autoState.step >= title.cells.length) {
							doFound(autoState.order[autoState.index]);
							autoState.index++;
							autoState.step = 0;
							autoState.wait = get.rand(2, 5);
						}
					}, 260);
				};
				const startCountdown = function () {
					stopClock();
					for (const cell of state.cells) cell.style.cursor = "pointer";
					if (closeBtn) closeBtn.style.display = "";
				};
				const startManual = function () {
					if (finished || !autoMode) return;
					autoMode = false;
					startCountdown();
				};
				const grid = state.grid;
				let dragging = false;
				let dragMoved = false;
				let tapIndex = null;
				let tapWasSelected = false;
				const cellFromPoint = function (x, y) {
					if (!grid) return null;
					const list = document.elementsFromPoint ? document.elementsFromPoint(x, y) : [document.elementFromPoint(x, y)];
					for (let i = 0; i < list.length; i++) {
						const node = list[i];
						if (!node || !node.closest) continue;
						const cell = node.closest(".olshilun-cell");
						if (!cell || !grid.contains(cell)) continue;
						const index = Number(cell.dataset.index);
						if (state.used[index]) return null;
						return index;
					}
					return null;
				};
				const playCellSound = function () {
					game.playAudio({ path: "../image/olxushao/button.mp3" });
				};
				if (grid) {
					grid.addEventListener("contextmenu", function (event) {
						event.preventDefault();
					});
					grid.addEventListener("pointerdown", function (event) {
						if (finished || autoMode) return;
						const hit = cellFromPoint(event.clientX, event.clientY);
						if (hit == null) return;
						dragging = true;
						dragMoved = false;
						tapIndex = hit;
						tapWasSelected = state.selected.includes(hit);
						if (grid.setPointerCapture && event.pointerId != null) grid.setPointerCapture(event.pointerId);
						if (!tapWasSelected && selectCell(hit)) playCellSound();
						event.preventDefault();
					});
					grid.addEventListener("pointermove", function (event) {
						if (!dragging) return;
						const hit = cellFromPoint(event.clientX, event.clientY);
						if (hit == null) return;
						if (tapIndex === hit && !dragMoved) return;
						dragMoved = true;
						tapIndex = hit;
						if (selectCell(hit, { slide: true })) playCellSound();
						event.preventDefault();
					});
					const endDrag = function () {
						if (!dragging) return;
						if (!dragMoved && tapIndex != null && tapWasSelected) {
							if (selectCell(tapIndex, { toggle: true })) playCellSound();
						}
						dragging = false;
						dragMoved = false;
						tapIndex = null;
						tryMatch();
					};
					grid.addEventListener("pointerup", endDrag);
					grid.addEventListener("pointercancel", endDrag);
				}
				const closeBtn = ui.create.div(".olshilun-close", state.stage || state.node);
				closeBtn.style.backgroundImage = 'url("' + lib.assetURL + 'image/olxushao/pingjian_close.png")';
				closeBtn.addEventListener(lib.config.touchscreen ? "touchend" : "click", function () {
					if (autoMode || finished || _status.dragged || _status.justdragged) return;
					finish();
				});
				if (isAuto()) startAuto();
				else startCountdown();
				state.autoTimer = setInterval(function () {
					if (finished) {
						clearInterval(state.autoTimer);
						state.autoTimer = null;
						return;
					}
					if (isAuto()) startAuto();
					else startManual();
				}, 250);
				game.pause();
			}
			const data = createBoard();
			if (!data) {
				event.result = { bool: false, list: [] };
				return;
			}
			const gid = lib.status.videoId++;
			data.ownerName = get.translation(player);
			game.broadcastAll(board, "create", gid, data, player.playerid);
			const currentWin = get.idDialog(gid);
			if (currentWin) currentWin.board = board;
			lib.skill.olshilun.aiHelperActions(
				player,
				gid,
				game.filterPlayer2(current => current !== player && current.isIn())
			);
			if (event.isMine()) {
				play(player, gid, data, board, false);
			} else if (event.isOnline()) {
				event.player.send(play, event.player, gid, data, board, false);
				// wait 同步设定超时并预留回传时间，仅为本次评鉴延长等待。
				const timeout = lib.configOL.choose_timeout;
				try {
					lib.configOL.choose_timeout = String(Math.max(Number(timeout), data.timeLimit));
					event.player.wait();
				} finally {
					lib.configOL.choose_timeout = timeout;
				}
				game.pause();
			} else {
				play(player, gid, data, board, true);
			}
			await game.pause();
			const state = get.idDialog(gid);
			let result = event.result;
			if (!result || typeof result !== "object" || !Array.isArray(result.list)) {
				result = (state && state.result) || event._result;
			}
			if (!result || typeof result !== "object" || !Array.isArray(result.list)) result = { bool: false, list: [] };
			event.result = result;
			const text = result.bool && result.list.length ? "评鉴完成：获得 " + result.list.map(name => "『" + plainTitle(name) + "』").join("") : "评鉴失败";
			await game.delay(0.6);
			game.broadcastAll(board, "finish", gid, result, text);
			await game.delay(2);
			game.broadcastAll(board, "close", gid);
			if (result?.bool && result.list?.length) {
				let addSkill = [];
				for (const title of result.list) addSkill.addArray(_status.characterTitleInited[title]);
				player.refreshSkill(addSkill);
				player.addSkill(`${event.name}_use`);
				await player.addAdditionalSkills(event.name, addSkill, true);
			}
		},
		aiHelperActions(player, gid, targets) {
			const list = [];
			for (const target of targets) {
				if (target === game.me || target.isOnline()) continue;
				const attitude = get.attitude(target, player);
				if (!attitude) continue;
				list.push({ player: target, action: attitude > 0 ? "glow" : "hide" });
			}
			list.randomSort();
			let delay = 700 + get.rand(0, 500);
			for (const item of list) {
				setTimeout(() => lib.skill.olshilun.helperAction(item.player, gid, item.action), delay);
				delay += 700 + get.rand(0, 900);
			}
		},
		helperAction(player, gid, action) {
			const state = get.idDialog(gid);
			const board = state && state.board;
			if (!state || typeof board !== "function") return;
			const list = [];
			if (action === "glow") {
				for (let i = 0; i < state.data.titles.length; i++) {
					if (state.found.includes(i)) continue;
					if (state.actorFound && state.actorFound.includes(i)) continue;
					if (state.glows && state.glows.some(entry => entry.index === i)) continue;
					list.push(i);
				}
			} else {
				for (let i = 0; i < state.data.chars.length; i++) {
					if (state.used[i] || state.hiddenCells[i]) continue;
					if (state.actorUsed && state.actorUsed[i]) continue;
					list.push(i);
				}
			}
			const index = list.randomGet();
			if (index == null) return;
			game.log(player, "选择了", action === "glow" ? "#g协助" : "#g妨碍", "评鉴");
			game.broadcastAll(board, action, gid, index);
		},
		ai: {
			order: 10,
			result: { player: 1 },
		},
		init(player, skill) {
			game.addGlobalSkill(`${skill}_sync`);
		},
		onremove: true,
		subSkill: {
			sync: {
				charlotte: true,
				sync: {
					found(player, gid, index) {
						const state = get.idDialog(gid);
						const title = state && state.data && state.data.titles[index];
						if (!title) return;
						state.actorFound ??= [];
						state.actorUsed ??= {};
						if (!state.actorFound.includes(index)) state.actorFound.push(index);
						for (const cell of title.cells) state.actorUsed[cell] = true;
					},
					assist(player, gid) {
						lib.skill.olshilun.helperAction(player, gid, "glow");
					},
					hinder(player, gid) {
						lib.skill.olshilun.helperAction(player, gid, "hide");
					},
				},
				trigger: { player: ["changeSkillsBegin", "useSkillAfter", "logSkill"] },
				filter(event, player) {
					if (event.name === "changeSkills") return event.removeSkill?.some(skill => player.additionalSkills.olshilun?.includes(skill));
					return player.additionalSkills.olshilun?.includes(get.sourceSkillFor(event));
				},
				silent: true,
				async content(event, trigger, player) {
					if (trigger.name === "changeSkills") trigger._olshilun_remove = trigger.removeSkill.filter(skill => player.additionalSkills.olshilun?.includes(skill)).length;
					else await player.removeAdditionalSkills("olshilun", get.sourceSkillFor(trigger));
				},
			},
			use: {
				charlotte: true,
				init(player, skill) {
					player.addSkillBlocker(skill);
				},
				trigger: { player: ["useSkill", "logSkillBegin"] },
				filter(event, player) {
					return player.additionalSkills.olshilun?.includes(get.sourceSkillFor(event));
				},
				silent: true,
				async content(event, trigger, player) {
					player.addTempSkill("olshilun_ban");
					player.markAuto("olshilun_ban", [trigger.getParent("trigger", true)?._trigger?.name ?? "phaseUse"]);
				},
				skillBlocker(skill, player) {
					if (!player.additionalSkills.olshilun?.includes(skill)) return false;
					const event = get.event(); //孩子们你们可以猜一下为什么用了hookTrigger.block还要补写skillBlocker，答对有肘
					if (event.name !== "chooseToUse" || event.getParent().name !== "phaseUse" || event.getParent().player !== player) return false;
					return player.getStorage("olshilun_ban").includes("phaseUse");
				},
				hookTrigger: {
					block(event, player, name, skill) {
						if (!player.additionalSkills.olshilun?.includes(get.sourceSkillFor(skill))) return false;
						if (event.player !== player || (!["phaseJieshuBegin", "damageEnd"].includes(name) && event.name !== "chooseToUse")) return true;
						if (event.name === "chooseToUse" && (event.getParent().name !== "phaseUse" || event.getParent().player !== player)) return true;
						return player.getStorage("olshilun_ban").includes(event.name === "chooseToUse" ? "phaseUse" : event.name);
					},
				},
			},
			ban: {
				charlotte: true,
				onremove: true,
			},
		},
	},
	olzhuoming: {
		audio: 2,
		trigger: { global: ["changeSkillsAfter", "damageBegin3"] },
		filter(event, player) {
			if (event.name === "changeSkills") return typeof event._olshilun_remove === "number" && event._olshilun_remove > 0;
			if (![event.source, event.player].includes(player)) return false;
			if (
				game
					.getGlobalHistory(
						"everything",
						evt => {
							return evt.name === "damage" && evt[event.source === player ? "source" : "player"] === player;
						},
						event
					)
					.indexOf(event) !== 0
			)
				return false;
			return player.additionalSkills.olshilun?.some(skill => {
				return game.hasPlayer(target => {
					if (target === player) return false;
					return !target.hasSkill(skill, null, false, false);
				});
			});
		},
		async cost(event, trigger, player) {
			if (trigger.name === "changeSkills") event.result = { bool: true };
			else {
				const result = await player
					.chooseButtonTarget({
						createDialog: [
							`###${get.prompt(event.skill)}###<div class='text center'>令一名其他角色获得你的一个“评鉴”技能</div>`,
							[
								player.additionalSkills.olshilun.map(skill => {
									return [skill, '<div class="popup text" style="width:calc(100% - 10px);display:inline-block"><div class="skill">【' + get.translation(skill) + "】</div><div>" + lib.translate[skill + "_info"] + "</div></div>"];
								}),
								"textbutton",
							],
						],
						filterButton(button) {
							const player = get.player();
							return game.hasPlayer(target => {
								if (target === player) return false;
								return !target.hasSkill(button.link, null, false, false);
							});
						},
						filterTarget(cardx, player, target) {
							if (target === player) return false;
							return !target.hasSkill(ui.selected.buttons[0].link, null, false, false);
						},
						ai1(button) {
							return 7 - get.skillRank(button.link);
						},
						ai2(target) {
							const player = get.player();
							return get.attitude(player, target);
						},
					})
					.forResult();
				if (result?.bool && result.links?.length && result.targets?.length) {
					event.result = { bool: true, targets: result.targets, cost_data: result.links[0] };
				}
			}
		},
		async content(event, trigger, player) {
			if (trigger.name === "changeSkills") await player.draw(trigger._olshilun_remove);
			else {
				const target = event.targets[0];
				const skill = event.cost_data;
				await player.removeAdditionalSkills("olshilun", skill);
				target.refreshSkill(skill);
				target.addSkill("olshilun_use");
				await target.addAdditionalSkills("olshilun", skill, true);
			}
		},
		ai: { combo: "olshilun" },
	},
};

export const translate = {
	ol_xushao: "OL许劭",
	ol_xushao_prefix: "OL",
	olshilun: "世论",
	olshilun_info: "出牌阶段限一次，你可以进行“评鉴”并获得对应技能，可于出牌阶段、结束阶段、受到伤害后选择一个对应时机的技能发动并失去（每回合每个时机限发动一次）。",
	olzhuoming: "濯名",
	olzhuoming_info: "当你每回合首次造成或受到伤害时，你可以令一名其他角色获得一个“评鉴”技能；一名角色失去一个“评鉴”技能后，你摸一张牌。",
	"#olshilun1": "君之才学，不过吾口中三五字评耳。",
	"#olshilun2": "月旦雅评，观行辨心，以定一世之论。",
	"#olzhuoming1": "天下方乱，吾欲濯君清名，以彰道业。",
	"#olzhuoming2": "荐之如龙之升，恶之似堕于渊。",
	"#ol_xushao:die": "一言难尽天下事，此身去后，谁复月旦评？",
};

export const characterTitle = {
	ol_xushao: "舆渊评龙",
};

export const rank = "a";

export const rarity = "legend";
