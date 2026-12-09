#!/usr/bin/env node
const fs = require("fs");

const file = process.argv[2];
if (!file) {
  console.error('Usage: node summarize_recording.js "<recording.json>"');
  process.exit(1);
}

const recording = JSON.parse(fs.readFileSync(file, "utf8"));
const ULID = /[0-9A-HJKMNP-TV-Z]{26}/i;
const CONTAINER = /^(body|app-root|app-[a-z-]+|main|div[.:\s>]|div$|section|nav|app-header > nav|tbody > tr(:nth-of-type\(\d+\))?$|tr:nth|td[.:]|tbody > tr:nth-of-type\(\d+\) > td)/;
const ACTION_TEST_ID = /(add-to|submit|proceed|increase|decrease|^nav-|register|search|sort|category-|brand-|pagination|remove|checkout|reset)/;
const TEXT_TEST_ID = /(name|title|price|description|total|error|message|caption|label|badge|heading|spec|alert|no-results|out-of-stock)/;
const INPUT_TEST_ID = /(^email$|^password$|quantity$|first-name|last-name|address|city|state|country|postcode|phone|search-query)/;

function pick(step, prefix) {
  for (const group of step.selectors || []) {
    for (const selector of group) if (selector.startsWith(prefix)) return selector.slice(prefix.length);
  }
  return null;
}

function test_id(step) {
  for (const group of step.selectors || []) {
    for (const selector of group) {
      const match = selector.match(/\[data-test=['"]([^'"]+)['"]\]/);
      if (match) return match[1];
    }
  }
  return null;
}

function first_css(step) {
  const group = (step.selectors || []).find((g) => !/^(aria|xpath|pierce|text)\//.test(g[0]));
  return group ? group[0] : null;
}

function describe(step) {
  const aria = pick(step, "aria/");
  const text = pick(step, "text/");
  const testId = test_id(step);
  const css = first_css(step);
  const isImage = /(\simg$|\bimg\b|svg|#Layer|role="image"|role=\\"image\\"|graphics-symbol)/.test(JSON.stringify(step.selectors || []));
  const target = testId ? `[data-test=${testId}]` : aria ? `aria "${aria}"` : css || "(page)";
  return { aria, text, testId, css, isImage, target };
}

function classify(step, info) {
  if (step.type === "setViewport") return ["SETUP", `viewport ${step.width}x${step.height}`];
  if (step.type === "navigate") return ["NAVIGATE", step.url];
  if (step.type === "change") {
    const isPassword = /password/i.test(JSON.stringify(step.selectors));
    return ["INPUT", `${info.target} = ${isPassword ? "•••••• (password, never copy)" : JSON.stringify(step.value)}`];
  }
  if (step.type === "keyDown" || step.type === "keyUp") return ["KEY", `${step.type} ${step.key}`];
  if (step.type !== "click" && step.type !== "doubleClick") return ["OTHER", step.type];

  const testId = info.testId || "";
  const navigationEvent = (step.assertedEvents || []).some((event) => event.type === "navigation");
  const controlRole = info.aria && /role="(button|link|checkbox|tab|combobox|radio)"/.test(info.aria);
  const times = step.type === "doubleClick" ? " x2" : "";
  if (info.isImage && /product-[0-9A-Z]{26}|card/i.test(JSON.stringify(step.selectors)) && step.type === "click") return ["NAVIGATE-BY-CARD", info.target];
  if (info.isImage && (controlRole || (testId && ACTION_TEST_ID.test(testId)))) return [`ACTION${times}`, `${info.target} (icon inside a control)`];
  if (info.isImage && navigationEvent) return ["IMAGE+NAVIGATION", `${info.target}: assert image displayed, then open the page directly`];
  if (info.isImage) return ["IMAGE", `${info.target}: assert image loaded (do not click)`];
  if (testId && TEXT_TEST_ID.test(testId)) return ["SELECT-TEXT", `${info.target}${info.text ? ` "${info.text}"` : ""}`];
  if (testId && INPUT_TEST_ID.test(testId)) return ["FOCUS", `${info.target} (click into a field; the value is in the next INPUT)`];
  if (testId && ACTION_TEST_ID.test(testId)) return [`ACTION${times}`, info.target];
  if (/slider/i.test(`${info.aria || ""} ${info.css || ""}`)) return ["DRAG", `${info.aria ? `aria "${info.aria.trim()}"` : info.target}: slider handle; the value is in the video after this step (a NOISE click right after is where the drag ended)`];
  if (controlRole) return [`ACTION${times}`, `aria ${info.aria}`];
  if (info.aria) return ["SELECT-TEXT", `aria "${info.aria.trim()}"${info.css ? ` (${info.css})` : ""}`];
  if (info.css && CONTAINER.test(info.css)) return ["NOISE", `${info.css} (click on empty area: select/deselect, check the video)`];
  return ["CHECK-VIDEO", info.target];
}

const rows = [];
for (const [index, step] of recording.steps.entries()) {
  const info = describe(step);
  const [kind, detail] = classify(step, info);
  const last = rows[rows.length - 1];
  if (last && last.kind === kind && last.detail === detail && kind !== "INPUT") {
    last.count += 1;
    last.last = index + 1;
    continue;
  }
  rows.push({ first: index + 1, last: index + 1, count: 1, kind, detail, step });
}

const warnings = [];
const inputs = recording.steps.filter((s) => s.type === "change");
const emails = inputs.filter((s) => /email/i.test(JSON.stringify(s.selectors))).map((s) => s.value);
const passwordChanges = inputs.filter((s) => /password/i.test(JSON.stringify(s.selectors)));
const loginClicks = recording.steps.filter((s) => /login-submit/.test(JSON.stringify(s.selectors || [])) && s.type === "click").length;
if (emails.length) warnings.push(`Login with ${[...new Set(emails)].join(", ")}: if this is a shared demo account, never automate a wrong-password attempt with it (lockout).`);
if (passwordChanges.length > 1 || loginClicks > 1) warnings.push(`${passwordChanges.length} password entries and ${loginClicks} login clicks: repeated attempts. Treat as a negative-login flow; exclude it or rebuild it with a non-existent account.`);
if (recording.steps.some((s) => /login-error/.test(JSON.stringify(s.selectors || [])))) warnings.push("A login error was selected: the recorded login failed.");
const ids = new Set(JSON.stringify(recording).match(new RegExp(ULID.source, "gi")) || []);
if (ids.size) warnings.push(`${ids.size} generated ids in selectors/URLs (e.g. ${[...ids][0]}): they change on data reset. Reach those elements by name or label instead.`);

console.log(`# ${recording.title || "Recording"}: ${recording.steps.length} raw steps → ${rows.length} rows\n`);
console.log("| # | Raw steps | Kind | Target / detail |");
console.log("| --- | --- | --- | --- |");
rows.forEach((row, i) => {
  const span = row.first === row.last ? `${row.first}` : `${row.first}–${row.last} (×${row.count})`;
  console.log(`| ${i + 1} | ${span} | ${row.kind} | ${row.detail.replace(/\|/g, "\\|")} |`);
});
console.log("\nKinds: NAVIGATE / NAVIGATE-BY-CARD = how the user moves; ACTION = a step; INPUT = typed value;");
console.log("FOCUS = click into a field; SELECT-TEXT = selected text, becomes an assertion; IMAGE = assert the image loaded, do not click;");
console.log("NOISE = click on empty space (selecting or deselecting text): confirm what was selected in the video;");
console.log("DRAG = slider handle moved: read the new value in the video, replay it with the keyboard;");
console.log("CHECK-VIDEO = unclear, decide from the video.");
if (warnings.length) {
  console.log("\n## Warnings\n");
  warnings.forEach((warning) => console.log(`- ⚠ ${warning}`));
}
