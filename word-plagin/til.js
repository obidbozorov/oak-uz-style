/*
 * Plagin oynasining tili: o'zbekcha (odatiy), ruscha, inglizcha. Tarjimalar lugat.js da.
 * Kodda matn o'zbekcha yoziladi: _("Xato") yoki _`${n} ta xato`. Tarjimasi bo'lmagan matn o'zbekcha chiqadi.
 * Hujjatga yoziladigan matnlar ("1.1-rasm", "KIRISH", titul) bu yerga tegishli emas: ular OAK talab qilgan tilda qoladi.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("./lugat.js"));
  else root.OakTil = factory(root.OakLugat);
})(typeof self !== "undefined" ? self : this, function (LUGAT) {
  "use strict";
  const TILLAR = ["uz", "ru", "en"];
  const xarita = new Map(LUGAT.map((x) => [x[0], x]));
  let til = -1; // TILLAR dagi o'rni. -1: til hali qo'yilmagan, matn manbadagidek qaytadi

  /* Yangi lotin alifbosi (O'RQ-1184, 21.10.2026): o' -> ö, g' -> ğ, sh -> ş, ch -> ç. Kodda va lug'atda matn eski yozuvda turadi,
   * ko'rsatilganda o'giriladi. Hujjatdagi sarlavha nomlari va inglizcha nomlar o'zgarmaydi: foydalanuvchi ularni aynan shunday ko'radi. */
  const OZGARMAS = /(FOYDALANILGAN ADABIYOTLAR RO‘YXATI|E’LON QILINGAN ILMIY ISHLAR RO‘YXATI|“Kalit so‘zlar”|KIRISH|Track Changes)/;
  const HARF = { "o‘": "ö", "g‘": "ğ", sh: "ş", ch: "ç" };
  const yangiAlifbo = (matn) => matn.split(OZGARMAS).map((x, i) => (i % 2 ? x : x.replace(/o‘|g‘|sh|ch/gi, (h) => {
    const y = HARF[h.toLowerCase()];
    return h[0] === h[0].toLowerCase() ? y : y.toUpperCase();
  }))).join("");

  function tarjima(matn) {
    const x = xarita.get(matn);
    if (til > 0 && x) return x[til];
    return til < 0 || typeof matn !== "string" ? matn : yangiAlifbo(matn);
  }
  /** @param {any} a matn yoki shablon bo'laklari @param {any[]} q shablondagi qiymatlar */
  function _(a, ...q) {
    if (!Array.isArray(a)) return tarjima(a);
    return tarjima(a.reduce((s, x, i) => `${s}{${i - 1}}${x}`)).replace(/\{(\d+)\}/g, (_m, n) => String(q[n]));
  }
  /** Fayl yuklanayotganda til hali noma'lum: matn faqat belgilanadi, ishlatilganda _() bilan tarjima qilinadi. */
  _.n = (matn) => matn;
  _.til = () => TILLAR[Math.max(0, til)];
  _.yangiAlifbo = yangiAlifbo;
  _.qoy = (t) => { til = Math.max(0, TILLAR.indexOf(t)); };

  // ---------- Sahifadagi tayyor matnlar ----------
  const joylar = []; // {uz, yoz}
  /** ildiz ichidagi o'zbekcha matnlarni eslab qoladi, keyin til almashganda ular joyida o'zgaradi. */
  _.esla = (ildiz) => {
    const qosh = (matn, yoz) => {
      const uz = matn.replace(/\s+/g, " ").trim();
      if (xarita.has(uz)) joylar.push({ uz, yoz: (t) => yoz((/^[.,]/.test(t) ? "" : matn.match(/^\s*/)[0]) + t + matn.match(/\s*$/)[0]) });
    };
    const q = document.createTreeWalker(ildiz, NodeFilter.SHOW_TEXT);
    while (q.nextNode()) { const n = q.currentNode; if (!n.parentElement.closest("option[lang]")) qosh(n.nodeValue, (t) => { n.nodeValue = t; }); }
    ildiz.querySelectorAll("[placeholder],[aria-label]").forEach((e) => ["placeholder", "aria-label"].forEach((k) => {
      if (e.hasAttribute(k)) qosh(e.getAttribute(k), (t) => e.setAttribute(k, t));
    }));
  };
  _.chiz = () => {
    document.documentElement.lang = _.til();
    joylar.forEach((x) => x.yoz(_(x.uz)));
  };
  return _;
});
