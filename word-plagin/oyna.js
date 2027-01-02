/* global OakTil, OakAtama, Office, Word, OakQoidalar, OakAvtoreferat, OakRaqamlash, OakHujjat */
// @ts-check
/* Plagin oynasi: bo'limlar, tekshirish, formatlash, rasm va jadvallar. Adabiyotlar adabiyotlar.js da */
(function () {
  "use strict";
  const _ = OakTil;
  const Q = OakQoidalar, H = OakHujjat, At = OakAtama;
  const HAVOLA = "https://raw.githubusercontent.com/obidbozorov/oak-uz-style/main/";
  const STILLAR = [[_.n("Asosiy"), "OAKUZ.csl"], [_.n("Ko‘p tilli (B. / С. / P.)"), "OAKUZ-koptilli.csl"],
    [_.n("Alifbo tartibida"), "OAKUZ-alifbo.csl"], [_.n("Kirill"), "OAKUZ-kirill.csl"]];

  _.esla(document.body);
  _.qoy("uz");
  _.chiz(); // saqlangan til Word tayyor bo'lgach o'qiladi

  /** @param {string} id @returns {any} */
  const el = (id) => document.getElementById(id);
  const betSozlamasiBor = () => H.bor("WordApiDesktop", "1.3");

  function yangi(teg, sinf, matn) {
    const e = document.createElement(teg);
    if (sinf) e.className = sinf;
    if (matn) e.textContent = matn;
    return e;
  }
  const holat = (m) => { el("holat").textContent = m; };

  const sozlama = () => ({
    daraja: el("daraja").value, shakl: el("shakl").value, usul: el("usul").value, gumanitar: el("gumanitar").checked, til: hujjatTili(),
  });

  /** Brauzer xotirasi yopiq yoki to'la bo'lsa ham plagin ishlayveradi.
   * Word veb-versiyasida bir kompyuterdagi turli saytlar uchun kalit boshqacha bo'ladi (partitionKey).
   * @param {"localStorage"|"sessionStorage"} tur */
  function xotira(tur) {
    const nom = (k) => (Office.context.partitionKey || "") + k;
    return {
      ol(k) { try { return JSON.parse(window[tur].getItem(nom(k)) || "null"); } catch (e) { return null; } },
      qoy(k, v) { try { window[tur].setItem(nom(k), JSON.stringify(v)); return true; } catch (e) { return false; } },
      ochir(k) { try { window[tur].removeItem(nom(k)); } catch (e) { /* yopiq */ } },
    };
  }

  // ---------- Hujjat tili ----------
  // Hujjatga yoziladigan matn tili oyna tilidan alohida. Tartibi: shu hujjat uchun tanlangani, hujjat matnidan aniqlangani, oyna tili
  const hujjatTili = () => el("yozuv").value, tilOzgarganda = [havolaShakli, shablonlar];
  let tilManbai = "oyna"; // "oyna" | "matn" | "tanlov"
  function hujjatTilini(til, manba) {
    tilManbai = manba;
    if (hujjatTili() === til) return;
    el("yozuv").value = til;
    tilOzgarganda.forEach((f) => f());
  }
  /** Foydalanuvchi o'zi tanlamagan bo'lsa, tilni hujjat matnidan oladi. */
  function tilniMoslash(til) { if (til && tilManbai !== "tanlov") hujjatTilini(til, "matn"); }
  const oynaTilidagi = () => (_.til() === "uz" ? "yangi" : _.til());
  const QOSHIMCHA = { yangi: "", lotin: "-eski", kirill: "-kirill", ru: "-ru", en: "-en" };
  function shablonlar() {
    document.querySelectorAll("a[data-shablon]").forEach((a) => {
      const avto = /avto/.test(a.getAttribute("data-shablon")), til = avto && !At.ozbekcha(hujjatTili()) ? "yangi" : hujjatTili();
      a.setAttribute("href", a.getAttribute("data-shablon") + QOSHIMCHA[til] + ".dotx");
    });
  }

  // ---------- Word bilan ishlash ----------
  // Ishlar navbat bilan bajariladi: tugma va tugmasiz yangilash bir-birining yarmida hujjatni o'zgartirmaydi
  let navbat = Promise.resolve(), band = 0;
  /** @param {(context: Word.RequestContext) => Promise<any>} ish @returns {Promise<any>} */
  function wordda(ish) {
    band += 1;
    const r = navbat.then(() => Word.run(ish));
    navbat = r.catch(() => null).then(() => { band -= 1; });
    return r;
  }

  const KODLAR = /** @type {[RegExp, string][]} */ ([
    [/^(NotAllowed|AccessDenied)$/, _.n("Word hujjatni o‘zgartirishga ruxsat bermadi. Hujjat faqat o‘qish uchun ochilgan yoki himoyalangan bo‘lishi mumkin.")],
    [/^SearchDialogIsOpen$/, _.n("Word’ning “Qidirish” (Find) oynasi ochiq. Uni yopib, qaytadan bosing.")],
    [/^(ItemNotFound|InvalidObjectPath|InvalidReference)$/, _.n("Ish paytida hujjat o‘zgarib qoldi. Qaytadan bosing.")],
    [/^(ApiNotFound|NotImplemented|UnsupportedOperation)$/, _.n("Word’ning bu versiyasida bu amal yo‘q. Word’ni yangilang yoki uning veb-versiyasidan foydalaning.")],
    [/SizeLimitExceeded|ActivityLimitReached/, _.n("Hujjat Word veb-versiyasi uchun juda katta. Uni kompyuterdagi Word’da oching.")],
    [/ConnectionFailure|NetworkError/i, _.n("Word bilan aloqa uzildi. Internetni tekshirib, qaytadan bosing.")],
  ]);
  /** @param {any} e */
  function xatoMatni(e) {
    if (e && e.kod) return e.message; // sababi ma'lum, matni tayyor
    if (!e || !e.code) return _("Bajarilmadi: ") + ((e && e.message) || e);
    const k = KODLAR.find(([q]) => q.test(e.code));
    return `${k ? _(k[1]) : _("Word xato qaytardi. Qaytadan bosing. Takrorlansa, hujjatni saqlab, Word’ni yopib oching.")} (${e.code})`;
  }

  const ochirgan = new Map(); // tugma -> nechta ish uni o'chirib turibdi
  function ochir(tugma, n) {
    const k = (ochirgan.get(tugma) || 0) + n;
    ochirgan.set(tugma, k);
    tugma.disabled = k > 0;
  }
  /** Tugma ishi: tugmalar o'chib turadi, xato tushunarli qilib yoziladi.
   * @param {() => Promise<any>} ish @param {any[]} [faqat] o'chiriladigan tugmalar, aytilmasa hammasi */
  async function bajar(ish, faqat) {
    const t = faqat || [...document.querySelectorAll("main button:not([role=tab])")];
    const faol = /** @type {HTMLElement} */ (document.activeElement);
    t.forEach((b) => ochir(b, 1));
    try {
      await ish();
    } catch (e) {
      holat(xatoMatni(e));
    } finally {
      t.forEach((b) => ochir(b, -1));
      if (document.hasFocus() && document.activeElement === document.body && faol.isConnected) faol.focus();
    }
  }

  /** @param {Word.RequestContext} context */
  async function bolimlarniOqi(context) {
    if (!betSozlamasiBor()) return null;
    const b = context.document.sections;
    b.load("items");
    await context.sync();
    const k = b.items.map((x) => x.pageSetup);
    k.forEach((x) => x.load("topMargin,bottomMargin,leftMargin,rightMargin,pageWidth,pageHeight"));
    await context.sync();
    return k.map((x) => ({ top: x.topMargin, bottom: x.bottomMargin, left: x.leftMargin, right: x.rightMargin,
      width: x.pageWidth, height: x.pageHeight }));
  }

  // ---------- Tekshirish ----------
  async function tekshir() {
    await wordda(async (context) => {
      const toplam = context.document.body.paragraphs, abzaslar = await H.oqi(context, toplam, true);
      try { await H.formulalarniTop(context, toplam, abzaslar); } catch (e) { /* qolgan tekshiruv bunga bog'liq emas */ }
      let bolimlar = null;
      try { bolimlar = await bolimlarniOqi(context); } catch (e) { /* qolgan tekshiruv bunga bog'liq emas */ }
      tilniMoslash(At.aniqla(abzaslar));
      const avto = Q.tuzilma(abzaslar).avtoreferat, r = (avto ? OakAvtoreferat : Q).tekshir(abzaslar, sozlama(), bolimlar);
      const n = (d) => r.filter((x) => x.daraja === d).length;
      holat(_`${avto ? _("Avtoreferat: ") : ""}${n("xato")} ta xato, ${n("tavsiya")} ta tavsiya.` +
        (bolimlar ? "" : _("\nWord’ning bu versiyasida hoshiyalarni o‘qib bo‘lmaydi, ularni o‘zingiz tekshiring.")));
      chiqar(r, toplam.items.map((p) => p.text));
    });
  }

  const TUR = { xato: _.n("Xato"), tavsiya: _.n("Tavsiya"), malumot: _.n("Ma’lumot") };
  function chiqar(r, matnlar) {
    el("natija").replaceChildren(...r.map((x) => {
      const li = yangi("li", x.daraja);
      li.append(yangi("div", "tur", _`${_(TUR[x.daraja])} · ${x.band}-band`), yangi("div", "", x.matn));
      if (x.joy !== null) {
        const b = yangi("button", "", x.soni > 1 ? _("Birinchisini ko‘rsatish") : _("Ko‘rsatish"));
        b.addEventListener("click", () => bajar(() => korsat(x.joy, matnlar[x.joy])));
        li.append(b);
      }
      return li;
    }));
  }

  /** Tekshirgandan keyin hujjat o'zgargan bo'lsa, abzas matni bo'yicha eng yaqini topiladi. */
  async function korsat(joy, matn) {
    await wordda(async (context) => {
      const p = context.document.body.paragraphs;
      p.load("items/text");
      await context.sync();
      const mos = p.items.map((x, i) => (x.text === matn ? i : -1)).filter((i) => i >= 0)
        .sort((a, b) => Math.abs(a - joy) - Math.abs(b - joy));
      if (!mos.length) { holat(_("Bu joy tekshirgandan keyin o‘zgargan. Qaytadan tekshiring.")); return; }
      p.items[mos[0]].select();
      await context.sync();
    });
  }

  // ---------- Formatlash ----------
  /** @param {Word.RequestContext} context @param {boolean} belgilangan */
  async function matnniFormatla(context, belgilangan) {
    const toplam = (belgilangan ? context.document.getSelection() : context.document.body).paragraphs;
    const a = await H.oqi(context, toplam, true);
    const t = Q.tuzilma(a), s = sozlama();
    if (!belgilangan && !t.qismlar.length) {
      return _`Matn formatlanmadi: “${At.NOMLAR[s.til].annotatsiya}” yoki “${At.NOMLAR[s.til].kirish}” kabi sarlavha topilmagani uchun titulni ajratib bo‘lmadi. Kerakli matnni belgilab, ikkinchi tugmani bosing.`;
    }
    let soni = 0, aralash = 0;
    for (let i = 0; i < a.length; i++) {
      const p = toplam.items[i];
      const joy = belgilangan ? { qism: "bob", tur: t.joylar[i].tur } : t.joylar[i];
      if (!Q.oddiyMatn(a[i], joy)) continue;
      // Maqolalar e'lon qilingan holida qoladi (14 va 16-bandlar)
      if (!belgilangan && s.shakl === "maqolalar" && joy.qism === "bob") continue;
      // Aralash shriftda maxsus belgilar (Symbol) bo'lishi mumkin: faqat foydalanuvchi belgilagan bo'lsa almashtiramiz
      if (a[i].font || belgilangan) p.font.name = Q.ME_YOR.shrift; else aralash += 1;
      p.font.size = Q.ME_YOR.olcham;
      p.lineSpacing = Q.ME_YOR.qator;
      if (!a[i].list && !/^(Centered|Right)$/.test(a[i].align)) p.firstLineIndent = Q.ME_YOR.xatboshi;
      soni += 1;
      if (soni % 300 === 0) await context.sync();
    }
    await context.sync();
    return _`${soni} ta abzas formatlandi.` +
      (aralash ? _` ${aralash} tasida shrift aralash, shrift nomi o‘zgartirilmadi.` : "");
  }

  /** @param {Word.RequestContext} context */
  async function betniFormatla(context) {
    const b = context.document.sections;
    b.load("items");
    await context.sync();
    const k = b.items.map((x) => x.pageSetup);
    k.forEach((x) => x.load("pageWidth,pageHeight"));
    await context.sync();
    let yotiq = 0;
    k.forEach((x) => {
      if (x.pageWidth > x.pageHeight) { yotiq += 1; return; }
      const h = Q.ME_YOR.hoshiya;
      x.paperSize = "A4";
      x.topMargin = h.top; x.bottomMargin = h.bottom; x.leftMargin = h.left; x.rightMargin = h.right;
    });
    await context.sync();
    return _("A4 va hoshiyalar o‘rnatildi.") + (yotiq ? _` ${yotiq} ta yotiq bo‘limga tegilmadi.` : "");
  }

  /** @param {Word.RequestContext} context */
  async function raqamQoy(context) {
    const b = context.document.sections;
    b.load("items");
    await context.sync();
    const ostki = b.items.map((x) => x.getFooter("Primary"));
    const titul = b.items[0].getFooter("FirstPage");
    ostki.concat(titul).forEach((x) => x.load("text"));
    await context.sync();
    const faqatRaqam = (t) => /^[\s\d–-]*$/.test(t);
    let boshqa = 0;
    b.items[0].pageSetup.differentFirstPageHeaderFooter = true;
    if (titul.text && faqatRaqam(titul.text)) titul.clear();
    ostki.forEach((x) => {
      if (!faqatRaqam(x.text)) { boshqa += 1; return; }
      x.clear();
      const p = x.paragraphs.getFirst();
      p.alignment = "Right";
      p.firstLineIndent = 0;
      p.font.name = Q.ME_YOR.shrift;
      p.font.size = Q.ME_YOR.olcham;
      p.getRange("Content").insertField("Start", Word.FieldType.page);
    });
    await context.sync();
    return _("Bet raqamlari qo‘yildi.") + (boshqa ? _` ${boshqa} ta bo‘limning pastki qismida matn bor, unga tegilmadi.` : "");
  }

  async function formatla(belgilangan) {
    const xabar = [];
    await wordda(async (context) => {
      const bet = el("f-bet").checked, raqam = el("f-raqam").checked;
      if (!belgilangan && (bet || raqam)) {
        if (betSozlamasiBor()) {
          if (bet) xabar.push(await betniFormatla(context));
          if (raqam) xabar.push(await raqamQoy(context));
        } else {
          xabar.push(_("Word’ning bu versiyasi hoshiya va bet raqamini plagin orqali o‘zgartirishga ruxsat bermaydi. Tayyor shablondan foydalaning yoki qo‘lda o‘rnating."));
        }
      }
      if (belgilangan || el("f-matn").checked) xabar.push(await matnniFormatla(context, belgilangan));
    });
    el("natija").replaceChildren();
    holat(xabar.join("\n") || _("Hech narsa tanlanmagan."));
  }

  // ---------- Rasm va jadvallar ----------
  let royxat = null; // oxirgi ko'rsatilgan ro'yxat
  function royxatniChiqar(yozuvlar) {
    royxat = yozuvlar;
    const s = el("royxat"), tanlangan = s.value;
    s.replaceChildren(...(yozuvlar.length ? yozuvlar : [null]).map((y) => {
      const o = document.createElement("option");
      o.value = y ? y.id : "";
      o.textContent = y ? At.nomi(hujjatTili(), y.tur, y.yangi) + (y.nom ? ". " + y.nom : "") : _("Raqamlangan rasm, jadval yoki formula yo‘q");
      if (y) { o.dataset.raqam = y.yangi; o.dataset.tur = y.tur; }
      return o;
    }));
    if (yozuvlar.some((y) => y.id === tanlangan)) s.value = tanlangan;
    havolaShakli();
  }
  /** Tugmalarda tanlangan narsaning havolasi qanday chiqishi ko'rinib turadi */
  function havolaShakli() {
    const o = el("royxat").selectedOptions[0], tur = (o && o.dataset.tur) || "rasm", raqam = (o && o.dataset.raqam) || "1.1";
    el("f-shakl-q").hidden = tur !== "formula" || !At.ozbekcha(hujjatTili()); // ruscha va inglizchada bitta shakl bor
    [...el("f-shakl").options].forEach((x) => { x.textContent = At.havolasi(hujjatTili(), "formula", "1.1", true, x.value === "qavssiz"); });
    el("qarang").textContent = havolaMatni(tur, raqam, true);
    el("oddiy").textContent = havolaMatni(tur, raqam, false);
  }
  function raqamNatijasi(n) {
    royxatniChiqar(n.yozuvlar);
    holat([_`${n.rasm} ta rasm, ${n.jadval} ta jadval, ${n.formula} ta formula. ${n.ozgardi} ta raqam yangilandi.`, ...n.izoh].join("\n"));
  }
  const raqamYangila = async () => raqamNatijasi(await wordda((c) => H.raqamlarniYangila(c, { til: hujjatTili() })));
  async function raqamAvto(saqla) {
    const n = await wordda((c) => H.raqamlarniYangila(c, { avto: true, saqla, til: hujjatTili() }));
    if (n && n.yozuvlar) royxatniChiqar(n.yozuvlar);
    return n;
  }

  async function nomQoy(tur) {
    const nom = el("nom").value.trim();
    if (!nom) { holat(_("Avval nomini yozing.")); el("nom").focus(); return; }
    raqamNatijasi(await wordda((c) => H.nomQoy(c, tur, nom, hujjatTili())));
    el("nom").value = "";
  }

  function havolaMatni(tur, raqam, qavsda) {
    return At.havolasi(hujjatTili(), tur, raqam, qavsda, tur === "formula" && el("f-shakl").value === "qavssiz");
  }
  async function formulaQoy() {
    raqamNatijasi(await wordda((c) => H.formulaQoy(c, hujjatTili())));
  }

  async function havolaQoy(qavsda) {
    const o = el("royxat").selectedOptions[0];
    if (!o || !o.value) { holat(_("Avval “Raqam va havolalarni yangilash” ni bosib, ro‘yxatdan tanlang.")); return; }
    const { raqam, tur } = o.dataset, matn = havolaMatni(tur, raqam, qavsda);
    await wordda((c) => H.ishoraQoy(c, matn, raqam, o.value));
    holat(_`Havola qo‘yildi: ${matn}`);
  }

  // ---------- Oyna ----------
  function stillarniChiqar() {
    el("stillar").replaceChildren(...STILLAR.map(([nom, fayl]) => {
      const q = yangi("div", "stil"), l = yangi("label", "", _(nom)), i = document.createElement("input");
      i.type = "text"; i.readOnly = true; i.value = HAVOLA + fayl;
      i.addEventListener("focus", () => i.select());
      const b = yangi("button", "", _("Nusxa"));
      b.addEventListener("click", async () => {
        i.select();
        try { await navigator.clipboard.writeText(i.value); } catch (e) { document.execCommand("copy"); }
        b.textContent = _("Olindi");
        setTimeout(() => { b.textContent = _("Nusxa"); }, 1500);
      });
      l.append(i);
      q.append(l, b);
      return q;
    }));
  }

  const tablar = [...document.querySelectorAll("[role=tab]")];
  function tabOch(t) {
    tablar.forEach((x) => {
      const ochiq = x === t;
      x.setAttribute("aria-selected", String(ochiq));
      /** @type {HTMLElement} */ (x).tabIndex = ochiq ? 0 : -1;
      el(x.getAttribute("aria-controls")).hidden = !ochiq;
    });
    holat("");
  }
  tablar.forEach((t, i) => {
    t.addEventListener("click", () => tabOch(t));
    t.addEventListener("keydown", (/** @type {KeyboardEvent} */ e) => {
      const q = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!q) return;
      const k = /** @type {HTMLElement} */ (tablar[(i + q + tablar.length) % tablar.length]);
      tabOch(k);
      k.focus();
    });
  });

  // Kompyuterdagi Word'da oyna ichidagi havola ochilmaydi yoki fayl yuklanmaydi: oddiy brauzerga beramiz
  document.addEventListener("click", (e) => {
    const a = /** @type {HTMLAnchorElement} */ (/** @type {Element} */ (e.target).closest("a[target=_blank]"));
    if (!a || !H.bor("OpenBrowserWindowApi", "1.1")) return;
    e.preventDefault();
    Office.context.ui.openBrowserWindow(a.href);
  });

  // ---------- Oyna tili ----------
  const TIL_KALITI = "oakTil", tilIshlari = [() => { if (royxat) royxatniChiqar(royxat); }, stillarniChiqar];
  function tilniQoy(t) {
    _.qoy(t);
    _.chiz();
    if (tilManbai === "oyna") hujjatTilini(oynaTilidagi(), "oyna"); // bo'sh hujjat: oyna tilida boshlanadi
    el("natija").replaceChildren(); // eski tildagi xabarlar qolmasin
    holat("");
    tilIshlari.forEach((f) => f());
  }

  // Boshqa fayllar (adabiyotlar.js, avto.js) shu yordamchilardan foydalanadi.
  // Sekin tarmoqda Word ulardan oldin tayyor bo'lishi mumkin: unda ular kutmasdan boshlanadi
  let boshlandi = false;
  const kutayotgan = [];
  /** @type {any} */ (window).OakOyna = {
    el, yangi, holat, bajar, wordda, xatoMatni, bandmi: () => band > 0, hujjatTili,
    hujjatTilida: (f) => { tilOzgarganda.push(f); }, // hujjat tili almashganda
    tayyor: (f) => { if (boshlandi) f(); else kutayotgan.push(f); },
    doimiy: xotira("localStorage"), vaqtincha: xotira("sessionStorage"),
    avtoIshlar: [{ nom: "raqam", ish: raqamAvto }], // tugmasiz bajariladigan ishlar
    tilda: (f) => { tilIshlari.push(f); }, // til almashganda qayta chiziladigan joylar
    avtoKerak: () => {}, // avto.js almashtiradi: hujjatni yangilash kerak bo'lib qoldi
  };

  Office.onReady((info) => {
    const xot = xotira("localStorage"), t = xot.ol(TIL_KALITI);
    if (t) _.qoy(t);
    el("til").value = _.til();
    _.chiz();
    el("til").addEventListener("change", () => { xot.qoy(TIL_KALITI, el("til").value); tilniQoy(el("til").value); });
    stillarniChiqar();
    if (info.host !== Office.HostType.Word) { holat(_("Bu plagin Word ichida ishlaydi.")); return; }
    boshlandi = true;
    const tanlangan = H.tilniOl();
    hujjatTilini(tanlangan || oynaTilidagi(), tanlangan ? "tanlov" : "oyna");
    tilOzgarganda.forEach((f) => f());
    // Navbatda birinchi: raqam va havolalar hujjat tili ma'lum bo'lgandan keyin yangilanadi
    if (!tanlangan) wordda(async (c) => tilniMoslash(await H.tilniAniqla(c))).catch(() => { /* oyna tili qoladi */ });
    el("yozuv").addEventListener("change", () => {
      tilManbai = "tanlov";
      H.tilniSaqla(hujjatTili());
      tilOzgarganda.forEach((f) => f());
      if (royxat) royxatniChiqar(royxat);
      /** @type {any} */ (window).OakOyna.avtoKerak("havola"); // "25–26-b." -> "с. 25–26"
    });
    kutayotgan.forEach((f) => f());
    const ulash = (id, xabar, ish) => el(id).addEventListener("click", () => { if (xabar) holat(xabar); bajar(ish); });
    ulash("tekshir", _("Tekshirilmoqda…"), () => { el("natija").replaceChildren(); return tekshir(); });
    ulash("hammasi", _("Formatlanmoqda…"), () => formatla(false));
    ulash("qism", _("Formatlanmoqda…"), () => formatla(true));
    ulash("rasm", "", () => nomQoy("rasm"));
    ulash("jadval", "", () => nomQoy("jadval"));
    ulash("formula", "", formulaQoy);
    const shakl = xotira("localStorage");
    el("f-shakl").value = shakl.ol("oakFormula") || "qavsli";
    el("f-shakl").addEventListener("change", () => { shakl.qoy("oakFormula", el("f-shakl").value); havolaShakli(); });
    el("royxat").addEventListener("change", havolaShakli);
    ulash("qarang", "", () => havolaQoy(true));
    ulash("oddiy", "", () => havolaQoy(false));
    ulash("yangila", _("Yangilanmoqda…"), raqamYangila);
  });
})();
