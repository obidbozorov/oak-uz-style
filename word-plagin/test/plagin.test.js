// Fayllar bir-biriga mosmi: versiya, yo'llar, brauzer talablari
const test = require("node:test"), assert = require("node:assert"), fs = require("fs"), path = require("path");
const P = path.join(__dirname, ".."), o = (f) => fs.readFileSync(path.join(P, f), "utf8");
const manifest = o("manifest.xml"), versiya = manifest.match(/<Version>([\d.]+)\.0<\/Version>/)[1];
const SAYT = "https://obidbozorov.github.io/oak-uz-style/word-plagin/";

test("fayllar manzilidagi versiya manifest bilan bir xil", () => {
  // Aks holda yangilangandan keyin ham Word eski nusxani ishlatishi mumkin
  for (const f of ["oyna.html", "mendeley.html"]) {
    const a = [...o(f).matchAll(/(?:src|href)="([\w./-]+\.(?:js|css))(\?v=([\d.]+))?"/g)].filter((m) => !/^https?:/.test(m[1]));
    assert.ok(a.length);
    a.forEach((m) => { assert.equal(m[3], versiya, `${f}: ${m[1]}`); assert.ok(fs.existsSync(path.join(P, m[1])), m[1]); });
  }
});

test("manifest ko‘rsatgan fayllar bor, oyna manzili hamma joyda bir xil", () => {
  const a = [...manifest.matchAll(new RegExp(SAYT.replace(/\./g, "\\.") + '([^"]+)', "g"))].map((m) => m[1]);
  assert.ok(a.length > 5);
  a.forEach((f) => assert.ok(fs.existsSync(path.join(P, f)), f));
  assert.match(manifest, /<Runtime resid="Oyna\.Url" lifetime="long"\/>/);
  assert.match(manifest, /<SourceLocation resid="Oyna\.Url"\/>/);
});

test("eski Safari’da (Mac) ochilmaydigan ifoda yo‘q", () => {
  for (const f of fs.readdirSync(P).filter((x) => x.endsWith(".js"))) assert.doesNotMatch(o(f), /\(\?<[!=]/, f);
});
