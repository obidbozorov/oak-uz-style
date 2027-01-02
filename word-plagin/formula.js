/* global OakTil */
/* Formula qatorini raqam bilan chegarasiz jadvalga joylash (32-band). Word'ga bog'liq emas: Word bergan OOXML bilan ishlaydi, formulaning o'zini o'zgartirmaydi. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.OakFormula = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  const _ = typeof OakTil !== "undefined" ? OakTil : require("./til.js"); // matnlarni oyna tiliga o'giradi

  const TENGLAMA = /<m:oMath[\s>]/, OBYEKT = /<w:object[\s>]/, RASM = /<w:(?:drawing|pict)[\s>]/;

  /** Hujjat qismidagi birinchi <w:p>: {boshi, oxiri}. Ichida yozuv maydoni (o'z abzaslari bilan) bo'lishi mumkin. */
  function birinchiAbzas(x) {
    const tana = x.search(/<w:body[\s>]/);
    if (tana < 0) return null;
    const re = /<w:p(?:\s[^>]*)?(\/?)>|<\/w:p>/g;
    re.lastIndex = tana;
    let chuqur = 0, boshi = -1;
    for (let m; (m = re.exec(x));) {
      if (m[0] === "</w:p>") { chuqur -= 1; if (!chuqur) return { boshi, oxiri: re.lastIndex }; }
      else if (!m[1]) { if (!chuqur) boshi = m.index; chuqur += 1; }
    }
    return null;
  }

  /** Abzasda nima bor: "tenglama" (Word yoki MathType), "rasm", "matn", va formuladan tashqari matni */
  function tahlil(ooxml) {
    const j = birinchiAbzas(ooxml);
    if (!j) return { tur: "matn", matn: "", joy: null };
    const p = ooxml.slice(j.boshi, j.oxiri);
    const matn = [...p.matchAll(/<w:t(?:\s[^>]*)?>([^<]*)<\/w:t>/g)].map((m) => m[1]).join("").trim();
    return { tur: TENGLAMA.test(p) || OBYEKT.test(p) ? "tenglama" : RASM.test(p) ? "rasm" : "matn", matn, joy: j };
  }

  /** Hujjat tanasida shu turdagi formula bormi? */
  function bormi(ooxml, tur) {
    const t = ooxml.slice(Math.max(0, ooxml.search(/<w:body[\s>]/)));
    return tur === "matn" || (tur === "rasm" ? RASM.test(t) : TENGLAMA.test(t) || OBYEKT.test(t));
  }

  /** Nega raqamlab bo'lmaydi? Bo'lsa "" */
  function sabab({ tur, matn }) {
    if (/\(\s*\d+(?:\.\d+)*\s*\)$/.test(matn)) return _("Bu qatorda qo‘lda yozilgan raqam bor. Uni o‘chirib, qaytadan bosing yoki “Raqam va havolalarni yangilash” ni bosing.");
    if (tur === "matn" && !/=|≈|≤|≥|&[lg]t;/.test(matn)) return _("Kursorni formula turgan qatorga qo‘yib, qaytadan bosing. Formula Insert → Equation bilan yoziladi.");
    if (tur === "matn" ? matn.length > 150 : /\p{L}{3,}/u.test(matn)) return _("Bu qatorda formuladan tashqari matn ham bor. Formulani alohida qatorga yozib, qaytadan bosing (32-band).");
    return "";
  }

  // Ko'chirilayotgan abzasda faqat o'rniga bog'liq xossalar almashadi
  const OLIB = /<w:(?:ind|jc|numPr|keepNext|pageBreakBefore|tabs|contextualSpacing|mirrorIndents|spacing)(?:\s[^>]*)?(?:\/>|>[\s\S]*?<\/w:(?:numPr|tabs)>)|<w:pPrChange[\s\S]*?<\/w:pPrChange>|<w:sectPr[\s\S]*?<\/w:sectPr>/g;
  const ORTADA = '<w:spacing w:before="0" w:after="0" w:line="240" w:lineRule="auto"/><w:ind w:left="0" w:right="0" w:firstLine="0"/><w:jc w:val="center"/>';
  const KEYIN = /<w:(?:textDirection|textAlignment|textboxTightWrap|outlineLvl|divId|cnfStyle|rPr)[\s/>]/;
  function ortaga(p) {
    const m = p.match(/^(<w:p(?:\s[^>]*)?>)\s*(?:<w:pPr\s*\/>|<w:pPr>([\s\S]*?)<\/w:pPr>)?/);
    const pr = (m[2] || "").replace(OLIB, ""), i = pr.search(KEYIN), n = i < 0 ? pr.length : i;
    return `${m[1]}<w:pPr>${pr.slice(0, n)}${ORTADA}${pr.slice(n)}</w:pPr>${p.slice(m[0].length)}`;
  }

  const rPr = '<w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:eastAsia="Times New Roman" w:cs="Times New Roman"/><w:b w:val="0"/><w:i w:val="0"/><w:color w:val="000000"/><w:sz w:val="24"/><w:szCs w:val="24"/></w:rPr>';
  const run = (t) => `<w:r>${rPr}<w:t xml:space="preserve">${t}</w:t></w:r>`;
  const ENI = [1000, 7355, 1000]; // jami 16,5 sm: chap va o'ng katak teng, formula aniq o'rtada turadi
  /** Abzas OOXML paketi -> ichida shu formula va "(0)" raqami bor jadval paketi. teg: raqamning content control tegi */
  function jadvalga(ooxml, { joy }, teg, nom) {
    const katak = (i, ichi) => `<w:tc><w:tcPr><w:tcW w:w="${ENI[i]}" w:type="dxa"/><w:vAlign w:val="center"/></w:tcPr>${ichi}</w:tc>`;
    const abzas = (jc, ichi) => `<w:p><w:pPr>${ORTADA.replace("center", jc)}</w:pPr>${ichi}</w:p>`;
    const jadval = '<w:tbl><w:tblPr><w:tblW w:w="5000" w:type="pct"/><w:tblBorders>' +
      ["top", "left", "bottom", "right", "insideH", "insideV"].map((x) => `<w:${x} w:val="nil"/>`).join("") +
      '</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:top w:w="120" w:type="dxa"/><w:left w:w="0" w:type="dxa"/><w:bottom w:w="120" w:type="dxa"/><w:right w:w="0" w:type="dxa"/></w:tblCellMar></w:tblPr>' +
      `<w:tblGrid>${ENI.map((x) => `<w:gridCol w:w="${x}"/>`).join("")}</w:tblGrid><w:tr><w:trPr><w:cantSplit/></w:trPr>${katak(0, abzas("left", ""))}` +
      katak(1, ortaga(ooxml.slice(joy.boshi, joy.oxiri))) +
      katak(2, abzas("right", `${run("(")}<w:sdt><w:sdtPr><w:alias w:val="${nom}"/><w:tag w:val="${teg}"/></w:sdtPr><w:sdtContent>${run("0")}</w:sdtContent></w:sdt>${run(")")}`)) + "</w:tr></w:tbl>";
    // Tanada faqat jadval qoladi. Rasm va MathType obyektlari paketning boshqa qismlarida, ularga tegilmaydi
    const oxiri = ooxml.indexOf("</w:body>", joy.oxiri), boshi = ooxml.search(/<w:body[\s>]/);
    const ochilish = ooxml.slice(boshi, ooxml.indexOf(">", boshi) + 1);
    return ooxml.slice(0, boshi) + ochilish + jadval + "<w:p></w:p>" + ooxml.slice(oxiri);
  }

  return { tahlil, bormi, sabab, jadvalga };
});
