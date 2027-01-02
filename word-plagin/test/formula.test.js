// Formulalar: OOXML, raqam rejasi, ishoralar va tekshiruv (32, 33 va 43-bandlar)
const test = require("node:test"), assert = require("node:assert");
const F = require("../formula.js"), Q = require("../qoidalar.js"), R = require("../raqamlash.js"), A = require("../avtoreferat.js");
const P = (text, q) => Object.assign({ text, builtIn: "Normal", align: "Justified", first: 36, line: 18, font: "Times New Roman", size: 12, table: false, list: false }, q);
const S = (t) => P(t, { builtIn: "Heading1", align: "Centered", first: 0 });
const paket = (p) => `<pkg:package><pkg:part pkg:name="/word/document.xml"><w:document xmlns:w="w"><w:body>${p}<w:p/><w:sectPr><w:pgSz/></w:sectPr></w:body></w:document></pkg:part><pkg:part pkg:name="/word/embeddings/o.bin"/></pkg:package>`;
const MATH = '<m:oMathPara><m:oMath><m:r><m:t>E=m</m:t></m:r></m:oMath></m:oMathPara>', T = (t) => `<w:r><w:t>${t}</w:t></w:r>`;

test("formula paketi: formula o‘zgarmaydi, o‘rtaga tushadi, qolgan qismlar joyida", () => {
  const x = paket(`<w:p w:rsidR="1"><w:pPr><w:pStyle w:val="a"/><w:numPr><w:ilvl w:val="0"/></w:numPr><w:ind w:firstLine="720"/><w:jc w:val="both"/><w:rPr><w:b/></w:rPr></w:pPr>${MATH}</w:p>`);
  const t = F.tahlil(x), y = F.jadvalga(x, t, "oak-yozuv-f-1", "OAK raqami");
  assert.equal(t.tur, "tenglama"); assert.equal(F.sabab(t), "");
  assert.ok(y.includes(MATH)); assert.ok(y.includes("/word/embeddings/o.bin")); assert.ok(!y.includes("sectPr"));
  assert.match(y, /<w:p w:rsidR="1"><w:pPr><w:pStyle w:val="a"\/><w:spacing [^>]*><w:ind w:left="0"[^>]*><w:jc w:val="center"\/><w:rPr><w:b\/><\/w:rPr><\/w:pPr>/);
  assert.equal((y.match(/<w:tc>/g) || []).length, 3); assert.equal(F.bormi(y, "tenglama"), true); assert.equal(F.bormi(paket("<w:p></w:p>"), "tenglama"), false);
});

test("MathType, rasm va ichida yozuv maydoni bor abzas butun olinadi", () => {
  const ichki = '<w:p><w:r><w:object><v:shape><w:txbxContent><w:p><w:r/></w:p></w:txbxContent></v:shape></w:object></w:r></w:p>';
  const t = F.tahlil(paket(ichki)); assert.equal(t.tur, "tenglama"); assert.ok(F.jadvalga(paket(ichki), t, "t", "n").includes("</w:txbxContent></v:shape></w:object></w:r></w:p></w:tc>"));
  assert.equal(F.tahlil(paket("<w:p><w:r><w:drawing></w:drawing></w:r></w:p>")).tur, "rasm");
});

test("raqamlab bo‘lmaydigan qator sababi aytiladi", () => {
  const s = (p) => F.sabab(F.tahlil(paket(`<w:p>${p}</w:p>`)));
  assert.match(s(T("Oddiy gap.")), /formula turgan qatorga/); assert.match(s(T("bu yerda") + MATH), /tashqari matn/); assert.match(s(MATH + T("(1.1)")), /qo‘lda yozilgan raqam/);
  assert.equal(s(MATH + T(",")), ""); assert.equal(s(T("y = a + b")), ""); assert.match(s(""), /formula turgan/);
});

test("formula raqami: tabdan keyin yoki alohida, jadvaldagi son emas", () => {
  const r = (t, q) => (Q.formulaRaqami(P(t, q)) || {}).raqam;
  assert.equal(r("E = mc\t(1.2)"), "1.2"); assert.equal(r("(3)"), "3"); assert.equal(r("x\t(2.1),"), "2.1");
  for (const t of ["Matn (1.2)", "(1.1)-formula", "ro‘yxat (2020)"]) assert.equal(r(t), undefined, t);
  assert.equal(r("(1.2)", { table: true }), undefined); assert.equal(r("(1.2)", { table: true, formula: "raqamli" }), "1.2");
});

test("ishoralar", () => {
  const i = (t) => Q.ishoralar(t).map((x) => `${x.raqam}:${x.tur}:${x.matn}`);
  assert.deepEqual(i("((1.1)-formulaga qarang)"), ["1.1:formula:1.1)-formula"]); assert.deepEqual(i("(1.1-formulaga qarang)"), ["1.1:formula:1.1-formula"]);
  assert.deepEqual(i("(1.1) va (1.2)-formulalar"), ["1.1:formula:(1.1)", "1.2:formula:1.2)-formula"]); assert.deepEqual(i("(2.1) формула"), ["2.1:formula:2.1) формула"]);
  assert.deepEqual(i("3 formula, 5 ta formula, 1.1-rasm"), ["1.1:rasm:1.1-rasm"]);
});

test("reja: formula rasm va jadvaldan alohida sanaladi", () => {
  let n = 0;
  const a = [S("I BOB. A"), P("a\t(5)"), P("1.1-rasm. X"), P("(1.7)", { table: true }), P("b\t(1.9)"), P("(1.9)-formula va 1.1-rasm"), S("II BOB. B"), P("c\t(1)")];
  const r = R.reja(a, [, , , "f-k"].concat(Array(4).fill(null)).slice(0, 8).map((x) => x || null), () => "y" + ++n);
  assert.deepEqual(r.yozuvlar.map((y) => `${y.yangi} ${y.tur}`), ["1.1 formula", "1.1 rasm", "1.2 formula", "1.3 formula", "2.1 formula"]);
  assert.deepEqual(r.yozuvlar.filter((y) => y.tur === "formula").every((y) => y.id.startsWith("f-")), true);
  assert.deepEqual(r.ishoralar.map((x) => x.id), [r.yozuvlar[1].id, r.yozuvlar[3].id].sort((x) => (x.startsWith("f-") ? 1 : -1)));
});

test("tekshiruv: tartib, raqamsiz formula, yo‘q formulaga havola", () => {
  const m = (a, T1 = Q) => T1.tekshir(a, { daraja: "PhD" }, null).filter((x) => [32, 33, 43].includes(x.band)).map((x) => `${x.band} ${x.matn}`);
  const a = [S("I BOB. A"), P("a\t(1.1)"), P("(1.3)", { table: true, formula: "raqamli" }), P("𝑥=1", { formula: "raqamsiz" }), P("(1.9)-formula, (1.1)-formula.")];
  assert.deepEqual(m(a), ["32 formula raqami “(1.3)” emas, “(1.2)” bo‘lishi kerak", "33 matnda “(1.9)-formula” ko‘rsatilgan, lekin hujjatda topilmadi", "32 1 ta formula raqamlanmagan"]);
  assert.deepEqual(m([S("KIRISH"), S("ASOSIY MAZMUN"), P("a\t(1)"), S("XULOSA"), P("b\t(1.1)")], A), ["43 formula raqami “(1.1)” emas, “(2)” bo‘lishi kerak"]);
  assert.equal(Q.tekshir([S("I BOB. A"), P("𝑥=1", { formula: "raqamsiz", first: 0, font: "Cambria Math" })], {}, null).some((x) => x.band === 23), false);
});
