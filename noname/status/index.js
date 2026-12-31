import "../../noname.js";
import GameEventManager from "../library/element/GameEvent/GameEventManager.js";
import PauseManager from "../game/PauseManager.js";
import { lib } from "../library/index.js";
import "../library/element/gameEvent.js";
import _defineProperty from "../../_virtual/_@oxc-project_runtime@0.164.0/helpers/esm/defineProperty.js";
// noname/status/index.js
var status = class {
	constructor() {
		_defineProperty(this, "imchoosing", false);
		_defineProperty(this, "auto", false);
		_defineProperty(this, "eventManager", new GameEventManager());
		_defineProperty(this, "ai", {});
		_defineProperty(this, "lastdragchange", []);
		_defineProperty(this, "skillaudio", []);
		_defineProperty(this, "dieClose", []);
		_defineProperty(this, "dragline", []);
		_defineProperty(this, "dying", []);
		_defineProperty(this, "globalHistory", [{
			cardMove: [],
			custom: [],
			useCard: [],
			changeHp: [],
			everything: []
		}]);
		_defineProperty(this, "cardtag", {
			yingbian_zhuzhan: [],
			yingbian_kongchao: [],
			yingbian_fujia: [],
			yingbian_canqu: [],
			yingbian_force: []
		});
		_defineProperty(this, "renku", []);
		_defineProperty(this, "sxrmConnectCards", []);
		_defineProperty(this, "prehidden_skills", []);
		_defineProperty(this, "postReconnect", {});
		_defineProperty(this, "extension", void 0);
		_defineProperty(this, "importingExtension", false);
		_defineProperty(this, "extensionLoading", void 0);
		_defineProperty(this, "extensionLoaded", void 0);
		_defineProperty(this, "importing", void 0);
		_defineProperty(this, "clicked", false);
		_defineProperty(this, "dragged", void 0);
		_defineProperty(this, "touchconfirmed", void 0);
		_defineProperty(this, "connectMode", false);
		_defineProperty(this, "video", void 0);
		_defineProperty(this, "new_tutorial", void 0);
		_defineProperty(this, "roundStart", void 0);
		_defineProperty(this, "roundSkipped", void 0);
		_defineProperty(this, "mode", void 0);
		_defineProperty(this, "brawl", void 0);
		_defineProperty(this, "playback", void 0);
		_defineProperty(this, "coinCoeff", void 0);
		_defineProperty(this, "pauseManager", new PauseManager());
		_defineProperty(this, "currentPhase", void 0);
		_defineProperty(this, "discarded", []);
		_defineProperty(this, "characterlist", void 0);
		_defineProperty(this, "countDialogs", {});
	}
	/**
	* @type { GameEvent }
	*/
	get event() {
		return this.eventManager.getStatusEvent();
	}
	set event(event) {
		this.eventManager.setStatusEvent(event);
	}
	get paused() {
		return this.pauseManager.pause.isStarted;
	}
	set paused(bool) {
		if (bool) this.pauseManager.pause.start();
		else this.pauseManager.pause.resolve();
	}
	get paused2() {
		return this.pauseManager.pause2.isStarted;
	}
	set paused2(bool) {
		if (bool) this.pauseManager.pause2.start();
		else this.pauseManager.pause2.resolve();
	}
	get paused3() {
		return this.pauseManager.pause3.isStarted;
	}
	set paused3(bool) {
		if (bool) this.pauseManager.pause3.start();
		else this.pauseManager.pause3.resolve();
	}
	get over() {
		return this.pauseManager.over.isStarted;
	}
	set over(bool) {
		if (bool) this.pauseManager.over.start();
		else this.pauseManager.over.resolve();
	}
};
var _status = new status();
/**
* @param { InstanceType<typeof status> } [instance]
*/
var setStatus = (instance) => {
	_status = instance || new status();
	if (lib.config.dev) window._status = _status;
};
export { _status, setStatus, status };
