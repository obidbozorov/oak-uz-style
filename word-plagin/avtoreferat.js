/* global OakTil */
/* Avtoreferatni tekshirish (Qoidalarning 37–46-bandlari). Word'ga bog'liq emas. Abzas va topilma ko'rinishi qoidalar.js dagidek. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("./qoidalar.js"));
  else root.OakAvtoreferat = factory(root.OakQoidalar);
})(typeof self !== "undefined" ? self : this, function (Q) {
  "use strict";
  const _ = typeof OakTil !== "undefined" ? OakTil : require("./til.js"); // matnlarni oyna tiliga o'giradi

  const SOZLAR = { PhD: 5000, DSc: 7500 };
  const NOMLAR = {
    uz: { kirish: "KIRISH", asosiy: "ASOSIY MAZMUN", xulosa: "XULOSA" },
    en: { kirish: "INTRODUCTION", asosiy: "MAIN CONTENT", xulosa: "CONCLUSION" },
  };
  const TIL = { uz: _.n("o‘zbekcha"), en: _.n("inglizcha"), ru: _.n("ruscha") };

  const BOLIM = /^(?:(I{1,2}|[12])\s*[-–.]?|(birinchi|биринчи)|ikkinchi|иккинчи)\s*(?:bo'lim|бўлим)/i;
  /** "1-bo'lim" -> 1, "II bo'lim" -> 2, boshqa matn -> 0 */
  function bolimi(text) {
    const m = Q.norm(text).match(BOLIM);
    return !m ? 0 : m[2] || /^(I|1)$/i.test(m[1] || "") ? 1 : 2;
  }
  /** Yozuvdagi nashr yili: "– 2024. – № 3", "2024.", "(2024)". Sarlavhadagi yillar ("2020–2025-yillarda") olinmaydi. */
  function nashrYili(text) {
    const t = Q.norm(text).replace(/https?:\/\/\S+|DOI\S*\s*\S+|\([^()]*\d{1,2}[./]\d{1,2}[./]\d{4}[^()]*\)|(?:^|[^\p{L}])(?:\p{L}|pp|бет|bet)\.\s*\d+\s*[-–—]\s*\d+/giu, " ");
    const m = [...t.matchAll(/(?:[-–—,.:(]\s*)((?:19|20)\d\d)(?=\s*(?:[.,;)]|[–—]|$))/g)];
    return m.length ? +m[m.length - 1][1] : null;
  }

  /** @param {object[]} abzaslar @param {{daraja:"PhD"|"DSc", gumanitar:boolean}} s @param {object[]|null} bolimlar */
  function tekshir(abzaslar, s, bolimlar) {
    const { r, qosh } = Q.topilmalar();
    const { joylar, qismlar } = Q.tuzilma(abzaslar);
    Q.betTekshir(bolimlar, qosh);
    Q.korinishTekshir(abzaslar, (p, i) => Q.oddiyMatn(p, joylar[i]), qosh);
    Q.titulTekshir(abzaslar, joylar, 37, qosh);

    // --- 38 va 44-bandlar: qismlar va tillar
    const tillar = new Set(qismlar.filter((q) => q.tur !== "ishlar").map((q) => q.til));
    for (const t of ["uz", "en"]) {
      if (!tillar.has(t)) qosh("tavsiya", 44, _`${_(TIL[t])} matn topilmadi. Avtoreferat o‘zbek va ingliz tillarida tayyorlanadi. Alohida faylda bo‘lsa, uni ham tekshiring`);
      else Object.keys(NOMLAR[t]).forEach((k) => {
        if (!qismlar.some((q) => q.til === t && q.tur === k)) qosh("xato", 38, _`“${NOMLAR[t][k]}” sarlavhasi topilmadi`);
      });
    }
    const royxat = qismlar.find((q) => q.tur === "ishlar");
    if (!royxat) qosh("xato", 38, _("“E’LON QILINGAN ILMIY ISHLAR RO‘YXATI” sarlavhasi topilmadi"));
    Q.boshHarfTekshir(abzaslar, qismlar, 46, qosh);

    // --- 44-band: hajm, titul va ishlar ro'yxatisiz
    const max = Math.round(SOZLAR[s.daraja] * (s.gumanitar ? 1.3 : 1)), soz = {};
    abzaslar.forEach((p, i) => {
      const j = joylar[i];
      if (!["titul", "ishlar"].includes(j.qism)) soz[j.til] = (soz[j.til] || 0) + Q.sozSoni(p.text);
    });
    Object.keys(soz).forEach((t) => qosh(soz[t] > max ? "xato" : "malumot", 44,
      _`${_(TIL[t])} matn taxminan ${Q.son(soz[t])} so‘z (${s.daraja} uchun ${Q.son(max)} gacha)`));

    // --- 43-band: rasm va jadvallar bobsiz, ketma-ket
    const hisob = { rasm: 0, jadval: 0 };
    abzaslar.forEach((p, i) => {
      const y = ["titul", "ishlar"].includes(joylar[i].qism) ? null : Q.yozuv(p);
      if (!y) return;
      hisob[y.tur] += 1;
      if (y.raqam !== String(hisob[y.tur])) qosh("xato", 43, _`“${y.raqam}-${y.tur}” raqami “${hisob[y.tur]}-${y.tur}” bo‘lishi kerak`, i);
    });
    Q.formulaTekshir(abzaslar, 43, (i) => (["titul", "ishlar"].includes(joylar[i].qism) ? null : 0), qosh);
    Q.ishoraTekshir(abzaslar, (i) => !["titul", "ishlar"].includes(joylar[i].qism), qosh);

    // --- 42-band: e'lon qilingan ishlar
    if (royxat) {
      const bolimlari = new Set(), ishlar = [];
      let b = 0;
      abzaslar.forEach((p, i) => {
        if (joylar[i].qism !== "ishlar" || joylar[i].tur) return;
        const t = Q.norm(p.text), n = bolimi(t);
        if (n && t.length < 100) { b = n; bolimlari.add(n); return; }
        const m = t.match(/^\[?(\d{1,4})[\].)]{1,2}\s*(\S.*)$/);
        if (m || (p.list && t)) ishlar.push({ b, raqam: m ? +m[1] : null, matn: m ? m[2] : t, joy: i });
      });
      if (!ishlar.length) qosh("xato", 42, _("ishlar ro‘yxatida raqamlangan ish topilmadi"), royxat.joy);
      [[1, "I bo‘lim"], [2, "II bo‘lim"]].forEach(([n, nom]) => {
        if (ishlar.length && !bolimlari.has(n)) qosh("xato", 42, _`ishlar ro‘yxatida “${nom}” topilmadi`, royxat.joy);
      });
      ishlar.forEach((x, i) => {
        const o = ishlar[i - 1];
        // Raqam bo'limda qaytadan yoki davom etib boshlanishi mumkin
        if (x.raqam !== null && x.raqam !== (o && o.raqam !== null ? o.raqam + 1 : 1) && !(x.raqam === 1 && o && o.b !== x.b)) {
          qosh("xato", 42, _`ishlar ro‘yxatida raqam ketma-ket emas: “${Q.qisqa(x.raqam + ". " + x.matn)}”`, x.joy);
        }
        const y1 = o && o.b === x.b ? nashrYili(o.matn) : null, y2 = nashrYili(x.matn);
        if (y1 && y2 && y2 < y1) qosh("tavsiya", 42, _`xronologik tartib buzilgan (${y1}-yildan keyin ${y2}-yil): “${Q.qisqa(x.matn)}”`, x.joy);
      });
      const doisiz = ishlar.filter((x) => !/doi|https?:\/\/|www\./i.test(x.matn));
      if (doisiz.length) qosh("malumot", 42, _`${doisiz.length} ta ishda DOI yoki havola yo‘q (mavjud bo‘lsa, ko‘rsatiladi)`, doisiz[0].joy, doisiz.length);
    }
    return Q.saralash(r);
  }

  return { tekshir, nashrYili, bolimi };
});
