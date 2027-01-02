// Hujjatning besh tili: yangi va eski lotin, kirill, rus, ingliz. Yozilgani ham, tekshirilgani ham bir xil bo'lsin
const test = require("node:test"), assert = require("node:assert"), fs = require("node:fs"), path = require("node:path");
const At = require("../atama.js"), Q = require("../qoidalar.js"), R = require("../raqamlash.js"), M = require("../manbalar.js"), T = require("../titul.js"),
  Z = require("../tuzilma.js"), A = require("../avtoreferat.js");
const P = (text, o) => Object.assign({ text, builtIn: "Normal", align: "Justified", first: 36, line: 18, font: "Times New Roman", size: 12, table: false, list: false }, o);
const S = (t) => P(t, { builtIn: "Heading1", align: "Centered", first: 0 }), C = (t) => P(t, { align: "Centered", first: 0 }), O = (t) => P(t, { align: "Right", first: 0 });
const xatolar = (a, s) => Q.tekshir(a, s, null).filter((x) => x.daraja !== "malumot" && ![21].includes(x.band)).map((x) => x.matn);

/** To'liq hujjat: tuzilma plaginniki, rasm, jadval, formula va havolalar shu tilda */
function hujjat(til) {
  const a = Z.reja([P("")], { tur: "boblar", daraja: "PhD", yozuv: til })[0].qatorlar.map(([u, t]) => (u === 1 || u === 2 ? P(t, { builtIn: "Heading" + u, align: "Centered", first: 0 }) : P(t)));
  const joy = a.findIndex((p) => /1\.1\./.test(p.text)) + 2, h = (tur, n) => At.havolasi(til, tur, n, true);
  a.splice(joy, 0, P(`Matn ${h("rasm", "1.1")}, ${h("jadval", "1.1")} ${h("formula", "1.1")} ${At.SOZ[til].havola}.`), C(At.yozuvi(til, "rasm", "1.1") + ". Sxema"),
    O(At.yozuvi(til, "jadval", "1.1")), C("Nomi"), P("x = y\t(1.1)"));
  a.push(P("1. Karimov A. Asar. DOI: 10.1/x."));
  return a;
}

test("har bir tilda yozilgan hujjat shu tilda taniladi va xatosiz o‘tadi", () => {
  for (const til of At.TILLAR) {
    const a = hujjat(til);
    assert.equal(At.aniqla(a), til); assert.deepEqual(xatolar(a), [], til);
    assert.deepEqual(a.filter(Q.bobXulosasi).length, 3, til); assert.equal(Q.tuzilma(a).boblar.length, 3, til);
  }
});

test("xabarda hujjat tilidagi nom aytiladi", () => {
  const kerak = { yangi: ["FOYDALANILGAN ADABIYOTLAR RÖYXATI", "1.3-rasm", "1.2-rasm"], kirill: ["ФОЙДАЛАНИЛГАН АДАБИЁТЛАР РЎЙХАТИ", "1.3-расм", "1.2-расм"],
    ru: ["СПИСОК ИСПОЛЬЗОВАННОЙ ЛИТЕРАТУРЫ", "Рис. 1.3", "Рис. 1.2"], en: ["REFERENCES", "Figure 1.3", "Figure 1.2"] };
  for (const til of Object.keys(kerak)) {
    const a = hujjat(til), n = a.findIndex((p) => p.text.startsWith(At.yozuvi(til, "rasm", "1.1")));
    a.splice(n + 1, 0, C(At.yozuvi(til, "rasm", "1.3") + ". Yana"));
    const b = a.filter((p) => p.text !== At.NOMLAR[til].adabiyotlar), [bosh, bor, lozim] = kerak[til], x = xatolar(b).join("\n");
    assert.ok(x.includes(`“${bosh}” sarlavhasi topilmadi`), x); assert.ok(x.includes(`“${bor}” raqami “${lozim}” bo‘lishi kerak`), x);
  }
});

test("til matndan aniqlanadi, aralash va bo‘sh hujjat", () => {
  const t = (...a) => At.aniqla(a.map((x) => P(x)));
  assert.equal(t("", " "), null); assert.equal(t("XULOSA"), "yangi");
  assert.equal(t("Бозор иқтисодиёти шароитида корхоналар фаолиятини ривожлантириш ўзига хос аҳамиятга эга"), "kirill");
  assert.equal(t("Развитие предприятий в условиях рыночной экономики имеет особое значение для страны"), "ru");
  assert.equal(t("The development of enterprises in the market economy is of special importance to the country"), "en");
  assert.equal(t("Bozor iqtisodiyoti sharoitida korxonalar va ularning faoliyatini rivojlantirish uchun"), "lotin");
  assert.equal(t("Bozor iqtisodiyoti şaroitida korxonalar va ularning faoliyatini rivojlantiriş uçun"), "yangi");
  assert.equal(t("ВВЕДЕНИЕ", "ЗАКЛЮЧЕНИЕ", "ABSTRACT", "ANNOTATSIYA"), "ru"); // qo'shimcha annotatsiyalar tilni o'zgartirmaydi
  assert.equal(t("KIRIŞ", "ASOSIY MAZMUN", "XULOSA", "INTRODUCTION", "MAIN CONTENT", "CONCLUSION", "The change in shape of the branch which should"), "yangi");
});

test("yangi alifbo eski bilan bir xil o‘qiladi", () => {
  for (const [y, k] of [["UMUMLAŞTIRUVÇI ILMIY-TAHLILIY QISM", "tahliliy"], ["FOYDALANILGAN ADABIYOTLAR RÖYXATI", "adabiyotlar"], ["ŞARTLI BELGILAR VA ATAMALAR RO\u0308YXATI", "belgilar"]]) assert.equal(Q.qismTuri(y), k);
  assert.ok(Q.bobXulosasi(P("II bob böyiça xulosalar"))); assert.equal(Q.sozSoni("Özbekiston şahri uçun bölim"), 4);
  assert.equal(A.bolimi("II bölim"), 2); assert.equal(Q.havola("1; 2-bölim").buzuq, false);
  assert.ok(xatolar([S("Kiriş")]).includes("“Kiriş” bosh harflarda yozilmagan")); // xabarda harflar o'z holicha
  assert.equal(M.til("", "Qişloq xöjaligini rivojlantiriş uçun yöllar"), "uz"); assert.notEqual(M.til("", "Ekonomi ve özelliği"), "uz"); assert.notEqual(M.til("", "Schöne neue Welt"), "uz");
});

test("ruscha va inglizcha nomlar: gap bilan adashtirilmaydi", () => {
  const y = (t, o) => { const r = Q.yozuv(P(t, o)); return r && `${r.tur} ${r.raqam}`; };
  for (const [t, k] of [["Рис. 1.1. Схема", "rasm 1.1"], ["Рисунок 2.1 – Схема", "rasm 2.1"], ["Таблица 1.2", "jadval 1.2"], ["Table 1.1. Data", "jadval 1.1"], ["Fig. 3.1: Map", "rasm 3.1"], ["Таблица 1.1 — «Итоги»", "jadval 1.1"]]) assert.equal(y(t), k, t);
  for (const t of ["Рисунок 1.1 показывает рост", "Таблица 1.1 – это итог", "Table 1.1 shows the data", "Figure 1.1 and Table 1.1", "Рискованные вложения 1.1", "В таблице 1.1"]) assert.equal(y(t), null, t);
  assert.equal(y("Рис. 1.1. Схема", { table: true }), "rasm 1.1"); assert.equal(y("Таблица 1.1", { table: true }), null);
});

test("ruscha va inglizcha ishoralar", () => {
  const i = (t) => Q.ishoralar(t).map((x) => { assert.equal(t.slice(x.orni, x.orni + x.matn.length), x.matn); return `${x.tur}:${x.raqam}:${x.matn}`; });
  assert.deepEqual(i("(см. рис. 1.1), в таблице 2.3."), ["rasm:1.1:рис. 1.1", "jadval:2.3:таблице 2.3"]);
  assert.deepEqual(i("на рисунках 1.1 и 1.2, в таблицах 1.1–1.3"), ["rasm:1.1:рисунках 1.1", "rasm:1.2:1.2", "jadval:1.1:таблицах 1.1", "jadval:1.3:1.3"]);
  assert.deepEqual(i("by Equations (1.1) and (1.2), see Figs. 1.1 and 1.2"), ["rasm:1.1:Figs. 1.1", "rasm:1.2:1.2", "formula:1.1:Equations (1.1)", "formula:1.2:(1.2)"]);
  assert.deepEqual(i("по формуле (2.1); рис.\u00a01.4"), ["rasm:1.4:1.4", "formula:2.1:формуле (2.1)"]);
  assert.deepEqual(i("рисунок рынка 1.1, a stable 1.1, формула роста, риск. 1.1, рост в 2.5 раза"), []);
});

test("raqamlash ruscha va inglizcha hujjatda", () => {
  for (const [til, b] of [["ru", "ГЛАВА"], ["en", "CHAPTER"]]) {
    let n = 0; const y = (t, r) => At.yozuvi(til, t, r);
    const a = [S(At.NOMLAR[til].kirish), S(`${b} I. A`), P(At.havolasi(til, "rasm", "5", true)), C(y("rasm", "5") + ". Alfa"), O(y("jadval", "7")), C("Beta"), P("x = y\t(9)"), P(At.havolasi(til, "formula", "9", true)),
      S(`${b} II. B`), C(y("rasm", "0") + ". Gamma")];
    const r = R.reja(a, a.map(() => null), () => String(++n), til);
    assert.deepEqual(r.yozuvlar.map((x) => `${x.tur} ${x.yangi} ${x.nom}`), ["rasm 1.1 Alfa", "jadval 1.1 Beta", "formula 1.1 x = y", "rasm 2.1 Gamma"]);
    assert.deepEqual(r.ishoralar.map((x) => [x.joy, x.raqam, x.id]), [[2, "5", "1"], [7, "9", "f-3"]]); assert.equal(r.bobsiz, false);
  }
});

test("havolalar hujjat tilida, tayyor havola qayta o‘qiladi", () => {
  const CSL = require("../vendor/citeproc.js"), o = (f) => fs.readFileSync(path.join(__dirname, "..", f), "utf8"), lokal = Object.fromEntries(["en-US", "en-GB", "ru-RU"].map((l) => [l, o(`vendor/locales-${l}.xml`)]));
  const c = (id, n) => ({ id, type: "book", title: "Asar", author: Array.from({ length: n }, (_x, i) => ({ family: "Karimov" + i, given: "A" })), language: "uz", edition: "2", issued: { "date-parts": [[2024]] } });
  const Y = { a: c("a", 1), b: c("b", 6) }, kerak = { yangi: ["[1; 25–26-b.]", "[1; 2-bölim; 2; 7-b.]"], lotin: ["[1; 25–26-b.]", "[1; 2-bo‘lim; 2; 7-b.]"], kirill: ["[1; 25–26-б.]", "[1; 2-бўлим; 2; 7-б.]"],
    ru: ["[1; с. 25–26]", "[1; разд. 2; 2; с. 7]"], en: ["[1; pp. 25–26]", "[1; sec. 2; 2; p. 7]"] };
  for (const stil of ["OAKUZ-koptilli.csl", "OAKUZ-kirill.csl", "OAKUZ.csl"]) for (const til of At.TILLAR) {
    const h = [[{ id: "a", bet: "25-26" }], [{ id: "a", bet: "2-bo‘lim" }, { id: "b", bet: "7" }]], r = M.tuz(CSL, { stil: o("../" + stil), lokal }, Y, h, til);
    assert.deepEqual(r.havolalar, kerak[til], stil + til);
    r.havolalar.forEach((x, i) => { assert.equal(M.solishtir(x, h[i].map((y) => ({ c: Y[y.id], b: y.bet }))).tur, "oz", x); assert.deepEqual([Q.havola(x.slice(1, -1)).buzuq, Q.havola(x.slice(1, -1)).betsiz], [false, []], x); });
    if (stil === "OAKUZ.csl") assert.equal(/2-naşr/.test(r.royxat[1].matn), til === "yangi", r.royxat[1].matn);
  }
  assert.deepEqual([M.joy("гл. 2"), M.joy("pp. 25–26"), M.joy("2-bölim")].map((x) => `${x.label} ${x.locator}`), ["chapter 2", "page 25-26", "section 2"]);
  assert.equal(M.solishtir("[1; с. 30]", [{ c: Y.a, b: "25" }]).bet, "30"); assert.equal(Q.havola("1, с. 25").buzuq, true);
});

test("titul ruscha va inglizcha: kelishik, daraja, avtoreferat", () => {
  const matn = (tur, d, til) => T.qatorlar(tur, d, til).map((q) => q.bolak.map((b) => (b.maydon ? T.qiymat(b.teg, { tarmoq: til === "ru" ? "экономические" : "economic", yil: "2027", shahar: "X", kengash: "DSc.01" }).matn || "…" : b.matn)).join(""));
  assert.ok(matn("dissertatsiya", "PhD", "ru").includes("доктора философии (PhD) по экономическим наукам")); assert.ok(matn("dissertatsiya", "DSc", "ru").includes("доктора экономических наук (DSc)"));
  assert.ok(matn("avtoreferat", "DSc", "ru").includes("диссертации доктора ЭКОНОМИЧЕСКИХ НАУК (DSc)")); assert.ok(matn("avtoreferat", "PhD", "ru").includes("НАУЧНЫЙ СОВЕТ DSc.01"));
  assert.ok(matn("avtoreferat", "PhD", "en").includes("of the Doctor of Philosophy (PhD) dissertation in ECONOMIC SCIENCES")); assert.equal(matn("dissertatsiya", "PhD", "en").pop(), "X – 2027");
  for (const til of At.TILLAR) for (const tur of ["dissertatsiya", "avtoreferat"]) for (const d of ["PhD", "DSc"]) {
    const q = matn(tur, d, til).find((x) => x.includes(d) && !x.includes("DSc.01"));
    for (const d2 of ["PhD", "DSc"]) assert.equal(T.darajasi(q, d2, til), d === d2, [til, tur, d, d2].join());
    assert.ok(!/undefined/.test(T.ooxml(tur, d, til, {})));
  }
});

test("avtoreferatning inglizcha tituli uni dissertatsiyaga aylantirmaydi", () => {
  const a = [S("AVTOREFERATI"), S("KIRIŞ"), S("ASOSIY MAZMUN"), S("XULOSA"), S("ABSTRACT"), C("of the Doctor of Philosophy (PhD) dissertation in ECONOMIC SCIENCES"), S("INTRODUCTION"), S("MAIN CONTENT"), S("CONCLUSION"), S("E’LON QILINGAN ILMIY IŞLAR RÖYXATI")];
  assert.equal(Q.tuzilma(a).avtoreferat, true);
  assert.ok(!A.tekshir(a, { daraja: "PhD" }, null).some((x) => x.band === 38));
});
