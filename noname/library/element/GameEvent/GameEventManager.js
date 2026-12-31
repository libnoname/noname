import "../../../../noname.js";
import { GameEvent } from "../gameEvent.js";
import { lib } from "../../index.js";
import _defineProperty from "../../../../_virtual/_@oxc-project_runtime@0.164.0/helpers/esm/defineProperty.js";
// noname/library/element/GameEvent/GameEventManager.ts
var _Symbol$toStringTag = Symbol.toStringTag;
var GameEventManager = class {
	constructor() {
		_defineProperty(this, "eventStack", []);
		_defineProperty(this, "rootEvent", void 0);
		_defineProperty(this, "tempEvent", void 0);
	}
	get [_Symbol$toStringTag]() {
		return "GameEventManager";
	}
	get event() {
		return this.getStatusEvent();
	}
	getStartedEvent() {
		return this.tempEvent || this.eventStack.at(-1);
	}
	getStatusEvent() {
		return this.tempEvent || this.eventStack.at(-1) || this.rootEvent;
	}
	setStatusEvent(event, internal = false) {
		if (!(event instanceof GameEvent)) return;
		const oldEvent = this.getStatusEvent();
		if (this.eventStack.length === 0) {
			this.rootEvent = event;
			if (internal) this.eventStack.push(event);
		} else if (internal) this.eventStack.push(event);
		else if (this.eventStack.includes(event)) this.tempEvent = event;
		else throw new Error("Cannot assign a value to _status.event that is not in eventStack.");
		if (oldEvent == null || event !== oldEvent) lib.announce.publish("Noname.Game.Event.Changed", [event, oldEvent]);
	}
	popStatusEvent() {
		const lastEvent = this.eventStack.pop();
		const now = this.getStatusEvent();
		if (lastEvent == null || lastEvent !== now) lib.announce.publish("Noname.Game.Event.Changed", [now, lastEvent]);
	}
};
export { GameEventManager as default };
