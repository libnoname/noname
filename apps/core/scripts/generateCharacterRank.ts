import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const characterRoot = path.join(import.meta.dirname, "..", "character");
const rankFile = path.join(characterRoot, "rank.js");
const tiers = ["s", "ap", "a", "am", "bp", "b", "bm", "c", "d"];
const rarityTiers = ["legend", "epic", "rare", "junk"] as const;
type RarityTier = (typeof rarityTiers)[number];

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

const rarityExceptions: Record<string, RarityTier> = {
	std_pengyang: "legend",
	diy_liaohua: "legend",
	diy_zhujun: "legend",
	diy_zhangfei: "legend",
	dc_sb_lunxun: "epic",
};

function readDeclaredString(file: string, name: string) {
	const source = fs.readFileSync(file, "utf8");
	const sourceFile = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
	for (const statement of sourceFile.statements) {
		if (!ts.isVariableStatement(statement) || !statement.modifiers?.some(modifier => modifier.kind === ts.SyntaxKind.ExportKeyword)) continue;
		for (const declaration of statement.declarationList.declarations) {
			if (!ts.isIdentifier(declaration.name) || declaration.name.text !== name) continue;
			if (!declaration.initializer || !ts.isStringLiteral(declaration.initializer)) throw new Error(`${name} declaration in ${file} must be a string literal`);
			return declaration.initializer.text;
		}
	}
	return undefined;
}

export function generateCharacterRank(check = false) {
	const ranks = new Map<string, (typeof tiers)[number]>();
	const rarities = new Map<string, RarityTier>();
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
			const rank = readDeclaredString(file, "rank");
			if (rank) {
				if (!tiers.includes(rank)) throw new Error(`Unknown rank "${rank}" in ${file}`);
				ranks.set(id, rank as (typeof tiers)[number]);
			}
			const rarity = readDeclaredString(file, "rarity");
			if (rarity) {
				if (!rarityTiers.includes(rarity as RarityTier)) throw new Error(`Unknown rarity "${rarity}" in ${file}`);
				rarities.set(id, rarity as RarityTier);
			}
		}
	}
	for (const [id, rank] of Object.entries(rankExceptions)) {
		if (ranks.has(id)) throw new Error(`Rank exception ${id} also has a character declaration`);
		ranks.set(id, rank);
	}
	for (const [id, rarity] of Object.entries(rarityExceptions)) {
		if (rarities.has(id)) throw new Error(`Rarity exception ${id} also has a character declaration`);
		rarities.set(id, rarity);
	}
	const grouped = Object.fromEntries(tiers.map(tier => [tier, [] as string[]]));
	for (const id of [...ranks.keys()].sort()) grouped[ranks.get(id)!].push(id);
	const groupedRarity = Object.fromEntries(rarityTiers.map(tier => [tier, [] as string[]]));
	for (const id of [...rarities.keys()].sort()) groupedRarity[rarities.get(id)!].push(id);
	const content = ["// 本文件由 scripts/generateCharacterRank.ts 根据武将文件的 rank 与 rarity 声明生成，请勿手动修改。", "", "window.noname_character_rank = {", ...tiers.map(tier => `\t${tier}: [${grouped[tier].map(id => JSON.stringify(id)).join(", ")}],`), "\trarity: {", ...rarityTiers.map(tier => `\t\t${tier}: [${groupedRarity[tier].map(id => JSON.stringify(id)).join(", ")}],`), "\t},", "};", ""].join("\n");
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
