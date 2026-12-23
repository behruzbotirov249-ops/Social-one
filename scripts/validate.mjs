import { readFileSync, existsSync } from "node:fs";
import assert from "node:assert/strict";

const requiredFiles = ["index.html", "README.md", "docs/ARCHITECTURE.md", "docs/ROADMAP.md"];
for (const file of requiredFiles) assert.ok(existsSync(file), `Missing required file: ${file}`);

const html = readFileSync("index.html", "utf8");
const checks = [
  ["HTML document", /<!doctype html>/i],
  ["Responsive viewport", /name="viewport"/i],
  ["Uzbek localization", /uz:/],
  ["English localization", /en:/],
  ["Russian localization", /ru:/],
  ["Telegram connector placeholder", /Telegram/],
  ["Instagram connector placeholder", /Instagram/],
  ["YouTube connector placeholder", /YouTube/],
  ["TikTok connector placeholder", /TikTok/],
  ["Threads connector placeholder", /Threads/],
  ["Local draft storage", /social-one-drafts/],
  ["No provider password collection", /OAuth setup is not configured yet/]
];
for (const [name, pattern] of checks) assert.match(html, pattern, name);
console.log(`Social One static validation passed: ${requiredFiles.length} required files and ${checks.length} content checks.`);
