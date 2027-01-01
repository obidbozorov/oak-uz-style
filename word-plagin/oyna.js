/* global Office, Word, OakQoidalar, OakRaqamlash */
// @ts-check
(function () {
  "use strict";
  const Q = OakQoidalar, R = OakRaqamlash;
  const HAVOLA = "https://raw.githubusercontent.com/obidbozorov/oak-uz-style/main/";
  const STILLAR = [["Asosiy", "OAKUZ.csl"], ["Ko‘p tilli (B. / С. / P.)", "OAKUZ-koptilli.csl"],
    ["Alifbo tartibida", "OAKUZ-alifbo.csl"], ["Kirill", "OAKUZ-kirill.csl"]];
  const ABZAS = "items/text,items/styleBuiltIn,items/alignment,items/firstLineIndent,items/lineSpacing," +
    "items/tableNestingLevel,items/isListItem,items/font/name,items/font/size";

  /** @param {string} id @returns {any} */
  const el = (id) => document.getElementById(id);
  const betSozlamasiBor = () => Office.context.requirements.isSetSupported("WordApiDesktop", "1.3");

  function yangi(teg, sinf, matn) {
    const e = document.createElement(teg);
    if (sinf) e.className = sinf;
    if (matn) e.textContent = matn;
    return e;
  }
  const holat = (m) => { el("holat").textContent = m; };

  const sozlama = () => ({
    daraja: el("daraja").value, shakl: el("shakl").value, usul: el("usul").value, gumanitar: el("gumanitar").checked,
  });

  /** @param {Word.Paragraph} p */
  const model = (p) => ({
    text: p.text, builtIn: p.styleBuiltIn, align: p.alignment, first: p.firstLineIndent, line: p.lineSpacing,
    font: p.font.name, size: p.font.size, table: p.tableNestingLevel > 0, list: p.isListItem,
  });

  /**
   * Abzaslarni o'qiydi. Avtomatik raqamlar ("I BOB.") matnda bo'lmagani uchun sarlavhalarga qo'shib qo'yiladi.
   * @param {Word.RequestContext} context @param {Word.ParagraphCollection} toplam
   */
  async function oqi(context, toplam) {
    toplam.load(ABZAS);
    await context.sync();
    const raqamli = toplam.items.map((p) => {
      if (!p.isListItem || !/^Heading/.test(p.styleBuiltIn)) return null;
      const l = p.listItemOrNullObject;
      l.load("listString");
      return l;
    });
    if (raqamli.some(Boolean)) await context.sync();
    return toplam.items.map((p, i) => {
      const m = model(p), l = raqamli[i];
      if (l && !l.isNullObject && l.listString) m.text = l.listString + " " + m.text;
      return m;
    });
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
    await Word.run(async (context) => {
      const abzaslar = await oqi(context, context.document.body.paragraphs);
      const bolimlar = await bolimlarniOqi(context);
      const r = Q.tekshir(abzaslar, sozlama(), bolimlar);
      const n = (d) => r.filter((x) => x.daraja === d).length;
      holat(`${n("xato")} ta xato, ${n("tavsiya")} ta tavsiya.` +
        (bolimlar ? "" : "\nWord’ning bu versiyasida hoshiyalarni o‘qib bo‘lmaydi, ularni o‘zingiz tekshiring."));
      chiqar(r, abzaslar);
    });
  }

  const TUR = { xato: "Xato", tavsiya: "Tavsiya", malumot: "Ma’lumot" };
  function chiqar(r, abzaslar) {
    el("natija").replaceChildren(...r.map((x) => {
      const li = yangi("li", x.daraja);
      li.append(yangi("div", "tur", `${TUR[x.daraja]} · ${x.band}-band`), yangi("div", "", x.matn));
      if (x.joy !== null) {
        const b = yangi("button", "", x.soni > 1 ? "Birinchisini ko‘rsatish" : "Ko‘rsatish");
        b.addEventListener("click", () => bajar(() => korsat(x.joy, abzaslar.length)));
        li.append(b);
      }
      return li;
    }));
  }

  async function korsat(joy, jami) {
    await Word.run(async (context) => {
      const p = context.document.body.paragraphs;
      p.load("items/text");
      await context.sync();
      if (p.items.length !== jami) { holat("Hujjat o‘zgargan. Qaytadan tekshiring."); return; }
      p.items[joy].select();
      await context.sync();
    });
  }

  // ---------- Formatlash ----------
  /** @param {Word.RequestContext} context @param {boolean} belgilangan */
  async function matnniFormatla(context, belgilangan) {
    const toplam = (belgilangan ? context.document.getSelection() : context.document.body).paragraphs;
    const a = await oqi(context, toplam);
    const t = Q.tuzilma(a), s = sozlama();
    if (!belgilangan && !t.qismlar.length) {
      return "Matn formatlanmadi: “ANNOTATSIYA” yoki “KIRISH” kabi sarlavha topilmagani uchun titulni ajratib bo‘lmadi. Kerakli matnni belgilab, ikkinchi tugmani bosing.";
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
    return `${soni} ta abzas formatlandi.` +
      (aralash ? ` ${aralash} tasida shrift aralash, shrift nomi o‘zgartirilmadi.` : "");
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
      const H = Q.ME_YOR.hoshiya;
      x.paperSize = "A4";
      x.topMargin = H.top; x.bottomMargin = H.bottom; x.leftMargin = H.left; x.rightMargin = H.right;
    });
    await context.sync();
    return "A4 va hoshiyalar o‘rnatildi." + (yotiq ? ` ${yotiq} ta yotiq bo‘limga tegilmadi.` : "");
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
    let band = 0;
    b.items[0].pageSetup.differentFirstPageHeaderFooter = true;
    if (titul.text && faqatRaqam(titul.text)) titul.clear();
    ostki.forEach((x) => {
      if (!faqatRaqam(x.text)) { band += 1; return; }
      x.clear();
      const p = x.paragraphs.getFirst();
      p.alignment = "Right";
      p.firstLineIndent = 0;
      p.font.name = Q.ME_YOR.shrift;
      p.font.size = Q.ME_YOR.olcham;
      p.getRange("Content").insertField("Start", Word.FieldType.page);
    });
    await context.sync();
    return "Bet raqamlari qo‘yildi." + (band ? ` ${band} ta bo‘limning pastki qismida matn bor, unga tegilmadi.` : "");
  }

  async function formatla(belgilangan) {
    const xabar = [];
    await Word.run(async (context) => {
      const bet = el("f-bet").checked, raqam = el("f-raqam").checked;
      if (!belgilangan && (bet || raqam)) {
        if (betSozlamasiBor()) {
          if (bet) xabar.push(await betniFormatla(context));
          if (raqam) xabar.push(await raqamQoy(context));
        } else {
          xabar.push("Word’ning bu versiyasi hoshiya va bet raqamini plagin orqali o‘zgartirishga ruxsat bermaydi. Tayyor shablondan foydalaning yoki qo‘lda o‘rnating.");
        }
      }
      if (belgilangan || el("f-matn").checked) xabar.push(await matnniFormatla(context, belgilangan));
    });
    el("natija").replaceChildren();
    holat(xabar.join("\n") || "Hech narsa tanlanmagan.");
  }

  // ---------- Rasm va jadvallar ----------
  const yangiId = () => Math.random().toString(36).slice(2, 10);

  /** Raqamni yashirin "content control" ga o'raydi, shu orqali keyin yangilanadi.
   * @param {Word.Range} joy @param {string} teg */
  function ula(joy, teg) {
    const c = joy.insertContentControl();
    c.tag = teg;
    c.title = "OAK raqami";
    c.appearance = "Hidden";
  }

  /** @param {Word.RequestContext} context */
  async function raqamlarniYangila(context) {
    const toplam = context.document.body.paragraphs;
    const a = await oqi(context, toplam);

    // 1. Nomlar: oldin ulanganini topamiz, qo'lda yozilganini ulaymiz
    const nomzod = a.map((p, i) => (Q.yozuv(p) ? toplam.items[i].contentControls : null));
    nomzod.forEach((c) => { if (c) c.load("items/tag"); });
    await context.sync();
    const ids = nomzod.map((c) => {
      const t = c && c.items.find((x) => x.tag.startsWith(R.YOZUV));
      return t ? t.tag.slice(R.YOZUV.length) : null;
    });
    const reja = R.reja(a, ids, yangiId);
    for (const y of reja.yozuvlar) {
      if (y.eski) continue;
      const c = nomzod[y.joy].items.find((x) => x.tag.startsWith(R.YOZUV));
      if (c) c.tag = R.YOZUV + y.id; // nusxa ko'chirilgan nom: yangi kalit oladi
      else ula(toplam.items[y.joy].search(y.raqam).getFirst(), R.YOZUV + y.id);
    }

    // 2. Matndagi qo'lda yozilgan ishoralar
    const qidiruv = reja.ishoralar.map((x) => {
      const r = toplam.items[x.joy].search(x.matn, { matchCase: true });
      r.load("items");
      return r;
    });
    await context.sync();
    const topilgan = reja.ishoralar.map((x, k) => {
      const r = qidiruv[k].items[x.nechanchi];
      if (!r) return null;
      const raqam = r.search(x.raqam).getFirst(), ota = raqam.parentContentControlOrNullObject;
      ota.load("tag");
      return { raqam, ota, id: x.id };
    }).filter(Boolean);
    await context.sync();
    topilgan.forEach((x) => {
      if (x.ota.isNullObject || !String(x.ota.tag).startsWith("oak-")) ula(x.raqam, R.HAVOLA + x.id);
    });
    await context.sync();

    // 3. Hamma ulangan raqamlarni yangilash
    const hammasi = context.document.contentControls;
    hammasi.load("items/tag,items/text");
    await context.sync();
    const yangi = new Map(reja.yozuvlar.map((y) => [y.id, y.yangi]));
    let ozgardi = 0, uzilgan = 0;
    hammasi.items.forEach((c) => {
      const old = [R.YOZUV, R.HAVOLA].find((o) => String(c.tag).startsWith(o));
      if (!old) return;
      const n = yangi.get(c.tag.slice(old.length));
      if (!n) { if (old === R.HAVOLA) { uzilgan += 1; if (c.text !== "?") c.insertText("?", "Replace"); } return; }
      if (c.text !== n) { c.insertText(n, "Replace"); ozgardi += 1; }
    });
    await context.sync();
    royxatniChiqar(reja.yozuvlar);
    const k = (t) => reja.yozuvlar.filter((y) => y.tur === t).length;
    return [`${k("rasm")} ta rasm, ${k("jadval")} ta jadval. ${ozgardi} ta raqam yangilandi.`,
      reja.noaniq.length ? `Bir xil raqamli nomlar bor edi, shu ishoralarni qo‘lda tekshiring: ${reja.noaniq.join(", ")}.` : "",
      uzilgan ? `${uzilgan} ta havolaning rasmi yoki jadvali o‘chirilgan, raqami o‘rniga “?” qo‘yildi.` : "",
      reja.bobsiz ? "“I BOB. …” sarlavhasi topilmadi, raqamlar bobsiz qo‘yildi." : ""].filter(Boolean).join("\n");
  }

  function royxatniChiqar(yozuvlar) {
    const s = el("royxat"), tanlangan = s.value;
    s.replaceChildren(...(yozuvlar.length ? yozuvlar : [null]).map((y) => {
      const o = document.createElement("option");
      o.value = y ? y.id : "";
      o.textContent = y ? `${y.yangi}-${y.tur}${y.nom ? ". " + y.nom : ""}` : "Hujjatda rasm yoki jadval nomi yo‘q";
      if (y) { o.dataset.raqam = y.yangi; o.dataset.tur = y.tur; }
      return o;
    }));
    if (yozuvlar.some((y) => y.id === tanlangan)) s.value = tanlangan;
  }

  const soz = (tur) => R.SOZ[el("yozuv").value][tur];

  async function nomQoy(tur) {
    const nom = el("nom").value.trim();
    if (!nom) { holat("Avval nomini yozing."); el("nom").focus(); return; }
    await Word.run(async (context) => {
      const tanlov = context.document.getSelection();
      const abzas = (p, tekis) => { p.styleBuiltIn = Word.BuiltInStyleName.normal; p.alignment = tekis; p.firstLineIndent = 0; p.leftIndent = 0;
        p.font.name = Q.ME_YOR.shrift; p.font.size = Q.ME_YOR.olcham; p.lineSpacing = Q.ME_YOR.qator; };
      const jadval = tanlov.parentTableOrNullObject;
      jadval.load("rowCount");
      await context.sync();
      let p;
      if (tur === "rasm") {
        p = tanlov.paragraphs.getLast().insertParagraph(`0-${soz("rasm")}. ${nom}`, "After");
        abzas(p, "Centered");
      } else {
        const ichida = !jadval.isNullObject;
        const n = ichida ? jadval.insertParagraph(nom, "Before") : tanlov.paragraphs.getFirst().insertParagraph(nom, "Before");
        abzas(n, "Centered");
        p = n.insertParagraph(`0-${soz("jadval")}`, "Before");
        abzas(p, "Right");
      }
      ula(p.search("0").getFirst(), R.YOZUV + yangiId());
      await context.sync();
      holat(await raqamlarniYangila(context));
      el("nom").value = "";
    });
  }

  async function havolaQoy(qavsda) {
    const o = el("royxat").selectedOptions[0];
    if (!o || !o.value) { holat("Avval “Raqam va havolalarni yangilash” ni bosib, ro‘yxatdan tanlang."); return; }
    const { raqam, tur } = o.dataset, kirill = el("yozuv").value === "kirill";
    const matn = qavsda ? `(${raqam}-${soz(tur)}${kirill ? "га қаранг" : "ga qarang"})` : `${raqam}-${soz(tur)}`;
    await Word.run(async (context) => {
      const r = context.document.getSelection().getRange("End").insertText(matn, "End");
      ula(r.search(raqam).getFirst(), R.HAVOLA + o.value);
      r.getRange("End").select();
      await context.sync();
      holat(`Havola qo‘yildi: ${matn}`);
    });
  }

  // ---------- Umumiy ----------
  async function bajar(ish) {
    const t = document.querySelectorAll("button");
    t.forEach((b) => { b.disabled = true; });
    try {
      await ish();
    } catch (e) {
      holat("Bajarilmadi: " + (e && e.message ? e.message : e));
    } finally {
      document.querySelectorAll("button").forEach((b) => { b.disabled = false; });
    }
  }

  function stillarniChiqar() {
    el("stillar").append(...STILLAR.map(([nom, fayl]) => {
      const q = yangi("div", "stil"), l = yangi("label", "", nom), i = document.createElement("input");
      i.type = "text"; i.readOnly = true; i.value = HAVOLA + fayl;
      i.addEventListener("focus", () => i.select());
      const b = yangi("button", "", "Nusxa");
      b.addEventListener("click", async () => {
        i.select();
        try { await navigator.clipboard.writeText(i.value); } catch (e) { document.execCommand("copy"); }
        b.textContent = "Olindi";
        setTimeout(() => { b.textContent = "Nusxa"; }, 1500);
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

  // Boshqa bo'limlar (adabiyotlar.js) shu yordamchilardan foydalanadi
  const kutayotgan = [];
  /** @type {any} */ (window).OakOyna = { el, yangi, holat, bajar, tayyor: (f) => kutayotgan.push(f) };

  Office.onReady((info) => {
    stillarniChiqar();
    if (info.host !== Office.HostType.Word) { holat("Bu plagin Word ichida ishlaydi."); return; }
    kutayotgan.forEach((f) => f());
    el("tekshir").addEventListener("click", () => { holat("Tekshirilmoqda…"); el("natija").replaceChildren(); bajar(tekshir); });
    el("hammasi").addEventListener("click", () => { holat("Formatlanmoqda…"); bajar(() => formatla(false)); });
    el("rasm").addEventListener("click", () => bajar(() => nomQoy("rasm")));
    el("jadval").addEventListener("click", () => bajar(() => nomQoy("jadval")));
    el("qarang").addEventListener("click", () => bajar(() => havolaQoy(true)));
    el("oddiy").addEventListener("click", () => bajar(() => havolaQoy(false)));
    el("yangila").addEventListener("click", () => { holat("Yangilanmoqda…"); bajar(() => Word.run(async (c) => { holat(await raqamlarniYangila(c)); })); });
    el("qism").addEventListener("click", () => { holat("Formatlanmoqda…"); bajar(() => formatla(true)); });
  });
})();
