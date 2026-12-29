const modules = import.meta.glob(["./*.js", "!./index.js"], { eager: true, import: "default", });

const skills = Object.assign({}, ...Object.values(modules));

export default skills;
