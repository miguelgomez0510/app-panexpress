import fs from "node:fs";
import path from "node:path";

import XLSX from "xlsx";

const rootDir = process.cwd();
const sourceCandidates = ["recetas", "Recetas"].map((folder) =>
  path.join(rootDir, "public", folder),
);
const sourceDir = sourceCandidates.find((candidate) => fs.existsSync(candidate));

if (!sourceDir) {
  throw new Error("No Excel source folder found in public/recetas or public/Recetas.");
}

const priceRules = {
  standard: { publicPrice: 400, storePrice: 300 },
  bar: { publicPrice: 3000, storePrice: 2000 },
};

const canonicalOverrides = {
  queso: {
    name: "Pan Queso",
    category: "Panaderia",
    notes:
      "Nombre recuperado desde la hoja 'Pan queso'; la celda de receta venia como 'Queso'. Revisar denominacion final.",
  },
  "pan croazan": {
    name: "Pan Croazan",
    category: "Panaderia",
    notes:
      "Ortografia tomada del Excel. Revisar si el nombre comercial final debe ser 'Croissant' o similar.",
  },
  "torta casera": {
    name: "Torta Casera",
    category: "Tortas",
    unit: "gramo",
    notes:
      "Se clasifica como producto estandar por falta de regla especifica. Revisar precio final por gramo o por porcion.",
  },
};

function normalizeText(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeKey(value) {
  return normalizeText(value)
    .replace(/[()]/g, " ")
    .replace(/\s+/g, " ")
    .toLowerCase();
}

function toTitleCase(value) {
  return normalizeText(value)
    .toLowerCase()
    .split(" ")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function slugify(value) {
  return normalizeKey(value).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function isBarProduct(normalizedName, sheetName) {
  const combined = `${normalizedName} ${normalizeKey(sheetName)}`;
  return combined.includes("barra");
}

function inferCategory(normalizedName, sheetName) {
  if (isBarProduct(normalizedName, sheetName)) return "Barras";
  if (normalizedName.includes("torta")) return "Tortas";
  if (normalizedName.includes("rosquilla")) return "Rosquillas";
  return "Panaderia";
}

function inferUnit(normalizedName) {
  if (normalizedName.includes("torta")) return "gramo";
  return "unidad";
}

function extractRecipeName(sheet) {
  const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: null }).slice(0, 40);
  for (const row of rows) {
    for (let index = 0; index < row.length - 1; index += 1) {
      const cell = row[index];
      if (typeof cell === "string" && normalizeKey(cell).startsWith("receta")) {
        const candidate = row[index + 1];
        if (candidate) {
          return normalizeText(candidate);
        }
      }
    }
  }
  return null;
}

const extractedEntries = [];

for (const file of fs.readdirSync(sourceDir).filter((name) => name.endsWith(".xlsx"))) {
  const workbook = XLSX.readFile(path.join(sourceDir, file));
  for (const sheetName of workbook.SheetNames) {
    if (sheetName.toUpperCase().includes("AYUDA") || sheetName.toUpperCase().includes("LISTADO")) {
      continue;
    }

    const recipeName = extractRecipeName(workbook.Sheets[sheetName]) ?? normalizeText(sheetName);
    const normalizedName = normalizeKey(recipeName);

    if (!normalizedName) continue;

    extractedEntries.push({
      file,
      sheetName: normalizeText(sheetName),
      recipeName,
      normalizedName,
    });
  }
}

const groupedEntries = new Map();

for (const entry of extractedEntries) {
  if (!groupedEntries.has(entry.normalizedName)) {
    groupedEntries.set(entry.normalizedName, []);
  }
  groupedEntries.get(entry.normalizedName).push(entry);
}

const products = [...groupedEntries.entries()]
  .map(([normalizedName, entries]) => {
    const firstEntry = entries[0];
    const override = canonicalOverrides[normalizedName];
    const category = override?.category ?? inferCategory(normalizedName, firstEntry.sheetName);
    const unit = override?.unit ?? inferUnit(normalizedName);
    const barProduct = isBarProduct(normalizedName, firstEntry.sheetName);
    const prices = barProduct ? priceRules.bar : priceRules.standard;
    const name =
      override?.name ??
      (normalizedName === "queso" && firstEntry.sheetName.toLowerCase().includes("queso")
        ? "Pan Queso"
        : toTitleCase(firstEntry.recipeName));

    return {
      id: `prd-${slugify(name)}`,
      code: slugify(name).toUpperCase().replace(/-/g, "_"),
      name,
      category,
      unit,
      publicPrice: prices.publicPrice,
      storePrice: prices.storePrice,
      isActive: true,
      notes:
        override?.notes ??
        (!barProduct && !["Panaderia", "Rosquillas", "Tortas"].includes(category)
          ? "Clasificado como estandar por falta de certeza. Revisar manualmente."
          : null),
      sourceFiles: [...new Set(entries.map((entry) => entry.file))],
      sourceSheets: [...new Set(entries.map((entry) => entry.sheetName))],
      isBarProduct: barProduct,
    };
  })
  .sort((left, right) => left.name.localeCompare(right.name, "es"));

const manualReviewProducts = products
  .filter((product) => product.notes)
  .map((product) => product.name);

const output = `/* eslint-disable */\nexport const productSourceFiles = ${JSON.stringify(
  [...new Set(extractedEntries.map((entry) => entry.file))],
  null,
  2,
)} as const;\n\nexport const barProductNames = ${JSON.stringify(
  products.filter((product) => product.isBarProduct).map((product) => product.name),
  null,
  2,
)} as const;\n\nexport const manualReviewProductNames = ${JSON.stringify(
  manualReviewProducts,
  null,
  2,
)} as const;\n\nexport const initialProductCatalog = ${JSON.stringify(products, null, 2)} as const;\n`;

const outputFile = path.join(rootDir, "src", "lib", "product-catalog.generated.ts");
fs.writeFileSync(outputFile, output, "utf8");

console.log(`Generated ${products.length} unique products from ${sourceDir}`);
console.log(`Output: ${outputFile}`);
