const test = require("node:test"), assert = require("node:assert"), fs = require("fs"), path = require("path");
const M = require("../manbalar.js"), CSL = require("../vendor/citeproc.js");
const Q = require("../qoidalar.js");
const o = (f) => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
const lokal = Object.fromEntries(["en-US", "en-GB", "ru-RU"].map((l) => [l, o(`vendor/locales-${l}.xml`)]));
const stil = (s) => ({ stil: o("../" + s), lokal });
const D = [
  { id: "a", type: "journal", title: "Raqamli iqtisodiyotni rivojlantirish masalalari.", authors: [{ first_name: "Akmal", last_name: "Karimov" }], source: "Iqtisodiyot", year: 2022, issue: "3", pages: "25-31", identifiers: { doi: "https://doi.org/10.1/x" } },
  { id: "b", type: "journal", title: "Цифровая экономика", authors: [{ first_name: "Иван", last_name: "Иванов" }], source: "Вопросы экономики", year: 2018, issue: "4", pages: "5-9" },
  { id: "c", type: "journal", title: "The economics of data", authors: [{ first_name: "John", last_name: "Smith" }], source: "Nature", year: 2020, volume: "7", issue: "2", pages: "pp. 12-15" },
  { id: "d", type: "thesis", title: "Bank tizimi tahlili", authors: [{ first_name: "B", last_name: "Rahimov" }], institution: "TDIU", city: "Toshkent", year: 2019, pages: "240", genre: "PhD dissertatsiyasi" },
  { id: "e", type: "book", title: "Menejment", authors: [{ last_name: "Jahon banki" }], edition: "2-nashr", publisher: "Fan", year: 2017 },
  { id: "f", type: "web_page", title: "Statistika", websites: ["https://stat.uz"], accessed: "2025-02-01", year: 2024 },
];
const Y = Object.fromEntries(D.map((d) => [d.id, M.cslga(d)]));

test("ko‘p tilli stil: har bir manba o‘z tilida", () => {
  const r = M.tuz(CSL, stil("OAKUZ-koptilli.csl"), Y, [[{ id: "a", bet: "25–26-b." }], [{ id: "c" }, { id: "b" }], [{ id: "a" }], [{ id: "d" }, { id: "e" }, { id: "f" }]]);
  assert.deepEqual(r.havolalar, ["[1; 25–26-b.]", "[2; 3]", "[1]", "[4–6]"]);
  assert.deepEqual(r.royxat, [
    "1. Karimov A. Raqamli iqtisodiyotni rivojlantirish masalalari // Iqtisodiyot. – 2022. – № 3. – B.25–31. DOI: 10.1/x.",
    "2. Smith J. The economics of data // Nature. – 2020. – No. 7 (2). – P.12–15.",
    "3. Иванов И. Цифровая экономика // Вопросы экономики. – 2018. – № 4. – С.5–9.",
    "4. Rahimov B. Bank tizimi tahlili: PhD dissertatsiyasi. – Toshkent: TDIU, 2019. – 240 b.",
    "5. Jahon banki. Menejment. 2-nashr. – Fan, 2017.",
    "6. Statistika. 2024. [Elektron manba]: https://stat.uz (Murojaat vaqti: 01.02.2025).",
  ]);
  r.havolalar.forEach((h) => assert.equal(Q.havola(h.slice(1, -1)).buzuq, false));
});

test("alifbo va kirill stillari ham ishlaydi", () => {
  assert.deepEqual(M.tuz(CSL, stil("OAKUZ-alifbo.csl"), Y, [[{ id: "d", bet: "5" }], [{ id: "a" }]]).havolalar, ["[2; 5-b.]", "[1]"]);
  assert.deepEqual(M.tuz(CSL, stil("OAKUZ-kirill.csl"), Y, [[{ id: "a", bet: "25-26" }]]).havolalar, ["[1; 25–26-б.]"]);
  assert.deepEqual(M.tuz(CSL, stil("OAKUZ.csl"), Y, []), { havolalar: [], royxat: [] });
});

test("til", () => {
  for (const [l, t, k] of [["", "Banklar faoliyati va risklar", "uz"], ["", "O‘zbekiston banklari", "uz"], ["", "Банк тизимини ривожлантириш учун", "uz"],
    ["", "Ўзбекистон", "uz"], ["", "Банковское дело", "ru"], ["", "Banking in Asia", "en"], ["English", "Xalq", "en"], ["ru-RU", "X", "ru"], ["O‘zbek", "The", "uz"]])
    assert.equal(M.til(l, t), k, t);
});

test("nashr, bet va qidiruv", () => {
  assert.deepEqual(["2", "2-nashr", "3rd ed.", "2-е изд.", "Ikkinchi nashr", "3-nashr, to‘ldirilgan"].map(M.nashr), ["2", "2", "3", "2", "Ikkinchi nashr", "3-nashr, to‘ldirilgan"]);
  assert.deepEqual(["25–26-b.", "25 - 26", "7", "12 b."].map(M.bet), ["25-26", "25-26", "7", "12"]);
  assert.deepEqual(M.qidir(Object.values(Y), "karimov 2022").map((x) => x.id), ["a"]);
});
