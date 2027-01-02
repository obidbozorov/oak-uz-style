// Word hujjati ustidagi ishlar: sun'iy Word'da (soxta-word.js). Kutubxona yuklanmasa, o'tkazib yuboriladi
const test = require("node:test"), assert = require("node:assert"), fs = require("fs"), path = require("path"), vm = require("vm");
const { yarat, kutubxona } = require("./soxta-word.js");
const P = path.join(__dirname, ".."), o = (f) => fs.readFileSync(path.join(P, f), "utf8");

// ---------- Muhit ----------
const kod = kutubxona(), skip = kod ? false : "Microsoft Word kutubxonasi yuklanmadi";
let W, sozlama = {}; // hozirgi hujjat va uning sozlamalari
globalThis.Office = { context: {
  requirements: { isSetSupported: (nom, v) => (nom === "WordApi" ? parseFloat(v) <= W.C.api : false) },
  document: { settings: { get: (k) => (k in sozlama ? sozlama[k] : null), set: (k, v) => { sozlama[k] = v; }, saveAsync: (f) => setTimeout(f) } },
} };
if (kod) {
  vm.runInThisContext(kod, { filename: "word.js" });
  OfficeExtension.ClientRequestContext.prototype._requestExecutor = { executeAsync: (...a) => W.ijrochi.executeAsync(...a) };
}
const H = require("../hujjat.js"), M = require("../manbalar.js"), CSL = require("../vendor/citeproc.js");
const lokal = Object.fromEntries(["en-US", "en-GB", "ru-RU"].map((l) => [l, o(`vendor/locales-${l}.xml`)]));
const tuzilgan = new Map(); // CSL sekin, sinovlarda esa bir xil hujjatlar ko'p
async function tuz(yozuvlar, havolalar) {
  const stil = H.ombor().stil, k = JSON.stringify([stil, yozuvlar, havolalar]);
  if (!tuzilgan.has(k)) tuzilgan.set(k, M.tuz(CSL, { stil: o("../" + stil), lokal }, yozuvlar, havolalar));
  return tuzilgan.get(k);
}

const sinov = (nom, f) => test(nom, { skip }, f);
function hujjat(a, xulq, izoh) { sozlama = {}; W = yarat(xulq); W.yasa(a, izoh); return W; }
const S = (t) => [t, { StyleBuiltIn: "Heading1", Alignment: "Centered" }], O = (t) => [t, { Alignment: "Centered" }];
const bor = (matn, re) => assert.match(matn, re), yoq = (matn, re) => assert.doesNotMatch(matn, re);

// ---------- Havolalar ----------
const manba = (id, title, family, yil, q) => Object.assign({ id, type: "article-journal", title, author: [{ family, given: "A" }],
  "container-title": "Iqtisodiyot", issued: { "date-parts": [[yil]] }, page: "5-9", language: "uz" }, q);
const A = manba("a", "Alfa asar", "Karimov", 2020), B = manba("b", "Beta asar", "Aliyev", 2021), D = manba("d", "Delta asar", "Rahimov", 2019);
const RY = "FOYDALANILGAN ADABIYOTLAR RO‘YXATI";
const qoy = (m, q) => Word.run((c) => H.havolaQoy(c, m, Object.assign({ tuz }, q)));
const yangila = (q) => Word.run((c) => H.havolalarniYangila(c, Object.assign({ tuz }, q)));
const avto = (q) => yangila(Object.assign({ avto: true }, q));
const royxat = (q) => Word.run((c) => H.royxatQoy(c, Object.assign({ tuz }, q)));
const govda = () => W.chiz().replace("KIRISH¶", "").split(RY)[0];
const qatorlar = () => W.abzaslar().map((p) => p.matn).filter((t) => /^\d+\. /.test(t));
const tarkib = () => W.belgilar().filter((c) => !c.blok).map((c) => M.och(c.tag).map((x) => x.c.id + (x.b ? ":" + x.b : "")).join("+"));
/** Gap bir [1]. Gap ikki [2; 7-b.]. Gap uch [3]. */
async function uch(xulq, royxatli) {
  hujjat([S("KIRISH"), "Gap bir.", "Gap ikki.", "Gap uch.", S(RY), S("ILOVALAR")], xulq);
  W.kursor("Gap bir"); await qoy([{ c: A }]);
  W.kursor("Gap ikki"); await qoy([{ c: B, b: "7" }]);
  W.kursor("Gap uch"); await qoy([{ c: D }]);
  if (royxatli) await royxat();
  W.tarixniTozala();
}
const TARTIB = "Gap uch⟦[1]⟧.¶Gap bir⟦[2]⟧.¶Gap ikki⟦[3; 7-b.]⟧.¶"; // "Gap uch" birinchiga ko'chirilgandan keyin

const HAMMASI = {
  "Word 1.3": { api: 1.3 }, "Word 1.4": { api: 1.4 }, "Word 1.6": {}, "tartibsiz to‘plam": { tartibsiz: true }, "veb-versiya": { web: true, kursorYopishadi: true },
  "Track Changes": { kuzatuv: "TrackAll" }, "\\n bilan": { satr: "\n" }, "insertHtml yiqiladi": { htmlXato: true }, "insertHtml matnni buzadi": { htmlBuzadi: true },
  "insertHtml uslubni oladi": { htmlUslub: true },
};
for (const [nom, xulq] of Object.entries(HAMMASI)) sinov(`havola va ro‘yxat: ${nom}`, async () => {
  hujjat([S("KIRISH"), "Birinchi gap. Ikkinchi gap.", "Uchinchi gap.", S(RY), S("ILOVALAR")], xulq);
  const v = xulq.kursorYopishadi ? " " : ""; // kursor belgidan chiqmasa, bo'sh joy qo'shiladi
  W.kursor("Birinchi gap"); await qoy([{ c: A }]);
  W.kursor("Uchinchi gap"); await qoy([{ c: B, b: "7" }]);
  W.kursor("Ikkinchi gap"); await qoy([{ c: D }, { c: A, b: "3-4" }]);
  assert.equal(govda(), `Birinchi gap⟦[1]⟧${v}. Ikkinchi gap⟦[1; 3–4-b.; 2]⟧${v}.¶Uchinchi gap⟦[3; 7-b.]⟧${v}.¶`);
  await royxat();
  const a = W.abzaslar(), i = a.findIndex((p) => p.matn === RY), r = a.slice(i + 1, i + 4);
  assert.deepEqual(r.map((p) => p.matn.slice(0, 10)), ["1. Karimov", "2. Rahimov", "3. Aliyev "]);
  r.forEach((p) => assert.deepEqual([p.shrift, p.olcham, p.Alignment, p.SpaceBefore, p.SpaceAfter, p.LineSpacing, p.StyleBuiltIn], ["Times New Roman", 12, "Justified", 0, 0, 18, "Normal"]));
  assert.deepEqual(a.slice(i + 4).map((p) => p.matn), ["ILOVALAR"]);
  assert.equal((await avto()).ozgardi, 0);
  W.kochiradi("Uchinchi gap", "Birinchi gap");
  const n = await avto();
  assert.deepEqual([n.ozgardi, n.izoh], [4, []]);
  assert.equal(govda(), `Uchinchi gap⟦[1; 7-b.]⟧${v}.¶Birinchi gap⟦[2]⟧${v}. Ikkinchi gap⟦[2; 3–4-b.; 3]⟧${v}.¶`);
  assert.deepEqual(qatorlar().map((x) => x.slice(0, 9)), ["1. Aliyev", "2. Karimo", "3. Rahimo"]);
  assert.equal(W.kuzatuv, xulq.kuzatuv || "Off");
  yoq(W.chiz(), /\[…\]|̶/);
});

for (const [v, xulq] of Object.entries({ "1.3": { api: 1.3 }, "1.6": {}, veb: { web: true, tartibsiz: true } })) {
  sinov(`${v}: betni qo‘lda o‘zgartirish saqlanadi`, async () => {
    await uch(xulq);
    W.kursor("[2; 7", { ichida: true }); W.yozadi("5");
    const oldin = W.chiz();
    assert.deepEqual(await avto(), { kut: true }); // kursor hali havola ichida
    assert.equal(W.chiz(), oldin);
    W.kursor("KIRISH"); await avto();
    W.kochiradi("Gap uch", "Gap bir"); await avto();
    bor(govda(), /Gap ikki⟦\[3; 75-b\.\]⟧/);
    assert.ok(tarkib().includes("b:75"));
  });
  sinov(`${v}: boshqacha yozilgan havolaga tegilmaydi, tahrirlash tuzatadi`, async () => {
    await uch(xulq);
    W.kursor("[", { n: 1, ichida: true }); W.yozadi("qarang: ");
    W.kursor("KIRISH"); W.kochiradi("Gap uch", "Gap bir");
    const n = await avto();
    assert.equal(govda(), "Gap uch⟦[1]⟧.¶Gap bir⟦[2]⟧.¶Gap ikki⟦[qarang: 2; 7-b.]⟧.¶");
    bor(n.izoh.join(), /^1 ta havola qo‘lda o‘zgartirilgan.*qarang: 2/);
    W.kursor("qarang", { ichida: true });
    const k = await Word.run(H.kursordagiHavola);
    assert.deepEqual(k.m.map((x) => [x.c.id, x.b]), [["b", "7"]]);
    await qoy([{ c: B, b: "8-9" }], { tahrir: k.id });
    bor(govda(), /Gap ikki⟦\[3; 8–9-b\.\]⟧/);
  });
  sinov(`${v}: matni o‘chirilgan havola sanalmaydi`, async () => {
    await uch(xulq, true); W.ochiradi("[1]");
    assert.equal((await avto()).havola, 2);
    assert.equal(govda(), "Gap bir.¶Gap ikki⟦[1; 7-b.]⟧.¶Gap uch⟦[2]⟧.¶");
    assert.equal(qatorlar().length, 2);
  });
  sinov(`${v}: havola ichida davom ettirilgan matn yo‘qolmaydi`, async () => {
    await uch(xulq);
    W.kursor("[1]", { ichida: true }); W.yozadi(" va davomi");
    W.kursor("[2; 7-b.]", { ichida: true }); W.yozadi(" ikkinchi davom");
    W.kursor("KIRISH"); W.kochiradi("Gap uch", "Gap bir"); await avto();
    assert.equal(govda(), "Gap uch⟦[1]⟧.¶Gap bir⟦[2]⟧ va davomi.¶Gap ikki⟦[3; 7-b.]⟧ ikkinchi davom.¶");
  });
  sinov(`${v}: davom ettirilgan matn ichida turib havola qo‘yish`, async () => {
    await uch(xulq); W.kursor("[1]", { ichida: true }); W.yozadi(" va davomi"); await qoy([{ c: D, b: "4" }]);
    assert.equal(govda(), "Gap bir⟦[1]⟧ va davomi⟦[2; 4-b.]⟧.¶Gap ikki⟦[3; 7-b.]⟧.¶Gap uch⟦[2]⟧.¶");
  });
  sinov(`${v}: kursor havola ustida bo‘lsa, manba shu qavsga qo‘shiladi`, async () => {
    await uch(xulq); W.kursor("[1", { ichida: true }); await qoy([{ c: D }, { c: A }]);
    assert.equal(govda(), "Gap bir⟦[1; 2]⟧.¶Gap ikki⟦[3; 7-b.]⟧.¶Gap uch⟦[2]⟧.¶");
  });
  sinov(`${v}: ro‘yxat ichiga va izohga havola qo‘yilmaydi`, async () => {
    await uch(xulq, true); W.kursor("Karimov", { ichida: true });
    const oldin = W.chiz();
    await assert.rejects(qoy([{ c: A }]), /ro‘yxati ichida/);
    assert.equal(W.chiz(), oldin);
    hujjat([S("KIRISH"), "Gap."], xulq, ["Izoh matni."]); W.kursor("Izoh", { qissa: "izoh" });
    await assert.rejects(qoy([{ c: A }]), /asosiy matnga/);
    assert.equal(W.chiz({ qissa: "izoh" }), "Izoh matni.¶");
  });
  sinov(`${v}: ro‘yxatdagi tuzatish saqlanadi, begona qator to‘xtatadi`, async () => {
    await uch(xulq, true); W.kursor("Alfa asar", { ichida: true }); W.yozadi(" (qayta nashr)"); W.kursor("KIRISH");
    let n = await avto();
    assert.equal(n.ozgardi, 0); bor(n.izoh.join(), /qo‘lda tuzatilgan 1 ta/);
    W.kochiradi("Gap uch", "Gap bir"); await avto();
    bor(qatorlar()[1], /^2\. Karimov.*\(qayta nashr\)/);
    n = await yangila({ qayta: true });
    yoq(qatorlar().join(), /qayta nashr/); assert.deepEqual([n.ozgardi, n.izoh], [1, []]);
    W.abzasQoy("4. Qo‘lda yozilgan manba. – T., 2001.", "2. Karimov");
    const oldin = W.chiz();
    bor((await avto()).toxta, /plagin yozmagan qator/); assert.equal(W.chiz(), oldin);
    await yangila({ qayta: true }); assert.equal(qatorlar().length, 3);
  });
  sinov(`${v}: saqlangan hujjat yangilangach yana saqlanadi`, async () => {
    await uch(xulq, true);
    const qadam = async (kimni, qayerdan, saqlandi, q) => {
      W.kochiradi(kimni, qayerdan); W.saqlandi = saqlandi;
      const n = await avto(q);
      assert.ok(n.ozgardi > 0);
      return [n.saqlandi, W.S.saqlangan, W.saqlandi];
    };
    assert.deepEqual(await qadam("Gap uch", "Gap bir", false, { saqla: true }), [false, 0, false]); // foydalanuvchi saqlamagan
    assert.deepEqual(await qadam("Gap ikki", "Gap uch", true, { saqla: true }), [true, 1, true]);
    assert.deepEqual(await qadam("Gap bir", "Gap ikki", true), [false, 1, false]); // ruxsat berilmagan
    W.saqlandi = true; assert.equal((await avto({ saqla: true })).saqlandi, false); // o'zgarish yo'q
  });
}

sinov("plagin raqamlari yo‘q hujjatga tegilmaydi", async () => {
  hujjat([S("KIRISH"), "Gap [1]."]);
  const oldin = W.chiz();
  assert.equal(await avto(), null); assert.equal(await Word.run((c) => H.raqamlarniYangila(c, { avto: true })), null);
  assert.deepEqual([W.chiz(), W.saqlandi, sozlama], [oldin, true, {}]);
});
sinov("Ctrl+Z: bekor qilingan yangilash tugmasiz qaytarilmaydi", async () => {
  await uch({ tarix: true }, true);
  W.kochiradi("Gap uch", "Gap bir");
  const surildi = W.chiz();
  await avto(); W.bekorQil(W.tarixSoni - 1);
  assert.equal(W.chiz(), surildi);
  assert.equal((await avto()).bekor, true); assert.equal(W.chiz(), surildi);
  W.kochiradi("Gap ikki", "Gap bir"); // yangi o'zgarish esa yoziladi
  assert.ok((await avto()).ozgardi > 0);
  W.bekorQil(50); W.kochiradi("Gap uch", "Gap bir"); await yangila(); // tugma ham
  assert.equal(govda(), TARTIB);
});
sinov("Track Changes: o‘chirilgan havola sanalmaydi, 1.3 da birinchi yozuvdayoq to‘xtaydi", async () => {
  await uch({}, true); W.kuzatuv = "TrackAll"; W.ochiradi("[1]");
  assert.equal((await avto()).havola, 2); bor(W.chiz(), /Gap ikki⟦\[1; 7-b\.\]⟧/); assert.equal(W.kuzatuv, "TrackAll");
  await uch({ api: 1.3 }); W.kuzatuv = "TrackAll"; W.kochiradi("Gap uch", "Gap bir");
  await assert.rejects(avto(), /Track Changes/);
  assert.ok((W.chiz().match(/̶/g) || []).length <= 3); // faqat bitta havola
});
sinov("yarmida uzilgan yangilash keyingi safar tugaydi", async () => {
  await uch({});
  let n = 0;
  W.C.xato = (x) => x === "InsertText" && ++n === 3;
  W.kochiradi("Gap uch", "Gap bir"); await assert.rejects(avto());
  W.C.xato = null; await avto();
  assert.equal(govda(), TARTIB);
});
sinov("havola qo‘yishda ro‘yxat tuzilmasa, keyin tuzaladi", async () => {
  hujjat([S("KIRISH"), "Gap bir."]); W.kursor("Gap bir");
  await assert.rejects(qoy([{ c: A }], { tuz: async () => { throw new Error("yiqildi"); } }), /yiqildi/);
  await yangila(); assert.equal(govda(), "Gap bir⟦[1]⟧.¶");
});
sinov("kutubxonadagi tuzatish hujjatga o‘tadi, eskisi qaytarmaydi", async () => {
  await uch({}, true);
  const yangi = Object.assign({}, A, { title: "Alfa asar: tuzatilgan", v: "2026-01-02" }), q = (x) => avto({ kutubxona: new Map([["a", x]]) });
  bor((await q(yangi)).izoh.join(), /^1 ta manbaning/); bor(qatorlar()[0], /Alfa asar: tuzatilgan/);
  assert.equal((await q(yangi)).ozgardi, 0); assert.equal((await q(A)).ozgardi, 0);
});
sinov("bob nusxasi, takror manba va til tanlovi", async () => {
  await uch({}); W.nusxala("Gap ikki", "Gap bir"); await avto();
  assert.equal(govda(), "Gap ikki⟦[1; 7-b.]⟧.¶Gap bir⟦[2]⟧.¶Gap ikki⟦[1; 7-b.]⟧.¶Gap uch⟦[3]⟧.¶");
  hujjat([S("KIRISH"), "Gap bir.", "Gap ikki.", S(RY)]);
  W.kursor("Gap bir"); await qoy([{ c: A }]);
  W.kursor("Gap ikki"); const n = await qoy([{ c: Object.assign({}, A, { id: "a2" }), b: "3", l: "ru" }]);
  await royxat();
  assert.equal(govda(), "Gap bir⟦[1]⟧.¶Gap ikki⟦[1; 3-b.]⟧.¶"); assert.equal(qatorlar().length, 1);
  bor(n.izoh.join(), /1 ta takror manba/);
});
sinov("birinchi versiyada qo‘yilgan havolalar", async () => {
  hujjat([S("KIRISH"), "Gap bir{oak-manba-h1|[1; 5-b.]}.", "Gap ikki{oak-manba-h2|[2]}.", "Uch{oak-manba-yoq|[9]}.", S(RY), ["1. Karimov", { blok: "oak-royxat" }]]);
  sozlama.oakAdabiyotlar = JSON.stringify({ stil: "OAKUZ-koptilli.csl", manbalar: { a: A, b: B }, havolalar: { h1: [{ id: "a", bet: "5" }], h2: [{ id: "b", bet: "" }] } });
  bor((await yangila()).izoh.join(), /1 ta havolaning ma’lumoti topilmadi/);
  assert.equal(W.belgilar().filter((c) => c.tag.startsWith("oak-manba2-")).length, 2);
  bor(sozlama.oakAdabiyotlar, /manbalar/); // topilmagani bor ekan, eski ma'lumot turadi
});
sinov("alifbo tartibiga o‘tish", async () => {
  await uch({}, true);
  const s = H.ombor(); s.stil = "OAKUZ-alifbo.csl"; await H.saqla(s); await yangila();
  assert.equal(govda(), "Gap bir⟦[2]⟧.¶Gap ikki⟦[1; 7-b.]⟧.¶Gap uch⟦[3]⟧.¶"); bor(qatorlar()[0], /^1\. Aliyev/);
});
sinov("havola atrofdagi matn ko‘rinishini oladi va saqlaydi", async () => {
  hujjat([S("KIRISH"), ["Gap bir.", { Name: "Times New Roman", Size: 14, Bold: true }]]);
  W.kursor("Gap bir"); await qoy([{ c: A }]); W.kursor("[1", { ichida: true }); await qoy([{ c: D }]);
  const p = W.abzaslar()[1];
  assert.deepEqual([p.matn, p.shrift, p.olcham, p.qalin], ["Gap bir[1; 2].", "Times New Roman", 14, true]);
});
sinov("jadvaldagi havola, bo‘shab qolgan ro‘yxat", async () => {
  hujjat([S("KIRISH"), "Gap bir.", { jadval: ["Katak bir", "Katak ikki"] }, S(RY)]);
  W.kursor("Katak ikki"); await qoy([{ c: A }]); W.kursor("Gap bir"); await qoy([{ c: B }]); await royxat();
  bor(W.chiz(), /Gap bir⟦\[1\]⟧.*Katak ikki⟦\[2\]⟧/);
  W.ochiradi("[1]"); W.ochiradi("[2]"); await avto(); bor(W.chiz(), /\[Adabiyotlar ro‘yxati bo‘sh\]/);
  W.kursor("Gap bir"); await qoy([{ c: D }]); assert.equal(qatorlar().length, 1);
});
sinov("ikkita ro‘yxat: tugmasiz yangilash to‘xtaydi", async () => {
  hujjat([S("KIRISH"), `Gap{${M.joyla([{ c: A }])}|[7]}.`, S(RY), ["1. Eski", { blok: "oak-royxat" }], ["1. Ikkinchi", { blok: "oak-royxat" }]]);
  bor((await avto()).toxta, /2 ta adabiyotlar ro‘yxati/); bor(W.chiz(), /\[7\]/);
  await yangila(); bor(W.chiz(), /⟦\[1\]⟧.*1\. Eski.*1\. Ikkinchi/);
});
sinov("400 ta havola ham kam so‘rov bilan yangilanadi", async () => {
  const a = Array.from({ length: 400 }, (_, i) => `Gap ${i}.{${M.joyla([{ c: manba("m" + (i % 150), "Asar " + (i % 150), "M" + (i % 150), 2000) }])}|[${i}]}`);
  for (const xulq of [{}, { tartibsiz: true }]) {
    hujjat([S("KIRISH"), ...a, S(RY)], xulq); await yangila();
    bor(W.chiz(), /Gap 149\.⟦\[150\]⟧¶Gap 150\.⟦\[1\]⟧¶Gap 151\.⟦\[2\]⟧/);
    assert.ok(W.S.sync < 60, `${W.S.sync} so'rov`);
    const s = W.S.sync; await avto(); assert.ok(W.S.sync - s <= 6, `o'zgarishsiz ${W.S.sync - s} so'rov`);
  }
});

// ---------- Rasm va jadvallar ----------
const raqamla = (q) => Word.run((c) => H.raqamlarniYangila(c, q));
const bob = (xulq) => hujjat([S("I BOB. NOM"), "Matn bir (1.1-rasmga qarang).", O("1.1-rasm. Alfa"), "Matn ikki, 1.1 va 1.2-rasmlarda.", O("1.2-rasm. Beta"),
  S("II BOB. NOM"), "Matn uch 1.1-jadvalda.", ["2.1-jadval", { Alignment: "Right" }], O("Gamma"), { jadval: ["a", "b"] }, "Matn to‘rt 2.1-jadvalda."], xulq);

for (const [v, xulq] of Object.entries({ "1.3": { api: 1.3 }, "1.6": {}, veb: { web: true, tartibsiz: true }, "Track Changes": { kuzatuv: "TrackAll" } })) {
  sinov(`${v}: rasm va jadval raqamlari`, async () => {
    bob(xulq); assert.equal(await raqamla({ avto: true }), null); // tugma bosilmaguncha qo'lda yozilganiga tegilmaydi
    let n = await raqamla();
    assert.deepEqual([n.rasm, n.jadval, n.ozgardi, n.izoh], [2, 1, 0, []]);
    assert.equal(W.chiz(), "I BOB. NOM¶Matn bir (⟦1.1⟧-rasmga qarang).¶⟦1.1⟧-rasm. Alfa¶Matn ikki, ⟦1.1⟧ va ⟦1.2⟧-rasmlarda.¶⟦1.2⟧-rasm. Beta¶" +
      "II BOB. NOM¶Matn uch 1.1-jadvalda.¶⟦2.1⟧-jadval¶Gamma¶<jadval>a¶b¶</jadval>Matn to‘rt ⟦2.1⟧-jadvalda.¶");
    W.kochiradi("Beta", "Matn bir"); n = await raqamla({ avto: true });
    assert.equal(n.ozgardi, 5);
    bor(W.chiz(), /^I BOB\. NOM¶⟦1\.1⟧-rasm\. Beta¶Matn bir \(⟦1\.2⟧-rasmga qarang\)\.¶⟦1\.2⟧-rasm\. Alfa¶Matn ikki, ⟦1\.2⟧ va ⟦1\.1⟧-rasmlarda/);
    assert.equal((await raqamla({ avto: true })).ozgardi, 0);
    W.abzasOchir("Alfa"); n = await raqamla({ avto: true });
    bor(W.chiz(), /\(⟦\?⟧-rasmga qarang\)/); bor(n.izoh.join(), /^2 ta havola/);
    assert.equal(W.kuzatuv, xulq.kuzatuv || "Off");
  });
}
sinov("yangi bob qo‘shilsa, keyingi boblar raqami suriladi", async () => {
  bob(); await raqamla(); W.abzasQoy("I BOB. YANGI", "I BOB. NOM", { StyleBuiltIn: "Heading1" }); await raqamla({ avto: true });
  bor(W.chiz(), /⟦2\.1⟧-rasm\. Alfa.*⟦3\.1⟧-jadval¶.*Matn to‘rt ⟦3\.1⟧-jadvalda/);
});
for (const [v, xulq] of Object.entries({ "1.3": { api: 1.3 }, "1.6": {}, veb: { web: true } })) sinov(`${v}: nom va ishora qo‘yish`, async () => {
  hujjat([S("I BOB. NOM"), ["[rasm]", { Alignment: "Centered", list: "1.", Bold: true, Color: "#FF0000" }], "Matn.", { jadval: ["katak", "ikki"] }, "Oxiri."], xulq);
  W.kursor("[rasm]"); await Word.run((c) => H.nomQoy(c, "rasm", "Alfa", "rasm"));
  const [rasm, nom] = W.abzaslar().slice(1, 3);
  assert.deepEqual([rasm.list, nom.matn, nom.list, nom.Alignment, nom.qalin, nom.rang, nom.shrift, nom.olcham], ["1.", "1.1-rasm. Alfa", null, "Centered", false, "#000000", "Times New Roman", 12]);
  W.kursor("katak"); const n = await Word.run((c) => H.nomQoy(c, "jadval", "Beta", "jadval"));
  bor(W.chiz(), /Matn\.¶⟦1\.1⟧-jadval¶Beta¶<jadval>/);
  assert.deepEqual(W.abzaslar().filter((p) => /jadval$|Beta/.test(p.matn)).map((p) => p.Alignment), ["Right", "Centered"]);
  const id = n.yozuvlar.find((y) => y.tur === "jadval").id;
  W.kursor("Oxiri"); await Word.run((c) => H.ishoraQoy(c, " (1.1-jadvalga qarang)", "1.1", id)); W.yozadi(" davomi");
  bor(W.chiz(), /Oxiri \(⟦1\.1⟧-jadvalga qarang\) davomi\./);
});
sinov("katakdagi rasm, nusxa, raqam ichida davom ettirilgan matn", async () => {
  hujjat([S("I BOB. NOM"), { jadval: ["[rasm]", "izoh"] }, "Matn 1.1-rasmda."]);
  W.kursor("[rasm]"); await Word.run((c) => H.nomQoy(c, "rasm", "Alfa", "rasm"));
  assert.equal(W.chiz(), "I BOB. NOM¶<jadval>[rasm]¶⟦1.1⟧-rasm. Alfa¶izoh¶</jadval>Matn ⟦1.1⟧-rasmda.¶");
  bob(); await raqamla(); W.nusxala("Alfa", "Matn ikki"); await raqamla({ avto: true });
  bor(W.chiz(), /⟦1\.1⟧-rasm\. Alfa¶⟦1\.2⟧-rasm\. Alfa¶Matn ikki, ⟦1\.1⟧ va ⟦1\.3⟧-rasmlarda\.¶⟦1\.3⟧-rasm\. Beta/);
  bob(); await raqamla(); W.kursor("bir (1.1", { ichida: true }); W.yozadi(" qarang");
  assert.deepEqual(await raqamla({ avto: true }), { kut: true });
  W.kursor("II BOB"); W.kochiradi("Beta", "Matn bir"); await raqamla({ avto: true });
  bor(W.chiz(), /Matn bir \(⟦1\.2⟧ qarang-rasmga/);
});
sinov("avtomatik raqamlangan bob, bo‘shagan ishora, Ctrl+Z", async () => {
  hujjat([["BOB. NOM", { StyleBuiltIn: "Heading1", list: "I" }], "Matn 1.1-rasmda.", O("1.1-rasm. Alfa")]);
  assert.deepEqual((await raqamla()).izoh, []);
  W.ochiradi("1.1"); await raqamla({ avto: true }); assert.equal(W.belgilar().length, 1);
  bob({ tarix: true }); await raqamla(); W.tarixniTozala(); W.kochiradi("Beta", "Matn bir");
  const surildi = W.chiz();
  await raqamla({ avto: true }); W.bekorQil(W.tarixSoni - 1);
  assert.equal((await raqamla({ avto: true })).bekor, true); assert.equal(W.chiz(), surildi);
  assert.equal((await raqamla()).ozgardi, 5);
});

// ---------- Titul va avtoreferat ----------
const QIYMAT = { tashkilot: "Milliy universitet", muallif: "Karimov Anvar", mavzu: "Mavzu & nom", ixtisoslik: "08.00.05 – Iqtisodiyot", tarmoq: "Iqtisodiyot", rahbar: "Aliyev B.", uok: "330", shahar: "Toshkent", yil: "2027" };
const titul = (q) => Word.run((c) => H.titulQoy(c, Object.assign({ tur: "dissertatsiya", daraja: "PhD", yozuv: "lotin", qiymatlar: QIYMAT }, q)));
const satrlar = () => W.abzaslar().map((p) => p.matn);
for (const [nom, xulq] of Object.entries({ "1.3": { api: 1.3 }, "1.6": {}, veb: { web: true }, kuzatuv: { kuzatuv: "TrackAll" } })) {
  sinov(`titul qo‘yiladi, keyin yangilanadi: ${nom}`, async () => {
    hujjat([S("KIRISH"), "Matn."], xulq);
    const n = await titul();
    assert.equal(n.yangi, true);
    assert.deepEqual(satrlar(), ["MILLIY UNIVERSITET", "Qo‘lyozma huquqida", "UO‘K: 330", "KARIMOV ANVAR", "MAVZU & NOM", "08.00.05 – Iqtisodiyot", "Iqtisodiyot fanlari bo‘yicha falsafa doktori (PhD)",
      "ilmiy darajasini olish uchun tayyorlangan", "DISSERTATSIYA", "Ilmiy rahbar: Aliyev B.", "Toshkent shahri – 2027 yil\f", "KIRISH", "Matn."]);
    const k = await titul({ qiymatlar: Object.assign({}, QIYMAT, { mavzu: "Yangi mavzu", rahbar: "" }) });
    assert.deepEqual([k.yangi, k.maydon, k.izoh], [false, 1, ""]);
    assert.equal(satrlar()[4], "YANGI MAVZU"); assert.equal(satrlar()[9], "Ilmiy rahbar: Aliyev B."); // bo'sh maydon eskisini o'chirmaydi
    assert.equal(W.abzaslar()[4].olcham, 14); assert.equal(W.kuzatuv, xulq.kuzatuv || "Off");
    assert.equal((await titul()).maydon, 1); assert.equal((await titul()).maydon, 0);
    for (const q of [{ daraja: "DSc" }, { tur: "avtoreferat" }, { yozuv: "kirill" }]) bor((await titul(q)).izoh, /boshqa shaklda/);
  });
}

sinov("titul eski shablondagi o‘rinbosarni almashtiradi, qo‘lda yozilganini aytadi", async () => {
  hujjat([O("[Titul varag‘ini Qoidalarning 1-ilovasidagi shakl bo‘yicha to‘ldiring]"), S("KIRISH")]);
  await titul({ tur: "avtoreferat" });
  yoq(W.chiz(), /Titul varag|\f/); bor(W.chiz(), /¶AVTOREFERATI¶/);
  hujjat([O("MENING TITULIM"), S("KIRISH")]);
  bor((await titul()).izoh, /eski titul/);
  hujjat([""]);
  assert.equal((await titul()).izoh, ""); yoq(W.chiz(), /\f/);
});

sinov("titul maydoni ichidagi kursor boshqa ishlarga xalaqit bermaydi", async () => {
  hujjat([S("KIRISH"), "Gap bir."]);
  await titul(); W.kursor("MAVZU", { ichida: true }); W.kursor("Gap bir");
  await qoy([{ c: A }]); bor(W.chiz(), /Gap bir⟦\[1\]⟧/);
});

const IR = "E’LON QILINGAN ILMIY ISHLAR RO‘YXATI", ISH = ["I bo‘lim", "1. Alfa.", "II bo‘lim", "2. Beta."];
for (const [nom, xulq] of Object.entries(HAMMASI)) sinov(`e’lon qilingan ishlar: ${nom}`, async () => {
  hujjat([S("KIRISH"), S("ASOSIY MAZMUN"), S(IR), "[Ishlar ro‘yxatini plagin shu yerga qo‘yadi]"], xulq);
  const q = (a) => Word.run((c) => H.ishlarQoy(c, a));
  assert.equal(await q(ISH), "");
  const r = W.abzaslar().filter((p) => p.matn).slice(3);
  assert.deepEqual(r.map((p) => p.matn), ISH);
  assert.deepEqual(r.map((p) => [p.Alignment, p.qalin]), [["Centered", true], ["Justified", false], ["Centered", true], ["Justified", false]]);
  await q(ISH.slice(0, 2));
  assert.deepEqual(satrlar().filter(Boolean).slice(3), ISH.slice(0, 2));
  assert.equal(W.belgilar().length, 1);
});

sinov("e’lon qilingan ishlar: sarlavha yo‘q yoki eski ro‘yxat bor", async () => {
  hujjat([S("KIRISH")]);
  await assert.rejects(Word.run((c) => H.ishlarQoy(c, ISH)), /sarlavhasi topilmadi/);
  hujjat([S("KIRISH"), S("ASOSIY MAZMUN"), S(IR), "1. Eski ish."]);
  bor(await Word.run((c) => H.ishlarQoy(c, ISH)), /eski ro‘yxat/); bor(W.chiz(), /1\. Eski ish\./);
});

// ---------- Tuzilma ----------
const tuzilma = (q) => Word.run((c) => H.tuzilmaQoy(c, Object.assign({ tur: "boblar", daraja: "PhD", yozuv: "lotin", qiymatlar: QIYMAT }, q)));
const boshlar = () => W.abzaslar().filter((p) => p.StyleBuiltIn === "Heading1").map((p) => p.matn + (p.Betdan ? "|bet" : ""));
const TOLIQ = ["ANNOTATSIYA", "MUNDARIJA", "KIRISH", "I BOB. [BOB NOMI]", "II BOB. [BOB NOMI]", "III BOB. [BOB NOMI]", "XULOSA", RY];
for (const [nom, xulq] of Object.entries({ "1.3": { api: 1.3 }, "1.6": {}, veb: { web: true }, kuzatuv: { kuzatuv: "TrackAll" }, "bo‘sh abzas qoladi": { ooxmlBosh: true } })) {
  sinov(`tuzilma bo‘sh hujjatga: ${nom}`, async () => {
    hujjat([""], xulq);
    const n = await tuzilma();
    assert.equal(n.titul.izoh, ""); assert.equal(n.nomlar.length, 6);
    assert.equal(satrlar()[0], "MILLIY UNIVERSITET"); yoq(W.chiz(), /\f/);
    assert.deepEqual(boshlar(), TOLIQ.map((x) => x + "|bet"));
    const oldin = W.chiz(), k = await tuzilma();
    assert.deepEqual([k.nomlar, k.titul.maydon, W.chiz()], [[], 0, oldin]);
    assert.equal(W.kuzatuv, xulq.kuzatuv || "Off");
  });
  sinov(`tuzilma yozilgan hujjatga: ${nom}`, async () => {
    hujjat([S("KIRISH"), "Kirish matnim.", S("I BOB. NAZARIYA"), "Bob matnim.", S("XULOSA"), "Xulosam."], xulq);
    await tuzilma();
    assert.deepEqual(boshlar().map((x) => x.replace("|bet", "")), TOLIQ.map((x) => x.replace("I BOB. [BOB NOMI]", (m, i) => (i ? m : "I BOB. NAZARIYA"))));
    for (const t of ["Kirish matnim.", "Bob matnim.", "Xulosam."]) assert.equal(satrlar().filter((x) => x === t).length, 1);
    assert.equal(satrlar().slice(0, -1).filter((t) => !t).length, xulq.ooxmlBosh ? 1 : 0); // titul ostidagi bitta bo'sh qator zarar qilmaydi
  });
}

sinov("bet uzilishidan keyin yana yangi bet qo‘yilmaydi", async () => {
  hujjat([S("KIRISH"), "Matn."]);
  await titul(); await tuzilma();
  assert.equal(boshlar()[0], "ANNOTATSIYA"); assert.equal(boshlar()[1], "MUNDARIJA|bet");
});

sinov("yangi bob va paragraf: nomi belgilanadi, raqam kursor turgan bobdan", async () => {
  hujjat([S("KIRISH"), S("I BOB. A"), "Birinchi.", S("II BOB. B"), "Ikkinchi.", S("XULOSA")]);
  const q = (x) => Word.run((c) => H.qismQoy(c, x, "lotin"));
  W.kursor("Birinchi");
  assert.equal(await q("paragraf"), "§ 1.1"); W.ochiradi("[Paragraf nomi]"); W.yozadi("Nom");
  W.kursor("Birinchi"); assert.equal(await q("paragraf"), "§ 1.2");
  assert.equal(await q("bob"), "III BOB");
  const t = satrlar();
  assert.deepEqual(t.slice(2, 8), ["Birinchi.", "§ 1.1. Nom", "[Matn]", "§ 1.2. [Paragraf nomi]", "[Matn]", "II BOB. B"]);
  assert.equal(t[9], "III BOB. [BOB NOMI]"); assert.equal(t[t.length - 1], "XULOSA");
  W.yozadi("X"); bor(W.chiz(), /III BOB\. \[BOB NOMI\]X/); // nomi belgilangan
});

sinov("qo‘lda yozilgan sarlavhalarga uslub beriladi, matnga tegilmaydi", async () => {
  hujjat([O("TITUL"), "KIRISH", "Matn.", "I BOB. NAZARIYA", "§ 1.1. Asos", "Matn."]);
  const oldin = W.chiz(), n = await Word.run((c) => H.uslubBer(c));
  assert.deepEqual(n, { bosh: 2, kichik: 1 }); assert.equal(W.chiz(), oldin);
  assert.deepEqual(W.abzaslar().map((p) => [p.StyleBuiltIn, p.Alignment, p.qalin, p.olcham]), [["Normal", "Centered", false, 11], ["Heading1", "Centered", true, 12], ["Normal", "Left", false, 11],
    ["Heading1", "Centered", true, 12], ["Heading2", "Centered", true, 12], ["Normal", "Left", false, 11]]);
});

// ---------- Formulalar ----------
const E1 = (t) => [t, { Name: "Cambria Math" }], formulaQoy = () => Word.run((c) => H.formulaQoy(c));
for (const [nom, xulq] of Object.entries({ "1.3": { api: 1.3 }, "1.6": {}, tartibsiz: { tartibsiz: true }, veb: { web: true }, kuzatuv: { kuzatuv: "TrackAll" }, "bo‘sh abzas qoladi": { ooxmlBosh: true } })) {
  sinov(`formula raqamlanadi, ko‘chsa va o‘chsa yangilanadi: ${nom}`, async () => {
    hujjat([S("I BOB. A"), "Bir.", E1("E=m"), "Ikki.", E1("F=a"), "Uch.", S("II BOB. B"), E1("G=b"), "Oxiri."], xulq);
    for (const f of ["E=m", "F=a", "G=b"]) { W.kursor(f); var n = await formulaQoy(); }
    assert.deepEqual([n.formula, n.rasm, n.yozuvlar.map((y) => y.yangi + y.nom)], [3, 0, ["1.1E=m", "1.2F=a", "2.1G=b"]]);
    assert.equal(W.kuzatuv, xulq.kuzatuv || "Off");
    const t = W.chiz().replace(/¶¶/g, "¶");
    bor(t, /Bir\.¶<jadval>¶E=m¶\(⟦1\.1⟧\)¶<\/jadval>Ikki\.¶<jadval>¶F=a¶\(⟦1\.2⟧\)¶<\/jadval>Uch\./);
    assert.equal(W.abzaslar().filter((p) => !p.jadval && !p.matn).length, 0); // ortiqcha bo'sh qator yo'q
    W.kursor("Uch"); await Word.run((c) => H.ishoraQoy(c, " ((1.2)-formulaga qarang)", "1.2", n.yozuvlar[1].id));
    bor(W.chiz(), /Uch \(\(⟦1\.2⟧\)-formulaga qarang\)\./);
    W.ochiradi("E=m"); const e = W.belgilar().find((c) => c.text === "1.1"); await Word.run(async (c) => { c.document.contentControls.getByIdOrNullObject(e.id).delete(false); await c.sync(); });
    W.kuzatuv = "Off"; await raqamla({ avto: true });
    bor(W.chiz(), /F=a¶\(⟦1\.1⟧\)/); bor(W.chiz(), /Uch \(\(⟦1\.1⟧\)-formulaga/);
    W.kursor("F=a"); await assert.rejects(formulaQoy(), /raqamlangan/);
  });
}

sinov("formula: qo‘lda yozilgan raqam va havola ulanadi", async () => {
  hujjat([S("I BOB. A"), "a=b\t(1.5)", "(1.5)-formulaga ko‘ra 3 formula."]);
  const n = await raqamla(); assert.equal(n.formula, 1); bor(W.chiz(), /a=b\t\(⟦1\.1⟧\)¶\(⟦1\.1⟧\)-formulaga ko‘ra 3 formula/);
});

sinov("formula: yo‘qolsa eskisi o‘chirilmaydi, noto‘g‘ri joyda sababi aytiladi", async () => {
  hujjat([S("I BOB. A"), E1("E=m"), "Oddiy gap.", { jadval: ["x=1"] }, E1("Z=1")], { formulaYoq: true });
  W.kursor("E=m"); await assert.rejects(formulaQoy(), /ko‘chira olmadi/); assert.equal(W.abzaslar().filter((p) => p.matn === "E=m" && !p.jadval).length, 1); assert.ok(!W.chiz().includes("(⟦0⟧)"));
  W.kursor("Oddiy"); await assert.rejects(formulaQoy(), /formula turgan qatorga/);
  W.kursor("x=1"); await assert.rejects(formulaQoy(), /jadval ichida/);
  hujjat([S("I BOB. A"), E1("Z=1")]); W.kursor("Z=1"); await formulaQoy(); // hujjatning oxirgi qatori
  bor(W.chiz(), /Z=1¶\(⟦1\.1⟧\)¶<\/jadval>¶$/);
});

sinov("tekshirish uchun formulalar topiladi", async () => {
  hujjat([S("I BOB. A"), E1("E=m"), E1("F=a"), "a = b degan oddiy gap yozilgan.", "", { jadval: ["(5)"] }]);
  W.kursor("E=m"); await formulaQoy();
  const a = await Word.run(async (c) => { const t = c.document.body.paragraphs, m = await H.oqi(c, t, true); await H.formulalarniTop(c, t, m); return m; });
  assert.deepEqual(a.filter((p) => p.formula).map((p) => [p.text, p.formula]), [["(1.1)", "raqamli"], ["F=a", "raqamsiz"]]);
});

sinov("qo‘lda yozilgan raqam birinchi bosishdayoq to‘g‘rilanadi", async () => {
  hujjat([S("I BOB. A"), "1.5-rasmda.", "1.5-rasm. X"]);
  assert.equal((await raqamla()).ozgardi, 2); bor(W.chiz(), /⟦1\.1⟧-rasmda\.¶⟦1\.1⟧-rasm\. X/);
});
