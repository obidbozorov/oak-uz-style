/* global OakTil, OakAtama, OakAvtoreferat, Office, Word */
// @ts-check
/* Word hujjati bilan ishlash: rasm va jadval raqamlari, havolalar, adabiyotlar ro'yxati. Plagin oynasi bu yerda ishlatilmaydi. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("./qoidalar.js"), require("./raqamlash.js"), require("./manbalar.js"), require("./titul.js"), require("./tuzilma.js"), require("./formula.js"), require("./atama.js"), require("./avtoreferat.js"));
  else root.OakHujjat = factory(root.OakQoidalar, root.OakRaqamlash, root.OakManbalar, root.OakTitul, root.OakTuzilma, root.OakFormula, OakAtama, OakAvtoreferat);
})(/** @type {any} */ (typeof self !== "undefined" ? self : this), function (Q, R, M, T, Z, F, At, A) {
  "use strict";
  const _ = typeof OakTil !== "undefined" ? OakTil : require("./til.js"); // matnlarni oyna tiliga o'giradi

  const ROYXAT = "oak-royxat", ISHLAR = "oak-ishlar", ESKI = "oak-manba-", SOZLAMA = "oakAdabiyotlar", TIL = "oakHujjatTili";
  const KUZATUV = _.n("Word yozilgan matnni kutilgandek qabul qilmadi. “Ko‘rib chiqish” (Review) bo‘limida Track Changes yoqilgan bo‘lsa, uni o‘chirib, tugmani qayta bosing.");

  const bor = (toplam, v) => Office.context.requirements.isSetSupported(toplam, v);
  const bizniki = (teg) => String(teg).startsWith("oak-") && !String(teg).startsWith(T.TEG); // titul maydonlari oddiy matn
  const yangiId = () => Math.random().toString(36).slice(2, 10);
  /** Sababi ma'lum xato: matni foydalanuvchiga shundayligicha ko'rsatiladi. */
  const xato = (matn, kod) => Object.assign(new Error(matn), { kod: kod || "holat" });

  // ---------- Hujjat ichida saqlanadigan ma'lumot ----------
  /** @returns {{stil: string, royxat: Object<string, {a: string, q?: string}>, ishlar?: {c: any, b: number}[], manbalar?: any, havolalar?: any}} */
  function ombor() {
    const x = Office.context.document.settings.get(SOZLAMA);
    return Object.assign({ stil: "OAKUZ-koptilli.csl", royxat: {} }, x ? JSON.parse(x) : null);
  }
  /** Foydalanuvchi shu hujjat uchun tanlagan til (atama.js). Tanlanmagan bo'lsa null */
  const tilniOl = () => { const t = Office.context.document.settings.get(TIL); return At.TILLAR.includes(t) ? t : null; };
  const tilniSaqla = (til) => { const s = Office.context.document.settings; s.set(TIL, til); s.saveAsync(() => {}); };
  /** Hujjat matni qaysi tilda. @param {Word.RequestContext} context */
  async function tilniAniqla(context) {
    const p = context.document.body.paragraphs;
    p.load("items/text");
    await context.sync();
    return At.aniqla(p.items);
  }
  const saqla = (s) => new Promise((/** @type {(x?: any) => void} */ ok) => {
    const yangi = JSON.stringify(s), sozlama = Office.context.document.settings;
    if (yangi === sozlama.get(SOZLAMA)) { ok(); return; }
    sozlama.set(SOZLAMA, yangi);
    sozlama.saveAsync(() => ok()); // saqlanmasa ham havolalar ishlaydi: manbalar ularning o'zida
  });

  // ---------- Umumiy amallar ----------
  /** Raqamni yashirin "content control" ga o'raydi, keyin shu orqali topiladi.
   * @param {Word.Range} joy @param {string} teg @param {string} nom */
  function ula(joy, teg, nom) {
    const c = joy.insertContentControl();
    c.tag = teg;
    c.title = nom;
    c.appearance = "Hidden";
    return c;
  }

  /** Track Changes holatini o'qishga qo'shadi. Keyin kuzatuvmi() bilan so'raladi. @param {Word.RequestContext} context */
  const kuzatuvniOqi = (context) => { if (bor("WordApi", "1.4")) context.document.load("changeTrackingMode"); };
  const kuzatuvmi = (context) => bor("WordApi", "1.4") && context.document.changeTrackingMode !== "Off";

  /** Track Changes yoqilgan bo'lsa, yozish paytida o'chib turadi: aks holda eski raqam ham matnda qolib ketadi.
   * @param {Word.RequestContext} context @param {() => Promise<void>} ish */
  async function kuzatuvsiz(context, ish) {
    if (!kuzatuvmi(context)) { await ish(); return; }
    const d = context.document, eski = d.changeTrackingMode;
    d.changeTrackingMode = "Off";
    try { await ish(); } finally {
      d.changeTrackingMode = eski;
      await context.sync();
    }
  }

  const KORINISH = /** @type {const} */ (["name", "size", "color", "bold", "italic", "underline"]);
  const malum = (x) => x !== null && x !== undefined && x !== "" && x !== "Mixed";
  /** Farq qilgan xossalarnigina yozadi: har bir yozuv Word uchun alohida amal va alohida Ctrl+Z. */
  function moslash(obyekt, kerak) {
    Object.keys(kerak).forEach((k) => { if (malum(kerak[k]) && obyekt[k] !== kerak[k]) obyekt[k] = kerak[k]; });
  }

  /** Matnlarni ko'rinishini saqlab almashtiradi. Avval bittasi yoziladi va Word uni to'g'ri qabul qilgani tekshiriladi.
   * @param {Word.RequestContext} context @param {{c: Word.ContentControl, matn: string}[]} a */
  async function yoz(context, a) {
    if (!a.length) return;
    a.forEach((x) => x.c.font.load(KORINISH.join()));
    await context.sync();
    const eski = a.map((x) => Object.fromEntries(KORINISH.map((k) => [k, x.c.font[k]])));
    for (let i = 0; i < a.length; i = i ? i + 50 : 1) {
      const q = a.slice(i, i ? i + 50 : 1);
      q.forEach((x) => {
        x.c.insertText(x.matn, "Replace");
        x.c.load("text");
        x.c.font.load(KORINISH.join());
      });
      await context.sync();
      if (q.some((x) => M.oddiy(x.c.text) !== x.matn)) throw xato(_(KUZATUV));
      q.forEach((x, j) => moslash(x.c.font, eski[i + j]));
    }
    await context.sync();
  }

  /** Kursor raqam ichida qolib, matn shu yerga yozilgan bo'lsa: chegarani raqamning o'ziga qaytaradi, matnga tegmaydi.
   * @param {Word.RequestContext} context @param {Word.ContentControl} c @param {string} matn */
  async function chegarala(context, c, matn) {
    const r = c.search(matn, { matchCase: true }).getFirstOrNullObject();
    r.load("text");
    c.load("tag,title");
    await context.sync();
    if (r.isNullObject) return null;
    const yangi = ula(r, c.tag, c.title);
    await context.sync();
    c.delete(true);
    yangi.load("id,tag,text");
    await context.sync();
    return yangi;
  }

  /** Yangi yozuv qo'yiladigan joy. Kursor bizning raqam ichida bo'lsa, undan keyin.
   * @param {Word.RequestContext} context */
  async function joyTop(context) {
    const tanlov = context.document.getSelection(), ota = tanlov.parentContentControlOrNullObject;
    ota.load("id,tag,text");
    await context.sync();
    const ichida = !ota.isNullObject && bizniki(ota.tag);
    if (ichida && [ROYXAT, ISHLAR].includes(ota.tag)) throw xato(_`Kursor ${ota.tag === ROYXAT ? _("adabiyotlar") : _("ishlar")} ro‘yxati ichida. Uni matnga qo‘yib, qaytadan bosing.`);
    return { ota: ichida ? ota : null, joy: ichida ? ota.getRange("After") : tanlov.getRange("End") };
  }

  // Foydalanuvchi Ctrl+Z bilan bekor qilgan yangilash tugmasiz qayta yozilmasligi uchun oxirgi yozilganlar eslab qolinadi
  const oxirgi = { raqam: new Set(), havola: new Set() };
  const bekorQilingan = (tur, kalitlar) => kalitlar.length > 0 && kalitlar.every((x) => oxirgi[tur].has(x));

  /** Tugmasiz yangilashdan oldin: kursor bizning raqam ichidami (uni tahrirlayapti) va hujjat saqlanganmi.
   * @param {Word.RequestContext} context @param {{avto?: boolean, saqla?: boolean}} o */
  function avtoHolat(context, { avto, saqla }) {
    if (!avto) return () => ({ ichida: false, saqlangan: false });
    const ota = context.document.getSelection().parentContentControlOrNullObject;
    ota.load("tag");
    if (saqla) context.document.load("saved");
    return () => ({ ichida: !ota.isNullObject && bizniki(ota.tag), saqlangan: Boolean(saqla) && context.document.saved });
  }

  /** Foydalanuvchi hujjatni o'zgartirib saqlagan bo'lsa, undan keyin yangilangan raqamlar ham faylga tushsin.
   * @param {Word.RequestContext} context */
  async function faylgaSaqla(context) {
    try { context.document.save(); await context.sync(); return true; } catch (e) { return false; }
  }

  // ---------- Abzaslar ----------
  const ABZAS = "items/text,items/styleBuiltIn,items/alignment,items/tableNestingLevel,items/isListItem";
  const KORINISHI = ",items/firstLineIndent,items/lineSpacing,items/font/name,items/font/size";

  /** @param {Word.Paragraph} p */
  const model = (p) => ({ text: p.text, builtIn: p.styleBuiltIn, align: p.alignment, table: p.tableNestingLevel > 0, list: p.isListItem });

  /**
   * Abzaslarni o'qiydi. Avtomatik raqamlar ("I BOB.") matnda bo'lmagani uchun sarlavhalarga qo'shib qo'yiladi.
   * @param {Word.RequestContext} context @param {Word.ParagraphCollection} toplam
   * @param {boolean} [korinish]  shrift, xatboshi va qator oralig'i ham o'qilsin (faqat tekshirish uchun kerak)
   */
  async function oqi(context, toplam, korinish) {
    toplam.load(ABZAS + (korinish ? KORINISHI : ""));
    await context.sync();
    const raqamli = toplam.items.map((p) => {
      if (!p.isListItem || !/^Heading/.test(p.styleBuiltIn)) return null;
      const l = p.listItemOrNullObject;
      l.load("listString");
      return l;
    });
    if (raqamli.some(Boolean)) await context.sync();
    return toplam.items.map((p, i) => {
      const m = Object.assign(model(p), korinish ? { first: p.firstLineIndent, line: p.lineSpacing, font: p.font.name, size: p.font.size } : null);
      const l = raqamli[i];
      if (l && !l.isNullObject && l.listString) m.text = l.listString + " " + m.text;
      return m;
    });
  }

  const SHRIFT = { name: Q.ME_YOR.shrift, size: Q.ME_YOR.olcham, color: "#000000", bold: false, italic: false, underline: "None" };
  const ABZASI = { firstLineIndent: 0, leftIndent: 0, rightIndent: 0, spaceBefore: 0, spaceAfter: 0, lineSpacing: Q.ME_YOR.qator };
  /** Plagin qo'ygan abzas: atrofdagi matnning ro'yxat belgisi, qalinligi va rangi unga o'tmasin.
   * @param {Word.Paragraph} p @param {"Centered"|"Right"|"Justified"} tekis @param {boolean} [oqilgan] xossalari o'qilgan: farqinigina yozish */
  function abzas(p, tekis, oqilgan) {
    const kerak = Object.assign({ alignment: tekis }, ABZASI);
    if (oqilgan && p.styleBuiltIn === "Normal") { moslash(p, kerak); moslash(p.font, SHRIFT); return; }
    p.styleBuiltIn = Word.BuiltInStyleName.normal; // uslub qolgan xossalarni o'zgartiradi, shuning uchun birinchi
    Object.assign(p, kerak);
    Object.assign(p.font, SHRIFT);
  }

  // ---------- Rasm va jadval raqamlari ----------
  const RAQAM = "OAK raqami"; // Word'da ko'rinadigan nom
  const raqamTuri = (teg) => [R.YOZUV, R.HAVOLA].find((x) => String(teg).startsWith(x));

  /**
   * @param {Word.RequestContext} context
   * @param {{avto?: boolean, saqla?: boolean, til?: string}} [o] til: hujjat tili; avto: faqat ulangan raqamlar yangilanadi, qo'lda yozilganiga tegilmaydi;
   *   saqla: o'zgarishdan keyin saqlangan hujjat yangilangach yana saqlansin
   */
  async function raqamlarniYangila(context, o = {}) {
    const avto = Boolean(o.avto), holat = avtoHolat(context, o);
    if (avto) {
      const hammasi = context.document.contentControls;
      hammasi.load("items/tag");
      await context.sync();
      if (!hammasi.items.some((c) => raqamTuri(c.tag))) return null;
      if (holat().ichida) return { kut: true };
    }
    const toplam = context.document.body.paragraphs;
    const a = await oqi(context, toplam);

    // 1. Nomlar: oldin ulanganini topamiz, qo'lda yozilganini ulaymiz
    const nomzod = a.map((p, i) => (Q.yozuv(Object.assign({}, p, { table: false })) || Q.formulaRaqami(Object.assign({}, p, { table: false })) ? toplam.items[i].contentControls : null));
    nomzod.forEach((c) => { if (c) c.load("items/tag"); });
    await context.sync();
    const ulangan = nomzod.map((c) => (c ? c.items.find((x) => String(x.tag).startsWith(R.YOZUV)) : null));
    const reja = R.reja(a, ulangan.map((c) => (c ? c.tag.slice(R.YOZUV.length) : null)), yangiId, o.til);
    const ulanadigan = [];
    reja.yozuvlar.forEach((y) => {
      const c = ulangan[y.joy];
      if (y.eski) return;
      if (c) c.tag = R.YOZUV + y.id; // nusxa ko'chirilgan nom: yangi kalit oladi
      else if (!avto) ulanadigan.push({ y, r: toplam.items[y.joy].search(y.raqam).getFirstOrNullObject() });
    });
    ulanadigan.forEach((x) => x.r.load("text"));

    // 2. Matndagi qo'lda yozilgan ishoralar
    const qidiruv = avto ? [] : reja.ishoralar.map((x) => {
      const r = toplam.items[x.joy].search(x.matn, { matchCase: true });
      r.load("items/text");
      return { x, r };
    });
    await context.sync();
    ulanadigan.forEach((x) => { if (!x.r.isNullObject) ula(x.r, R.YOZUV + x.y.id, RAQAM); });
    const topilgan = qidiruv.filter(({ x, r }) => r.items[x.nechanchi]).map(({ x, r }) => {
      const raqam = r.items[x.nechanchi].search(x.raqam).getFirstOrNullObject(), ota = raqam.parentContentControlOrNullObject;
      ota.load("tag");
      return { raqam, ota, id: x.id };
    });
    await context.sync();
    topilgan.forEach((x) => {
      if (!x.raqam.isNullObject && (x.ota.isNullObject || !bizniki(x.ota.tag))) ula(x.raqam, R.HAVOLA + x.id, RAQAM);
    });

    // 3. Hamma ulangan raqamlarni solishtirish
    const barcha = context.document.contentControls; // kutubxona to'plamni eslab qoladi: oldinroq ochilsa, hozir ulangan raqamlar unda bo'lmaydi
    barcha.load("items/id,items/tag,items/text");
    kuzatuvniOqi(context);
    await context.sync();
    const yangi = new Map(reja.yozuvlar.map((y) => [y.id, y.yangi]));
    const yozish = [], tor = [], bosh = [];
    let uzilgan = 0;
    barcha.items.forEach((c) => {
      const tur = raqamTuri(c.tag), n = tur && yangi.get(c.tag.slice(tur.length)), matn = M.oddiy(c.text);
      if (tur && M.boshmi(matn)) { bosh.push(c); return; }
      if (!tur || (!n && tur === R.YOZUV)) return;
      if (!n) uzilgan += 1;
      const raqam = (matn.match(/\d+(?:\.\d+)*|\?/) || [""])[0], kerak = n || "?";
      if (!raqam) return; // raqam o'rniga so'z yozilgan
      const x = { c, matn: kerak, eski: raqam };
      if (raqam !== matn) tor.push(x);
      if (raqam !== kerak) yozish.push(x);
    });
    const soni = (t) => reja.yozuvlar.filter((y) => y.tur === t).length;
    const natija = {
      rasm: soni("rasm"), jadval: soni("jadval"), formula: soni("formula"), ozgardi: yozish.length, bekor: false, saqlandi: false,
      yozuvlar: avto ? reja.yozuvlar.filter((y) => ulangan[y.joy]) : reja.yozuvlar,
      izoh: [
        reja.noaniq.length ? _`Bir xil raqamli nomlar bor edi, shu ishoralarni qo‘lda tekshiring: ${reja.noaniq.join(", ")}.` : "",
        uzilgan ? _`${uzilgan} ta havolaning rasmi, jadvali yoki formulasi o‘chirilgan, raqami o‘rniga “?” qo‘yildi.` : "",
        reja.bobsiz ? _`“${At.bob(o.til || "yangi", "I")}. …” sarlavhasi topilmadi, raqamlar bobsiz qo‘yildi.` : ""].filter(Boolean),
    };
    const kalitlar = yozish.map((x) => `${x.c.id}:${x.eski}>${x.matn}`);
    if (avto && bekorQilingan("raqam", kalitlar)) return Object.assign(natija, { ozgardi: 0, bekor: true });
    if (yozish.length || tor.length || bosh.length) {
      await kuzatuvsiz(context, async () => {
        bosh.forEach((c) => c.delete(false));
        for (const x of tor) x.c = (await chegarala(context, x.c, x.eski)) || x.c;
        await yoz(context, yozish);
      });
      await context.sync();
    }
    if (kalitlar.length) oxirgi.raqam = new Set(kalitlar);
    if (kalitlar.length && holat().saqlangan) natija.saqlandi = await faylgaSaqla(context);
    return natija;
  }

  /** Rasm ostiga yoki jadval ustiga nom qo'yadi (30 va 31-bandlar).
   * @param {Word.RequestContext} context @param {"rasm"|"jadval"} tur @param {string} nom @param {string} til hujjat tili */
  async function nomQoy(context, tur, nom, til) {
    const tanlov = context.document.getSelection();
    const ota = tanlov.parentTableOrNullObject, birinchi = tanlov.tables.getFirstOrNullObject();
    ota.load("rowCount");
    birinchi.load("rowCount");
    await context.sync();
    const jadval = ota.isNullObject ? birinchi : ota; // butun jadval belgilansa, u "ota" bo'lmaydi
    const abzaslar = [];
    if (tur === "rasm") {
      abzaslar.push(tanlov.paragraphs.getLast().insertParagraph(`${At.yozuvi(til, tur, "0")}. ${nom}`, "After"));
    } else {
      const n = jadval.isNullObject ? tanlov.paragraphs.getFirst().insertParagraph(nom, "Before") : jadval.insertParagraph(nom, "Before");
      abzaslar.push(n.insertParagraph(At.yozuvi(til, tur, "0"), "Before"), n);
    }
    abzaslar.forEach((p) => p.load("isListItem"));
    const r = abzaslar[0].search("0").getFirst();
    await context.sync();
    abzaslar.forEach((p, i) => {
      if (p.isListItem) p.detachFromList();
      abzas(p, tur === "jadval" && !i ? "Right" : "Centered");
    });
    ula(r, R.YOZUV + yangiId(), RAQAM);
    await context.sync();
    return raqamlarniYangila(context, { til });
  }

  /** Kursor turgan qatordagi formulani o'rtaga, raqamini o'ng chetga qo'yadi (32-band).
   * @param {Word.RequestContext} context @param {string} [til] */
  async function formulaQoy(context, til) {
    const p = context.document.getSelection().paragraphs.getFirst(), k = p.parentTableOrNullObject, keyingi = p.getNextOrNullObject();
    const belgilar = k.getRange().contentControls;
    k.load("rowCount"); belgilar.load("items/tag"); keyingi.load("text");
    const x = p.getOoxml();
    kuzatuvniOqi(context);
    await context.sync();
    if (!k.isNullObject) {
      const bizda = belgilar.items.some((c) => String(c.tag).startsWith(R.YOZUV + R.F));
      throw xato(bizda ? _("Bu formula raqamlangan. Raqamini o‘chirmoqchi bo‘lsangiz, butun qatorni o‘chiring.") : _("Formula jadval ichida turibdi. Uni oddiy qatorga chiqarib, qaytadan bosing."));
    }
    const t = F.tahlil(x.value), sabab = F.sabab(t), teg = R.YOZUV + R.F + yangiId();
    if (sabab) throw xato(sabab);
    await kuzatuvsiz(context, async () => {
      p.getRange("Start").insertOoxml(F.jadvalga(x.value, t, teg, RAQAM), "Start");
      const raqam = context.document.body.getRange("Content").contentControls.getByTag(teg).getFirstOrNullObject(), qator = raqam.getRange().parentTableOrNullObject;
      raqam.load("tag");
      qator.load("rowCount");
      await context.sync();
      const ichi = qator.isNullObject ? null : qator.getRange().getOoxml();
      await context.sync();
      // Yangi joyda formulaning o'zi ham borligiga ishonch hosil qilmaguncha eskisi o'chirilmaydi
      if (!ichi || !F.bormi(ichi.value, t.tur)) {
        if (ichi) { qator.delete(); await context.sync(); }
        throw xato(_("Word formulani yangi qatorga ko‘chira olmadi, formulangiz joyida qoldi. Uni Word’ning o‘zida (Insert → Equation) qaytadan yozib ko‘ring."));
      }
      raqam.appearance = "Hidden";
      if (keyingi.isNullObject) p.clear(); else p.delete(); // hujjatning oxirgi abzasi o'chmaydi
      // Word jadval bilan eski qator orasida bo'sh abzas qoldirishi mumkin. Orada foydalanuvchining matni bo'lmaydi
      for (let n = 0; n < 3; n++) {
        const oldingi = (keyingi.isNullObject ? p : keyingi).getPreviousOrNullObject();
        oldingi.load("text,tableNestingLevel");
        await context.sync();
        if (oldingi.isNullObject || oldingi.tableNestingLevel || M.oddiy(oldingi.text)) break;
        oldingi.delete();
      }
    });
    return raqamlarniYangila(context, { til });
  }

  const FORMULA_SONI = 60; // har biri alohida o'qiladi, tekshirish cho'zilib ketmasin
  /** Tekshirish uchun formulalarni belgilaydi: p.formula = "raqamli" | "raqamsiz". Topa olmasa, qolgan tekshiruvga xalaqit bermaydi.
   * @param {Word.RequestContext} context @param {Word.ParagraphCollection} toplam @param {any[]} a */
  async function formulalarniTop(context, toplam, a) {
    const raqamlar = a.map((p, i) => (p.table && Q.formulaRaqami(Object.assign({}, p, { table: false })) ? { p, c: toplam.items[i].contentControls } : null)).filter(Boolean);
    raqamlar.forEach((x) => x.c.load("items/tag"));
    await context.sync();
    raqamlar.forEach((x) => { if (x.c.items.some((c) => String(c.tag).startsWith(R.YOZUV + R.F))) x.p.formula = "raqamli"; });
    // Word tenglamani matnda 𝑥 kabi maxsus harflar bilan yoki bo'sh beradi
    const nomzod = a.map((p, i) => ({ p, i })).filter(({ p }) => !p.table && !p.list && !/^(Heading|Toc|Title)/.test(p.builtIn) && p.text.length < 200 && !Q.formulaRaqami(p) &&
      (!p.text.trim() || /[\u{1D400}-\u{1D7FF}]|[=≈≤≥∑∫]/u.test(p.text)) && !/\p{L}{4,}\s+\p{L}{4,}/u.test(p.text));
    nomzod.sort((x, y) => Number(!x.p.text.trim()) - Number(!y.p.text.trim()) || x.i - y.i);
    const q = nomzod.slice(0, FORMULA_SONI);
    for (let n = 0; n < q.length; n += 10) {
      const b = q.slice(n, n + 10).map((x) => ({ p: x.p, o: toplam.items[x.i].getOoxml() }));
      await context.sync();
      b.forEach((x) => { if (F.tahlil(x.o.value).tur === "tenglama") x.p.formula = "raqamsiz"; });
    }
  }

  /** Matnga "(1.1-rasmga qarang)" kabi ishora qo'yadi.
   * @param {Word.RequestContext} context @param {string} matn @param {string} raqam @param {string} id */
  async function ishoraQoy(context, matn, raqam, id) {
    const { joy } = await joyTop(context);
    const r = joy.insertText(matn, "End");
    ula(r.search(raqam).getFirst(), R.HAVOLA + id, RAQAM);
    r.getRange("End").select();
    await context.sync();
  }

  // ---------- Havolalar ----------
  /** Word to'plamni doim ham matndagi tartibda bermaydi, raqamlar esa tartibga bog'liq. Shuning uchun har safar tekshiriladi.
   * @param {Word.RequestContext} context @param {{c: Word.ContentControl, r?: Word.Range}[]} a  shu massivning o'zi tartiblanadi */
  async function tartibla(context, a) {
    if (a.length < 2) return;
    const joyi = (x) => (x.r = x.r || x.c.getRange());
    /** Har bir [x, y] uchun: x y dan keyin turibdimi? */
    const keyinmi = async (juftlar) => {
      const r = juftlar.map(([x, y]) => joyi(x).compareLocationWith(joyi(y)));
      await context.sync();
      return r.map((v) => /After$/.test(v.value));
    };
    const yonma = () => keyinmi(a.slice(1).map((x, i) => [a[i], x]));
    try {
      let k = await yonma();
      const buzuq = k.some(Boolean);
      if (buzuq && tartibla.oxirgi.size) { // oldingi safar topilgan tartibdan boshlaymiz
        const t = (x) => (tartibla.oxirgi.has(x.c.id) ? tartibla.oxirgi.get(x.c.id) : Infinity);
        a.sort((x, y) => (t(x) === t(y) ? 0 : t(x) - t(y)));
        k = await yonma();
      }
      // Tartibli bo'laklar juftlab birlashtiriladi: kichigining har bir elementi kattasidan bir vaqtda izlanadi
      let bolak = [[a[0]]];
      k.forEach((x, i) => { if (x) bolak.push([a[i + 1]]); else bolak[bolak.length - 1].push(a[i + 1]); });
      while (bolak.length > 1) {
        const juft = [], izla = [];
        for (let i = 0; i + 1 < bolak.length; i += 2) {
          const [kichik, katta] = bolak[i].length < bolak[i + 1].length ? [bolak[i], bolak[i + 1]] : [bolak[i + 1], bolak[i]];
          const j = { kichik: kichik.map((x) => ({ x, a: 0, b: katta.length, katta })), katta };
          juft.push(j);
          izla.push(...j.kichik);
        }
        for (let q = izla; q.length; q = q.filter((y) => y.a < y.b)) {
          const soni = Math.min(15, Math.max(1, Math.floor(400 / q.length)));
          const nuqta = q.map((y) => [...new Set(Array.from({ length: soni }, (_, t) => y.a + Math.floor(((t + 1) * (y.b - y.a)) / (soni + 1))))]);
          const r = await keyinmi(q.flatMap((y, i) => nuqta[i].map((n) => [y.x, y.katta[n]])));
          let t = 0;
          q.forEach((y, i) => nuqta[i].forEach((n) => { if (r[t++]) y.a = Math.max(y.a, n + 1); else y.b = Math.min(y.b, n); }));
        }
        const yangi = juft.map((j) => {
          const r = [];
          let t = 0;
          j.katta.forEach((x, n) => { while (t < j.kichik.length && j.kichik[t].a <= n) r.push(j.kichik[t++].x); r.push(x); });
          return r.concat(j.kichik.slice(t).map((y) => y.x));
        });
        if (bolak.length % 2) yangi.push(bolak[bolak.length - 1]);
        bolak = yangi;
      }
      a.splice(0, a.length, ...bolak[0]);
      tartibla.oxirgi = new Map(buzuq ? a.map((x, i) => [x.c.id, i]) : []);
      a.forEach((x) => { if (x.r) x.r.untrack(); });
    } catch (e) {
      if (!/NotImplemented|ApiNotFound/.test(e.code)) throw e; // solishtirib bo'lmasa, Word bergan tartib qoladi
    }
  }
  tartibla.oxirgi = new Map();

  /** Havola tarkibi: tegning o'zidan yoki (birinchi versiyada qo'yilgan bo'lsa) hujjat sozlamasidan. */
  function tarkib(teg, s) {
    const m = M.och(teg);
    if (m) return m;
    const h = String(teg).startsWith(ESKI) && s.havolalar && s.havolalar[teg.slice(ESKI.length)];
    return h && h.every((x) => s.manbalar[x.id]) ? h.map((x) => ({ c: s.manbalar[x.id], b: x.bet })) : null;
  }

  /**
   * Havola raqamlari va adabiyotlar ro'yxatini yangilaydi.
   * @param {Word.RequestContext} context
   * @param {{tuz: (yozuvlar: any, havolalar: any[]) => Promise<any>, til?: string, kutubxona?: Map<string, any>, avto?: boolean, saqla?: boolean,
   *   qayta?: boolean, yangi?: number}} o
   *   tuz: raqam va ro'yxat matnini yasaydi; kutubxona: Mendeley'dagi manbalar; avto, saqla: raqamlarniYangila dagidek;
   *   qayta: ro'yxatdagi qo'lda qilingan o'zgarishlar ham almashtirilsin; yangi: hozir qo'yilgan havolaning id si
   * @returns hujjatda plagin qo'ygan havola ham, ro'yxat ham bo'lmasa null
   */
  async function havolalarniYangila(context, o) {
    const s = ombor(), k = context.document.body.contentControls, holat = avtoHolat(context, o);
    k.load("items/id,items/tag,items/text");
    kuzatuvniOqi(context);
    await context.sync();
    const royxatlar = k.items.filter((c) => c.tag === ROYXAT);
    const hav = k.items.map((c) => ({ c, m: tarkib(c.tag, s), matn: c.text, teg: !M.och(c.tag), h: null })).filter((x) => x.m);
    const begona = k.items.filter((c) => /^oak-manba/.test(c.tag)).length - hav.length;
    if (o.yangi !== undefined && !hav.some((x) => x.c.id === o.yangi)) {
      throw xato(_("Havola faqat asosiy matnga qo‘yiladi. Satr osti izohi, kolontitul yoki yozuv maydoniga (text box) qo‘yib bo‘lmaydi."), "joy");
    }
    if (!hav.length && !royxatlar.length && !begona) return null;
    if (holat().ichida) return { kut: true };
    await tartibla(context, hav);

    // Track Changes yoqilganda o'chirilgan havola hujjatda qolib turadi, lekin sanalmasligi kerak
    const kuzatuv = kuzatuvmi(context);
    if (kuzatuv && hav.length) {
      const r = hav.map((x) => x.c.getReviewedText("Current"));
      await context.sync();
      hav.forEach((x, i) => { x.matn = r[i].value; });
    }
    // Hozir o'zgartirilgan havola matni nima bo'lishidan qat'i nazar qaytadan yoziladi
    hav.forEach((x) => { x.h = x.c.id === o.yangi ? { tur: "oz", havola: x.matn, ortiqcha: "" } : M.solishtir(x.matn, x.m); });
    if (hav.some((x) => x.h.tur === "kuzatuv")) throw xato(_(KUZATUV));
    const tirik = hav.filter((x) => x.h.tur !== "bosh"), bosh = kuzatuv ? [] : hav.filter((x) => x.h.tur === "bosh");

    // Qo'lda yozilgan bet va kutubxonadagi yangi ma'lumot havolaga o'tadi
    let yangiManba = new Set();
    tirik.forEach((x) => {
      if (x.h.tur === "bet") { x.m[0].b = x.h.bet; x.teg = true; }
      x.m.forEach((y) => {
        const z = o.kutubxona && o.kutubxona.get(y.c.id);
        if (z && (z.v || "") >= (y.c.v || "") && JSON.stringify(z) !== JSON.stringify(y.c)) { y.c = z; x.teg = true; yangiManba.add(z.id); }
      });
    });
    const eng = {}, til = {};
    tirik.forEach((x) => x.m.forEach((y) => {
      if (!eng[y.c.id] || (y.c.v || "") > (eng[y.c.id].v || "")) eng[y.c.id] = y.c;
      if (y.l) til[y.c.id] = y.l;
    }));
    const yozuvlar = {};
    Object.keys(eng).sort((a, b) => Number(b in s.royxat) - Number(a in s.royxat)).forEach((id) => {
      yozuvlar[id] = til[id] ? Object.assign({}, eng[id], { language: til[id] }) : eng[id];
    });
    const { asosiy, shubhali } = M.takrorlar(yozuvlar);
    tirik.forEach((x) => {
      const bor1 = new Set(), m = x.m.filter((y) => { const t = asosiy[y.c.id] + "|" + (y.b || ""); return !bor1.has(t) && bor1.add(t); });
      if (m.length !== x.m.length) { x.m = m; x.teg = true; }
    });
    const r = await o.tuz(yozuvlar, tirik.map((x) => x.m.map((y) => ({ id: asosiy[y.c.id], bet: y.b }))));

    // Ro'yxat
    const royxat = royxatlar.length === 1 ? royxatlar[0] : null;
    let qatorlar = null, tuzatish = {};
    if (royxat) {
      const p = royxat.paragraphs;
      p.load("items/text");
      await context.sync();
      const hozir = p.items.map((x) => M.oddiy(x.text)).filter(Boolean);
      const asos = Object.assign({}, ...r.royxat.map((x) => ({ [x.id]: { a: x.matn } })), s.royxat);
      const toza = o.qayta || !hozir.some((x) => /^\d+\.\s/.test(x)); // hali to'ldirilmagan yoki butunlay qayta yoziladi
      tuzatish = toza ? {} : M.tuzatishlar(hozir, asos);
      if (tuzatish) {
        qatorlar = r.royxat.map((x) => `${x.raqam}. ${tuzatish[x.id] || x.matn}`);
        if (!qatorlar.length) qatorlar = [At.SOZ[o.til || "yangi"].bosh];
        r.royxat.forEach((x) => { s.royxat[x.id] = tuzatish[x.id] ? { a: x.matn, q: tuzatish[x.id] } : { a: x.matn }; });
        if (qatorlar.join("\n") === hozir.join("\n")) qatorlar = null;
      }
    }

    const raqami = new Map(r.royxat.map((x) => [x.id, x.raqam]));
    const qolda = tirik.filter((x) => x.h.tur === "qolda"), tuzatilgan = Object.keys(tuzatish || {}).filter((id) => raqami.has(id)).length;
    const birlashgan = Object.keys(asosiy).filter((id) => asosiy[id] !== id).length;
    const oxshash = shubhali.map((x) => x.map((id) => raqami.get(asosiy[id])).join(_(" va ")));
    const ortiqcha = royxatlar.length > 1 ? _`Hujjatda ${royxatlar.length} ta adabiyotlar ro‘yxati bor, shuning uchun ular yangilanmadi. Bittasini qoldirib, qolganini o‘chiring.` : "";
    const notanish = tuzatish ? "" : _("Adabiyotlar ro‘yxatida plagin yozmagan qator bor, shuning uchun ro‘yxat yangilanmadi. Uni o‘chiring yoki “Ro‘yxatni boshidan yozish” ni bosing.");
    const natija = {
      havola: tirik.length, manba: r.royxat.length, ozgardi: 0, royxat: Boolean(royxatlar.length), bekor: false, saqlandi: false, til,
      boshidan: !tuzatish || tuzatilgan > 0,
      izoh: [ortiqcha, notanish,
        yangiManba.size ? _`${yangiManba.size} ta manbaning ma’lumoti kutubxonadan yangilandi.` : "",
        qolda.length ? _`${qolda.length} ta havola qo‘lda o‘zgartirilgan, raqami yangilanmadi: ${qolda.slice(0, 3).map((x) => "“" + M.oddiy(x.matn).slice(0, 40) + "”").join(", ")}. Kursorni ustiga qo‘yib, “Kursordagi havolani o‘zgartirish” ni bosing.` : "",
        tuzatilgan ? _`Ro‘yxatda qo‘lda tuzatilgan ${tuzatilgan} ta qator o‘z holicha qoldi.` : "",
        birlashgan ? _`${birlashgan} ta takror manba birlashtirildi.` : "",
        oxshash.length ? _`Bir asar ikki marta kiritilgan bo‘lishi mumkin: ${oxshash.slice(0, 5).join("; ")}.` : "",
        begona ? _`${begona} ta havolaning ma’lumoti topilmadi, ularni qaytadan qo‘ying.` : "",
        k.items.some((c) => /^MENDELEY_CITATION/.test(c.tag)) ? _("Diqqat: hujjatda Mendeley Cite havolalari ham bor. Ikkalasi alohida raqamlaydi, bittasini tanlang.") : ""].filter(Boolean),
    };
    if (o.avto && (ortiqcha || notanish)) return Object.assign(natija, { toxta: ortiqcha || notanish });

    const yozish = tirik.map((x, i) => ({ x, c: x.c, matn: r.havolalar[i] })).filter((y) => y.x.h.tur !== "qolda" && y.x.h.havola !== y.matn);
    const tor = tirik.filter((x) => x.h.ortiqcha && x.h.tur !== "qolda"), teglar = tirik.filter((x) => x.teg);
    const kalitlar = [...yozish.map((y) => `${y.c.id}:${y.x.h.havola}>${y.matn}`), ...bosh.map((x) => `${x.c.id}:x`), ...(qatorlar ? [qatorlar.join("\n")] : [])];
    if (o.avto && bekorQilingan("havola", kalitlar)) return Object.assign(natija, { bekor: true });
    natija.ozgardi = yozish.length + (qatorlar ? 1 : 0);
    teglar.forEach((x) => { x.c.tag = M.joyla(x.m); });
    if (kalitlar.length || tor.length || teglar.length) {
      await kuzatuvsiz(context, async () => {
        bosh.forEach((x) => x.c.delete(false)); // havola o'chirilganda qolgan bo'sh joy
        for (const x of tor) {
          const c = await chegarala(context, x.c, x.h.havola), y = yozish.find((z) => z.x === x);
          if (c && y) y.c = c;
          if (c) x.c = c;
        }
        await yoz(context, yozish);
        if (qatorlar) await royxatniYoz(context, royxat, qatorlar);
      });
      await context.sync();
    }
    if (kalitlar.length) oxirgi.havola = new Set(kalitlar);
    if (!begona) { delete s.manbalar; delete s.havolalar; }
    await saqla(s);
    if (kalitlar.length && holat().saqlangan) natija.saqlandi = await faylgaSaqla(context);
    return natija;
  }

  /** @param {Word.RequestContext} context @param {Word.ContentControl} c @param {string[]} qatorlar @param {(matn: string) => boolean} [sarlavha] o'rtada va qalin turadigan qatorlar */
  async function royxatniYoz(context, c, qatorlar, sarlavha) {
    const toza = (q) => q.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const html = qatorlar.map((q) => `<p class="MsoNormal" style="margin:0;text-align:justify;text-indent:0;line-height:150%">` +
      `<span style="font-family:'${SHRIFT.name}';font-size:${SHRIFT.size}pt;color:${SHRIFT.color}">${toza(q)}</span></p>`).join("");
    let a, sabab = null;
    for (const usul of [() => c.insertHtml(html, "Replace"), () => c.insertText(qatorlar.join("\n"), "Replace")]) {
      try {
        usul();
        const p = c.getRange("Content").paragraphs; // c.paragraphs da yozishdan oldingi abzaslar qolib ketishi mumkin
        p.load(["text", "styleBuiltIn", "alignment", ...Object.keys(ABZASI), ...KORINISH.map((k) => "font/" + k)].map((k) => "items/" + k).join());
        await context.sync();
        a = p.items;
        sabab = a.map((x) => M.oddiy(x.text)).filter(Boolean).join("\n") === qatorlar.join("\n") ? null : xato(_(KUZATUV));
      } catch (e) { sabab = e; }
      if (!sabab) break;
    }
    if (sabab) throw sabab;
    const qolgan = a.filter((x) => M.oddiy(x.text)), boshlari = a.filter((x) => !M.oddiy(x.text));
    for (let i = 0; i < qolgan.length; i += 100) {
      qolgan.slice(i, i + 100).forEach((x) => {
        const b = Boolean(sarlavha && sarlavha(M.oddiy(x.text)));
        abzas(x, b ? "Centered" : "Justified", true);
        if (b) x.font.bold = true;
      });
      await context.sync();
    }
    // Word HTML dan keyin bo'sh abzas qo'shib qo'yishi mumkin. O'chmasa, zarari yo'q
    if (boshlari.length) try { boshlari.forEach((x) => x.delete()); await context.sync(); } catch (e) { /* hujjatning oxirgi abzasi o'chmaydi */ }
  }

  /** Kursorni havoladan keyinga qo'yadi. Word veb-versiyasida u havola ichida qolib ketishi mumkin: unda bo'sh joy qo'shiladi.
   * @param {Word.RequestContext} context @param {Word.ContentControl} c */
  async function kursorniChiqar(context, c) {
    c.getRange("After").select();
    const ota = context.document.getSelection().parentContentControlOrNullObject;
    ota.load("id");
    c.load("id");
    await context.sync();
    if (ota.isNullObject || ota.id !== c.id) return;
    c.getRange("After").insertText(" ", "End").getRange("End").select();
    await context.sync();
  }

  /**
   * Kursor turgan joyga havola qo'yadi. Kursor boshqa havola ichida bo'lsa, manbalar o'sha qavsga qo'shiladi.
   * @param {Word.RequestContext} context @param {any[]} manbalar  havola tarkibi: {c, b, l}
   * @param {any} o  havolalarniYangila sozlamasi; `tahrir`: o'zgartirilayotgan havolaning id si
   */
  async function havolaQoy(context, manbalar, o) {
    const s = ombor();
    let c = null, qoyildi = false;
    if (o.tahrir !== undefined) {
      c = context.document.contentControls.getByIdOrNullObject(o.tahrir);
      c.load("id,tag");
      await context.sync();
      if (c.isNullObject) throw xato(_("O‘zgartirilayotgan havola hujjatda topilmadi. “Bekor qilish” ni bosib, yangidan qo‘ying."));
      c.tag = M.joyla(manbalar);
    } else {
      let { ota, joy } = await joyTop(context);
      const m = ota && tarkib(ota.tag, s), h = m && M.solishtir(ota.text, m);
      if (h && h.ortiqcha && (h.tur === "oz" || h.tur === "bet")) {
        // Foydalanuvchi matnni havola ichida davom ettirgan: avval chegarani to'g'rilaymiz, keyin kursor turgan joyga qo'yamiz
        await chegarala(context, ota, h.havola);
        ({ ota, joy } = await joyTop(context));
      }
      if (ota && m && (h.tur === "oz" || h.tur === "bet")) {
        c = ota;
        if (h.tur === "bet") m[0].b = h.bet;
        const kalit = (x) => x.c.id + "|" + (x.b || ""), bor1 = new Set(m.map(kalit));
        c.tag = M.joyla(m.concat(manbalar.filter((x) => !bor1.has(kalit(x)))));
      } else {
        const r = joy.insertText(M.YANGI, "End");
        c = ula(r, M.joyla(manbalar), "OAK havolasi");
        c.load("id");
        qoyildi = true;
      }
    }
    try {
      await context.sync();
      const n = await havolalarniYangila(context, Object.assign({}, o, { yangi: c.id }));
      await kursorniChiqar(context, c);
      return n;
    } catch (e) {
      if (qoyildi && e.kod === "joy") { c.delete(false); await context.sync(); }
      throw e;
    }
  }

  /** Kursor ustida turgan havolaning tarkibi.
   * @param {Word.RequestContext} context */
  async function kursordagiHavola(context) {
    const c = context.document.getSelection().parentContentControlOrNullObject;
    c.load("id,tag,text");
    await context.sync();
    const m = c.isNullObject ? null : tarkib(c.tag, ombor());
    if (!m) throw xato(_("Kursorni “[1; 25–26-b.]” kabi havolaning ustiga qo‘yib, qaytadan bosing."));
    const h = M.solishtir(c.text, m);
    if (h.tur === "bet") m[0].b = h.bet;
    return { id: c.id, m };
  }

  /** Ro'yxat turadigan belgini topadi, bo'lmasa sarlavha ostiga qo'yadi.
   * @param {Word.RequestContext} context
   * @param {{teg: string, nom: string, qism: "adabiyotlar"|"ishlar", til?: string}} o */
  async function royxatJoyi(context, o) {
    // getByTag: yangilash paytida hamma belgilar qaytadan o'qiladi, shuning uchun bu yerda o'sha to'plam ishlatilmaydi
    const k = context.document.contentControls.getByTag(o.teg);
    k.load("items/id");
    await context.sync();
    if (k.items.length > 1 && o.teg === ISHLAR) throw xato(_("Hujjatda ishlar ro‘yxati ikki marta qo‘yilgan. Bittasini o‘chirib, qaytadan bosing."));
    if (k.items.length) return { c: k.items[0], izoh: "" };
    const toplam = context.document.body.paragraphs;
    toplam.load("items/text,items/styleBuiltIn,items/alignment,items/tableNestingLevel");
    await context.sync();
    const a = toplam.items.map((p) => ({ text: p.text, builtIn: p.styleBuiltIn, align: p.alignment, table: p.tableNestingLevel > 0 }));
    const t = Q.tuzilma(a), q = t.qismlar.filter((x) => x.tur === o.qism).pop();
    if (!q) throw xato(_`“${At.NOMLAR[o.til || "yangi"][o.qism]}” sarlavhasi topilmadi. Avval uni alohida qatorga bosh harflarda yozing.`);
    const keyingi = toplam.items[q.joy + 1], tayyor = keyingi && Z.ORINBOSAR(o.qism).has(keyingi.text.trim());
    const davomi = t.joylar[q.joy + 1]; // keyingi sarlavha emas, shu qismning matni
    const eski = keyingi && !tayyor && M.oddiy(keyingi.text) && davomi.qism === o.qism && !davomi.tur;
    const joy = tayyor ? keyingi : toplam.items[q.joy].insertParagraph("", "After");
    joy.load("isListItem");
    await context.sync();
    if (joy.isListItem) joy.detachFromList();
    joy.styleBuiltIn = Word.BuiltInStyleName.normal;
    const c = joy.insertContentControl();
    c.tag = o.teg;
    c.title = o.nom;
    await context.sync();
    return { c, izoh: eski ? _("Ro‘yxat sarlavha ostiga qo‘yildi. Undan keyin qo‘lda yozilgan eski ro‘yxat bo‘lsa, uni o‘chiring.") : "" };
  }

  /** Ro'yxatni sarlavha ostiga qo'yadi (bo'lmasa) va yangilaydi.
   * @param {Word.RequestContext} context @param {any} o */
  async function royxatQoy(context, o) {
    const { izoh } = await royxatJoyi(context, { teg: ROYXAT, nom: "Adabiyotlar röyxati", qism: "adabiyotlar", til: o.til });
    const n = await havolalarniYangila(context, o);
    if (izoh) n.izoh.push(izoh);
    return n;
  }

  // ---------- Avtoreferat va titul ----------
  /** E'lon qilingan ishlar ro'yxatini yozadi, oldingisini almashtiradi.
   * @param {Word.RequestContext} context @param {string[]} qatorlar @param {string} [til] @returns {Promise<string>} izoh */
  async function ishlarQoy(context, qatorlar, til) {
    kuzatuvniOqi(context);
    const { c, izoh } = await royxatJoyi(context, { teg: ISHLAR, nom: "E’lon qilingan ishlar", qism: "ishlar", til });
    await kuzatuvsiz(context, () => royxatniYoz(context, c, qatorlar, (t) => t.length < 20 && A.bolimi(t) > 0));
    return izoh;
  }

  /**
   * Titul maydonlarini to'ldiradi. Hujjatda titul bo'lmasa, boshiga qo'yadi. Bo'sh qoldirilgan maydonning matniga tegmaydi.
   * @param {Word.RequestContext} context
   * @param {{tur: "dissertatsiya"|"avtoreferat", daraja: "PhD"|"DSc", yozuv: string, qiymatlar: Object<string, string>, betsiz?: boolean}} o  betsiz: keyingi sarlavha o'zi yangi betdan boshlanadi
   * @returns {Promise<{yangi: boolean, maydon: number, namuna: string[], izoh: string}>}
   */
  async function titulQoy(context, o) {
    const k = context.document.contentControls;
    k.load("items/tag,items/text");
    kuzatuvniOqi(context);
    await context.sync();
    // Kiritilmagan maydonga namuna yoziladi, lekin faqat hali to'ldirilmagan "[Yil]" kabi joyga
    const standart = At.STANDART[o.yozuv], toliq = Object.fromEntries(Object.keys(T.MAYDONLAR).map((x) => [x, M.oddiy(o.qiymatlar[x]) || standart[x]]));
    const namunaviy = (maydon) => !M.oddiy(o.qiymatlar[maydon]);
    const a = k.items.map((c) => {
      const q = T.qiymat(c.tag, o.qiymatlar);
      return { c, q: q && !q.matn && /^\[[^\[\]]*\]$/.test(M.oddiy(c.text)) ? T.qiymat(c.tag, toliq) : q, n: T.qiymat(c.tag, toliq) };
    }).filter((x) => x.q);
    if (a.length) {
      const fan = a.find((x) => x.q.maydon === "tarmoq"), p = fan && fan.c.paragraphs;
      if (p) p.load("items/text");
      const yozish = a.filter((x) => x.q.matn && M.oddiy(x.c.text) !== x.q.matn).map((x) => ({ c: x.c, matn: x.q.matn }));
      await context.sync();
      const mos = !p || (T.darajasi(p.items[0].text, o.daraja, o.yozuv) && /-b$/.test(fan.c.tag) === (o.tur === "avtoreferat"));
      await kuzatuvsiz(context, () => yoz(context, yozish));
      return { yangi: false, maydon: yozish.length,
        namuna: [...new Set(a.filter((x) => namunaviy(x.q.maydon) && (x.q.matn || M.oddiy(x.c.text)) === x.n.matn).map((x) => x.q.maydon))],
        izoh: mos ? "" : _("Hujjatdagi titul boshqa shaklda (daraja, hujjat turi yoki yozuvi). Almashtirish uchun eski titulni o‘chirib, tugmani qayta bosing.") };
    }
    const toplam = context.document.body.paragraphs;
    toplam.load(ABZAS);
    await context.sync();
    const abzaslar = toplam.items.map(model), { joylar } = Q.tuzilma(abzaslar);
    const boshmi = abzaslar.every((p) => !M.oddiy(p.text));
    const eski = abzaslar.findIndex((p) => /^\[Titul varag/.test(p.text)); // birinchi shablondagi o'rinbosar
    const matnli = abzaslar.some((p, i) => i !== eski && joylar[i].qism === "titul" && M.oddiy(p.text));
    await kuzatuvsiz(context, async () => {
      context.document.body.insertOoxml(T.ooxml(o.tur, o.daraja, o.yozuv, toliq, !boshmi && eski < 0 && !o.betsiz), "Start");
      if (eski >= 0) toplam.items[eski].delete();
      await context.sync();
    });
    return { yangi: true, namuna: Object.keys(T.MAYDONLAR).filter((x) => namunaviy(x) && T.qatorlar(o.tur, o.daraja, o.yozuv).some((y) => JSON.stringify(y).includes(T.TEG + x))),
      maydon: Object.keys(T.MAYDONLAR).filter((x) => M.oddiy(o.qiymatlar[x])).length,
      izoh: boshmi || o.betsiz ? "" : (matnli ? _("Undan keyin qo‘lda yozilgan eski titul bo‘lsa, uni o‘chiring. ") : "") + _("Titul bilan matn orasida bo‘sh bet qolsa, uni ham o‘chiring.") };
  }

  // ---------- Hujjat tuzilmasi ----------
  /** Qatorlarni abzasdan oldin (null: hujjat oxiriga, hujjat bo'sh bo'lsa boshiga) qo'yadi.
   * @param {Word.RequestContext} context @param {Word.Paragraph|null} oldin @param {any[][]} qatorlar @param {{betdan: boolean, bosh: boolean}} o */
  async function qatorlarniQoy(context, oldin, qatorlar, o) {
    const ooxml = T.paket(Z.qatorlarXml(qatorlar, o.betdan), Z.USLUBLAR);
    const r = oldin ? oldin.getRange("Start").insertOoxml(ooxml, "Start") : context.document.body.insertOoxml(ooxml, o.bosh ? "Start" : "End");
    const p = oldin && oldin.getPreviousOrNullObject();
    if (p) p.load("text");
    await context.sync();
    // Word qo'yilgan matndan keyin bo'sh abzas qoldirishi mumkin
    if (p && !p.isNullObject && !M.oddiy(p.text)) { p.delete(); await context.sync(); }
    return r;
  }
  /** Sarlavhadan oldingi matn bet uzilishi bilan tugaydi: yana bittasi bo'sh bet qoldiradi. */
  function uzilganmi(abzaslar, joy) {
    for (let i = (joy === null ? abzaslar.length : joy) - 1; i >= 0; i--) if (/\f/.test(abzaslar[i].text) || M.oddiy(abzaslar[i].text)) return /\f\s*$/.test(abzaslar[i].text);
    return false;
  }

  /** Yetishmagan qismlarni o'z o'rniga, keyin titulni qo'yadi. Bor matnga tegmaydi.
   * @param {Word.RequestContext} context
   * @param {{tur: "boblar"|"maqolalar"|"avtoreferat", daraja: "PhD"|"DSc", yozuv: string, qiymatlar: Object<string, string>, namuna?: Object<string, any>}} o  namuna: OakNamuna.ol(...) */
  async function tuzilmaQoy(context, o) {
    kuzatuvniOqi(context);
    const toplam = context.document.body.paragraphs, a = await oqi(context, toplam);
    if (o.tur === "avtoreferat") o = Object.assign({}, o, { yozuv: Z.avtoTili(o.yozuv) });
    const reja = Z.reja(a, o), bosh = a.every((p) => !M.oddiy(p.text));
    await kuzatuvsiz(context, async () => {
      for (const g of reja) await qatorlarniQoy(context, g.oldin === null ? null : toplam.items[g.oldin], g.qatorlar, { betdan: !uzilganmi(a, g.oldin), bosh });
    });
    const oldida = (joy) => a.slice(0, joy === null ? a.length : joy).some((p) => M.oddiy(p.text));
    const titul = await titulQoy(context, { tur: o.tur === "avtoreferat" ? "avtoreferat" : "dissertatsiya", daraja: o.daraja, yozuv: o.yozuv, qiymatlar: o.qiymatlar,
      betsiz: reja.some((g) => !oldida(g.oldin)) });
    return { nomlar: reja.flatMap((g) => g.nomlar), titul };
  }

  /** Yangi bob yoki paragraf qo'yadi va nomini belgilab beradi: foydalanuvchi darhol yozaveradi.
   * @param {Word.RequestContext} context @param {"bob"|"paragraf"} nima @param {string} yozuv */
  async function qismQoy(context, nima, yozuv) {
    kuzatuvniOqi(context);
    const toplam = context.document.body.paragraphs, a = await oqi(context, toplam);
    let kursor = -1;
    if (nima === "paragraf") try {
      const gacha = context.document.body.getRange("Start").expandTo(context.document.getSelection().paragraphs.getFirst().getRange("Whole")).paragraphs;
      gacha.load("items/isListItem");
      await context.sync();
      kursor = gacha.items.length - 1;
    } catch (e) { /* kursor izoh yoki kolontitulda: oxirgi bobga qo'yiladi */ }
    const q = Z.yangi(a, nima, yozuv, kursor);
    await kuzatuvsiz(context, async () => {
      const r = await qatorlarniQoy(context, q.oldin === null ? null : toplam.items[q.oldin], q.qatorlar,
        { betdan: !uzilganmi(a, q.oldin), bosh: a.every((p) => !M.oddiy(p.text)) });
      const nom = r.search(q.nomi, { matchCase: true }).getFirstOrNullObject();
      nom.load("text");
      await context.sync();
      if (!nom.isNullObject) { nom.select(); await context.sync(); }
    });
    return q.sarlavha;
  }

  /** Qo'lda yozilgan sarlavhalarga Word'ning Heading 1 va 2 uslublarini beradi. Matni o'zgarmaydi.
   * @param {Word.RequestContext} context */
  async function uslubBer(context) {
    const toplam = context.document.body.paragraphs, a = await oqi(context, toplam), s = Z.sarlavhalar(a);
    let n = 0;
    for (const [i, daraja] of s) {
      const p = toplam.items[i], uslub = daraja === 1 ? Word.BuiltInStyleName.heading1 : Word.BuiltInStyleName.heading2;
      if (p.styleBuiltIn !== uslub) p.styleBuiltIn = uslub; // ko'rinishni o'zgartiradi, shuning uchun birinchi
      Object.assign(p, ABZASI, { alignment: "Centered", spaceBefore: Z.ORALIQ[daraja][0], spaceAfter: Z.ORALIQ[daraja][1] });
      Object.assign(p.font, SHRIFT, { bold: true });
      if (++n % 100 === 0) await context.sync();
    }
    await context.sync();
    const daraja = [...s.values()];
    return { bosh: daraja.filter((x) => x === 1).length, kichik: daraja.filter((x) => x === 2).length };
  }

  return { formulaQoy, formulalarniTop, tuzilmaQoy, qismQoy, uslubBer, bor, ombor, saqla, tilniOl, tilniSaqla, tilniAniqla, oqi, ishlarQoy, titulQoy, bizniki, raqamlarniYangila, nomQoy, ishoraQoy, havolalarniYangila, havolaQoy, kursordagiHavola, royxatQoy };
});
