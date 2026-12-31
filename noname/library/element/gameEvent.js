import "../../../noname.js";
import compiler from "./GameEvent/compilers/ContentCompiler.js";
import GameEventManager from "./GameEvent/GameEventManager.js";
import _defineProperty from "../../../_virtual/_@oxc-project_runtime@0.164.0/helpers/esm/defineProperty.js";
import { game } from "../../game/index.js";
import { get } from "../../get/index.js";
import _classPrivateFieldInitSpec from "../../../_virtual/_@oxc-project_runtime@0.164.0/helpers/esm/classPrivateFieldInitSpec.js";
import _classPrivateFieldGet2 from "../../../_virtual/_@oxc-project_runtime@0.164.0/helpers/esm/classPrivateFieldGet2.js";
import { lib } from "../index.js";
import { _status } from "../../status/index.js";
import { ui } from "../../ui/index.js";
import _classPrivateFieldSet2 from "../../../_virtual/_@oxc-project_runtime@0.164.0/helpers/esm/classPrivateFieldSet2.js";
// noname/library/element/gameEvent.ts
var _Symbol$toStringTag;
var _start = /* @__PURE__ */ new WeakMap();
var _waitNext = /* @__PURE__ */ new WeakMap();
var _inContent = /* @__PURE__ */ new WeakMap();
var _step = /* @__PURE__ */ new WeakMap();
var _nextStep = /* @__PURE__ */ new WeakMap();
_Symbol$toStringTag = Symbol.toStringTag;
var GameEvent = class GameEvent {
	constructor(name = "", trigger = true, manager = _status.eventManager) {
		_defineProperty(this, "name", void 0);
		_defineProperty(this, "_args", []);
		_defineProperty(this, "_set", []);
		_defineProperty(this, "content", void 0);
		_defineProperty(this, "result", void 0);
		_defineProperty(this, "cost_data", void 0);
		_defineProperty(this, "manager", void 0);
		_defineProperty(this, "parent", void 0);
		_defineProperty(this, "childEvents", []);
		_defineProperty(this, "next", (() => {
			const event = this;
			return new Proxy([], { set(target, p, childEvent, receiver) {
				if (childEvent instanceof GameEvent && !target.includes(childEvent)) {
					childEvent.parent = event;
					const type = childEvent.getDefaultNextHandlerType();
					if (type) childEvent.pushHandler(...event.getHandler(type));
					if (_classPrivateFieldGet2(_inContent, event) && event.finished) childEvent.resolve();
				}
				return Reflect.set(target, p, childEvent);
			} });
		})());
		_defineProperty(this, "after", []);
		_defineProperty(this, "_trigger", void 0);
		_defineProperty(this, "triggername", void 0);
		_defineProperty(this, "_triggered", null);
		_classPrivateFieldInitSpec(this, _start, void 0);
		_classPrivateFieldInitSpec(this, _waitNext, void 0);
		_defineProperty(this, "doingList", void 0);
		_defineProperty(this, "_triggering", void 0);
		_defineProperty(this, "filterStop", void 0);
		_defineProperty(this, "notrigger", void 0);
		_defineProperty(this, "_notrigger", []);
		_classPrivateFieldInitSpec(this, _inContent, false);
		_defineProperty(this, "finished", false);
		_defineProperty(this, "_neutralized", false);
		_classPrivateFieldInitSpec(this, _step, 0);
		_classPrivateFieldInitSpec(this, _nextStep, null);
		_defineProperty(this, "_result", {});
		_defineProperty(this, "custom", {
			add: {},
			replace: {}
		});
		_defineProperty(this, "type", void 0);
		_defineProperty(this, "source", void 0);
		_defineProperty(this, "player", void 0);
		_defineProperty(this, "players", void 0);
		_defineProperty(this, "target", void 0);
		_defineProperty(this, "targets", void 0);
		_defineProperty(this, "card", void 0);
		_defineProperty(this, "cards", void 0);
		_defineProperty(this, "skill", void 0);
		_defineProperty(this, "forced", void 0);
		_defineProperty(this, "num", void 0);
		_defineProperty(this, "original_num", void 0);
		_defineProperty(this, "directHit", void 0);
		_defineProperty(this, "baseDamage", void 0);
		_defineProperty(this, "extraDamage", void 0);
		_defineProperty(this, "customSource", void 0);
		_defineProperty(this, "nature", void 0);
		_defineProperty(this, "unreal", void 0);
		_defineProperty(this, "responded", void 0);
		_defineProperty(this, "judgestr", void 0);
		_defineProperty(this, "judging", void 0);
		_defineProperty(this, "judge2", void 0);
		_defineProperty(this, "orderingCards", void 0);
		_defineProperty(this, "ai", void 0);
		_defineProperty(this, "_aiexclude", []);
		_defineProperty(this, "forceDie", void 0);
		_defineProperty(this, "includeOut", void 0);
		_defineProperty(this, "targetprompt2", []);
		_defineProperty(this, "_oncancel", void 0);
		_defineProperty(this, "excludeButton", void 0);
		if (name instanceof GameEvent) {
			const other = name;
			name = other.name;
			manager = other.manager;
			trigger = other._triggered !== null;
		}
		this.name = name;
		this.manager = manager;
		if (trigger && !game.online) this._triggered = 0;
		game.globalEventHandlers.addHandlerToEvent(this);
	}
	static initialGameEvent() {
		const event = new GameEvent();
		event.finish();
		return event;
	}
	get [_Symbol$toStringTag]() {
		return "GameEvent";
	}
	set(key, ...args) {
		if (Array.isArray(key)) {
			for (let i = 0; i < key.length; i++) if (Array.isArray(key[i])) this.set(key[i][0], key[i][1]);
		} else if (args.length === 0 && isPlainObject(key)) for (const [name, value] of Object.entries(key)) this.set(name, value);
		else {
			const [value] = args;
			if (typeof key != "string") {
				console.log("warning: using non-string object as event key");
				console.log(key, value);
				console.log(_status.event);
			}
			this[key] = value;
			this._set.push([key, value]);
		}
		return this;
		function isPlainObject(obj) {
			if (obj === null || typeof obj !== "object") return false;
			const proto = Object.getPrototypeOf(obj);
			return proto === null || Object.getPrototypeOf(proto) === null;
		}
	}
	setContent(content) {
		if (_classPrivateFieldGet2(_inContent, this)) throw new Error("Cannot set content when content is running");
		this.content = compiler.compile(content);
		return this;
	}
	/**
	* Attaches callbacks for the resolution and/or rejection of the Promise.
	* @param onfulfilled The callback to execute when the Promise is resolved.
	* @param onrejected The callback to execute when the Promise is rejected.
	* @returns A Promise for the completion of which ever callback is executed.
	*/
	then(onfulfilled, onrejected) {
		return (this.parent ? this.parent.waitNext().then(() => void 0) : this.start()).then(onfulfilled, onrejected);
	}
	/**
	* Attaches a callback for only the rejection of the Promise.
	* @param onrejected The callback to execute when the Promise is rejected.
	* @returns A Promise for the completion of which ever callback is executed.
	*/
	catch(onrejected) {
		return this.then(void 0, onrejected);
	}
	/**
	* Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
	* resolved value cannot be modified from the callback.
	* @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
	* @returns A Promise for the completion of the callback.
	*/
	finally(onfinally) {
		return this.then(() => {
			if (onfinally) onfinally();
		}, (err) => {
			if (onfinally) onfinally();
			throw err;
		});
	}
	/**
	* 获取 Result 对象中的信息。
	* @example
	* ```js
	* const chooseCardResult = await player.chooseCard().forResult();
	* // 获取整个结果对象，然后访问如 chooseCardResult.cards 等属性
	* ```
	*/
	async forResult() {
		await this;
		return this.result;
	}
	getParent(level = 1, forced, includeSelf) {
		let event = this;
		let i = 0;
		const toreturn = forced ? void 0 : {};
		const historys = [];
		const filter = typeof level === "function" ? level : typeof level === "number" ? (evt) => i === level : (evt) => evt.name === level;
		while (true) {
			if (!event) return toreturn;
			historys.push(event);
			if (filter(event) && (includeSelf || i !== 0)) return event;
			if (game.online && event._modparent) event = event._modparent;
			else event = event.parent;
			if (historys.includes(event)) return toreturn;
			i++;
		}
	}
	insert(content, map) {
		const next = new GameEvent(`${this.name}Inserted`, false, this.manager);
		this.next.push(next);
		next.setContent(content);
		Object.entries(map).forEach((entry) => next.set(entry[0], entry[1]));
		return next;
	}
	insertAfter(content, map) {
		const next = new GameEvent(`${this.name}Inserted`, false, this.manager);
		this.after.push(next);
		next.setContent(content);
		Object.entries(map).forEach((entry) => next.set(entry[0], entry[1]));
		return next;
	}
	getTrigger() {
		return this.getParent((e) => e._trigger, false, true)._trigger;
	}
	resolve() {
		if (!_classPrivateFieldGet2(_start, this)) _classPrivateFieldSet2(_start, this, Promise.resolve());
	}
	start() {
		if (_classPrivateFieldGet2(_start, this)) return _classPrivateFieldGet2(_start, this);
		_classPrivateFieldSet2(_start, this, (async () => {
			if (this.parent) this.parent.childEvents.push(this);
			game.getGlobalHistory("everything").push(this);
			this.manager.setStatusEvent(this, true);
			await this.loop().then(() => {
				this.manager.popStatusEvent();
			});
		})());
		return _classPrivateFieldGet2(_start, this);
	}
	async loop() {
		const trigger = async (trigger, to) => {
			this._triggered = to;
			if (this.type == "card") await this.trigger("useCardTo" + trigger);
			await this.trigger(this.name + trigger);
		};
		if (await this.checkSkipped()) return;
		while (true) {
			await this.waitNext();
			if (!this.finished) {
				if (this._triggered === 0) await trigger("Before", 1);
				else if (this._triggered === 1) await trigger("Begin", 2);
				else {
					_classPrivateFieldSet2(_inContent, this, true);
					await this.content(this).catch((error) => {
						if (lib.config.ignore_error || _status.connectMode && !lib.config.debug) {
							game.print("游戏出错：" + this.name);
							game.print(error.toString());
							console.error(error);
						} else throw error;
					}).finally(() => _classPrivateFieldSet2(_inContent, this, false));
				}
			} else if (this._triggered === 1) await trigger("Omitted", 4);
			else if (this._triggered === 2) await trigger("End", 3);
			else if (this._triggered === 3) await trigger("After", 4);
			else if (this.after.length) this.next.push(this.after.shift());
			else return;
		}
	}
	async checkSkipped() {
		if (!this.player || !this.player.skipList.includes(this.name) && !this.isSkipped) return false;
		this.player.skipList.remove(this.name);
		if (lib.phaseName.includes(this.name)) this.player.getHistory("skipped").add(this.name);
		this.finish();
		await this.trigger(this.name + "Skipped");
		return true;
	}
	waitNext() {
		if (_classPrivateFieldGet2(_waitNext, this)) return _classPrivateFieldGet2(_waitNext, this);
		_classPrivateFieldSet2(_waitNext, this, (async () => {
			let result;
			while (true) {
				await _status.pauseManager.waitPause();
				if (this.manager.tempEvent) {
					if (this.manager.tempEvent === this) this.manager.tempEvent = void 0;
					else {
						this.cancel(true, null, "notrigger");
						return result;
					}
				}
				if (!this.next.length) return result;
				const next = this.next[0];
				await next.start();
				if (next.result) result = next.result;
				this.next.shift();
			}
		})().finally(() => _classPrivateFieldSet2(_waitNext, this, void 0)));
		return _classPrivateFieldGet2(_waitNext, this);
	}
	addTrigger(skills, player) {
		if (!player || !skills) return this;
		let evt = this;
		if (typeof skills == "string") skills = [skills];
		while (true) {
			evt = evt.getParent("arrangeTrigger");
			if (!evt || evt.name != "arrangeTrigger" || !evt.doingList) return this;
			const doing = evt.doingList.find((i) => i.player === player);
			const firstDo = evt.doingList.find((i) => i.player === "firstDo");
			const lastDo = evt.doingList.find((i) => i.player === "lastDo");
			for (const skill of skills) {
				const info = lib.skill[skill];
				if (!info.trigger) continue;
				if (!Object.keys(info.trigger).some((i) => {
					if (Array.isArray(info.trigger?.[i])) return info.trigger[i].includes(evt.triggername);
					return info.trigger?.[i] === evt.triggername;
				})) continue;
				let toadds = [];
				const priority = get.priority(skill);
				if (typeof info.getIndex === "function") {
					const indexedResult = info.getIndex(evt.getTrigger(), player, evt.triggername);
					if (typeof indexedResult === "number") for (let i = 0; i < indexedResult; i++) toadds.push({
						skill,
						player,
						priority,
						indexedData: true
					});
					else if (indexedResult != null && typeof indexedResult !== "string" && typeof indexedResult[Symbol.iterator] === "function") for (const indexedData of indexedResult) toadds.push({
						skill,
						player,
						priority,
						indexedData
					});
				} else toadds.push({
					skill,
					player,
					priority
				});
				const map = info.firstDo ? firstDo : info.lastDo ? lastDo : doing;
				if (!map) continue;
				for (const toadd of toadds) {
					if (!toadd.indexedData) {
						if (map.doneList.some((i) => i.skill === toadd.skill && i.player === toadd.player)) continue;
						if (map.todoList.some((i) => i.skill === toadd.skill && i.player === toadd.player)) continue;
					}
					map.todoList.add(toadd);
				}
				if (typeof map.player === "string") map.todoList.sort((a, b) => b.priority - a.priority || evt.playerMap.indexOf(a) - evt.playerMap.indexOf(b));
				else map.todoList.sort((a, b) => b.priority - a.priority);
			}
		}
	}
	removeTrigger(skills, player) {
		if (!player || !skills) return this;
		let evt = this;
		if (typeof skills == "string") skills = [skills];
		game.expandSkills(skills);
		while (true) {
			evt = evt.getParent("arrangeTrigger");
			if (!evt || evt.name != "arrangeTrigger" || !evt.doingList) return this;
			const doing = evt.doingList.find((i) => i.player == player);
			const firstDo = evt.doingList.find((i) => i.player == "firstDo");
			const lastDo = evt.doingList.find((i) => i.player == "lastDo");
			skills.forEach((skill) => [
				doing,
				firstDo,
				lastDo
			].forEach((map) => {
				if (!map) return;
				const toremove = map.todoList.filter((i) => i.skill == skill && i.player == player);
				if (toremove.length > 0) map.todoList.removeArray(toremove);
			}));
		}
	}
	trigger(name) {
		if (_status.video) return;
		if (!_status.gameDrawed && [
			"lose",
			"gain",
			"loseAsync",
			"equip",
			"addJudge",
			"addToExpansion"
		].includes(this.name)) return;
		if (name === "gameDrawEnd") _status.gameDrawed = true;
		if (name === "gameStart") {
			lib.announce.publish("Noname.Game.Event.GameStart", {});
			lib.announce.publish("gameStart", {});
			if (_status.brawl && _status.brawl.gameStart) _status.brawl.gameStart();
			if (lib.config.show_cardpile) ui.cardPileButton.style.display = "";
			if (lib.config.show_commonCardpile) ui.commonCardPileButton.style.display = "";
			_status.gameStarted = true;
			game.showHistory();
		}
		if (!lib.hookmap[name]) return;
		if (!game.players || !game.players.length) return;
		const event = this;
		if (event.filterStop && event.filterStop()) return;
		let start = [
			_status.currentPhase,
			event.source,
			event.player,
			game.me,
			game.players[0]
		].find((i) => get.itemtype(i) == "player");
		if (!start) return;
		if (!game.players.includes(start) && !game.dead.includes(start)) start = game.findNext(start);
		const firstDo = {
			player: "firstDo",
			todoList: [],
			doneList: []
		};
		const lastDo = {
			player: "lastDo",
			todoList: [],
			doneList: []
		};
		const doingList = [];
		const roles = [
			"player",
			"source",
			"target",
			"global"
		], map = lib.relatedTrigger, names = Object.keys(map);
		const playerMap = game.players.concat(game.dead).sortBySeat(start);
		let player = start;
		let allbool = false;
		do {
			const doing = {
				player,
				todoList: [],
				doneList: [],
				listAdded: {},
				addList(skill) {
					if (!skill) return;
					if (Array.isArray(skill)) return skill.forEach((i) => this.addList(i));
					if (this.listAdded[skill]) return;
					this.listAdded[skill] = true;
					const info = lib.skill[skill];
					const list = info.firstDo ? firstDo.todoList : info.lastDo ? lastDo.todoList : this.todoList;
					const priority = get.priority(skill);
					if (typeof info.getIndex === "function") {
						const indexedResult = info.getIndex(event, player, name);
						if (typeof indexedResult === "number") for (let i = 0; i < indexedResult; i++) list.push({
							skill,
							player: this.player,
							priority,
							indexedData: true
						});
						else if (indexedResult != null && typeof indexedResult !== "string" && typeof indexedResult[Symbol.iterator] === "function") for (const indexedData of indexedResult) list.push({
							skill,
							player: this.player,
							priority,
							indexedData
						});
					} else list.push({
						skill,
						player: this.player,
						priority: get.priority(skill)
					});
					if (typeof this.player == "string") list.sort((a, b) => b.priority - a.priority || playerMap.indexOf(a.player) - playerMap.indexOf(b.player));
					else list.sort((a, b) => b.priority - a.priority);
					allbool = true;
				}
			};
			const notemp = player.skills.slice();
			for (const j in player.additionalSkills) if (!j.startsWith("hidden:")) notemp.addArray(player.additionalSkills[j]);
			Object.keys(player.tempSkills).filter((skill) => {
				if (notemp.includes(skill)) return false;
				const expire = player.tempSkills[skill];
				if (typeof expire === "function") return expire(event, player, name);
				if (get.objtype(expire) === "object") return roles.some((role) => {
					if (role !== "global" && player !== event[role]) return false;
					const checkTrigger = (trigger) => {
						if (trigger == name) return true;
						const evt = names.find((evt) => trigger?.startsWith(evt));
						if (!evt) return false;
						return map[evt].some((rawTrigger) => {
							return `${rawTrigger}${trigger.slice(evt.length)}` == name;
						});
					};
					if (Array.isArray(expire[role])) return expire[role].length && expire[role].some(checkTrigger);
					return checkTrigger(expire[role]);
				});
			}).forEach((skill) => {
				delete player.tempSkills[skill];
				player.removeSkill(skill);
			});
			roles.forEach((role) => {
				doing.addList(lib.hook.globalskill[role + "_" + name]);
				doing.addList(lib.hook[player.playerid + "_" + role + "_" + name]);
			});
			delete doing.listAdded;
			delete doing.addList;
			doingList.push(doing);
			player = player.nextSeat;
		} while (player && player !== start);
		doingList.unshift(firstDo);
		doingList.push(lastDo);
		if (allbool) {
			const next = game.createEvent("arrangeTrigger", false, event);
			next.setContent("arrangeTrigger");
			next.doingList = doingList;
			next._trigger = event;
			next.triggername = name;
			next.playerMap = playerMap;
			event._triggering = next;
			next.then(() => event._triggering = void 0);
			return next;
		}
		return null;
	}
	untrigger(all = true, player) {
		if (all) {
			if (all !== "currentOnly") this._triggered = 5;
			if (this._triggering) this._triggering.finish();
		} else if (player) this._notrigger.add(player);
		return this;
	}
	finish() {
		this.finished = true;
	}
	cancel(all, player, notrigger) {
		this.untrigger(all, player);
		let next;
		if (!notrigger) {
			if (this.player && lib.phaseName.includes(this.name)) this.player.getHistory("skipped").add(this.name);
			this._cancelled = true;
			next = this.trigger(this.name + "Cancelled");
		}
		this.finish();
		return next;
	}
	async neutralize(event = _status.event) {
		if (this._neutralized) return this._triggering;
		this._neutralized = true;
		this._neutralize_event = event;
		const next = this.trigger("eventNeutralized");
		if (next) next.filterStop = function() {
			if (!this._neutralized) {
				delete this.filterStop;
				return true;
			}
			return false;
		};
		await next;
		if (this._neutralized == true) {
			this.untrigger();
			this.finish();
		}
	}
	unneutralize() {
		if (!this._neutralized) return;
		this._neutralized = false;
		if (this.type == "card" && this.card && this.name == "sha") this.directHit = true;
	}
	get step() {
		return _classPrivateFieldGet2(_step, this);
	}
	set step(num) {
		_classPrivateFieldSet2(_nextStep, this, num);
	}
	updateStep() {
		if (_classPrivateFieldGet2(_nextStep, this) === null) return;
		_classPrivateFieldSet2(_step, this, _classPrivateFieldGet2(_nextStep, this));
		_classPrivateFieldSet2(_nextStep, this, null);
	}
	goto(step) {
		this.step = step;
		return this;
	}
	redo() {
		this.goto(this.step);
		return this;
	}
	backup(skill) {
		this._backup = {
			filterButton: this.filterButton,
			selectButton: this.selectButton,
			filterTarget: this.filterTarget,
			selectTarget: this.selectTarget,
			deadTarget: this.deadTarget,
			chessForceAll: this.chessForceAll,
			filterCard: this.filterCard,
			selectCard: this.selectCard,
			position: this.position,
			forced: this.forced,
			fakeforce: this.fakeforce,
			_aiexclude: this._aiexclude,
			allowChooseAll: this.allowChooseAll,
			complexSelect: this.complexSelect,
			complexCard: this.complexCard,
			complexTarget: this.complexTarget,
			_buttonChoice: this._buttonChoice,
			_cardChoice: this._cardChoice,
			_targetChoice: this._targetChoice,
			_skillChoice: this._skillChoice,
			ai1: this.ai1,
			ai2: this.ai2,
			filterOk: this.filterOk
		};
		if (skill) {
			const info = get.info(skill);
			this.skill = skill;
			this._aiexclude = [];
			if (info.viewAs) {
				if (info.filterButton != void 0) this.filterButton = get.filter(info.filterButton);
				if (info.selectButton != void 0) this.selectButton = info.selectButton;
				if (info.filterTarget != void 0) this.filterTarget = get.filter(info.filterTarget);
				if (info.selectTarget != void 0) this.selectTarget = info.selectTarget;
				if (info.deadTarget != void 0) this.deadTarget = info.deadTarget;
				if (info.chessForceAll != void 0) this.chessForceAll = info.chessForceAll;
				if (info.filterCard != void 0) {
					if (info.ignoreMod) this.ignoreMod = true;
					this.filterCard2 = get.filter(info.filterCard);
					this.filterCard = function(card, player, event) {
						const evt = event || _status.event;
						if (!evt.ignoreMod && player) {
							const mod = game.checkMod(card, player, "unchanged", "cardEnabled2", player);
							if (mod != "unchanged") return mod;
						}
						return get.filter(evt.filterCard2).apply(this, [
							card,
							player,
							event
						]);
					};
				}
				this.filterOk = function() {
					const evt = _status.event;
					const card = get.card(), player = get.player();
					const filter = evt._backup.filterCard;
					if (info.viewAs && filter && !filter(card, player, evt)) return false;
					if (info.filterOk != void 0) return info.filterOk();
					if (evt._backup.filterOk) return evt._backup.filterOk();
					return true;
				};
				if (info.selectCard != void 0) this.selectCard = info.selectCard;
				if (info.position != void 0) this.position = info.position;
				if (info.allowChooseAll != void 0) this.allowChooseAll = info.allowChooseAll;
				if (info.complexSelect != void 0) this.complexSelect = info.complexSelect;
				if (info.complexCard != void 0) this.complexCard = info.complexCard;
				if (info.complexTarget != void 0) this.complexTarget = info.complexTarget;
				if (info.ai1 != void 0) this.ai1 = info.ai1;
				if (info.ai2 != void 0) this.ai2 = info.ai2;
			} else {
				this.filterButton = info.filterButton ? get.filter(info.filterButton) : void 0;
				this.selectButton = info.selectButton;
				this.filterTarget = info.filterTarget ? get.filter(info.filterTarget) : void 0;
				this.selectTarget = info.selectTarget;
				this.deadTarget = info.deadTarget;
				this.chessForceAll = info.chessForceAll;
				this.filterCard = info.filterCard ? get.filter(info.filterCard) : void 0;
				this.selectCard = info.selectCard;
				this.position = info.position;
				this.allowChooseAll = info.allowChooseAll;
				this.complexSelect = info.complexSelect;
				this.complexCard = info.complexCard;
				this.complexTarget = info.complexTarget;
				if (info.ai1 != void 0) this.ai1 = info.ai1;
				if (info.ai2 != void 0) this.ai2 = info.ai2;
				this.filterOk = info.filterOk;
			}
			delete this.fakeforce;
		}
		delete this._buttonChoice;
		delete this._cardChoice;
		delete this._targetChoice;
		delete this._skillChoice;
		return this;
	}
	restore() {
		if (this._backup) {
			this.filterButton = this._backup.filterButton;
			this.selectButton = this._backup.selectButton;
			this.filterTarget = this._backup.filterTarget;
			this.selectTarget = this._backup.selectTarget;
			this.deadTarget = this._backup.deadTarget;
			this.chessForceAll = this._backup.chessForceAll;
			this.filterCard = this._backup.filterCard;
			this.selectCard = this._backup.selectCard;
			this.position = this._backup.position;
			this.forced = this._backup.forced;
			this.fakeforce = this._backup.fakeforce;
			this._aiexclude = this._backup._aiexclude;
			this.allowChooseAll = this._backup.allowChooseAll;
			this.complexSelect = this._backup.complexSelect;
			this.complexCard = this._backup.complexCard;
			this.complexTarget = this._backup.complexTarget;
			this.ai1 = this._backup.ai1;
			this.ai2 = this._backup.ai2;
			this._buttonChoice = this._backup._buttonChoice;
			this._cardChoice = this._backup._cardChoice;
			this._targetChoice = this._backup._targetChoice;
			this._skillChoice = this._backup._skillChoice;
			this.filterOk = this._backup.filterOk;
		}
		delete this.skill;
		delete this.ignoreMod;
		delete this.filterCard2;
		return this;
	}
	changeToZero() {
		this.num = 0;
		this.numFixed = true;
		return this;
	}
	setHiddenSkill(skill) {
		if (!this.player) return this;
		const hidden = this.player.hiddenSkills.slice(0);
		game.expandSkills(hidden);
		if (hidden.includes(skill)) this.set("hsskill", skill);
		return this;
	}
	getLogv() {
		for (let i = 1; i <= 3; i++) {
			const event = this.getParent(i);
			if (event && event.logvid) return event.logvid;
		}
		return null;
	}
	send() {
		this.player.send(function(name, args, set, event, skills) {
			game.me.applySkills(skills);
			const next = game.me[name].apply(game.me, args);
			for (let i = 0; i < set.length; i++) next.set(set[i][0], set[i][1]);
			if (next._backupevent) next.backup(next._backupevent);
			next._modparent = event;
			game.resume();
		}, this.name, this._args || [], this._set, get.stringifiedResult(this.parent), get.skillState(this.player));
		this.player.wait();
		game.pause();
		return this;
	}
	/**
	* 在可await/异步情况下获取客机执行的结果
	*/
	sendAsync() {
		return new Promise((resolve) => {
			this.send();
			if (!lib.node?.waitForResult || !this.player.playerid) {
				resolve(null);
				return;
			}
			if (!Array.isArray(lib.node.waitForResult[this.player.playerid])) lib.node.waitForResult[this.player.playerid] = [resolve];
			else lib.node.waitForResult[this.player.playerid].push(resolve);
		});
	}
	getRand(name) {
		if (name) {
			if (!this._rand_map) this._rand_map = {};
			if (!this._rand_map[name]) this._rand_map[name] = Math.random();
			return this._rand_map[name];
		}
		if (!this._rand) this._rand = Math.random();
		return this._rand;
	}
	isMine() {
		return this.player?.isMine();
	}
	isOnline() {
		return this.player?.isOnline();
	}
	notLink() {
		return this.getParent().name != "_lianhuan" && this.getParent().name != "_lianhuan2";
	}
	isPhaseUsing(player) {
		const evt = this.getParent("phaseUse");
		if (!evt || evt.name != "phaseUse") return false;
		return !player || player == evt.player;
	}
	/**
	* @param {Parameters<typeof this.hasHandler>[0]} type
	* @param {GameEvent} event
	* @param {{
	* state?: 'begin' | 'end';
	* }} option
	* @returns {this}
	*/
	callHandler(type, event, option) {
		if (this.hasHandler(type)) this.getHandler(type).forEach((handler) => {
			if (typeof handler == "function") handler(event, option);
		});
		return this;
	}
	getDefaultHandlerType() {
		const eventName = this.name;
		if (eventName) return `on${eventName[0].toUpperCase()}${eventName.slice(1)}`;
		else return "";
	}
	getDefaultNextHandlerType() {
		const eventName = this.name;
		if (eventName) return `onNext${eventName[0].toUpperCase()}${eventName.slice(1)}`;
		else return "";
	}
	/**
	* @param {Parameters<typeof this.hasHandler>[0]} [type]
	* @returns {((event: GameEvent, option: {
	* state?: 'begin' | 'end';
	* }) => void)[]}
	*/
	getHandler(type) {
		if (!type) type = this.getDefaultHandlerType();
		const currentHandler = this[type];
		if (!currentHandler) this[type] = [];
		else if (!Array.isArray(currentHandler)) this[type] = [currentHandler];
		return this[type];
	}
	/**
	* @param {`on${Capitalize<string>}`} [type]
	*/
	hasHandler(type) {
		if (!type) type = this.getDefaultHandlerType();
		return Boolean(this[type] && this.getHandler(type).length);
	}
	/**
	* @overload
	* @param {...((event: GameEvent, option: {
	* state?: 'begin' | 'end';
	* }) => void)[]} handlers
	* @returns {number}
	*/
	/**
	* @overload
	* @param {Parameters<typeof this.hasHandler>[0]} type
	* @param {...((event: GameEvent, option: {
	* state?: 'begin' | 'end';
	* }) => void)[]} handlers
	* @returns {number}
	*/
	pushHandler(type) {
		return typeof type == "string" ? this.getHandler(type).push(...Array.from(arguments).slice(1)) : this.getHandler().push(...arguments);
	}
	putStepCache(key, value) {
		if (!this._stepCache) this._stepCache = {};
		this._stepCache[key] = value;
		return this;
	}
	getStepCache(key) {
		if (!this._stepCache) return;
		return this._stepCache[key];
	}
	clearStepCache(key) {
		if (key !== void 0 && key !== null) delete this._stepCache[key];
		delete this._stepCache;
		return this;
	}
	callFuncUseStepCache(prefix, func, params) {
		if (typeof func != "function") return;
		if (_status.closeStepCache) return func.apply(null, params);
		const cacheKey = "[" + prefix + "]" + get.paramToCacheKey.apply(null, params);
		let ret = this.getStepCache(cacheKey);
		if (ret === void 0 || ret === null) {
			ret = func.apply(null, params);
			this.putStepCache(cacheKey, ret);
		}
		return ret;
	}
	putTempCache(key1, key2, value) {
		if (!this._tempCache) this._tempCache = {};
		if (!this._tempCache[key1]) this._tempCache[key1] = {};
		this._tempCache[key1][key2] = value;
		return value;
	}
	getTempCache(key1, key2) {
		if (!this._tempCache) return;
		if (!this._tempCache[key1]) return;
		return this._tempCache[key1][key2];
	}
	resume() {
		delete this._buttonChoice;
		delete this._cardChoice;
		delete this._targetChoice;
		delete this._skillChoice;
		return this;
	}
};
export { compiler as ContentCompiler, GameEvent, GameEventManager };
