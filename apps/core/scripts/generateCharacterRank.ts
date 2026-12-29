import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const characterRoot = path.join(import.meta.dirname, "..", "character");
const rankFile = path.join(characterRoot, "rank.js");
const tiers = ["s", "ap", "a", "am", "bp", "b", "bm", "c", "d"];

const rankExceptions: Record<string, (typeof tiers)[number]> = {
	std_pengyang: "s",
	diy_liaohua: "s",
	dc_sb_lunxun: "ap",
	diy_zhujun: "ap",
	diy_zhangfei: "ap",
	chess_diaochan: "bp",
	chess_huangzhong: "bp",
	chess_sunshangxiang: "bp",
	chess_taishici: "bp",
	chess_zhangliao: "bp",
};

function readDeclaredRank(file: string) {
	const source = fs.readFileSync(file, "utf8");
	const sourceFile = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
	for (const statement of sourceFile.statements) {
		if (!ts.isVariableStatement(statement) || !statement.modifiers?.some(modifier => modifier.kind === ts.SyntaxKind.ExportKeyword)) continue;
		for (const declaration of statement.declarationList.declarations) {
			if (!ts.isIdentifier(declaration.name) || declaration.name.text !== "rank") continue;
			if (!declaration.initializer || !ts.isStringLiteral(declaration.initializer)) throw new Error(`Rank declaration in ${file} must be a string literal`);
			if (!tiers.includes(declaration.initializer.text)) throw new Error(`Unknown rank "${declaration.initializer.text}" in ${file}`);
			return declaration.initializer.text as (typeof tiers)[number];
		}
	}
	return undefined;
}

export function generateCharacterRank(check = false) {
	const ranks = new Map<string, (typeof tiers)[number]>();
	const packs = fs
		.readdirSync(characterRoot, { withFileTypes: true })
		.filter(entry => entry.isDirectory())
		.map(entry => entry.name)
		.sort();
	for (const pack of packs) {
		const directory = path.join(characterRoot, pack, "characters");
		if (!fs.existsSync(directory)) continue;
		for (const name of fs
			.readdirSync(directory)
			.filter(name => name.endsWith(".js"))
			.sort()) {
			const file = path.join(directory, name);
			const id = name.slice(0, -3);
			const rank = readDeclaredRank(file);
			if (rank) ranks.set(id, rank);
		}
	}
	for (const [id, rank] of Object.entries(rankExceptions)) {
		if (ranks.has(id)) throw new Error(`Rank exception ${id} also has a character declaration`);
		ranks.set(id, rank);
	}
	const grouped = Object.fromEntries(tiers.map(tier => [tier, [] as string[]]));
	for (const id of [...ranks.keys()].sort()) grouped[ranks.get(id)!].push(id);
	const content = ["// 本文件由 scripts/generateCharacterRank.ts 根据武将文件的 rank 声明生成，请勿手动修改。", "", "window.noname_character_rank = {", ...tiers.map(tier => `\t${tier}: [${grouped[tier].map(id => JSON.stringify(id)).join(", ")}],`), "};", ""].join("\n");
	const current = fs.existsSync(rankFile) ? fs.readFileSync(rankFile, "utf8") : "";
	if (check) {
		if (current !== content) throw new Error("character/rank.js is out of date; run pnpm -F noname generateRank");
		return;
	}
	if (current !== content) fs.writeFileSync(rankFile, content);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	generateCharacterRank(process.argv.includes("--check"));
}
