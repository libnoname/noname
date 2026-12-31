// noname/library/cache/childNodesWatcher.js
/**
* 子节点观察器，对于需要频繁遍历子节点的DOM对象的实时变化进行缓存。
*/
var ChildNodesWatcher = class {
	constructor(dom) {
		this.dom = dom;
		this.childNodes = [];
		this.observer = new MutationObserver((mutationsList) => {
			for (let mutation of mutationsList) if (mutation.type === "childList") this.onChildNodesChanged(mutation.addedNodes, mutation.removedNodes);
		});
		this.observer.observe(dom, { childList: true });
	}
	onChildNodesChanged(addedNodes, removedNodes) {
		this.childNodes.addArray(Array.from(addedNodes).filter((node) => node.parentNode == this.dom));
		this.childNodes.removeArray(Array.from(removedNodes));
	}
	toJSON() {
		return null;
	}
};
export { ChildNodesWatcher };
