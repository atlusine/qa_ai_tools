#!/usr/bin/env node
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const args = Object.fromEntries(
  process.argv.slice(2).reduce((pairs, token, index, all) => {
    if (token.startsWith("--")) pairs.push([token.slice(2), all[index + 1] && !all[index + 1].startsWith("--") ? all[index + 1] : true]);
    return pairs;
  }, []),
);

if (!args.video || (!args.out && !args.info)) {
  console.error("Usage: node video_frames.js --video <file> --out <dir> [--every 4 --from 0 --to <s> --grid 2 | --at 1,2,3] | --info");
  process.exit(1);
}

(async () => {
  const video = path.resolve(args.video);
  const outDir = args.out ? path.resolve(args.out) : null;
  if (outDir) fs.mkdirSync(outDir, { recursive: true });
  const workDir = outDir || fs.mkdtempSync(path.join(require("os").tmpdir(), "frames-"));
  const blank = path.join(workDir, "_blank.html");
  fs.writeFileSync(blank, "<!doctype html><html><body style='margin:0;background:#000'></body></html>");

  const browser = await chromium.launch({ channel: "chrome" }).catch((error) => {
    console.error(`Could not start Google Chrome (${error.message.split("\n")[0]}). Install google-chrome, or extract frames with a full ffmpeg build.`);
    process.exit(2);
  });
  const page = await browser.newPage();
  await page.goto(`file://${blank}`);

  const grid = Number(args.grid || 2);
  const tileWidth = args.at ? 1600 : Math.round(1920 / grid);
  const tileHeight = Math.round((tileWidth * 9) / 16);
  const columns = args.at ? 1 : grid;
  await page.setViewportSize({ width: tileWidth * columns, height: tileHeight * columns });
  await page.setContent(`<body style="margin:0"><video id="v" muted style="display:none"></video><canvas id="c" width="${tileWidth * columns}" height="${tileHeight * columns}"></canvas></body>`);

  const meta = await page.evaluate(async (src) => {
    const v = globalThis.document.getElementById("v");
    v.src = src;
    await new Promise((resolve, reject) => {
      v.onloadedmetadata = resolve;
      v.onerror = () => reject(new Error(`the browser cannot decode this video (error ${v.error && v.error.code})`));
    });
    return { duration: v.duration, width: v.videoWidth, height: v.videoHeight };
  }, `file://${video}`);
  console.log(`duration ${meta.duration.toFixed(1)} s, ${meta.width}x${meta.height}`);
  if (args.info) return browser.close();

  const end = Math.min(Number(args.to) || meta.duration, meta.duration - 0.05);
  const times = args.at
    ? String(args.at).split(",").map(Number)
    : Array.from({ length: Math.floor((end - Number(args.from || 0)) / Number(args.every || 4)) + 1 }, (_, i) => Number(args.from || 0) + i * Number(args.every || 4));
  const perImage = columns * columns;

  for (let i = 0; i < times.length; i += perImage) {
    const batch = times.slice(i, i + perImage);
    await page.evaluate(
      async ({ batch, tileWidth, tileHeight, columns }) => {
        const v = globalThis.document.getElementById("v");
        const c = globalThis.document.getElementById("c");
        const ctx = c.getContext("2d");
        ctx.fillStyle = "#000";
        ctx.fillRect(0, 0, c.width, c.height);
        for (let k = 0; k < batch.length; k++) {
          await new Promise((resolve) => {
            v.onseeked = resolve;
            v.currentTime = batch[k];
          });
          const x = (k % columns) * tileWidth;
          const y = Math.floor(k / columns) * tileHeight;
          ctx.drawImage(v, x, y, tileWidth, tileHeight);
          ctx.fillStyle = "rgba(220,0,0,0.85)";
          ctx.fillRect(x, y, 130, 34);
          ctx.fillStyle = "#fff";
          ctx.font = "bold 26px sans-serif";
          ctx.fillText(`${batch[k].toFixed(1)}s`, x + 6, y + 26);
        }
      },
      { batch, tileWidth, tileHeight, columns },
    );
    const name = `${args.at ? "frame" : "sheet"}_${batch[0].toFixed(1).padStart(6, "0")}.png`;
    await page.screenshot({ path: path.join(outDir, name) });
    console.log(path.join(outDir, name));
  }
  fs.unlinkSync(blank);
  await browser.close();
})().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
