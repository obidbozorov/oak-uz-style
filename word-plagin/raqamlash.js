/* Rasm, jadval va formulalarni raqamlash rejasi (30–33-bandlar). Word'ga bog'liq emas. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("./qoidalar.js"));
  else root.OakRaqamlash = factory(root.OakQoidalar);
})(typeof self !== "undefined" ? self : this, function (Q) {
  "use strict";

  const YOZUV = "oak-yozuv-", HAVOLA = "oak-havola-", F = "f-"; // formula kaliti "f-" bilan boshlanadi
  const SOZ = { lotin: { rasm: "rasm", jadval: "jadval", formula: "formula" }, kirill: { rasm: "расм", jadval: "жадвал", formula: "формула" } };

  /**
   * @param {object[]} abzaslar  qoidalar.js dagi abzaslar
   * @param {(string|null)[]} ids  abzasdagi oldin ulangan nomning kaliti
   * @param {() => string} yangiId
   * @returns yozuvlar: {joy, tur, raqam, yangi, id, eski, nom};
   *   ishoralar: {joy, matn, nechanchi, raqam, id}; noaniq: ikki xil nomga mos kelgan raqamlar
   */
  function reja(abzaslar, ids, yangiId) {
    const { joylar, boblar, avtoreferat } = Q.tuzilma(abzaslar);
    const yozuvlar = [], hisob = {}, korilgan = new Set(), egalar = new Map();
    abzaslar.forEach((p, i) => {
      // Oldin ulangan nom jadval katagida bo'lsa ham nom
      const q = ids[i] ? Object.assign({}, p, { table: false }) : p, j = joylar[i];
      const y = ids[i] && ids[i].startsWith(F) ? Q.formulaRaqami(q) : Q.yozuv(q) || (ids[i] ? null : Q.formulaRaqami(p));
      if (!y || ["mundarija", "adabiyotlar", "ishlar"].includes(j.qism)) return;
      const kalit = y.tur + y.raqam;
      // Ilovalarga bob raqami talabi tatbiq etilmaydi: qo'lda yozilganiga tegmaymiz
      if (j.qism === "ilovalar" && !ids[i]) { egalar.set(kalit, (egalar.get(kalit) || []).concat(null)); return; }
      const bobda = j.qism === "bob", h = y.tur + (avtoreferat ? "" : bobda ? j.bob : j.qism); // avtoreferatda butun hujjat bo'yicha (43-band)
      hisob[h] = (hisob[h] || 0) + 1;
      const eski = Boolean(ids[i]) && !korilgan.has(ids[i]);
      const id = eski ? ids[i] : (y.tur === "formula" ? F : "") + yangiId();
      korilgan.add(id);
      const keyingi = abzaslar[i + 1] || { text: "" };
      const qoldi = p.text.replace(/^\s*[\d.]+\s*[-–\u2011\u001E]\s*\p{L}+[\s.:–—]*/u, "").trim();
      yozuvlar.push({ joy: i, tur: y.tur, raqam: y.raqam, yangi: bobda ? `${j.bob}.${hisob[h]}` : `${hisob[h]}`, id, eski,
        nom: (y.tur === "formula" ? p.text.replace(/\(?[\d.]+\)?[\s.,;]*$/, "") || (p.table && abzaslar[i - 1] ? abzaslar[i - 1].text : "") : qoldi || (y.tur === "jadval" ? keyingi.text : "")).trim().slice(0, 60) });
      egalar.set(kalit, (egalar.get(kalit) || []).concat(id));
    });

    const ishoralar = [], noaniq = new Set();
    abzaslar.forEach((p, i) => {
      if (["mundarija", "adabiyotlar", "ishlar"].includes(joylar[i].qism) || Q.yozuv(p) || Q.formulaRaqami(p)) return;
      Q.ishoralar(p.text).forEach((x) => {
        // Matn rasmdan oldin yozilgan bo'lsa, ishora endi qo'yilayotgan nomga ("0-rasm") tegishli
        const qoyilgan = yozuvlar.find((y) => y.raqam === "0" && y.tur === x.tur && y.yangi === x.raqam);
        const e = egalar.get(x.tur + x.raqam) || (qoyilgan && [qoyilgan.id]);
        if (!e) return;
        if (e.length > 1) { noaniq.add(x.tur === "formula" ? `(${x.raqam})-formula` : `${x.raqam}-${x.tur}`); return; }
        if (!e[0]) return;
        // Word qidiruvi "11.1-rasm" ichidagi "1.1-rasm" ni ham topadi, shuning uchun nechanchi ekanini sanaymiz
        let nechanchi = 0;
        for (let k = p.text.indexOf(x.matn); k !== -1 && k < x.orni; k = p.text.indexOf(x.matn, k + x.matn.length)) nechanchi += 1;
        ishoralar.push({ joy: i, matn: x.matn, nechanchi, raqam: x.raqam, id: e[0] });
      });
    });
    return { yozuvlar, ishoralar, noaniq: [...noaniq], bobsiz: yozuvlar.length > 0 && !boblar.length && !avtoreferat &&
      !joylar.some((j) => j.qism === "tahliliy") };
  }

  return { YOZUV, HAVOLA, F, SOZ, reja };
});
