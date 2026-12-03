import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { execFileSync } from "child_process";
import { createRequire } from "module";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const fontsDir = path.join(root, "public", "fonts");
const charsScPath = path.join(__dirname, ".font-chars-sc.txt");
const charsTcPath = path.join(__dirname, ".font-chars-tc.txt");

const TEXT_EXTS = new Set([
  ".ts",
  ".tsx",
  ".js",
  ".jsx",
  ".json",
  ".css",
  ".md",
  ".html",
  ".txt",
]);

const EXTRA =
  "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ" +
  " .,;:!?@#%&*()[]{}<>/\\-_=+\"'`~^|$" +
  "‘’“”…—–·《》「」『』【】（）￥、。，；：？！—－～";

function walk(dir, chars) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === ".next") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full, chars);
      continue;
    }
    if (!TEXT_EXTS.has(path.extname(entry.name))) continue;
    let text;
    try {
      text = fs.readFileSync(full, "utf8");
    } catch {
      continue;
    }
    for (const ch of text) {
      const code = ch.codePointAt(0);
      if (
        code > 0x2e7f ||
        (code >= 0x20 && code <= 0x7e) ||
        (code >= 0xa0 && code <= 0xff)
      ) {
        chars.add(ch);
      }
    }
  }
}

const chars = new Set();
walk(path.join(root, "src"), chars);
walk(path.join(root, "public"), chars);
for (const ch of EXTRA) chars.add(ch);

const scText = [...chars]
  .sort((a, b) => a.codePointAt(0) - b.codePointAt(0))
  .join("");
fs.writeFileSync(charsScPath, scText, "utf8");

const require = createRequire(import.meta.url);
const { Converter } = require("opencc-js");
const toHk = Converter({ from: "cn", to: "hk" });
const tcText = [...new Set((scText + toHk(scText)).split(""))]
  .sort((a, b) => a.codePointAt(0) - b.codePointAt(0))
  .join("");
fs.writeFileSync(charsTcPath, tcText, "utf8");

console.log(
  `chars SC=${scText.length} TC=${tcText.length} bytesSC=${Buffer.byteLength(scText, "utf8")}`,
);

function subset(inputName, outputName, textFile) {
  const input = path.join(fontsDir, inputName);
  const output = path.join(fontsDir, outputName);
  if (!fs.existsSync(input)) {
    console.warn(`skip missing ${inputName}`);
    return;
  }
  execFileSync(
    "pyftsubset",
    [
      input,
      `--text-file=${textFile}`,
      `--output-file=${output}`,
      "--flavor=woff2",
      "--layout-features=*",
      "--glyph-names",
      "--symbol-cmap",
      "--legacy-cmap",
      "--notdef-glyph",
      "--notdef-outline",
      "--recommended-glyphs",
      "--name-IDs=*",
      "--name-legacy",
      "--name-languages=*",
    ],
    { stdio: "inherit" },
  );
  const before = fs.statSync(input).size;
  const after = fs.statSync(output).size;
  console.log(
    `${inputName} -> ${outputName}: ${(before / 1e6).toFixed(2)}MB -> ${(after / 1e6).toFixed(2)}MB`,
  );
}

subset("simplified.ttf", "simplified.woff2", charsScPath);
subset("noto-serif-tc-regular.otf", "noto-serif-tc-regular.woff2", charsTcPath);
subset("noto-serif-tc-bold.otf", "noto-serif-tc-bold.woff2", charsTcPath);
