// Ishga tushirish: node --test word-plagin/test/*.test.js
const test = require("node:test"), assert = require("node:assert");
const Q = require("../qoidalar.js");

const M = (text, o) => Object.assign({ text, builtIn: "Normal", align: "Justified", first: 36, line: 18,
  font: "Times New Roman", size: 12, table: false, list: false }, o);
const S = (text, o) => M(text, Object.assign({ builtIn: "Heading1", align: "Centered", first: 0 }, o));
const A4 = { top: 56.7, bottom: 56.7, left: 85.05, right: 42.5, width: 595.3, height: 841.9 };
const uzun = (n) => M(Array(n).fill("so‘z").join(" "));

const togri = () => [
  M("TITUL", { align: "Centered", font: "Arial" }),
  S("ANNOTATSIYA"), M("Matn."), M("Kalit so‘zlar: iqtisodiyot."),
  S("MUNDARIJA"), M("I BOB. NAZARIYA\t5", { builtIn: "Toc1", first: 0 }), M("II BOB. USUL ..... 20", { first: 0 }),
  S("KIRISH"), M("Kirish [1; 25–26-b.]."),
  S("I BOB. NAZARIYA"), S("§ 1.1. Asos", { builtIn: "Heading2" }), uzun(40000),
  M("1.1-rasm. Sxema", { align: "Centered", first: 0 }), M("1.2-rasm. Sxema", { align: "Centered", first: 0 }),
  S("II BOB. USUL"), M("2.1-jadval", { align: "Right", first: 0 }), M("Ko‘rsatkichlar", { align: "Centered", first: 0 }),
  S("III BOB. NATIJA"), M("Matn [2; 7-b.; 3; 2-bob]."),
  S("XULOSA"), M("1. Xulosa."),
  S("FOYDALANILGAN ADABIYOTLAR RO‘YXATI"),
  M("1.\tKarimov A. Asar. DOI: 10.1/x."), M("2.\tAliyev B. Asar. https://a.b."), M("3.\tSmith J. Paper. DOI: 10.1/y."),
  S("ILOVALAR"), M("1-ilova"), M("2-ilova"),
];
const muammo = (a, s, b) => Q.tekshir(a, s, b === undefined ? [A4] : b).filter((x) => x.daraja !== "malumot");
const bor = (r, re) => assert.ok(r.some((x) => re.test(x.matn)), `topilmadi: ${re}\n` + r.map((x) => x.matn).join("\n"));

test("to‘g‘ri hujjatda xato topilmaydi", () => assert.deepEqual(muammo(togri()), []));

test("kirill yozuvidagi hujjat ham to‘g‘ri o‘qiladi", () => {
  const a = [S("АННОТАЦИЯ"), M("Калит сўзлар: а"), S("МУНДАРИЖА"), S("КИРИШ"), M("Матн [1; 25–26-б.]"),
    S("I БОБ. А"), uzun(36000), S("II БОБ. Б"), M("2.1-расм. Ном", { align: "Centered", first: 0 }), S("III БОБ. В"),
    S("ХУЛОСА"), S("ФОЙДАЛАНИЛГАН АДАБИЁТЛАР РЎЙХАТИ"), M("1. Каримов. https://a")];
  assert.deepEqual(muammo(a), []);
});

test("havola shakllari", () => {
  for (const h of ["1; 25–26-b.", "1; 25 — 26-b.", "1; 25-b.; 5; 7-b.", "3; 5–6-б.", "1; 25–26 с.", "1; 2-bob"])
    assert.deepEqual([Q.havola(h).buzuq, Q.havola(h).betsiz], [false, []], h);
  for (const h of ["1; 25-26 b.", "1, 25-b.", "1; 25-bet", "1; b. 25", "12-b."]) assert.equal(Q.havola(h).buzuq, true, h);
  for (const h of ["0; 1", "2020", "Elektron manba", "1,5; 2,5 x", "0,5"]) {
    const x = Q.havola(h); assert.ok(x === null || h.startsWith("1,5"), h);
  }
  assert.deepEqual(Q.havola("1–3; 5").manbalar, [1, 2, 3, 5]);
  assert.deepEqual(Q.havola("1; 2; 7-b.").betsiz, [1]);
});

test("havola va ro‘yxat mosligi", () => {
  const a = togri(); a[8] = M("Kirish [9; 2-b.] va [1, 25-b.] hamda [3].");
  const r = muammo(a);
  bor(r, /9-manba ro‘yxatda yo‘q/); bor(r, /“\[1, 25-b\.\]” shakli/); bor(r, /1 ta havolada bet/);
  const b = togri(); b[8] = M("Kirish."); bor(muammo(b), /1-manbaga matnda havola yo‘q/);
  assert.deepEqual(muammo(b, { usul: "boshqa" }), []);
});

test("Zotero maydon kodi matnga qo‘shilib kelsa ham havola o‘qiladi", () => {
  const a = togri();
  a[8] = M('Kirish ADDIN ZOTERO_ITEM CSL_CITATION {"citationItems":[{"id":1,"issued":{"date-parts":[[2020]]}}],"schema":"x"} [1; 25–26-b.].');
  assert.deepEqual(muammo(a), []);
});

test("avtomatik raqamlangan (ro‘yxat) manbalar", () => {
  const a = togri(); for (const i of [22, 23, 24]) a[i] = M(a[i].text.slice(3), { list: true });
  assert.deepEqual(muammo(a), []);
});

test("formatlash xatolari titulga tegmaydi", () => {
  const a = togri(); a[2] = M("Matn.", { font: "Arial", size: 14, line: 12, first: 0 });
  const r = muammo(a);
  assert.equal(r.filter((x) => x.band === 23).length, 4);
  assert.ok(r.every((x) => x.joy === 2));
});

test("hoshiya", () => {
  bor(muammo(togri(), {}, [Object.assign({}, A4, { left: 56.7 })]), /chap 2,0 sm \(kerak: 3,0\)/);
  assert.deepEqual(muammo(togri(), {}, null), []);
});

test("sarlavha, bob va paragraf", () => {
  const a = togri(); a[7] = S("Kirish"); a[9] = S("1-BOB. NAZARIYA"); a[10] = S("1.1. Asos", { builtIn: "Heading2" }); a[14] = S("IV BOB. USUL");
  const r = muammo(a);
  bor(r, /“Kirish” bosh harflarda/); bor(r, /rim raqami bilan/); bor(r, /“§” belgisi yo‘q/); bor(r, /ketma-ket emas: “IV/);
  bor(muammo(togri(), { daraja: "DSc" }), /3 ta bob topildi, DSc uchun kamida 4/);
});

test("rasm va jadval", () => {
  const a = togri(); a[13] = M("1.4-rasm. Sxema", { first: 0 }); a[15] = M("Jadval 2.1", { first: 0, align: "Right" });
  const r = muammo(a);
  bor(r, /“1\.4-rasm” raqami “1\.2-rasm”/); bor(r, /nomi o‘rtada emas/); bor(r, /“2\.1-jadval” yoziladi/);
  const g = togri(); g[13] = M("1.1-rasmda ko‘rinib turibdiki, 1.1-rasm asosida.");
  g.splice(14, 0, M("1.1-rasm asosida xulosa qilamiz (2.1-jadvalga qarang). 2-rasmiy nashr."));
  assert.deepEqual(muammo(g), []);
});

test("mavjud bo‘lmagan rasmga ishora", () => {
  const a = togri(); a[8] = M("Kirish [1; 2-b.] (1.7-rasmga qarang).");
  bor(muammo(a), /“1\.7-rasm” ko‘rsatilgan/);
  a[8] = M("Kirish [1; 2-b.] (?-rasmga qarang)."); bor(muammo(a), /havola qolgan/);
});

test("ishoralar: bir nechta raqam, uzilmas chiziqcha", () => {
  const i = (t) => Q.ishoralar(t).map((x) => `${x.raqam}:${x.tur}:${x.matn}`);
  assert.deepEqual(i("1.1 va 1.2-rasmlarda, 2.1, 2.2 hamda 2.3-jadvallar"), ["1.1:rasm:1.1", "1.2:rasm:1.2-rasm", "2.1:jadval:2.1", "2.2:jadval:2.2", "2.3:jadval:2.3-jadval"]);
  assert.deepEqual(i("qiymat 0.5, 1.2-rasmda"), ["1.2:rasm:1.2-rasm"]); // birlikda oldingi son ishora emas
  assert.deepEqual(i("1.2\u2011rasm, 1.3 – расмга"), ["1.2:rasm:1.2", "1.3:rasm:1.3 – расм"]);
  assert.deepEqual(i("2-rasmiy nashr, 11.1.2024 yil"), []);
});

test("rasm chegarasiz jadval katagida bo‘lishi mumkin", () => {
  assert.deepEqual(Q.yozuv(M("1.2-rasm. Sxema", { table: true })), { raqam: "1.2", tur: "rasm", nomsiz: false });
  for (const t of ["1.2-rasm", "1.2-rasmda ko‘rsatilgan", "1.2-jadval. Nomi"]) assert.equal(Q.yozuv(M(t, { table: true })), null, t);
});

test("hajm: gumanitar yo‘nalishda 30 foiz", () => {
  const a = togri(); a[11] = uzun(70000);
  bor(muammo(a), /hajm taxminan 70 \d{3} so‘z/);
  assert.deepEqual(muammo(a, { gumanitar: true }), []);
});

test("maqolalar asosidagi dissertatsiya: bob talablari yo‘q", () => {
  const a = [S("ANNOTATSIYA"), M("Kalit so‘zlar: a"), S("MUNDARIJA"), S("UMUMLASHTIRUVCHI ILMIY-TAHLILIY QISM"), M("Matn [1; 2-b.]"),
    M("1-rasm. Nom", { align: "Centered", first: 0 }), S("XULOSA"), S("FOYDALANILGAN ADABIYOTLAR RO‘YXATI"), M("1. A. https://a")];
  assert.deepEqual(muammo(a, { shakl: "maqolalar" }), []);
});

test("oddiy gap bob sarlavhasi deb olinmaydi", () => {
  const a = togri(); a[2] = M("I bob natijalari shuni ko‘rsatadi.");
  assert.equal(Q.tuzilma(a).boblar.length, 3);
});

test("bob ichidagi oddiy “Xulosa” qatori bobni uzmaydi", () => {
  const a = togri(); a.splice(12, 0, M("Xulosa"));
  assert.deepEqual(muammo(a), []);
});
