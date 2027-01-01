/* Titul varag'i shakli (Qoidalarning 1–4-ilovalari). Shablonlar (tools/shablon.py) ham, plagin ham shundan yasaladi. Word'ga bog'liq emas. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.OakTitul = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const TEG = "oak-titul-", BOSH = "-b"; // "oak-titul-mavzu-b": mavzu, bosh harflarda
  const MAYDONLAR = {
    tashkilot: "Tashkilot nomi", muallif: "Familiya, ism, otasining ismi", mavzu: "Dissertatsiya mavzusi",
    ixtisoslik: "Ixtisoslik shifri va nomi", tarmoq: "Fan tarmog‘i", rahbar: "Ilmiy rahbar (maslahatchi)",
    uok: "UO‘K", kengash: "Ilmiy kengash raqami", shahar: "Shahar", yil: "Yil",
  };

  const SOZ = {
    lotin: { qolyozma: "Qo‘lyozma huquqida", uok: "UO‘K", phd: "fanlari bo‘yicha falsafa doktori (PhD)", dsc: "fanlari doktori (DSc)",
      uchun: "ilmiy darajasini olish uchun tayyorlangan", diss: "DISSERTATSIYA", rahbar: "Ilmiy rahbar:", maslahatchi: "Ilmiy maslahatchi:",
      shahri: "shahri", yil: "yil", beruvchi: "ILMIY DARAJALAR BERUVCHI", kengash: "RAQAMLI ILMIY KENGASH",
      dissi: "DISSERTATSIYASI", avto: "AVTOREFERATI" },
    kirill: { qolyozma: "Қўлёзма ҳуқуқида", uok: "УЎК", phd: "фанлари бўйича фалсафа доктори (PhD)", dsc: "фанлари доктори (DSc)",
      uchun: "илмий даражасини олиш учун тайёрланган", diss: "ДИССЕРТАЦИЯ", rahbar: "Илмий раҳбар:", maslahatchi: "Илмий маслаҳатчи:",
      shahri: "шаҳри", yil: "йил", beruvchi: "ИЛМИЙ ДАРАЖАЛАР БЕРУВЧИ", kengash: "РАҚАМЛИ ИЛМИЙ КЕНГАШ",
      dissi: "ДИССЕРТАЦИЯСИ", avto: "АВТОРЕФЕРАТИ" },
  };
  const katta = (s) => s.toUpperCase().replace(/\(PHD\)/g, "(PhD)").replace(/\(DSC\)/g, "(DSc)");

  /**
   * Titul qatorlari: bolak — {matn, qalin} yoki {maydon, teg, qalin}; oldin — yuqoridagi oraliq (pt);
   * chap — chapdan surilish (pt), bo'lmasa o'rtada; chiziq — ostidagi qalin chiziq.
   * Yozuvda {mavzu} — maydon, {mavzu^} — bosh harflarda, *matn* — qalin.
   */
  function qatorlar(tur, daraja, yozuv = "lotin") {
    const s = SOZ[yozuv], dsc = daraja === "DSc", fan = dsc ? s.dsc : s.phd;
    const q = (matn, olcham, oldin, o) => Object.assign({ matn, olcham, oldin }, o);
    const shahar = `{shahar} ${s.shahri} – {yil} ${s.yil}`;
    const a = tur === "avtoreferat" ? [
      q(`*${s.beruvchi}*`, 14, 0), q(`{kengash} *${s.kengash}*`, 14, 0, { chiziq: true }), q("{tashkilot^}", 14, 2),
      q("{muallif^}", 14, 150), q("{mavzu^}", 14, 50), q("{ixtisoslik}", 12, 50),
      q(`{tarmoq^} ${katta(fan)}`, 12, 24), q(s.dissi, 12, 6), q(`*${s.avto}*`, 14, 0), q(shahar, 12, 180, { qalin: true }),
    ] : [
      q("{tashkilot^}", 14, 0), q(s.qolyozma, 14, 80, { chap: 270 }), q(`${s.uok}: {uok}`, 14, 6, { chap: 270 }),
      q("{muallif^}", 14, 80), q("{mavzu^}", 14, 50), q("{ixtisoslik}", 12, 50),
      q(`{tarmoq} ${fan}`, 12, 50), q(s.uchun, 12, 6), q(`*${s.diss}*`, 14, 6),
      q(`*${dsc ? s.maslahatchi : s.rahbar}* {rahbar}`, 12, 12), q(shahar, 12, 100, { qalin: true }),
    ];
    return a.map((x) => ({ olcham: x.olcham, oldin: x.oldin, chap: x.chap || 0, chiziq: Boolean(x.chiziq),
      bolak: [...x.matn.matchAll(/\{(\w+)(\^?)\}|\*([^*]+)\*|[^{*]+/g)].map((m) => {
        const qalin = Boolean(x.qalin || m[3]);
        return m[1] ? { maydon: m[1], teg: TEG + m[1] + (m[2] ? BOSH : ""), qalin } : { matn: m[3] || m[0], qalin };
      }) }));
  }

  const toza = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();
  /** Tegga mos maydon: {maydon, matn}. Maydon to'ldirilmagan bo'lsa matn "". */
  function qiymat(teg, qiymatlar) {
    if (!String(teg).startsWith(TEG)) return null;
    const bosh = teg.endsWith(BOSH), maydon = teg.slice(TEG.length, bosh ? -BOSH.length : undefined);
    if (!(maydon in MAYDONLAR)) return null;
    const t = toza(qiymatlar[maydon]);
    return { maydon, matn: bosh ? katta(t) : t };
  }
  const namuna = (maydon) => `[${MAYDONLAR[maydon]}]`;

  const xml = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
  /** Titul abzaslari WordprocessingML da. betdan: oxirida yangi bet boshlansin */
  function abzaslarXml(tur, daraja, yozuv, qiymatlar = {}, betdan = false) {
    const r = qatorlar(tur, daraja, yozuv);
    return r.map((q, i) => {
      const korinish = (qalin) => `<w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:eastAsia="Times New Roman" w:cs="Times New Roman"/>` +
        `<w:b w:val="${+qalin}"/><w:i w:val="0"/><w:color w:val="000000"/><w:sz w:val="${q.olcham * 2}"/><w:szCs w:val="${q.olcham * 2}"/></w:rPr>`;
      const run = (b, matn) => `<w:r>${korinish(b.qalin)}<w:t xml:space="preserve">${xml(matn)}</w:t></w:r>`;
      return `<w:p><w:pPr>${q.chiziq ? '<w:pBdr><w:bottom w:val="single" w:sz="18" w:space="2" w:color="000000"/></w:pBdr>' : ""}` +
        `<w:spacing w:before="${q.oldin * 20}" w:after="0" w:line="240" w:lineRule="auto"/><w:ind w:left="${q.chap * 20}" w:right="0" w:firstLine="0"/><w:jc w:val="center"/></w:pPr>` +
        q.bolak.map((b) => (b.maydon ? `<w:sdt><w:sdtPr><w:alias w:val="${xml(MAYDONLAR[b.maydon])}"/><w:tag w:val="${b.teg}"/></w:sdtPr>` +
          `<w:sdtContent>${run(b, qiymat(b.teg, qiymatlar).matn || namuna(b.maydon))}</w:sdtContent></w:sdt>` : run(b, b.matn))).join("") +
        (betdan && i === r.length - 1 ? '<w:r><w:br w:type="page"/></w:r>' : "") + "</w:p>";
    }).join("");
  }
  /** insertOoxml uchun to'liq hujjat */
  const ooxml = (...q) => paket(abzaslarXml(...q));
  /** Abzaslarni insertOoxml qabul qiladigan paketga o'raydi. uslublar: <w:style> lar */
  function paket(abzaslar, uslublar = "") {
    const rel = "http://schemas.openxmlformats.org/";
    return `<pkg:package xmlns:pkg="http://schemas.microsoft.com/office/2006/xmlPackage"><pkg:part pkg:name="/_rels/.rels" pkg:contentType="application/vnd.openxmlformats-package.relationships+xml"><pkg:xmlData>` +
      `<Relationships xmlns="${rel}package/2006/relationships"><Relationship Id="rId1" Type="${rel}officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships></pkg:xmlData></pkg:part>` +
      `<pkg:part pkg:name="/word/document.xml" pkg:contentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"><pkg:xmlData>` +
      `<w:document ${W}><w:body>${abzaslar}</w:body></w:document></pkg:xmlData></pkg:part>` +
      (uslublar ? `<pkg:part pkg:name="/word/_rels/document.xml.rels" pkg:contentType="application/vnd.openxmlformats-package.relationships+xml"><pkg:xmlData>` +
        `<Relationships xmlns="${rel}package/2006/relationships"><Relationship Id="rId1" Type="${rel}officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships></pkg:xmlData></pkg:part>` +
        `<pkg:part pkg:name="/word/styles.xml" pkg:contentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"><pkg:xmlData><w:styles ${W}>${uslublar}</w:styles></pkg:xmlData></pkg:part>` : "") +
      "</pkg:package>";
  }

  return { TEG, MAYDONLAR, SOZ, qatorlar, qiymat, namuna, abzaslarXml, ooxml, paket };
});
