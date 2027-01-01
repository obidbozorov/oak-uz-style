/* Mendeley yozuvlarini CSL'ga o'girish, havola va ro'yxat matnini tuzish. Word'ga bog'liq emas. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.OakManbalar = factory();
})(typeof self !== "undefined" ? self : this, function () {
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

  const toza = (s) => String(s == null ? "" : s).replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
  const shaxslar = (a) => (a || []).map((x) => {
    const family = toza(x.last_name), given = toza(x.first_name);
    return given ? { family, given } : { literal: family };
  }).filter((x) => x.family || x.literal);

  /** Manba tili: "uz", "ru" yoki "en". Language to'ldirilmagan bo'lsa, sarlavhadan taxmin qilinadi. */
  function til(language, matn) {
    const l = toza(language).toLowerCase();
    if (/^(uz|o['‘ʻ’`]?zb|ўзб|узб)/.test(l)) return "uz";
    if (/^(ru|рус)/.test(l)) return "ru";
    if (/^(en|ingl|англ|инг)/.test(l)) return "en";
    const t = toza(matn).toLowerCase();
    if (/[а-яё]/.test(t)) return /[ўқғҳ]/.test(t) || /(^|\s)(ва|учун|билан|бўйича)(\s|$)/.test(t) ? "uz" : "ru";
    if (/[og]['‘’ʻʼ`]/.test(t) || /(^|\s)(va|uchun|bilan|haqida|asosida|orqali|hamda|masalalari|tahlili|rivojlantirish|takomillashtirish)(\s|$|[.,:;])/.test(t)) return "uz";
    if (/(^|\s)(the|of|and|in|for|on|with|from|to|an?|by|at)(\s|$)/.test(t)) return "en";
    return "uz";
  }

  function nashr(e) {
    const t = toza(Array.isArray(e) ? e[0] : e);
    const m = t.match(/^(\d+)\s*(?:-?\s*(?:nashri?|нашри?|e|е|st|nd|rd|th)?\.?\s*(?:изд\.?|издание|ed\.?|edition)?)$/i);
    return m ? m[1] : t;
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
    qosh("page", toza(d.pages).replace(/^(?:pp?|с|b|б)\.\s*/i, ""));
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
    c.language = { uz: "uz", ru: "ru", en: "en-GB" }[til(d.language, d.title)];
    return c;
  }

  /** "25-26-b." yoki "25–26" -> "25-26" */
  const bet = (s) => toza(s).replace(/\s*-?\s*(?:b|б|с|p)\.?$/i, "").replace(/\s*[–—-]\s*/g, "-");

  const qidiruvMatni = (c) => [c.title, c["container-title"], (c.issued ? c.issued["date-parts"][0][0] : ""),
    ...(c.author || c.editor || []).map((x) => x.literal || `${x.family} ${x.given}`)].join(" ")
    .toLowerCase().replace(/[‘’ʻʼ`]/g, "'");
  function qidir(royxat, soz) {
    const s = toza(soz).toLowerCase().replace(/[‘’ʻʼ`]/g, "'").split(" ").filter(Boolean);
    return royxat.filter((c) => { const m = qidiruvMatni(c); return s.every((x) => m.includes(x)); });
  }

  /**
   * @param {any} CSL citeproc-js
   * @param {{stil:string, lokal:Object<string,string>}} manba
   * @param {Object<string,object>} yozuvlar  id -> CSL
   * @param {{id:string, bet?:string}[][]} havolalar  hujjatdagi tartibda
   * @returns {{havolalar:string[], royxat:string[]}}
   */
  function tuz(CSL, manba, yozuvlar, havolalar) {
    if (!havolalar.length) return { havolalar: [], royxat: [] };
    const e = new CSL.Engine({
      retrieveLocale: (l) => manba.lokal[l] || manba.lokal["en-US"],
      retrieveItem: (id) => yozuvlar[id],
    }, manba.stil);
    const r = e.rebuildProcessorState(havolalar.map((h, i) => ({
      citationID: "h" + i,
      citationItems: h.map((x) => (x.bet ? { id: x.id, locator: bet(x.bet), label: "page" } : { id: x.id })),
      properties: { noteIndex: 0 },
    })), "text");
    const matn = [];
    r.forEach((x) => { matn[+x[0].slice(1)] = x[2]; });
    e.setOutputFormat("text");
    return { havolalar: matn, royxat: e.makeBibliography()[1].map((x) => x.trim().replace(/^(\d+\.)\s+/, "$1 ")) };
  }

  return { cslga, til, nashr, bet, qidir, tuz };
});
