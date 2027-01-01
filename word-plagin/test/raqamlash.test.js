const test = require("node:test"), assert = require("node:assert");
const R = require("../raqamlash.js");
const M = (text, o) => Object.assign({ text, builtIn: "Normal", align: "Left", table: false }, o);
const S = (text) => M(text, { builtIn: "Heading1", align: "Centered" });
const reja = (a, ids = []) => { let n = 0; return R.reja(a, a.map((_, i) => ids[i] || null), () => "y" + ++n); };
const yangi = (r) => r.yozuvlar.map((y) => `${y.yangi}-${y.tur}`);

test("bob bo‘yicha alohida sanaladi", () => {
  const r = reja([S("I BOB. A"), M("5-rasm. X"), M("1.1-jadval", { align: "Right" }), M("Nomi"), M("9.9-rasm. Y"), S("II BOB. B"), M("1.1-rasm. Z")]);
  assert.deepEqual(yangi(r), ["1.1-rasm", "1.1-jadval", "1.2-rasm", "2.1-rasm"]);
  assert.equal(r.yozuvlar[1].nom, "Nomi"); assert.equal(r.yozuvlar[0].nom, "X");
});

test("ishora eski raqam bo‘yicha ulanadi", () => {
  const r = reja([S("I BOB. A"), M("(1.3-rasmga qarang) va 11.3-rasm, 1.3-rasm"), M("1.3-rasm. X")]);
  assert.deepEqual(r.ishoralar.map((x) => [x.nechanchi, x.id]), [[0, "y1"], [2, "y1"]]);
});

test("matn rasmdan oldin yozilgan: ishora yangi qo‘yilgan nomga ulanadi", () => {
  const a = (k) => [S("I BOB. A"), M("1.1-rasmda va 1.2-rasmda"), M(k + "-rasm. X"), M("1.1-rasm. Y")];
  assert.deepEqual(reja(a("0")).ishoralar.map((x) => [x.raqam, x.id]), [["1.1", "y2"]]); // 1.1 oldingi egasida qoladi
  assert.deepEqual(reja([S("I BOB. A"), M("1.1-rasmda"), M("0-rasm. X")]).ishoralar.map((x) => x.id), ["y1"]);
});

test("bir xil raqamli ikki nom: ishora ulanmaydi, xabar beriladi", () => {
  const r = reja([S("I BOB. A"), M("1.1-rasm. X"), M("1.1-rasm. Y"), M("1.1-rasmda")]);
  assert.deepEqual([r.ishoralar.length, r.noaniq], [0, ["1.1-rasm"]]);
});

test("nusxa ko‘chirilgan nom yangi kalit oladi", () => {
  const r = reja([S("I BOB. A"), M("1.1-rasm. X"), M("1.1-rasm. X")], [null, "k", "k"]);
  assert.deepEqual(r.yozuvlar.map((y) => [y.id, y.eski]), [["k", true], ["y1", false]]);
});

test("jadval katagidagi nom", () => {
  const a = [S("I BOB. A"), M("1.5-rasm. X", { table: true }), M("1.1", { table: true }), M("1.7-jadval", { table: true }), M("1.5 va 1.6-rasmlar"), M("1.6-rasm. Y")];
  assert.deepEqual(yangi(reja(a)), ["1.1-rasm", "1.2-rasm"]);
  assert.deepEqual(reja(a).ishoralar.map((x) => [x.joy, x.raqam, x.id]), [[4, "1.5", "y1"], [4, "1.6", "y2"]]);
  assert.deepEqual(yangi(reja(a, [, , , "k"])), ["1.1-rasm", "1.1-jadval", "1.2-rasm"]); // oldin ulangan nom
});

test("ilovadagi qo‘lda yozilgan nomga tegilmaydi, tahliliy qismda bobsiz", () => {
  const r = reja([S("UMUMLASHTIRUVCHI ILMIY-TAHLILIY QISM"), M("4-rasm. X"), S("ILOVALAR"), M("1-rasm. I")]);
  assert.deepEqual([yangi(r), r.bobsiz], [["1-rasm"], false]);
});

test("kirill", () => assert.deepEqual(yangi(reja([S("I БОБ. А"), M("3-расм. Х"), M("3-жадвал")])), ["1.1-rasm", "1.1-jadval"]));
