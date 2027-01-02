/* global OakAtama */
/* Mendeley yozuvlarini CSL'ga o'girish, havola va ro'yxat matnini tuzish, hujjatdagisi bilan solishtirish. Word'ga bog'liq emas. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("./atama.js"));
  else root.OakManbalar = factory(OakAtama);
})(typeof self !== "undefined" ? self : this, function (At) {
  "use strict";

  // https://www.elsevier.support/mendeley: "How do Mendeley document types and fields map to CSL"
  const TURLAR = {
    journal: "article-journal", book: "book", generic: "article", book_section: "chapter",
    conference_proceedings: "paper-conference", working_paper: "report", report: "report", web_page: "webpage",
    thesis: "thesis", magazine_article: "article-magazine", statute: "legislation", patent: "patent",
    newspaper_article: "article-newspaper", computer_program: "article", hearing: "speech",
    television_broadcast: "broadcast", encyclopedia_article: "entry-encyclopedia", case: "legal_case",
    film: "motion_picture", bill: "bill",
  };

  const oddiy = (s) => String(s == null ? "" : s).replace(/[\u200b\ufeff]/g, "").replace(/\s+/g, " ").trim();
  // Import qilingan yozuvlarda <i> teglari, &amp; va BibTeX qavslari uchraydi
  const toza = (s) => oddiy(oddiy(s).replace(/<\/?[a-z][^>]*>/gi, "").replace(/&amp;/g, "&").replace(/[{}]/g, ""));
  const shaxslar = (a) => (a || []).map((x) => {
    const family = toza(x.last_name), given = toza(x.first_name);
    return given ? { family, given } : { literal: family };
  }).filter((x) => x.family || x.literal);

  // ---------- Manba tili ----------
  const INGLIZ = /(^|[^a-z'‘’ʻʼ`])(the|of|and|in|on|to|for|with|from|by)(?![a-z'‘’ʻʼ`])/;
  // "iy" va "u" siz "q" ingliz tilida uchramaydi. "King's" dagi "g'" esa o'zbekcha emas
  const OZBEK = /iy|q(?!u)|[og]['‘’ʻʼ`](?!s(?![a-z]))[a-z]|(^|[^a-z])(va|uchun|bilan|haqida|asosida|orqali|hamda|x[aeiou][a-z]+|[a-z]+(lar|lari|larni|ligi))(?![a-z])/;
  const INGLIZGA_OXSHASH = /w|c(?!h)|ph|th|gh|[à-žß]|[ts]ions?(?![a-z])|[^aeiou\W]y(?![a-z])|(^|[^a-z])(learning|machines?|deep|data|analysis|management|development|markets?)(?![a-z])/;
  function lotin(t) {
    if (INGLIZ.test(t)) return "en";
    // Yangi alifbodagi sarlavha: "uçun", "böyiça". Turkchadagi "ğ" o'zgartirilmaydi
    if (OZBEK.test(t) || (/[öşç]/.test(t) && OZBEK.test(t.replace(/ş/g, "sh").replace(/ç/g, "ch").replace(/ö/g, "o")))) return "uz";
    return INGLIZGA_OXSHASH.test(t) ? "en" : null;
  }
  /** "uz", "ru" yoki "en". Language to'ldirilmagan bo'lsa, sarlavhadan, u ham bilinmasa jurnal yoki nashriyot nomidan taxmin qilinadi. */
  function til(language, matn, atrof) {
    const l = toza(language).toLowerCase();
    if (/^(uz|o['‘ʻ’`]?zb|ўзб|узб)/.test(l)) return "uz";
    if (/^(ru|рус)/.test(l)) return "ru";
    if (/^(en|ingl|англ|инг)/.test(l)) return "en";
    const t = toza(matn).replace(/\bO['’](?=[A-Z][a-z])/g, "O").toLowerCase(); // O'Brien o'zbekcha emas
    if (/[а-яё]/.test(t)) return /[ўқғҳ]/.test(t) || /(^|\s)(ва|учун|билан)(\s|$)|(лари|ларни|нинг|лиги)(?![а-я])/.test(t) ? "uz" : "ru";
    return lotin(t) || lotin(toza(atrof).toLowerCase()) || "uz";
  }

  function nashr(e) {
    const t = toza(Array.isArray(e) ? e[0] : e);
    const m = t.match(/^(\d+)\s*(?:-?\s*(?:nashri?|нашри?|e|е|st|nd|rd|th)?\.?\s*(?:изд\.?|издание|ed\.?|edition)?)$/i);
    return m ? m[1] : t;
  }

  // ---------- Bet, bob ----------
  const B = "(?:betlar|bet|b|бетлар|бет|б|стр|с|c|pp|p)";
  const BET_OLDI = new RegExp(`^${B}\\.?\\s*(?=\\d)`, "i"), BET_ORTI = new RegExp(`([^\\p{L}])${B}\\.?$`, "iu");
  /** "25-26-b.", "B. 25–26" yoki "25–26" -> "25-26" */
  const bet = (s) => toza(s).replace(/[[\]]/g, "").replace(/;/g, ",")
    .replace(BET_OLDI, "").replace(BET_ORTI, "$1").replace(/\s*[–—-]\s*/g, "-").replace(/[-\s]+$/, "");
  const BOSHQA = { bob: "chapter", "боб": "chapter", "bo'lim": "section", "бўлим": "section", xatboshi: "paragraph", "хатбоши": "paragraph",
    jild: "volume", "жилд": "volume", qism: "part", "қисм": "part" };
  // Hujjat tilidagi shakli: "2-bob", "гл. 2", "ch. 2". Bet: "25–26-b.", "с. 25–26", "pp. 25–26"
  const JOYLAR = {
    page: ["b.", "b.", "б.", "с.", "p."], chapter: ["bob", "bob", "боб", "гл.", "ch."], section: ["bölim", "bo‘lim", "бўлим", "разд.", "sec."],
    paragraph: ["xatboşi", "xatboshi", "хатбоши", "абз.", "para."], volume: ["jild", "jild", "жилд", "т.", "vol."], part: ["qism", "qism", "қисм", "ч.", "pt."],
  };
  const OLDIN = { "гл.": "chapter", "глава": "chapter", "ch.": "chapter", chapter: "chapter", "разд.": "section", "раздел": "section", "sec.": "section", section: "section",
    "абз.": "paragraph", "para.": "paragraph", "т.": "volume", "vol.": "volume", "ч.": "part", "pt.": "part", part: "part" };
  /** Havoladagi joy: bet yoki "2-bob" kabi yozuv (28-band). */
  function joy(s) {
    const t = bet(s), o = t.match(/^(\p{L}+\.?)\s*([\dIVXLC]+)$/u);
    if (o && OLDIN[o[1].toLowerCase()]) return { locator: o[2], label: OLDIN[o[1].toLowerCase()] };
    const m = t.replace(/[‘’ʻʼ`]/g, "'").replace(/ö/g, "o'").replace(/ş/g, "sh").match(/^(\S+)-([^\d\s]+)$/), label = m && BOSHQA[m[2].toLowerCase()];
    return label ? { locator: m[1], label } : { locator: t, label: "page" };
  }

  /** Mendeley API hujjatini CSL yozuviga o'giradi. */
  function cslga(d) {
    const type = TURLAR[d.type] || "article";
    const c = { id: d.id, type, title: toza(d.title).replace(/([^.])\.$/, "$1") };
    const qosh = (k, v) => { const t = toza(v); if (t) c[k] = t; };
    const muallif = shaxslar(d.authors), muharrir = shaxslar(d.editors), tarjimon = shaxslar(d.translators);
    if (muallif.length) c.author = muallif;
    if (muharrir.length) c.editor = muharrir;
    if (tarjimon.length) c.translator = tarjimon;
    qosh("container-title", d.source);
    qosh("volume", d.volume);
    qosh("issue", d.issue);
    qosh("page", bet(d.pages));
    qosh("publisher", d.publisher || d.institution);
    qosh("publisher-place", d.city);
    qosh("edition", nashr(d.edition));
    qosh("genre", d.genre);
    qosh("number", d.revision || d.patent_application_number);
    qosh("DOI", toza((d.identifiers || {}).doi).replace(/^(?:https?:\/\/(?:dx\.)?doi\.org\/|doi:\s*)/i, ""));
    qosh("URL", (d.websites || [])[0]);
    if (d.year) c.issued = { "date-parts": [[d.year, d.month, d.day].slice(0, d.month ? (d.day ? 3 : 2) : 1)] };
    const a = toza(d.accessed).match(/^(\d{4})-(\d\d)-(\d\d)/);
    if (a) c.accessed = { "date-parts": [[+a[1], +a[2], +a[3]]] };
    c.language = { uz: "uz", ru: "ru", en: "en-GB" }[til(d.language, d.title, [d.source, d.publisher, d.institution].join(" "))];
    return c;
  }

  const yil = (c) => (c.issued ? c.issued["date-parts"][0][0] : "");
  const ismlar = (c) => (c.author || c.editor || []).map((x) => x.literal || `${x.family} ${x.given}`);
  // Tutuq belgisi va harf ustidagi belgilar farq qilmaydi: "Ozturk" deb yozilsa, "Öztürk" ham topiladi
  const qidiruvga = (s) => toza(s).normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[‘’ʻʼ`]/g, "'");
  const matnlar = new WeakMap(); // katta kutubxonada har bosilgan harfda qaytadan tayyorlanmasin
  function qidiruvMatni(c) {
    if (!matnlar.has(c)) matnlar.set(c, " " + qidiruvga([c.title, c["container-title"], yil(c), ...ismlar(c)].join(" ")).replace(/[^\p{L}\p{N}']+/gu, " "));
    return matnlar.get(c);
  }
  /** Hamma so'z uchraydigan manbalar. So'z boshidan mos kelgani oldin turadi. */
  function qidir(royxat, soz) {
    const s = qidiruvga(soz).split(/[^\p{L}\p{N}']+/u).filter(Boolean);
    const mos = royxat.map((c) => ({ c, m: qidiruvMatni(c) })).filter((x) => s.every((w) => x.m.includes(w)));
    const boshidan = (x) => s.every((w) => x.m.includes(" " + w));
    return [...mos.filter(boshidan), ...mos.filter((x) => !boshidan(x))].map((x) => x.c);
  }

  /** Stildagi o'zbekcha atamalar yangi alifboda: "va boshq." -> "va boşq." */
  const yangiStil = (stil) => stil.replace(/<locale>[\s\S]*?<\/locale>/, (l) => l.replace(/(<term [^>]*>)([^<]*)(?=<)/g, (_m, a, b) => a + At.yangila(b)));
  /** "[1; 25–26-b.; 3]" -> "[1; с. 25–26; 3]": joy hujjat tilida yoziladi, manba tavsifi esa o'z tilida qoladi */
  function tilga(havola, til) {
    const n = At.TILLAR.indexOf(til);
    return havola.replace(/^\[(.*)\]$/, (_m, ichi) => "[" + ichi.split("; ").map((q) => {
      const m = q.match(/^([\dIVXLCivxlc][\dIVXLCivxlc\s,–-]*?)(?:-|\s)([^\d\s–-]+)$/);
      const tur = m && (/^(b|б|с|pp?)\.$/.test(m[2]) ? "page" : joy("1-" + m[2]).label);
      if (!tur || (tur === "page" && !/\.$/.test(m[2]))) return q;
      const soz = JOYLAR[tur][n];
      return n < 3 ? `${m[1]}-${soz}` : `${soz === "p." && /[–,-]/.test(m[1]) ? "pp." : soz} ${m[1]}`;
    }).join("; ") + "]");
  }
  /**
   * @param {any} CSL citeproc-js
   * @param {{stil:string, lokal:Object<string,string>}} manba
   * @param {Object<string,object>} yozuvlar  id -> CSL
   * @param {{id:string, bet?:string}[][]} havolalar  hujjatdagi tartibda
   * @param {string} [til] hujjat tili (atama.js). Berilmasa, stilning o'zidagi shakl qoladi
   * @returns {{havolalar:string[], royxat:{id:string, raqam:string, matn:string}[]}}
   */
  function tuz(CSL, manba, yozuvlar, havolalar, til) {
    if (!havolalar.length) return { havolalar: [], royxat: [] };
    const e = new CSL.Engine({
      retrieveLocale: (l) => manba.lokal[l] || manba.lokal["en-US"],
      retrieveItem: (id) => yozuvlar[id],
    }, til === "yangi" ? yangiStil(manba.stil) : manba.stil);
    const r = e.rebuildProcessorState(havolalar.map((h, i) => ({
      citationID: "h" + i,
      citationItems: h.map((x) => (x.bet ? Object.assign({ id: x.id }, joy(x.bet)) : { id: x.id })),
      properties: { noteIndex: 0 },
    })), "text");
    const matn = [];
    r.forEach((x) => { matn[+x[0].slice(1)] = til ? tilga(x[2], til) : x[2]; });
    e.setOutputFormat("text");
    const [p, qatorlar] = e.makeBibliography();
    return { havolalar: matn, royxat: qatorlar.map((x, i) => {
      const m = oddiy(x).match(/^(\d+)\.\s*(.*)$/);
      return { id: String(p.entry_ids[i][0]), raqam: m[1], matn: m[2] };
    }) };
  }

  // ---------- Hujjatdagi havola ----------
  // Manba ma'lumoti "content control" tegida turadi: bob boshqa faylga ko'chirilsa ham havola ishlayveradi.
  // Tarkibi: [{ c: CSL yozuvi, b: bet, l: foydalanuvchi tanlagan til }]
  const TEG = "oak-manba2-";
  const joyla = (m) => TEG + btoa([...new TextEncoder().encode(JSON.stringify(m))].map((x) => String.fromCharCode(x)).join(""));
  function och(teg) {
    if (!String(teg).startsWith(TEG)) return null;
    try {
      const m = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(teg.slice(TEG.length)), (x) => x.charCodeAt(0))));
      return Array.isArray(m) && m.length && m.every((x) => x.c && x.c.id) ? m : null;
    } catch (e) { return null; }
  }

  const SOF = /^(?:\d+|[ivxlc]+)(?:\s*[-,]\s*(?:\d+|[ivxlc]+))*$/i;
  /** "[1; 25–26-b.; 3–5]" -> { soni: 4, joylar: ["25-26"] }. Plagin yozadigan shaklda bo'lmasa null. */
  function ajrat(havola) {
    let soni = 0;
    const joylar = [];
    for (const q of oddiy(havola).replace(/^\[|\]$/g, "").split(/\s*;\s*/)) {
      const s = q.match(/^(\d+)(?:\s*[-–—]\s*(\d+))?$/), j = joy(q);
      if (s) soni += s[2] ? Math.max(0, +s[2] - +s[1] + 1) : 1;
      else if (soni && SOF.test(j.locator) && (j.label !== "page" || BET_ORTI.test(q) || BET_OLDI.test(q))) joylar.push(bet(q));
      else return null;
    }
    return soni ? { soni, joylar } : null;
  }

  const YANGI = "[…]"; // hali to'ldirilmagan havola
  /** Matni o'chirilgan "content control": Word uning o'rniga "Click or tap here to enter text." deb yozib qo'yadi. */
  const boshmi = (matn) => /^($|click or tap|click here|место для ввода|щелкните)/i.test(oddiy(matn));
  /**
   * Hujjatdagi havola plagin yozgan holidami?
   *   "oz"      ha (raqami eskirgan bo'lishi mumkin)
   *   "bet"     yagona manbaning beti qo'lda o'zgartirilgan, yangisi `bet` da
   *   "bosh"    matni o'chirilgan
   *   "kuzatuv" Track Changes tufayli eski va yangi matn yonma-yon turibdi
   *   "qolda"   qo'lda boshqacha yozilgan
   * `havola`: qavsdagi qism; `ortiqcha`: "content control" ichida yana boshqa matn ham bor.
   */
  function solishtir(matn, m) {
    const t = oddiy(matn), q = t.match(/\[[^[\]]*\]/g) || [], havola = q[0] || "";
    const r = (tur, bet1) => ({ tur, havola, ortiqcha: t !== havola, bet: bet1 || "" });
    if (boshmi(t)) return r("bosh");
    if (havola === YANGI) return r("oz");
    const a = ajrat(havola);
    if (!a) return r("qolda");
    if (q.length > 1 && q.every(ajrat) && !oddiy(t.replace(/\[[^[\]]*\]/g, ""))) return r("kuzatuv");
    const shakl = (x) => { const j = joy(x); return j.label === "page" ? j.locator : `${j.label} ${j.locator}`; }; // "2-bob" va "гл. 2" bir xil
    const kerak = m.filter((x) => x.b).map((x) => shakl(x.b)).sort(), bor = a.joylar.map(shakl).sort();
    if (a.soni === m.length && String(kerak) === String(bor)) return r("oz");
    return a.soni === 1 && m.length === 1 && bor.length < 2 ? r("bet", a.joylar[0]) : r("qolda");
  }

  // ---------- Takror manbalar ----------
  const sodda = (s) => toza(s).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
  /**
   * Bir asarning ikki nusxasi (masalan, ikki kishining boblari birlashtirilganda) ro'yxatda bir marta chiqsin.
   * @returns {{asosiy: Object<string,string>, shubhali: string[][]}} id -> asosiy nusxa id si; o'xshash, lekin aniq emas juftlar
   */
  function takrorlar(yozuvlar) {
    const asosiy = {}, korilgan = new Map(), shubhali = [];
    Object.keys(yozuvlar).forEach((id) => {
      const c = yozuvlar[id], doi = (c.DOI || "").toLowerCase(), nom = sodda(c.title) + yil(c);
      asosiy[id] = id;
      const oldingi = (doi && korilgan.get(doi)) || korilgan.get(nom);
      if (oldingi) {
        const o = yozuvlar[oldingi], farq = (...k) => k.some((x) => c[x] && o[x] && sodda(c[x]) !== sodda(o[x]));
        const bir = doi && o.DOI ? doi === o.DOI.toLowerCase()
          : c.type === o.type && sodda(ismlar(c)[0]) === sodda(ismlar(o)[0]) && !farq("volume", "issue", "edition", "page", "container-title", "publisher");
        if (bir) { asosiy[id] = oldingi; return; }
        if (!farq("volume", "edition")) shubhali.push([oldingi, id]);
      }
      if (doi) korilgan.set(doi, id);
      if (!korilgan.has(nom)) korilgan.set(nom, id);
    });
    return { asosiy, shubhali };
  }

  // ---------- Ro'yxatdagi qo'lda tuzatilgan qatorlar ----------
  const raqamsiz = (q) => oddiy(q).replace(/^\d+\.\s*/, "");
  const sozlar = (s) => new Set(oddiy(s).toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean));
  function oxshash(a, b) {
    const x = sozlar(a), y = sozlar(b);
    let n = 0;
    x.forEach((s) => { if (y.has(s)) n += 1; });
    return x.size + y.size ? 2 * n / (x.size + y.size) : 0;
  }
  /**
   * @param {string[]} hozir  ro'yxatning hujjatdagi qatorlari
   * @param {Object<string,{a:string, q?:string}>} asos  plagin yozgan qatorlar (a) va saqlangan tuzatishlar (q)
   * @returns {Object<string,string>|null} manba id si -> qo'lda tuzatilgan qator; begona qator bo'lsa null
   */
  function tuzatishlar(hozir, asos) {
    const egasi = new Map(), topildi = new Set(), r = {};
    Object.keys(asos).forEach((id) => { if (asos[id].q) egasi.set(oddiy(asos[id].q), id); egasi.set(oddiy(asos[id].a), id); });
    const notanish = hozir.map(raqamsiz).filter((q) => {
      const id = q && egasi.get(q);
      if (!id) return Boolean(q);
      topildi.add(id);
      if (q !== oddiy(asos[id].a)) r[id] = q;
      return false;
    });
    for (const q of notanish) {
      let eng = null, ball = 0.5;
      Object.keys(asos).forEach((id) => {
        const b = topildi.has(id) ? 0 : oxshash(q, asos[id].q || asos[id].a);
        if (b > ball) { ball = b; eng = id; }
      });
      if (!eng) return null;
      topildi.add(eng);
      r[eng] = q;
    }
    return r;
  }

  const sanasi = (c) => { const d = (c.issued && c.issued["date-parts"][0]) || [9999]; return d[0] * 10000 + (d[1] || 0) * 100 + (d[2] || 0); };
  /**
   * Avtoreferatdagi "E'lon qilingan ilmiy ishlar ro'yxati" (42-band): ikki bo'lim, har birida sana tartibida, raqam davom etadi.
   * @param {{c: any, b: number}[]} ishlar  b: 1 — talabga hisobga olinadiganlar, 2 — boshqalar
   */
  function ishlarRoyxati(CSL, manba, ishlar, til) {
    const a = [1, 2].map((b) => ishlar.filter((x) => x.b === b).map((x) => x.c).sort((x, y) => sanasi(x) - sanasi(y)));
    const hammasi = a[0].concat(a[1]);
    const { royxat } = tuz(CSL, manba, Object.fromEntries(hammasi.map((c) => [c.id, c])), hammasi.map((c) => [{ id: c.id }]), til);
    const qator = new Map(royxat.map((x) => [x.id, x.matn])); // raqam o'zimizniki: alifbo uslubi uni boshqacha beradi
    let n = 0;
    return a.flatMap((q, i) => (q.length ? [At.bolim(til, ["I", "II"][i]), ...q.map((c) => `${++n}. ${qator.get(String(c.id))}`)] : []));
  }

  return { TEG, YANGI, cslga, til, nashr, bet, joy, qidir, tuz, joyla, och, boshmi, ajrat, solishtir, takrorlar, tuzatishlar, oddiy, ishlarRoyxati };
});
