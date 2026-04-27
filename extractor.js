import fs from "fs";

const input = fs.readFileSync("extData.js", "utf8");

if (!fs.existsSync("output")) fs.mkdirSync("output");

// =============================
// 🧠 STATE
// =============================
let index = 0;
const used = new Set();

// =============================
// 🧠 CLEAN STRING
// =============================
function normalize(str) {
  return str
    .replace(/\\r/g, "")
    .replace(/\\n/g, "")
    .replace(/\\"/g, '"')
    .replace(/\\t/g, "")
    .replace(/\\\\/g, "\\")
    .trim();
}

// =============================
// 🧠 EXTRACT JSON BLOCKS (БЕЗ REGEX ЛОВУШЕК)
// =============================
function extractJsonBlocks(text) {
  const results = [];

  let i = 0;

  while (i < text.length) {
    const start = text.indexOf("json:", i);
    if (start === -1) break;

    const braceStart = text.indexOf("{", start);
    if (braceStart === -1) break;

    let depth = 0;
    let end = braceStart;

    for (; end < text.length; end++) {
      const c = text[end];

      if (c === "{") depth++;
      if (c === "}") depth--;

      if (depth === 0) {
        results.push(text.slice(braceStart, end + 1));
        i = end;
        break;
      }
    }

    i++;
  }

  return results;
}

// =============================
// 🧠 NAME FROM FRAMES
// =============================
function getJsonName(obj) {
  try {
    const keys = Object.keys(obj.frames || {});
    if (!keys.length) return `asset_${index}`;

    const first = keys[0]; // archer_deploy1.png

    const name = first
      .replace(/\d+/g, "") // убираем цифры
      .replace(/\.(png|jpg|webp|jpeg)/g, "")
      .replace(/_+$/, "");

    return name || `asset_${index}`;
  } catch {
    return `asset_${index}`;
  }
}

// =============================
// 💾 SAVE JSON
// =============================
function save(obj) {
  const name = getJsonName(obj);

  const file = `output/${name}.json`;

  fs.writeFileSync(file, JSON.stringify(obj, null, 2));

  console.log(`📦 ${name}.json`);
}

// =============================
// 🚀 MAIN
// =============================
console.log("🚀 start");

// 1. вытаскиваем блоки
const blocks = extractJsonBlocks(input);

console.log(`🔍 JSON blocks found: ${blocks.length}`);

// 2. парсим
for (let raw of blocks) {
  raw = normalize(raw);

  if (used.has(raw.slice(0, 200))) continue;
  used.add(raw.slice(0, 200));

  try {
    const obj = JSON.parse(raw);

    save(obj);
    index++;
  } catch {
    // пропускаем битые
  }
}

console.log(`\n🎉 DONE JSON: ${index}`);
