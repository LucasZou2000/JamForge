import { chromium } from "playwright";
import { createServer } from "node:http";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { join } from "node:path";

const output = process.argv[2];
if (!output) throw new Error("Pass a new output directory.");
await mkdir(output);
const inventory = new Map();
for (const name of [
  "index.html",
  "scene.js",
  "node_modules/three/build/three.module.js",
  "node_modules/three/build/three.core.js",
]) {
  inventory.set("/" + name, await readFile(new URL(name, import.meta.url)));
}
const server = createServer((req, res) => {
  const path = req.url === "/" ? "/index.html" : req.url;
  if (!inventory.has(path)) {
    res.writeHead(404).end();
    return;
  }
  res
    .writeHead(200, {
      "Content-Type": path.endsWith(".html") ? "text/html" : "text/javascript",
    })
    .end(inventory.get(path));
});
await new Promise((done) => server.listen(0, "127.0.0.1", done));
let browser;
try {
  browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || undefined,
    args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
  });
  const page = await browser.newPage({
    viewport: { width: 660, height: 430 },
    deviceScaleFactor: 1,
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("http://127.0.0.1:" + server.address().port + "/");
  await page.waitForFunction(
    () => typeof window.compareBeaconPass === "function",
  );
  const results = {};
  for (const pose of ["west", "east", "overview", "channel"]) {
    const { measured, images } = await page.evaluate((pose) => {
      const canvas = document.querySelector("canvas");
      const baseline = window.compareBeaconPass(pose, "objects");
      const measured = { objects: baseline.counts };
      const images = { objects: canvas.toDataURL("image/png") };
      for (const method of ["global", "cells"]) {
        const test = window.compareBeaconPass(pose, method);
        images[method] = canvas.toDataURL("image/png");
        let changed = 0,
          maxChannelDelta = 0,
          maxPixel = null;
        for (let i = 0; i < baseline.bytes.length; i += 4) {
          let delta = 0;
          for (let c = 0; c < 3; c++)
            delta = Math.max(
              delta,
              Math.abs(baseline.bytes[i + c] - test.bytes[i + c]),
            );
          if (delta > 3) changed++;
          if (delta > maxChannelDelta) {
            maxChannelDelta = delta;
            const position = i / 4;
            maxPixel = {
              x: position % canvas.width,
              y: canvas.height - 1 - Math.floor(position / canvas.width),
              baselineRGB: Array.from(baseline.bytes.subarray(i, i + 3)),
              variantRGB: Array.from(test.bytes.subarray(i, i + 3)),
            };
          }
        }
        measured[method] = {
          ...test.counts,
          changedOver3: changed,
          maxChannelDelta,
          maxPixel,
        };
      }
      return { measured, images };
    }, pose);
    for (const [method, url] of Object.entries(images)) {
      const name = pose + "-" + method + ".png";
      const png = Buffer.from(url.split(",")[1], "base64");
      await writeFile(join(output, name), png);
      measured[method].frame = name;
      measured[method].frameSha256 = createHash("sha256")
        .update(png)
        .digest("hex");
      if (method === "cells") await writeFile(join(output, pose + ".png"), png);
    }
    results[pose] = measured;
  }
  const gpu = await page.evaluate(() => {
    const gl = document.querySelector("canvas").getContext("webgl2"),
      dbg = gl.getExtension("WEBGL_debug_renderer_info");
    return dbg
      ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)
      : gl.getParameter(gl.RENDERER);
  });
  const sources = Object.fromEntries(
    [...inventory].map(([name, data]) => [
      name,
      createHash("sha256").update(data).digest("hex"),
    ]),
  );
  const report = {
    browser: browser.version(),
    gpu,
    viewport: [640, 360],
    sourceSha256: sources,
    results,
    errors,
  };
  await writeFile(
    join(output, "report.json"),
    JSON.stringify(report, null, 2) + "\n",
  );
  if (errors.length) throw new Error(errors.join("\n"));
  for (const pose of Object.values(results))
    for (const method of ["global", "cells"]) {
      if (pose[method].changedOver3 > 32)
        throw new Error("Visible variants differ, inspect matched evidence");
    }
  if (
    results.west.cells.triangles >= results.west.global.triangles ||
    results.overview.cells.triangles !== results.overview.global.triangles ||
    results.channel.cells.calls !== 1 ||
    results.overview.cells.calls <= results.overview.global.calls
  )
    throw new Error(
      "Scene does not demonstrate the intended visibility trade-off",
    );
  console.log(JSON.stringify(results));
} finally {
  await browser?.close();
  server.closeAllConnections();
  await new Promise((done) => server.close(done));
}
