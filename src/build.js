// Assemble index.html from the template, the programme data and the app script.
const fs = require("fs");
const tpl = fs.readFileSync(__dirname + "/template.html", "utf8");
const data = fs.readFileSync(__dirname + "/data.js", "utf8");
const app = fs.readFileSync(__dirname + "/app.js", "utf8");
for (const [n, c] of [["data.js", data], ["app.js", app]]) {
  if (/<\/script|<!--/i.test(c)) throw new Error(n + " contains a sequence that would break an inline script");
}
const out = tpl.replace("/*DATA*/", () => data).replace("/*APP*/", () => app);
fs.mkdirSync(__dirname + "/..", { recursive: true });
fs.writeFileSync(__dirname + "/../index.html", out);
fs.mkdirSync(__dirname + "/../docs", { recursive: true });
for (const f of ["index.html", "manifest.webmanifest", "icon.svg", "icon-180.png", "icon-512.png", ".nojekyll"]) fs.copyFileSync(__dirname + "/../" + f, __dirname + "/../docs/" + f);
// Extract the scripts back out for a syntax check.
const scripts = [...out.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
fs.writeFileSync("/tmp/page-scripts.js", scripts.join("\n;\n"));
console.log("index.html", out.length, "bytes,", scripts.length, "inline scripts");
