import { readFileSync } from "fs";

const html = readFileSync(`${import.meta.dir}/index.html`);
const appTs = readFileSync(`${import.meta.dir}/app.ts`, "utf8");
const transpiler = new Bun.Transpiler({ loader: "ts" });
const appJs = transpiler.transformSync(appTs);

Bun.serve({
  port: 5173,
  fetch(req) {
    const url = new URL(req.url);

    if (url.pathname === "/" || url.pathname === "/index.html") {
      return new Response(html, { headers: { "Content-Type": "text/html" } });
    }

    if (url.pathname === "/app.js") {
      return new Response(appJs, { headers: { "Content-Type": "application/javascript" } });
    }

    if (url.pathname.startsWith("/auth")) {
      const backendUrl = `http://localhost:3000${url.pathname}`;
      return fetch(backendUrl, {
        method: req.method,
        headers: req.headers,
        body: req.method !== "GET" ? req.body : undefined,
      });
    }

    return new Response("Not found", { status: 404 });
  },
});

console.log("Frontend running at http://localhost:5173");
