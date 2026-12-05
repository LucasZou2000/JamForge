/** Exercise original locally supplied Three.js HTML entries with the matching runtime. */
import { createHash } from "node:crypto";
import { createServer } from "node:http";
import { readFile, readdir, mkdir, writeFile } from "node:fs/promises";
import { extname, join, resolve, sep } from "node:path";

const [tsv, corpus, destination, ...filter] = process.argv.slice(2);
if (!destination)
  throw new Error(
    "Use: node browser-sweep.mjs Assets.tsv ASSETS NEW_OUTPUT [ID ...]",
  );
const { chromium } = await import(
  process.env.PLAYWRIGHT_MODULE || "playwright"
);
const table = (await readFile(tsv, "utf8"))
  .trimEnd()
  .split(/\r?\n/)
  .map((s) => s.split("\t"));
const columns = table.shift();
const rows = table.map((row) =>
  Object.fromEntries(columns.map((name, i) => [name, row[i]])),
);
const shared = join(
  corpus,
  "JamForge-ThreeJS-Material-Pack",
  "共享依赖",
  "three-r186",
);
const sources = new Map();
for (const row of rows.filter(
  (r) => r.local_dir && (!filter.length || filter.includes(r.id)),
)) {
  const source = resolve(corpus, row.local_dir, "source");
  const entries = await readdir(join(source, "examples")).catch(() => []);
  const pages = entries.filter((name) => name.endsWith(".html")).sort();
  if (pages.length) sources.set(row.id, { source, pages });
}
await mkdir(destination);
const mime = {
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".html": "text/html",
  ".css": "text/css",
  ".json": "application/json",
  ".wasm": "application/wasm",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".glb": "model/gltf-binary",
  ".gltf": "model/gltf+json",
};
const sha = (b) => createHash("sha256").update(b).digest("hex");
const server = createServer(async (request, res) => {
  const segments = new URL(request.url, "http://localhost").pathname
    .split("/")
    .slice(1);
  const id = segments.shift();
  const candidate = sources.get(id);
  if (
    !candidate ||
    segments.some((s) => /[\\/]/.test(decodeURIComponent(s)) || s === "..")
  ) {
    res.writeHead(404).end();
    return;
  }
  const relative = segments.map(decodeURIComponent).join("/");
  const allowShared =
    relative.startsWith("build/") ||
    relative.startsWith("examples/jsm/") ||
    relative === "examples/main.css";
  for (const dir of allowShared
    ? [candidate.source, shared]
    : [candidate.source]) {
    const name = resolve(dir, relative);
    if (!name.startsWith(dir + sep)) continue;
    const data = await readFile(name).catch(() => null);
    if (data) {
      res
        .writeHead(200, {
          "Content-Type": mime[extname(name)] || "application/octet-stream",
        })
        .end(data);
      return;
    }
  }
  res.writeHead(404).end();
});
await new Promise((done) => server.listen(0, "127.0.0.1", done));
const origin = "http://127.0.0.1:" + server.address().port;
const extraGpu = process.env.SWEEP_WEBGPU === "1" ? ["--enable-unsafe-webgpu", "--use-webgpu-adapter=swiftshader"] : [];
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader", ...extraGpu],
});
const setting = {
  browser: browser.version(),
  host: process.env.HOST_MODEL || undefined,
  platform: process.platform,
  arch: process.arch,
  rendering: "ANGLE SwiftShader requested",
  extraGpuFlags: extraGpu,
  canvasDiagnostic: process.env.SWEEP_CANVAS === "1",
  viewport: [480, 300],
  dpr: 1,
  sampleWindowMs: 1800,
};
const results = [];
try {
  for (const [id, { source, pages }] of sources) {
    for (const filename of pages) {
      const page = await browser.newPage({
        viewport: { width: 480, height: 300 },
        deviceScaleFactor: 1,
        serviceWorkers: "block",
      });
      const errors = new Set(),
        missing = new Set(),
        external = new Set();
      page.on("pageerror", (e) => errors.add(e.message.slice(0, 350)));
      page.on("response", (response) => {
        if (response.status() >= 400)
          missing.add(new URL(response.url()).pathname);
      });
      await page.route("**/*", (route) => {
        const u = new URL(route.request().url());
        if (["data:", "blob:"].includes(u.protocol) || u.origin === origin)
          return route.continue();
        external.add(u.origin + u.pathname);
        return route.abort();
      });
      await page.addInitScript(() => {
        window.__sweep = { gl: 0, gpu: 0 };
        function count(proto, names, kind) {
          if (!proto) return;
          for (const name of names) {
            const original = proto[name];
            if (!original) continue;
            proto[name] = function (...args) {
              window.__sweep[kind]++;
              return original.apply(this, args);
            };
          }
        }
        count(
          window.WebGLRenderingContext?.prototype,
          ["drawArrays", "drawElements"],
          "gl",
        );
        count(
          window.WebGL2RenderingContext?.prototype,
          [
            "drawArrays",
            "drawElements",
            "drawArraysInstanced",
            "drawElementsInstanced",
          ],
          "gl",
        );
        const gl2 = window.WebGL2RenderingContext?.prototype;
        if (gl2) {
          const getExtension = gl2.getExtension;
          const seen = new WeakSet();
          gl2.getExtension = function (name) {
            const ext = getExtension.call(this, name);
            if (ext && name === "WEBGL_multi_draw" && !seen.has(ext)) {
              const methods = Object.getOwnPropertyNames(Object.getPrototypeOf(ext)).filter(
                (method) => method.startsWith("multiDraw") && method.endsWith("WEBGL"));
              count(ext, methods, "gl");
              seen.add(ext);
            }
            return ext;
          };
        }
        count(window.GPUQueue?.prototype, ["submit"], "gpu");
      });
      const obs = {
        id,
        filename,
        sha256: sha(await readFile(join(source, "examples", filename))),
      };
      try {
        await page.goto(origin + "/" + id + "/examples/" + filename, {
          waitUntil: "domcontentloaded",
          timeout: 35000,
        });
        if (setting.canvasDiagnostic) {
          // Isolate the original canvas from controls that obscure the small desktop viewport.
          await page.addStyleTag({content: "body > :not(canvas) {visibility:hidden!important} canvas {position:fixed!important;inset:0!important;z-index:2147483647!important}"});
          await page.mouse.move(45, 80);
          await page.mouse.move(375, 190, {steps: 16});
        }
        await page.waitForTimeout(setting.sampleWindowMs);
        Object.assign(
          obs,
          await page.evaluate(() => ({
            calls: window.__sweep,
            canvases: [...document.querySelectorAll("canvas")].map((c) => [
              c.width,
              c.height,
            ]),
            cssObjects: document.querySelectorAll(".element").length,
          })),
        );
        const image = await page.screenshot({ timeout: 35000 });
        obs.frameSha256 = sha(image);
        await writeFile(
          join(
            destination,
            id + "-" + filename.replace(/\.html$/, "") + ".png",
          ),
          image,
        );
      } catch (e) {
        errors.add(e.message.split("\n")[0]);
      }
      obs.errors = [...errors];
      obs.missing = [...missing];
      obs.external = [...external];
      results.push(obs);
      await writeFile(
        join(destination, "runs.json"),
        JSON.stringify({ setting, results }, null, 2) + "\n",
      );
      console.log(
        id,
        filename,
        JSON.stringify(obs.calls),
        obs.errors.length,
        obs.missing.length,
        obs.external.length,
      );
      await page.close();
    }
  }
} finally {
  await browser.close();
  server.closeAllConnections();
  await new Promise((resolve) => server.close(resolve));
}
