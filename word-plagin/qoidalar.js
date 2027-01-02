/* global OakTil */
/*
 * OAK qoidalarini (ro'yxat raqami 4012, 2027-yil 1-yanvardan amalda) tekshirish.
 * Bu fayl Word'ga bog'liq emas: abzaslar ro'yxatini oladi, topilmalar ro'yxatini qaytaradi.
 *
 * Abzas: { text, builtIn, align, first, line, font, size, table, list }
 *   first va line punktda; line = 18 bo'lsa 1,5 qator (Word API'da 12 punkt = bir qator).
 * Topilma: { daraja: "xato" | "tavsiya" | "malumot", band, matn, joy: abzas indeksi yoki null, soni }
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.OakQoidalar = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  const _ = typeof OakTil !== "undefined" ? OakTil : require("./til.js"); // matnlarni oyna tiliga o'giradi

  const SM = 28.3465;
  const ME_YOR = {
    shrift: "Times New Roman", olcham: 12, qator: 18, xatboshi: 1.27 * SM,
    hoshiya: { top: 2 * SM, bottom: 2 * SM, left: 3 * SM, right: 1.5 * SM },
    a4: { width: 595.3, height: 841.9 },
    boblar: { PhD: 3, DSc: 4 },
    sozlar: { PhD: [35000, 65000], DSc: [60000, 100000] },
  };

  const QISMLAR = {
    annotatsiya: ["annotatsiya", "аннотация", "abstract"],
    mundarija: ["mundarija", "мундарижа", "содержание", "оглавление", "contents", "table of contents"],
    kirish: ["kirish", "кириш", "введение", "introduction"],
    tahliliy: ["umumlashtiruvchi ilmiy-tahliliy qism", "умумлаштирувчи илмий-таҳлилий қисм"],
    xulosa: ["xulosa", "хулоса", "заключение", "conclusion", "conclusions"],
    adabiyotlar: ["foydalanilgan adabiyotlar ro'yxati", "фойдаланилган адабиётлар рўйхати",
      "список использованной литературы", "references"],
    belgilar: ["shartli belgilar va atamalar ro'yxati", "шартли белгилар ва атамалар рўйхати"],
    ilovalar: ["ilovalar", "иловалар", "приложения", "appendices"],
  };
  // Avtoreferat qismlari (38 va 46-bandlar), tillar bo'yicha
  const AVTO_QISMLAR = {
    uz: { kirish: ["kirish", "кириш"], asosiy: ["asosiy mazmun", "асосий мазмун"], xulosa: ["xulosa", "хулоса"],
      ishlar: ["e'lon qilingan ilmiy ishlar ro'yxati", "эълон қилинган илмий ишлар рўйхати"] },
    en: { kirish: ["introduction"], asosiy: ["main content"], xulosa: ["conclusion", "conclusions"],
      ishlar: ["list of published works", "list of published scientific works"] },
    ru: { kirish: ["введение"], asosiy: ["основное содержание"], xulosa: ["заключение"], ishlar: ["список опубликованных работ"] },
  };
  const NOMLAR = {
    annotatsiya: "ANNOTATSIYA", mundarija: "MUNDARIJA", kirish: "KIRISH",
    tahliliy: "UMUMLASHTIRUVCHI ILMIY-TAHLILIY QISM", xulosa: "XULOSA",
    adabiyotlar: "FOYDALANILGAN ADABIYOTLAR RO‘YXATI",
    belgilar: "SHARTLI BELGILAR VA ATAMALAR RO‘YXATI", ilovalar: "ILOVALAR",
  };

  const norm = (s) => String(s || "")
    .replace(/[\u02BB\u02BC\u2018\u2019\u0060\u00B4\u02B9]/g, "'")
    .replace(/[\u2011\u001E]/g, "-") // uzilmas chiziqcha
    .replace(/[\u00A0\s]+/g, " ").trim();

  // Ba'zi Word versiyalari abzas matniga Zotero/Mendeley maydon kodini ham qo'shadi
  const tozala = (s) => String(s || "").replace(/ADDIN [\s\S]*?\}\s*(?=\[\d)/g, "");

  function qismTuri(text) {
    const t = norm(text).replace(/[.:]$/, "").toLowerCase();
    if (!t || t.length > 60) return null;
    for (const k in QISMLAR) if (QISMLAR[k].includes(t)) return k;
    return null;
  }
  function avtoQismi(text) {
    const t = norm(text).replace(/[.:]$/, "").toLowerCase();
    for (const til in AVTO_QISMLAR) for (const k in AVTO_QISMLAR[til]) if (AVTO_QISMLAR[til][k].includes(t)) return { tur: k, til };
    return null;
  }

  const BOB = /^(?:([IVXLC]+|\d+)\s*[-–.]?\s*(?:BOB|БОБ)|(?:ГЛАВА|CHAPTER)\s+([IVXLC]+|\d+))(?=[\s.:]|$)/i;
  /** "I bob bo'yicha xulosalar": bob oxiridagi sarlavha, yangi bob emas */
  const BOB_XULOSASI = /^(?:[IVXLC]+|\d+)\s*[-–.]?\s*(?:bob|боб)(?:ga|га)?\s+(?:bo'yicha|бўйича|yuzasidan|юзасидан|oid|оид)\s+(?:xulosa|хулоса)(?:lar|лар)?[.:]?$/i;
  const bobXulosasi = (p) => !p.table && BOB_XULOSASI.test(norm(p.text));
  function bobRaqami(p) {
    const t = norm(p.text);
    if (t.length > 250 || BOB_XULOSASI.test(t)) return null;
    const m = t.match(BOB);
    if (!m) return null;
    const sarlavha = /^Heading/.test(p.builtIn || "");
    // "I bob natijalari shuni ko'rsatadiki..." kabi oddiy gap sarlavha emas
    if (!sarlavha && !/BOB|БОБ|ГЛАВА|CHAPTER/.test(t)) return null;
    return m[1] || m[2];
  }

  function rim(s) {
    const q = { I: 1, V: 5, X: 10, L: 50, C: 100 };
    let n = 0;
    const a = s.toUpperCase();
    for (let i = 0; i < a.length; i++) n += q[a[i]] < (q[a[i + 1]] || 0) ? -q[a[i]] : q[a[i]];
    return n;
  }

  const sozSoni = (t) => (norm(t).match(/[\p{L}\p{N}]+(?:['\-][\p{L}\p{N}]+)*/gu) || []).length;

  // Oddiy "Xulosa" qatori sarlavha emas: uslub, markaz yoki bosh harf kerak
  function ajralgan(p) {
    const t = norm(p.text);
    return !p.table && (/^(Heading1|Title)$/.test(p.builtIn || "") || p.align === "Centered" || t === t.toUpperCase());
  }
  /** Titulida "AVTOREFERATI" yoki sarlavhalari orasida "ASOSIY MAZMUN" bor, mundarijasi esa yo'q. */
  function avtoreferatmi(abzaslar) {
    let titulda = true, bor = false;
    for (const p of abzaslar) {
      if (!p.text || p.text.length > 60 || !ajralgan(p)) continue;
      const k = qismTuri(p.text), a = avtoQismi(p.text);
      if (k === "mundarija" || k === "annotatsiya") return false;
      if (k || a) titulda = false;
      if ((a && a.tur === "asosiy") || (titulda && /^(AVTOREFERATI?|АВТОРЕФЕРАТИ?)$/.test(norm(p.text)))) bor = true;
    }
    return bor;
  }
  function avtoTuzilma(abzaslar) {
    let qism = "titul", til = null;
    const joylar = [], qismlar = [];
    abzaslar.forEach((p, i) => {
      const k = ajralgan(p) ? avtoQismi(p.text) : null;
      if (k) { ({ tur: qism, til } = k); qismlar.push({ tur: qism, til, joy: i }); }
      joylar.push({ qism, bob: 0, tur: k ? "sarlavha" : null, til });
    });
    return { joylar, qismlar, boblar: [], avtoreferat: true };
  }

  /** Har bir abzasning hujjatdagi o'rnini aniqlaydi. */
  function tuzilma(abzaslar) {
    if (avtoreferatmi(abzaslar)) return avtoTuzilma(abzaslar);
    let qism = "titul", bob = 0;
    const joylar = [], qismlar = [], boblar = [];
    abzaslar.forEach((p, i) => {
      let tur = null;
      if (!p.table && !/^Toc/i.test(p.builtIn || "")) {
        const k = ajralgan(p) ? qismTuri(p.text) : null;
        const b = k ? null : bobRaqami(p);
        if (k) {
          qism = k; bob = 0; tur = "sarlavha";
          qismlar.push({ tur: k, joy: i });
        } else if (b && qism !== "adabiyotlar") {
          // Mundarijadagi qo'lda yozilgan qatorlar bet raqami bilan tugaydi
          const mundarijada = qism === "mundarija" && /[\t.…]\s*\d+$/.test(p.text);
          if (!mundarijada) {
            bob += 1; qism = "bob"; bob = boblar.length + 1; tur = "bob";
            boblar.push({ raqam: b, joy: i });
          }
        }
      }
      joylar.push({ qism, bob, tur });
    });
    return { joylar, qismlar, boblar, avtoreferat: false };
  }

  const ASOSIY = new Set(["annotatsiya", "kirish", "tahliliy", "bob", "asosiy", "xulosa", "belgilar"]);
  const RASM_YOKI_JADVAL = /^(\d+(?:\.\d+)*)\s*[-–]\s*(rasm|расм|jadval|жадвал)(?![\p{L}])/iu;

  const turi = (soz) => (/^[rр]/iu.test(soz) ? "rasm" : "jadval");

  /** "1.1-rasm. Nomi" yoki "1.1-jadval" yozuvimi? "1.1-rasm asosida..." kabi gap uchun null. */
  function yozuv(p) {
    const t = norm(p.text), m = t.match(RASM_YOKI_JADVAL);
    if (!m || t.length > 300) return null;
    const qoldi = t.slice(m[0].length);
    // Rasm bilan nomini chegarasiz jadval katagiga joylashtirish odati bor. Katakdagi boshqa raqamlar nom emas
    if (p.table && !(turi(m[2]) === "rasm" && /^\s*[.:–—]\s*\S/.test(qoldi))) return null;
    const ajralgan = /^\s*([.:–—]|$)/.test(qoldi) || /^(Centered|Right)$/.test(p.align || "") || p.builtIn === "Caption";
    return ajralgan ? { raqam: m[1], tur: turi(m[2]) } : null;
  }

  const FORMULA_RAQAMI = /(^|\t)\s*\(\s*(\d+(?:\.\d+)*)\s*\)\s*[.,;]?\s*$/;
  /** "E = mc²<tab>(1.1)" yoki alohida turgan "(1.1)": formula raqami. Jadval katagidagi "(5)" oddiy son bo'lishi mumkin,
   * shuning uchun u faqat plagin belgilagan (p.formula) bo'lsa raqam hisoblanadi. */
  function formulaRaqami(p) {
    const t = String(p.text), m = t.length < 300 && (!p.table || p.formula) && t.match(FORMULA_RAQAMI);
    return m ? { raqam: m[2], tur: "formula" } : null;
  }

  // "1.1 va 1.2-rasmlar" da birinchi raqam ham ishora. Birlikda ("0.5, 1.2-rasmda") u oddiy son bo'lishi mumkin
  const ISHORA = /(^|[^\d.])((?:\d+(?:\.\d+)+\s*(?:,|;|va|ва|hamda|ҳамда|[-–])\s*)*)(\d+(?:\.\d+)*)(\s*[-–\u2011\u001E]\s*)(rasm|расм|jadval|жадвал)(?!iy|ий)(lar|лар)?/giu;

  // "(1.1)-formulaga", "1.1-formula", "(1.1) va (1.2)-formulalar". "3 formula" da son ishora emas
  const FORMULA_ISHORA = /(^|[^\d.])((?:\(\d+(?:\.\d+)*\)\s*(?:,|va|ва|hamda|ҳамда|[-–])\s*)*)(\(?)(\d+(?:\.\d+)*)(\)\s*[-–\u2011\u001E]?\s*|\s*[-–\u2011\u001E]\s*)(formula|формула|tenglama|тенглама)/giu;
  /** Matndagi "1.1-rasmga", "(2.3-jadvalga qarang)", "1.1 va 1.2-rasmlar", "(1.1)-formula" kabi ishoralar. matn: Word qidiradigan qism. */
  function ishoralar(text) {
    const r = [];
    for (const m of String(text).matchAll(ISHORA)) {
      const tur = turi(m[5]), boshi = m.index + m[1].length, asosiy = boshi + m[2].length;
      if (m[6]) for (const n of m[2].matchAll(/\d+(?:\.\d+)+/g)) r.push({ raqam: n[0], tur, matn: n[0], orni: boshi + n.index });
      r.push({ raqam: m[3], tur, matn: /[\u2011\u001E]/.test(m[4]) ? m[3] : m[3] + m[4] + m[5], orni: asosiy });
    }
    for (const m of String(text).matchAll(FORMULA_ISHORA)) {
      const boshi = m.index + m[1].length, orni = boshi + m[2].length + m[3].length;
      for (const n of m[2].matchAll(/\((\d+(?:\.\d+)*)\)/g)) r.push({ raqam: n[1], tur: "formula", matn: n[0], orni: boshi + n.index });
      r.push({ raqam: m[4], tur: "formula", matn: /[\u2011\u001E]/.test(m[5]) ? m[4] : m[4] + m[5] + m[6], orni });
    }
    return r;
  }

  /** Formatlash kerak bo'lgan oddiy matn abzasimi? */
  function oddiyMatn(p, joy) {
    return !p.table && !p.formula && !formulaRaqami(p) && !joy.tur && ASOSIY.has(joy.qism) &&
      !/^(Heading|Title|Subtitle|Toc|Caption|Foot|End|Header)/i.test(p.builtIn || "") &&
      !RASM_YOKI_JADVAL.test(norm(p.text)) && !/^§|^\d+(\.\d+)*\.?\s*-?\s*§/.test(norm(p.text)) &&
      norm(p.text) !== "";
  }

  const SON = /^(\d+)(?:\s*[-–—]\s*(\d+))?$/;
  const BET = /^\d+(?:\s*[-–—]\s*\d+)?\s*(?:-\s*(?:b|б)\.|\s(?:с|p|pp)\.)$/iu;
  const BOSHQA_JOY = /^[\dIVXLC]+\s*-\s*(?:bob|боб|bo'lim|бўлим|xatboshi|хатбоши|jild|жилд|rasm|расм|son|сон|qism|қисм)$/iu;

  /** "[1; 25–26-b.; 3]" -> { manbalar: [1, 3], betsiz: [3], buzuq: false }; havola bo'lmasa null. */
  function havola(ichi) {
    const boshi = norm(ichi);
    if (!/^\d/.test(boshi)) return null;
    const manbalar = [], betsiz = [];
    let buzuq = false, oxirgi = [];
    for (const qism of boshi.split(/\s*([;,])\s*/)) {
      if (qism === ";" || qism === ",") continue;
      const m = qism.match(SON);
      if (m) {
        const a = +m[1], b = m[2] ? +m[2] : a;
        if (a === 0 || a >= 1000 || b < a || b - a > 200) return null; // oraliq yoki yil
        betsiz.push(...oxirgi);
        oxirgi = [];
        for (let n = a; n <= b; n++) { manbalar.push(n); oxirgi.push(n); }
      } else if (BET.test(qism) || BOSHQA_JOY.test(qism)) {
        if (!manbalar.length) buzuq = true;
        oxirgi = [];
      } else if (/^\d+[.,]\d+$/.test(qism)) {
        return null; // o'nli son, havola emas
      } else {
        buzuq = true; oxirgi = [];
      }
    }
    betsiz.push(...oxirgi);
    // "[1, 25-b.]": manba va bet orasida nuqtali vergul bo'lishi kerak
    if (/,\s*\d+(?:\s*[-–—]\s*\d+)?\s*-\s*[bб]\./iu.test(boshi)) buzuq = true;
    return { manbalar, betsiz, buzuq };
  }

  function manbalarRoyxati(abzaslar, joylar) {
    const r = [];
    abzaslar.forEach((p, i) => {
      if (joylar[i].qism !== "adabiyotlar" || joylar[i].tur) return;
      const t = norm(p.text);
      const m = t.match(/^\[?(\d{1,4})[\].)]{1,2}\s*(\S.*)$/);
      if (m) r.push({ raqam: +m[1], text: m[2], joy: i });
      else if (p.list && t) r.push({ raqam: r.length + 1, text: t, joy: i });
    });
    return r;
  }

  const yaqin = (a, b, e) => Math.abs(a - b) <= e;
  const qisqa = (t) => { t = norm(t); return t.length > 60 ? t.slice(0, 57) + "…" : t; };

  const son = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, " ");

  // ---------- Dissertatsiya va avtoreferat uchun umumiy tekshiruvlar ----------
  function topilmalar() {
    const r = [];
    return { r, qosh: (daraja, band, matn, joy, soni) => r.push({ daraja, band, matn, joy: joy === undefined ? null : joy, soni: soni || 1 }) };
  }
  function saralash(r) {
    const og = { xato: 0, tavsiya: 1, malumot: 2 };
    return r.map((x, i) => [x, i]).sort((a, b) => og[a[0].daraja] - og[b[0].daraja] || a[1] - b[1]).map((x) => x[0]);
  }
  /** 23-band: bet o'lchami va hoshiyalar */
  function betTekshir(bolimlar, qosh) {
    (bolimlar || []).forEach((b, i) => {
      const nom = bolimlar.length > 1 ? _`${i + 1}-bo‘lim: ` : "";
      const yotiq = b.width > b.height;
      const [w, h] = yotiq ? [b.height, b.width] : [b.width, b.height];
      if (!yaqin(w, ME_YOR.a4.width, 3) || !yaqin(h, ME_YOR.a4.height, 3)) qosh("xato", 23, nom + _("qog‘oz A4 emas"));
      if (yotiq) { qosh("malumot", 23, nom + _("bet yotiq, hoshiyalarini o‘zingiz tekshiring")); return; }
      const H = ME_YOR.hoshiya;
      const xato = [["top", _("yuqori")], ["bottom", _("past")], ["left", _("chap")], ["right", _("o‘ng")]]
        .filter(([k]) => !yaqin(b[k], H[k], 1.5))
        .map(([k, n]) => _`${n} ${(b[k] / SM).toFixed(1).replace(".", ",")} sm (kerak: ${(H[k] / SM).toFixed(1).replace(".", ",")})`);
      if (xato.length) qosh("xato", 23, _`${nom}hoshiya: ${xato.join("; ")}`);
    });
  }
  /** 23-band: matn ko'rinishi */
  function korinishTekshir(abzaslar, kerakmi, qosh) {
    const sanoq = { font: [], size: [], line: [], first: [] };
    abzaslar.forEach((p, i) => {
      if (!kerakmi(p, i)) return;
      if (p.font !== ME_YOR.shrift) sanoq.font.push(i);
      if (p.size !== ME_YOR.olcham) sanoq.size.push(i);
      if (!yaqin(p.line, ME_YOR.qator, 0.3)) sanoq.line.push(i);
      if (!p.list && !/^(Centered|Right)$/.test(p.align || "") && !yaqin(p.first, ME_YOR.xatboshi, 0.6)) sanoq.first.push(i);
    });
    const guruh = (a, daraja, matn) => { if (a.length) qosh(daraja, 23, _`${a.length} ta abzasda ${matn}`, a[0], a.length); };
    guruh(sanoq.first, "xato", _("xatboshi 1,27 sm emas"));
    guruh(sanoq.line, "tavsiya", _("qator oralig‘i 1,5 emas"));
    guruh(sanoq.font, "tavsiya", _("shrift Times New Roman emas yoki aralash"));
    guruh(sanoq.size, "tavsiya", _("shrift o‘lchami 12 emas yoki aralash"));
  }
  /** Titulda to'ldirilmay qolgan [joy]lar */
  function titulTekshir(abzaslar, joylar, band, qosh) {
    const a = abzaslar.map((p, i) => (joylar[i].qism === "titul" && /\[[^\]]{2,}\]/.test(p.text) ? i : -1)).filter((i) => i >= 0);
    if (a.length) qosh("xato", band, _`titulda to‘ldirilmagan joy bor: “${qisqa(abzaslar[a[0]].text)}”`, a[0], a.length);
  }
  function boshHarfTekshir(abzaslar, qismlar, band, qosh) {
    qismlar.forEach((q) => {
      const t = norm(abzaslar[q.joy].text);
      if (t !== t.toUpperCase()) qosh("xato", band, _`“${t}” bosh harflarda yozilmagan`, q.joy);
    });
  }
  /** 33-band: matnda ko'rsatilgan rasm yoki jadval hujjatda bormi */
  function ishoraTekshir(abzaslar, kerakmi, qosh) {
    const borlar = new Set(abzaslar.map((p) => yozuv(p) || formulaRaqami(Object.assign({}, p, { table: false }))).filter(Boolean).map((y) => y.tur + y.raqam));
    abzaslar.forEach((p, i) => {
      if (!kerakmi(i) || yozuv(p)) return;
      if (/\?\)?\s*-\s*(rasm|расм|jadval|жадвал|formula|формула)/iu.test(p.text)) {
        qosh("xato", 33, _("o‘chirilgan rasm, jadval yoki formulaga havola qolgan (“?” belgisi)"), i);
      }
      ishoralar(tozala(p.text)).forEach((x) => {
        if (!borlar.has(x.tur + x.raqam)) qosh("xato", 33, _`matnda “${x.tur === "formula" ? `(${x.raqam})` : x.raqam}-${x.tur}” ko‘rsatilgan, lekin hujjatda topilmadi`, i);
      });
    });
  }

  /** Formulalar raqami. guruh(i): abzas turgan bob raqami, 0: bobsiz raqamlanadi, null: tekshirilmaydi */
  function formulaTekshir(abzaslar, band, guruh, qosh) {
    const hisob = {}, raqamsiz = [];
    abzaslar.forEach((p, i) => {
      const g = guruh(i);
      if (g === null) return;
      if (p.formula === "raqamsiz") { raqamsiz.push(i); return; }
      const y = formulaRaqami(p);
      if (!y) return;
      hisob[g] = (hisob[g] || 0) + 1;
      const kerak = g ? `${g}.${hisob[g]}` : `${hisob[g]}`;
      if (y.raqam !== kerak) qosh("xato", band, _`formula raqami “(${y.raqam})” emas, “(${kerak})” bo‘lishi kerak`, i);
    });
    if (raqamsiz.length) qosh("tavsiya", band, _`${raqamsiz.length} ta formula raqamlanmagan`, raqamsiz[0], raqamsiz.length);
  }

  /**
   * @param {object[]} abzaslar
   * @param {{daraja:"PhD"|"DSc", shakl:"boblar"|"maqolalar", gumanitar:boolean, usul:"raqam"|"boshqa"}} sozlama
   * @param {object[]|null} bolimlar  {top,bottom,left,right,width,height} punktda; o'qib bo'lmasa null
   */
  function tekshir(abzaslar, sozlama, bolimlar) {
    const s = Object.assign({ daraja: "PhD", shakl: "boblar", gumanitar: false, usul: "raqam" }, sozlama);
    const { r, qosh } = topilmalar();
    const { joylar, qismlar, boblar } = tuzilma(abzaslar);
    const bor = (k) => qismlar.find((q) => q.tur === k);
    const maqolali = s.shakl === "maqolalar";
    const maqolada = (i) => maqolali && joylar[i].qism === "bob"; // maqolalarga ko'rinish talablari tatbiq etilmaydi (16-band)

    betTekshir(bolimlar, qosh);
    korinishTekshir(abzaslar, (p, i) => oddiyMatn(p, joylar[i]) && !maqolada(i), qosh);
    titulTekshir(abzaslar, joylar, 4, qosh);

    // --- 5-band: tarkibiy qismlar
    const shart = maqolali
      ? ["annotatsiya", "mundarija", "tahliliy", "xulosa", "adabiyotlar"]
      : ["annotatsiya", "mundarija", "kirish", "xulosa", "adabiyotlar"];
    shart.forEach((k) => { if (!bor(k)) qosh("xato", 5, _`“${NOMLAR[k]}” sarlavhasi topilmadi`); });
    if (!abzaslar.some((p) => /^(kalit so'zlar|калит сўзлар|ключевые слова|keywords|key words)/i.test(norm(p.text)))) {
      qosh("xato", 5, _("“Kalit so‘zlar” topilmadi"));
    }
    const tartib = Object.keys(QISMLAR);
    let eng = -1;
    qismlar.forEach((q) => {
      const n = tartib.indexOf(q.tur);
      if (n < eng) qosh("tavsiya", 5, _`“${NOMLAR[q.tur]}” odatdagi tartibda emas yoki takrorlangan`, q.joy);
      eng = Math.max(eng, n);
    });

    boshHarfTekshir(abzaslar, qismlar, 26, qosh);

    if (!maqolali) {
      // --- 10 va 27-bandlar: boblar va paragraflar
      const kam = ME_YOR.boblar[s.daraja];
      if (boblar.length < kam) qosh("xato", 10, _`${boblar.length} ta bob topildi, ${s.daraja} uchun kamida ${kam} ta kerak`);
      boblar.forEach((b, i) => {
        if (/^\d+$/.test(b.raqam)) qosh("xato", 27, _`bob rim raqami bilan raqamlanmagan: “${qisqa(abzaslar[b.joy].text)}”`, b.joy);
        const n = /^\d+$/.test(b.raqam) ? +b.raqam : rim(b.raqam);
        if (n !== i + 1) qosh("xato", 27, _`bob raqami ketma-ket emas: “${qisqa(abzaslar[b.joy].text)}”`, b.joy);
        if (norm(abzaslar[b.joy].text).replace(BOB, "").replace(/^[\s.:–-]+/, "") === "" &&
            !/^(Heading1)$/.test((abzaslar[b.joy + 1] || {}).builtIn || "")) {
          qosh("tavsiya", 27, _`bob nomi shu qatorda yo‘q: “${qisqa(abzaslar[b.joy].text)}”`, b.joy);
        }
      });
      abzaslar.forEach((p, i) => {
        if (joylar[i].qism === "bob" && p.builtIn === "Heading2" && !/§/.test(p.text) && norm(p.text) && !bobXulosasi(p)) {
          qosh("xato", 27, _`paragrafda “§” belgisi yo‘q: “${qisqa(p.text)}”`, i);
        }
      });

      // --- 21-band: hajm
      const soz = abzaslar.reduce((n, p, i) =>
        ["mundarija", "adabiyotlar", "belgilar", "ilovalar"].includes(joylar[i].qism) ? n : n + sozSoni(tozala(p.text)), 0);
      const [min, max0] = ME_YOR.sozlar[s.daraja];
      const max = Math.round(max0 * (s.gumanitar ? 1.3 : 1));
      qosh(soz < min || soz > max ? "xato" : "malumot", 21,
        _`hajm taxminan ${son(soz)} so‘z (${s.daraja} uchun ${son(min)}–${son(max)})`);
    }

    // --- 30 va 31-bandlar: rasm va jadvallar
    const hisob = {};
    abzaslar.forEach((p, i) => {
      const j = joylar[i];
      if (!["bob", "tahliliy"].includes(j.qism) || (maqolali && j.qism === "bob") || (p.table && !/jadval|жадвал/i.test(p.text) && !yozuv(p))) return;
      const t = norm(p.text);
      const teskari = t.match(/^(rasm|расм|jadval|жадвал)\s*(?:№\s*)?(\d+(?:\.\d+)*)/iu);
      if (teskari && t.length < 250) {
        const nom = /^[rр]/iu.test(teskari[1]) ? "rasm" : "jadval";
        qosh("xato", nom === "rasm" ? 30 : 31, _`“${teskari[0]}” o‘rniga “${teskari[2]}-${nom}” yoziladi`, i);
        return;
      }
      const y = yozuv(p);
      if (!y) return;
      const m = [null, y.raqam], nom = y.tur, band = nom === "rasm" ? 30 : 31;
      const kalit = nom + j.qism + j.bob;
      hisob[kalit] = (hisob[kalit] || 0) + 1;
      const kerak = j.qism === "bob" ? `${j.bob}.${hisob[kalit]}` : `${hisob[kalit]}`;
      if (m[1] !== kerak) qosh("xato", band, _`“${m[1]}-${nom}” raqami “${kerak}-${nom}” bo‘lishi kerak`, i);
      if (nom === "rasm" && p.align && p.align !== "Centered") qosh("xato", 30, _`“${m[1]}-rasm” nomi o‘rtada emas`, i);
      if (nom === "jadval" && p.align && p.align !== "Right" && t.replace(RASM_YOKI_JADVAL, "").replace(/[\s.]/g, "") === "") {
        qosh("xato", 31, _`“${m[1]}-jadval” raqami o‘ng burchakda emas`, i);
      }
    });

    // --- 32-band: formulalar
    formulaTekshir(abzaslar, 32, (i) => (maqolada(i) ? null : joylar[i].qism === "bob" ? joylar[i].bob : joylar[i].qism === "tahliliy" ? 0 : null), qosh);

    ishoraTekshir(abzaslar, (i) => ASOSIY.has(joylar[i].qism) && !maqolada(i), qosh);

    // --- 36-band: ilovalar
    let ilova = 0;
    abzaslar.forEach((p, i) => {
      if (joylar[i].qism !== "ilovalar") return;
      const m = norm(p.text).match(/^(\d+)\s*-\s*(?:ilova|илова)(?![\p{L}])/iu);
      if (!m) return;
      ilova += 1;
      if (+m[1] !== ilova) qosh("xato", 36, _`“${m[0]}” raqami “${ilova}-ilova” bo‘lishi kerak`, i);
    });

    // --- 17 va 28-bandlar: havolalar
    const royxat = manbalarRoyxati(abzaslar, joylar);
    if (s.usul === "raqam") {
      const raqamlar = new Set(royxat.map((m) => m.raqam)), olingan = new Set(), betsiz = [];
      abzaslar.forEach((p, i) => {
        if (!ASOSIY.has(joylar[i].qism) || (maqolali && joylar[i].qism === "bob")) return;
        for (const m of tozala(p.text).matchAll(/\[([^\[\]]{1,200})\]/g)) {
          const h = havola(m[1]);
          if (!h) continue;
          if (h.buzuq) qosh("xato", 28, _`havola “${m[0]}” shakli noto‘g‘ri, namuna: [1; 25–26-b.]`, i);
          else if (h.betsiz.length) betsiz.push(i);
          h.manbalar.forEach((n) => {
            olingan.add(n);
            if (royxat.length && !raqamlar.has(n)) qosh("xato", 17, _`havola “${m[0]}”: ${n}-manba ro‘yxatda yo‘q`, i);
          });
        }
      });
      if (betsiz.length) qosh("tavsiya", 28, _`${betsiz.length} ta havolada bet ko‘rsatilmagan`, betsiz[0], betsiz.length);
      royxat.forEach((m) => {
        if (!olingan.has(m.raqam)) qosh("xato", 17, _`${m.raqam}-manbaga matnda havola yo‘q: “${qisqa(m.text)}”`, m.joy);
      });
    }
    if (bor("adabiyotlar") && !royxat.length) {
      qosh("tavsiya", 17, _("adabiyotlar ro‘yxatida raqamlangan manba topilmadi"), bor("adabiyotlar").joy);
    }
    const doisiz = royxat.filter((m) => !/doi|https?:\/\/|www\./i.test(m.text));
    if (doisiz.length) {
      qosh("malumot", 42, _`${doisiz.length} ta manbada DOI yoki havola yo‘q (avtoreferatdagi ishlar ro‘yxatida, mavjud bo‘lsa, ko‘rsatiladi)`,
        doisiz[0].joy, doisiz.length);
    }

    return saralash(r);
  }

  return { ME_YOR, tekshir, tuzilma, oddiyMatn, yozuv, formulaRaqami, formulaTekshir, ishoralar, havola, qismTuri, bobXulosasi, rim, sozSoni, norm, qisqa, son,
    topilmalar, saralash, betTekshir, korinishTekshir, titulTekshir, boshHarfTekshir, ishoraTekshir };
});
