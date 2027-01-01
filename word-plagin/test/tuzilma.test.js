// Hujjat tuzilmasi rejasi
const test = require("node:test"), assert = require("node:assert");
const Q = require("../qoidalar.js"), Z = require("../tuzilma.js"), A = require("../avtoreferat.js");
const P = (text, q) => Object.assign({ text, builtIn: "Normal", align: "Justified", first: 36, line: 18, font: "Times New Roman", size: 12, table: false, list: false }, q);
const S = (t) => P(t, { builtIn: "Heading1", align: "Centered", first: 0 });
const reja = (a, o) => Z.reja(a, Object.assign({ tur: "boblar", daraja: "PhD", yozuv: "lotin" }, o));
const abzas = ([u, t]) => (u === 1 || u === 2 ? P(t, { builtIn: "Heading" + u, align: "Centered", first: 0 }) : P(t));

test("bo‘sh hujjatga qo‘yilgan tuzilmani tekshiruvning o‘zi to‘g‘ri deb topadi", () => {
  for (const yozuv of ["lotin", "kirill"]) for (const daraja of ["PhD", "DSc"]) for (const tur of ["boblar", "maqolalar", "avtoreferat"]) {
    const r = reja([P("")], { yozuv, daraja, tur }), a = r[0].qatorlar.map(abzas), nom = [yozuv, daraja, tur].join();
    assert.equal(r.length, 1, nom); assert.equal(r[0].oldin, null, nom);
    const x = (tur === "avtoreferat" ? A : Q).tekshir(a, { daraja, shakl: tur }, null).filter((y) => y.daraja !== "malumot" && ![17, 21].includes(y.band) && !/ishlar ro‘yxatida raqamlangan/.test(y.matn));
    assert.deepEqual(x, [], nom);
    assert.deepEqual(reja(a, { yozuv, daraja, tur }), [], nom + ": ikkinchi marta hech narsa qo‘yilmaydi");
  }
});

test("faqat yetishmagani, o‘z o‘rniga", () => {
  const a = [S("KIRISH"), P("x"), S("I BOB. A"), P("y"), S("XULOSA"), P("z"), S("ILOVALAR")];
  assert.deepEqual(reja(a).map((g) => [g.oldin, g.nomlar]), [[0, ["ANNOTATSIYA", "MUNDARIJA"]], [4, ["2 ta bob"]], [6, ["FOYDALANILGAN ADABIYOTLAR RO‘YXATI"]]]);
  assert.deepEqual(reja(a)[1].qatorlar.filter((q) => q[0] === 1).map((q) => q[1]), ["II BOB. [BOB NOMI]", "III BOB. [BOB NOMI]"]);
});

test("hujjat turi adashtirilsa, aytiladi", () => {
  assert.throws(() => reja([S("KIRISH"), S("ASOSIY MAZMUN")]), /avtoreferatga o‘xshaydi/);
  assert.throws(() => reja([S("MUNDARIJA"), S("KIRISH")], { tur: "avtoreferat" }), /dissertatsiyaga o‘xshaydi/);
});

test("yangi bob va paragraf", () => {
  const a = [S("KIRISH"), S("I BOB. A"), P("§ 1.1. Bir"), P("matn"), S("II BOB. B"), P("x"), S("XULOSA")];
  const y = (...q) => { const r = Z.yangi(a, ...q); return [r.oldin, r.sarlavha, r.qatorlar[0][1]]; };
  assert.deepEqual(y("bob", "lotin", -1), [6, "III BOB", "III BOB. [BOB NOMI]"]);
  assert.deepEqual(y("paragraf", "lotin", 3), [4, "§ 1.2", "§ 1.2. [Paragraf nomi]"]);
  assert.deepEqual(y("paragraf", "kirill", -1), [6, "§ 2.1", "§ 2.1. [Параграф номи]"]);
  assert.throws(() => Z.yangi([S("KIRISH")], "paragraf", "lotin", 0), /bob topilmadi/);
  assert.equal(Z.yangi([S("KIRISH"), P("a"), S("XULOSA")], "bob", "lotin", 0).oldin, 2);
  assert.equal(Z.yangi([P("")], "bob", "lotin", 0).oldin, null);
});

test("qo‘lda yozilgan sarlavhalar topiladi, oddiy gap va mundarija qatorlari yo‘q", () => {
  const a = [P("TITUL"), P("MUNDARIJA"), P("§ 1.1. Nom ... 5"), P("KIRISH"), P("I BOB. A"), P("§ 1.1. Nom"), P("1.2-§. Nom"), P("§ 1.1 da aytilganidek, matn."), P("Xulosa"), P("XULOSA")];
  assert.deepEqual([...Z.sarlavhalar(a)], [[1, 1], [3, 1], [4, 1], [5, 2], [6, 2], [9, 1]]);
});
