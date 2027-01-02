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
  let til = 0; // TILLAR dagi o'rni

  const tarjima = (matn) => { const x = til ? xarita.get(matn) : null; return (x && x[til]) || matn; };
  /** @param {any} a matn yoki shablon bo'laklari @param {any[]} q shablondagi qiymatlar */
  function _(a, ...q) {
    if (!Array.isArray(a)) return tarjima(a);
    return tarjima(a.reduce((s, x, i) => `${s}{${i - 1}}${x}`)).replace(/\{(\d+)\}/g, (_m, n) => String(q[n]));
  }
  /** Fayl yuklanayotganda til hali noma'lum: matn faqat belgilanadi, ishlatilganda _() bilan tarjima qilinadi. */
  _.n = (matn) => matn;
  _.til = () => TILLAR[til];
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
    while (q.nextNode()) { const n = q.currentNode; qosh(n.nodeValue, (t) => { n.nodeValue = t; }); }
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
