// Avtoreferat tekshiruvi, titul shakli va e'lon qilingan ishlar ro'yxati
const test = require("node:test"), assert = require("node:assert"), fs = require("fs"), path = require("path");
const Q = require("../qoidalar.js"), A = require("../avtoreferat.js"), T = require("../titul.js"), R = require("../raqamlash.js"), M = require("../manbalar.js");
const o = (f) => fs.readFileSync(path.join(__dirname, "..", f), "utf8");

const P = (text, q) => Object.assign({ text, builtIn: "Normal", align: "Justified", first: 36, line: 18, font: "Times New Roman", size: 12, table: false, list: false }, q);
const S = (t, q) => P(t, Object.assign({ builtIn: "Heading1", align: "Centered", first: 0 }, q)), C = (t) => P(t, { align: "Centered", first: 0 });
const uzun = (n) => P(Array(n).fill("so‘z").join(" "));
const togri = () => [
  C("TOSHKENT DAVLAT UNIVERSITETI"), C("AVTOREFERATI"),
  S("KIRISH"), P("Dolzarblik (1-rasmga qarang)."),
  S("ASOSIY MAZMUN"), P("Usullar."), C("1-rasm. Sxema"), P("1-jadval", { align: "Right", first: 0 }), C("Ko‘rsatkichlar"), C("2-rasm. Grafik"),
  S("XULOSA"), P("1. Xulosa."),
  S("INTRODUCTION"), P("Text."), S("MAIN CONTENT"), P("Text."), S("CONCLUSION"), P("Text."),
  S("E’LON QILINGAN ILMIY ISHLAR RO‘YXATI"), C("I bo‘lim"),
  P("1. Karimov A. 2030-yilgacha strategiya // Fan. – 2022. – № 3. – B. 5–9. – DOI: 10.1/x."), P("2. Karimov A. Asar // Fan. – 2024. – P. 1999–2003. – https://a.b (murojaat vaqti: 01.02.2020)."),
  C("II bo‘lim"), P("3. Karimov A. Kitob. – Toshkent: Fan, 2021. – 100 b. – https://c.d."),
];
const tekshir = (a, s) => A.tekshir(a, Object.assign({ daraja: "PhD" }, s), null);
const muammo = (a, s) => tekshir(a, s).filter((x) => x.daraja !== "malumot");
const bor = (r, re) => assert.ok(r.some((x) => re.test(x.matn)), `topilmadi: ${re}\n` + r.map((x) => x.matn).join("\n"));

test("to‘g‘ri avtoreferat taniladi va xato topilmaydi", () => {
  assert.equal(Q.tuzilma(togri()).avtoreferat, true);
  assert.deepEqual(muammo(togri()), []);
});

test("dissertatsiya avtoreferat deb olinmaydi", () => {
  for (const a of [[C("DISSERTATSIYA"), S("ANNOTATSIYA"), S("MUNDARIJA"), S("KIRISH"), S("XULOSA")], [S("KIRISH"), P("Avtoreferati tayyor."), S("XULOSA")], [P("Asosiy mazmun"), S("KIRISH")]])
    assert.equal(Q.tuzilma(a).avtoreferat, false);
});

test("kirill yozuvidagi avtoreferat", () => {
  const a = [C("АВТОРЕФЕРАТИ"), S("КИРИШ"), P("Матн."), S("АСОСИЙ МАЗМУН"), C("1-расм. Ном"), S("ХУЛОСА"), P("Матн."), S("INTRODUCTION"), S("MAIN CONTENT"), S("CONCLUSION"),
    S("ЭЪЛОН ҚИЛИНГАН ИЛМИЙ ИШЛАР РЎЙХАТИ"), C("I бўлим"), P("1. Каримов. https://a"), C("II бўлим"), P("2. Каримов. https://b")];
  assert.deepEqual(muammo(a), []);
});

test("hajm har tilda alohida, titul va ishlar ro‘yxatisiz", () => {
  const a = togri(); a[5] = uzun(5100);
  bor(muammo(a), /^o‘zbekcha matn taxminan 5 1\d\d so‘z \(PhD uchun 5 000 gacha\)/);
  assert.equal(muammo(a).length, 1);
  assert.deepEqual(muammo(a, { gumanitar: true }), []);
  assert.deepEqual(muammo(a, { daraja: "DSc" }), []);
  const b = togri(); b[0] = C(uzun(6000).text); b.push(P("4. " + uzun(6000).text + " https://e"));
  assert.deepEqual(muammo(b), []);
});

test("yetishmagan qism, til, kichik harf va to‘ldirilmagan titul", () => {
  const a = togri(); a[2] = S("Kirish"); a[14] = P("x"); a[0] = C("[Tashkilot nomi]");
  const r = muammo(a);
  bor(r, /“Kirish” bosh harflarda/); bor(r, /“MAIN CONTENT” sarlavhasi topilmadi/); bor(r, /to‘ldirilmagan joy bor: “\[Tashkilot/);
  const b = togri(); b.splice(12, 6); b.pop();
  bor(muammo(b), /inglizcha matn topilmadi/);
});

test("rasm va jadvallar bobsiz, butun hujjat bo‘yicha raqamlanadi", () => {
  const a = togri(); a[9] = C("1.2-rasm. Grafik"); a[15] = P("See 7-rasm.");
  bor(muammo(a), /“1\.2-rasm” raqami “2-rasm”/); bor(muammo(a), /“7-rasm” ko‘rsatilgan/);
  const b = togri(); b.splice(11, 0, C("1.5-rasm. Xulosada")); let n = 0;
  const r = R.reja(b, b.map(() => null), () => "x" + n++);
  assert.deepEqual(r.yozuvlar.filter((y) => y.tur === "rasm").map((y) => y.yangi), ["1", "2", "3"]);
  assert.equal(r.bobsiz, false);
});

test("ishlar ro‘yxati: bo‘limlar, raqam, xronologik tartib", () => {
  const a = togri(); [a[20], a[21]] = [a[21], a[20]];
  bor(muammo(a), /raqam ketma-ket emas/); bor(muammo(a), /2024-yildan keyin 2022-yil/);
  const b = togri(); b.splice(22, 1); bor(muammo(b), /“II bo‘lim” topilmadi/);
  const c = togri(); c[23] = P(c[23].text.replace("3. ", "1. ")); assert.deepEqual(muammo(c), []); // bo'limda qaytadan boshlangan raqam
});

test("nashr yili", () => {
  for (const [t, y] of [["Asar // Fan. – 2022. – № 3. – B. 5–9.", 2022], ["Asar. – T.: Fan, 2021. – 90 b.", 2021], ["Asar. – 2020. – P. 1999–2005.", 2020], ["2020–2025-yillarda iqtisod. Yilsiz", null],
    ["Asar. – 2023. – URL: https://a.b/2011. (murojaat vaqti: 05.06.2024)", 2023]]) assert.equal(A.nashrYili(t), y, t);
});

test("titul: to‘rt shaklning matni, tartibi va oraliqlari", () => {
  const matn = (...q) => T.qatorlar(...q).map((x) => `${x.oldin}|${x.olcham}|` + x.bolak.map((b) => (b.maydon ? `{${b.maydon}}` : b.qalin ? `*${b.matn}*` : b.matn)).join(""));
  assert.deepEqual(matn("dissertatsiya", "PhD", "lotin"), ["0|14|{tashkilot}", "80|14|Qo‘lyozma huquqida", "6|14|UO‘K: {uok}", "80|14|{muallif}", "50|14|{mavzu}", "50|12|{ixtisoslik}",
    "50|12|{tarmoq} fanlari bo‘yicha falsafa doktori (PhD)", "6|12|ilmiy darajasini olish uchun tayyorlangan", "6|14|*DISSERTATSIYA*", "12|12|*Ilmiy rahbar:* {rahbar}", "100|12|{shahar}* shahri – *{yil}* yil*"]);
  assert.deepEqual(matn("avtoreferat", "DSc", "kirill").slice(0, 2).concat(matn("avtoreferat", "DSc", "kirill").slice(6)), ["0|14|*ИЛМИЙ ДАРАЖАЛАР БЕРУВЧИ*", "0|14|{kengash}* РАҚАМЛИ ИЛМИЙ КЕНГАШ*".replace("{kengash}*", "{kengash} *").replace("* Р", "*Р"),
    "24|12|{tarmoq} ФАНЛАРИ ДОКТОРИ (DSc)", "6|12|ДИССЕРТАЦИЯСИ", "0|14|*АВТОРЕФЕРАТИ*", "180|12|{shahar}* шаҳри – *{yil}* йил*"]);
  assert.match(matn("dissertatsiya", "DSc", "lotin").join(), /fanlari doktori \(DSc\).*Ilmiy maslahatchi:/);
  assert.match(matn("avtoreferat", "PhD", "lotin").join(), /FANLARI BO‘YICHA FALSAFA DOKTORI \(PhD\)/);
});

test("titul: bosh harflar, bo‘sh joy va xavfli belgilar", () => {
  assert.deepEqual(T.qiymat("oak-titul-mavzu-b", { mavzu: " O‘zbek  tili (PhD) " }), { maydon: "mavzu", matn: "O‘ZBEK TILI (PhD)" });
  assert.equal(T.qiymat("oak-royxat", {}), null);
  const x = T.ooxml("dissertatsiya", "PhD", "lotin", { mavzu: 'A & B <c> "d"' });
  assert.ok(x.includes("A &amp; B &lt;C&gt; &quot;D&quot;")); assert.ok(x.includes("[Ilmiy rahbar (maslahatchi)]")); assert.ok(!x.includes('type="page"'));
});

test("ishlar ro‘yxati: ikki bo‘lim, sana tartibi, alifbo uslubida ham raqam ketma-ket", () => {
  const CSL = require("../vendor/citeproc.js"), lokal = Object.fromEntries(["en-US", "en-GB", "ru-RU"].map((l) => [l, o(`vendor/locales-${l}.xml`)]));
  const c = (id, title, ...sana) => ({ id, type: "article-journal", title, author: [{ family: "Karimov", given: "A" }], "container-title": "Fan", language: "uz", ...(sana.length ? { issued: { "date-parts": [sana] } } : {}) });
  const ishlar = [{ c: c("a", "Alfa", 2024, 5), b: 1 }, { c: c("b", "Beta", 2024, 2), b: 1 }, { c: c("d", "Delta"), b: 2 }, { c: c("g", "Gamma", 2020), b: 2 }];
  for (const stil of ["OAKUZ-koptilli.csl", "OAKUZ-alifbo.csl"]) {
    const r = M.ishlarRoyxati(CSL, { stil: o("../" + stil), lokal }, ishlar, "lotin");
    assert.deepEqual(r.map((x) => x.replace(/Karimov A\.? (\w+).*/, "$1")), ["I bo‘lim", "1. Beta", "2. Alfa", "II bo‘lim", "3. Gamma", "4. Delta"], stil);
  }
});
