// Oyna tarjimalari: kod va sahifadagi har bir matn lug'atda bormi, o'rinlari va tugma nomlari mosmi
const test = require("node:test"), assert = require("node:assert"), fs = require("node:fs"), path = require("node:path");
const L = require("../lugat.js"), _ = require("../til.js"), ILDIZ = path.join(__dirname, "..");
const oqi = (f) => fs.readFileSync(path.join(ILDIZ, f), "utf8"), bor = new Map(L.map((x) => [x[0], x]));
const orinlar = (s) => (s.match(/\{\d+\}/g) || []).sort().join();

/** _`...${ifoda}...` -> "...{0}..." ; ifoda ichida yana shablon bo'lishi mumkin */
function shablonlar(s) {
  const r = [];
  /** i: ochuvchi ` dan keyingi joy. {kalit, oxiri} */
  const ol = (i) => {
    let k = "", n = 0;
    for (;;) {
      if (s[i] === "\\") { k += s[i + 1] === "n" ? "\n" : s[i + 1]; i += 2; }
      else if (s[i] === "`") return { kalit: k, oxiri: i + 1 };
      else if (s[i] === "$" && s[i + 1] === "{") {
        let c = 1;
        for (i += 2; c; ) { if (s[i] === "`") { i = ol(i + 1).oxiri; continue; } if (s[i] === "{") c += 1; if (s[i] === "}") c -= 1; i += 1; }
        k += `{${n++}}`;
      } else k += s[i++];
    }
  };
  for (const m of s.matchAll(/(?<![\w$])_`/g)) r.push(ol(m.index + 2).kalit);
  return r;
}
const FAYLLAR = fs.readdirSync(ILDIZ).filter((f) => f.endsWith(".js") && !["til.js", "lugat.js"].includes(f));
const kod = FAYLLAR.flatMap((f) => {
  const s = oqi(f);
  return [...shablonlar(s), ...[...s.matchAll(/(?<![\w$])_(?:\.n)?\("((?:[^"\\]|\\.)*)"/g)].map((m) => JSON.parse(`"${m[1]}"`))];
}).concat(Object.values(require("../titul.js").MAYDONLAR));
// Nomlar va hujjatga yoziladigan namunalar tarjima qilinmaydi
const ATAYLAB = ["Русский", "English", "PhD", "DSc", "(1.1-rasmga qarang)", "1.1-rasm", "((1.1)-formulaga qarang)", "(1.1-formulaga qarang)",
  "Add custom style", "Cite → Styles → +", "citeproc-js", "Til / Язык / Language", "Özbekça"];
const sahifa = ["oyna.html", "mendeley.html"].flatMap((f) => {
  const s = oqi(f).replace(/^[\s\S]*<body>/, "").replace(/<(script|noscript)[\s\S]*?<\/\1>/g, "");
  return [...s.matchAll(/>([^<]+)</g), ...s.matchAll(/(?:placeholder|aria-label)="([^"]+)"/g)].map((m) => m[1].replace(/\s+/g, " ").trim());
}).filter((t) => /\p{L}{2}/u.test(t) && !ATAYLAB.includes(t));

test("har bir matnning tarjimasi bor, ortiqchasi yo‘q", () => {
  assert.ok(kod.length > 200);
  const kerak = new Set([...kod, ...sahifa]);
  assert.deepEqual([...kerak].filter((k) => !bor.has(k)), []);
  assert.deepEqual([...bor.keys()].filter((k) => !kerak.has(k)), []);
  assert.equal(bor.size, L.length);
});

test("tarjimalar to‘liq: uch ustun, o‘sha qiymatlar, o‘z alifbosi", () => {
  for (const [uz, ru, en, ...q] of L) {
    assert.ok(ru && en && !q.length, uz);
    assert.equal(orinlar(ru), orinlar(uz), uz); assert.equal(orinlar(en), orinlar(uz), uz);
    assert.ok(!/[а-яё]/i.test(en.replace("С.", "").replace("Б.", "")), en);
    assert.ok(/[а-яё]/i.test(ru) || [".", "(Frank Bennett)."].includes(ru), ru);
  }
});

test("xabarda aytilgan tugma nomi shu tildagi tugma nomi bilan bir xil", () => {
  let soni = 0;
  for (const [uz, ru, en] of L) for (const m of uz.matchAll(/“([^”]+)”/g)) {
    const k = bor.get(m[1]);
    if (!k || m[1] === "Qidirish") continue; // bu Word'ning o'z oynasi
    soni += 1;
    assert.ok(ru.includes(`“${k[1]}”`), ru); assert.ok(en.includes(`“${k[2]}”`), en);
  }
  assert.ok(soni >= 10);
});

test("til almashadi, odatiysi o‘zbekcha", () => {
  const Q = require("../qoidalar.js"), P = (text) => ({ text, builtIn: "Heading1", align: "Centered", font: "", size: 0 });
  assert.equal(_("Ko‘rsatish"), "Ko‘rsatish"); // til qo'yilmaguncha manbadagidek
  const m = () => Q.tekshir([P("I BOB. A")], {}, null).map((x) => x.matn);
  assert.equal(_.til(), "uz"); assert.ok(m().includes("1 ta bob topildi, PhD uchun kamida 3 ta kerak"));
  try {
    _.qoy("ru"); assert.ok(m().includes("найдено глав: 1, для PhD нужно не менее 3")); assert.ok(m().includes("заголовок “KIRISH” не найден"));
    _.qoy("en"); assert.equal(_`${5} ta abzasda ${_("xatboshi 1,27 sm emas")}`, "first-line indent is not 1.27 cm, paragraphs: 5");
    assert.equal(_("notanish matn: 1"), _.yangiAlifbo("notanish matn: 1")); assert.equal(_(undefined), undefined);
    _.qoy("de"); assert.equal(_.til(), "uz");
    assert.equal(_("Ko‘rsatish"), "Körsatiş"); assert.ok(m().includes("1 ta bob topildi, PhD uçun kamida 3 ta kerak"));
  } finally { _.qoy("uz"); }
});

test("yangi alifbo: eski harf qolmaydi, hujjat sarlavhalari va inglizcha nomlar o‘zgarmaydi", () => {
  const y = _.yangiAlifbo;
  assert.equal(y("O‘ng, CHAP, G‘oya, ma’lumot, Shakli"), "Öng, ÇAP, Ğoya, ma’lumot, Şakli");
  assert.ok(y([...bor.keys()].find((k) => k.includes("Track Changes"))).includes("Track Changes"));
  const qolgan = [...bor.keys()].map((k) => y(k).replace(/FOYDALANILGAN ADABIYOTLAR RO‘YXATI|E’LON QILINGAN ILMIY ISHLAR RO‘YXATI|“Kalit so‘zlar”|KIRISH|Track Changes/g, "")).filter((k) => /[og]‘|sh|ch/i.test(k));
  assert.deepEqual(qolgan, []);
});
