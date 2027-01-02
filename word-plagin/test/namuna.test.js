// Namuna matnli tuzilma
const test = require("node:test"), assert = require("node:assert");
const Q = require("../qoidalar.js"), Z = require("../tuzilma.js"), A = require("../avtoreferat.js"), N = require("../namuna.js"), T = require("../titul.js"), At = require("../atama.js");
const abzas = ([u, t]) => ({ text: t, builtIn: u === 1 || u === 2 ? "Heading" + u : "Normal", align: u === 1 || u === 2 || /^(rasm|rasmNomi|nom)$/.test(u) ? "Centered" : u === "raqam" ? "Right" : "Justified",
  first: u === 0 ? 36 : 0, line: 18, font: "Times New Roman", size: 12, table: false, list: false });
const yoy = (q) => q.flatMap((x) => (x[0] === "jadval" ? x[1].flat().map((t) => Object.assign(abzas([0, t]), { table: true })) : [abzas(x)]));
const HAMMASI = At.TILLAR.flatMap((yozuv) => ["PhD", "DSc"].flatMap((daraja) => ["boblar", "maqolalar", "avtoreferat"].map((tur) => ({ yozuv, daraja, tur }))));
const qatorlar = (o) => Z.reja([abzas([0, ""])], Object.assign({}, o, { namuna: N.ol(o.tur === "avtoreferat" ? Z.avtoTili(o.yozuv) : o.yozuv, o.daraja) }))[0].qatorlar;

test("tekshiruv namunada faqat to‘ldirilmagan joylarni topadi", () => {
  for (const o of HAMMASI) {
    const a = yoy(qatorlar(o)), r = (o.tur === "avtoreferat" ? A : Q).tekshir(a, { daraja: o.daraja, shakl: o.tur }, null)
      .filter((y) => y.daraja !== "malumot" && ![17, 21].includes(y.band) && !/ishlar ro‘yxatida raqamlangan/.test(y.matn));
    assert.deepEqual(r.map((x) => [x.band, /namunadan/.test(x.matn)]), [[{ boblar: 8, maqolalar: 13, avtoreferat: 38 }[o.tur], true]], JSON.stringify(o) + JSON.stringify(r));
    assert.deepEqual(Z.reja(a, Object.assign({ namuna: N.ol("yangi", "PhD") }, o)), [], "ikkinchi marta qo‘yilmaydi");
    assert.equal(At.aniqla(a), o.tur === "avtoreferat" ? Z.avtoTili(o.yozuv) : o.yozuv, JSON.stringify(o));
    assert.ok(!/undefined|\{\w+\}|(^|\n)[@=#]/.test(a.map((p) => p.text).join("\n")));
  }
});

test("hamma tilda bir xil tuzilma: boblar, paragraflar, matnlar soni", () => {
  const shakl = (x) => (Array.isArray(x) ? x.map(shakl) : typeof x === "string" ? 0 : Object.fromEntries(Object.entries(x).map(([k, v]) => [k, shakl(v)])));
  const asos = shakl(N.MATN.lotin);
  for (const t of ["yangi", "kirill"]) assert.deepEqual(shakl(N.MATN[t]), asos, t);
  for (const t of ["ru", "en"]) for (const k of ["annotatsiya", "kirish", "xulosa", "tahliliy", "boblar"]) assert.deepEqual(shakl(N.MATN[t][k]), asos[k], t + k);
  for (const [t, yot] of [["kirill", /[a-z]/i], ["ru", /[a-zўқғҳ]/i], ["en", /[а-яё]/i], ["yangi", /[og]‘|sh|ch/i]])
    assert.ok(!yot.test(JSON.stringify(Object.values(N.MATN[t])).replace(/"\w+":|@rasm|@jadval|=\w+[\w.]*|\{\w+\}|DOI|\bsharh/g, "")), t);
});

test("bob 3 ta paragraf va xulosalardan iborat, bor boblar hisobga olinadi", () => {
  for (const [daraja, n] of [["PhD", 3], ["DSc", 4]]) {
    const q = qatorlar({ yozuv: "yangi", daraja, tur: "boblar" }).filter((x) => x[0] === 2);
    assert.equal(q.length, n * 4); assert.equal(q[3][1], "I bob böyiça xulosalar");
  }
  const r = Z.reja([abzas([1, "KIRISH"]), abzas([1, "I BOB. A"]), abzas([0, "matn"])], { tur: "boblar", daraja: "PhD", yozuv: "lotin", namuna: N.ol("lotin", "PhD") });
  const boblar = r.flatMap((g) => g.qatorlar).filter((x) => x[0] === 1 && /BOB\./.test(x[1])).map((x) => x[1]);
  assert.deepEqual(boblar, ["II BOB. [TADQIQOT OBYEKTI…]NING HOZIRGI HOLATI TAHLILI", "III BOB. [TADQIQOT OBYEKTI…]NI TAKOMILLASHTIRISH YO‘LLARI"]);
});

test("havola va iqtibos namunadan qolgan joy deb sanalmaydi", () => {
  const t = (text) => Q.tekshir([abzas([1, "KIRISH"]), abzas([0, text])], { til: "lotin" }, null).some((x) => /namunadan/.test(x.matn));
  for (const x of ["A [1; 25–26-b.] b", "“Iqtibos […] davomi”", "[Matn]", "[Karimov, 2020]"]) assert.ok(!t(x), x);
  assert.ok(t("Tadqiqot maqsadi – [maqsad…]."));
});

test("ruscha namuna titulda ham kelishikda", () => {
  const x = T.abzaslarXml("dissertatsiya", "PhD", "ru", Object.assign({}, { tarmoq: "[экономические]" })).replace(/<[^>]+>/g, "");
  assert.ok(x.includes("по [экономическим] наукам"), x);
});

test("kiritilgan mavzu kirish va xulosaga tushadi", () => {
  for (const til of At.TILLAR) {
    const n = N.ol(til, "PhD", "A $& B"), bor = (k) => n[k].some((q) => String(q[1]).includes("“A $& B”"));
    assert.ok(bor("kirish") && bor("xulosa"), til);
    if (n["en.xulosa"]) assert.ok(!JSON.stringify(n["en.xulosa"]).includes("A $&")); // o'zbekcha mavzu inglizcha qismga yozilmaydi
  }
});

test("titulda namunaligicha qolgan ism, mavzu va rahbar topiladi", () => {
  const ot = (x) => x.replace(/<\/w:p>/g, "\n").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").split("\n").filter(Boolean).map((t) => abzas([0, t]));
  for (const til of At.TILLAR) for (const tur of ["dissertatsiya", "avtoreferat"]) {
    if (tur === "avtoreferat" && !At.ozbekcha(til)) continue;
    const f = (q) => (tur === "avtoreferat" ? A : Q).tekshir(ot(T.abzaslarXml(tur, "PhD", til, Object.assign({}, At.STANDART[til], q))).concat(abzas([1, At.NOMLAR[til].kirish])), { daraja: "PhD", til }, null)
      .filter((x) => /titulda namuna/.test(x.matn)).map((x) => x.soni);
    assert.deepEqual(f({}), [tur === "avtoreferat" ? 2 : 3], til + tur);
    assert.deepEqual(f({ muallif: "Valiyev Ali", mavzu: "Boshqa mavzu", rahbar: "Salimov B." }), [], til + tur);
  }
});
