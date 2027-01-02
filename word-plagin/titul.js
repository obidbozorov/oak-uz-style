/* global OakAtama */
/* Titul varag'i shakli (Qoidalarning 1–4-ilovalari). Shablonlar (tools/shablon.py) ham, plagin ham shundan yasaladi. Word'ga bog'liq emas. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("./atama.js"));
  else root.OakTitul = factory(OakAtama);
})(typeof self !== "undefined" ? self : this, function (At) {
  "use strict";

  const TEG = "oak-titul-"; // "oak-titul-mavzu-b": mavzu, bosh harflarda; "oak-titul-tarmoq-p": ruscha, "по ... наукам" kelishigida
  const MAYDONLAR = {
    tashkilot: "Tashkilot nomi", muallif: "Familiya, ism, otasining ismi", mavzu: "Dissertatsiya mavzusi",
    ixtisoslik: "Ixtisoslik shifri va nomi", tarmoq: "Fan tarmog‘i", rahbar: "Ilmiy rahbar (maslahatchi)",
    uok: "UO‘K", kengash: "Ilmiy kengash raqami", shahar: "Shahar", yil: "Yil",
  };

  const SOZ = At.bilan({
    lotin: { qolyozma: "Qo‘lyozma huquqida", uok: "UO‘K", phd: "fanlari bo‘yicha falsafa doktori (PhD)", dsc: "fanlari doktori (DSc)",
      uchun: "ilmiy darajasini olish uchun tayyorlangan", diss: "DISSERTATSIYA", rahbar: "Ilmiy rahbar:", maslahatchi: "Ilmiy maslahatchi:",
      shahri: "shahri", yil: "yil", beruvchi: "ILMIY DARAJALAR BERUVCHI", kengash: "RAQAMLI ILMIY KENGASH",
      dissi: "DISSERTATSIYASI", avto: "AVTOREFERATI" },
    kirill: { qolyozma: "Қўлёзма ҳуқуқида", uok: "УЎК", phd: "фанлари бўйича фалсафа доктори (PhD)", dsc: "фанлари доктори (DSc)",
      uchun: "илмий даражасини олиш учун тайёрланган", diss: "ДИССЕРТАЦИЯ", rahbar: "Илмий раҳбар:", maslahatchi: "Илмий маслаҳатчи:",
      shahri: "шаҳри", yil: "йил", beruvchi: "ИЛМИЙ ДАРАЖАЛАР БЕРУВЧИ", kengash: "РАҚАМЛИ ИЛМИЙ КЕНГАШ",
      dissi: "ДИССЕРТАЦИЯСИ", avto: "АВТОРЕФЕРАТИ" },
    // Qoidalarda ruscha va inglizcha shakl yo'q. So'zlar OAK kengashlari e'lon qilgan avtoreferatlarning ruscha va inglizcha titulidan
    ru: { qolyozma: "На правах рукописи", uok: "УДК", phd: "доктора философии (PhD) по {tarmoq|p} наукам", dsc: "доктора {tarmoq|d} наук (DSc)",
      uchun: "на соискание ученой степени", diss: "ДИССЕРТАЦИЯ", rahbar: "Научный руководитель:", maslahatchi: "Научный консультант:",
      kengash: "НАУЧНЫЙ СОВЕТ", beruvchi: "ПО ПРИСУЖДЕНИЮ УЧЕНЫХ СТЕПЕНЕЙ", avto: "АВТОРЕФЕРАТ",
      aphd: "диссертации доктора философии (PhD) по {tarmoq|p^} НАУКАМ", adsc: "диссертации доктора {tarmoq|d^} НАУК (DSc)" },
    en: { qolyozma: "As a manuscript", uok: "UDC", phd: "Doctor of Philosophy (PhD) in {tarmoq} sciences", dsc: "Doctor of Science (DSc) in {tarmoq} sciences",
      uchun: "submitted for the degree of", diss: "DISSERTATION", rahbar: "Scientific supervisor:", maslahatchi: "Scientific consultant:",
      kengash: "SCIENTIFIC COUNCIL", beruvchi: "ON AWARDING SCIENTIFIC DEGREES", avto: "ABSTRACT",
      aphd: "of the Doctor of Philosophy (PhD) dissertation in {tarmoq^} SCIENCES", adsc: "of the Doctor of Science (DSc) dissertation in {tarmoq^} SCIENCES" },
  });
  // To'ldirilmagan joyda turadigan namuna
  const NAMUNALAR = At.bilan({
    lotin: MAYDONLAR,
    kirill: { tashkilot: "Ташкилот номи", muallif: "Фамилия, исм, отасининг исми", mavzu: "Диссертация мавзуси", ixtisoslik: "Ихтисослик шифри ва номи",
      tarmoq: "Фан тармоғи", rahbar: "Илмий раҳбар (маслаҳатчи)", uok: "УЎК", kengash: "Илмий кенгаш рақами", shahar: "Шаҳар", yil: "Йил" },
    ru: { tashkilot: "Название организации", muallif: "Фамилия, имя, отчество", mavzu: "Тема диссертации", ixtisoslik: "Шифр и название специальности",
      tarmoq: "отрасль науки", rahbar: "ФИО, степень и звание", uok: "УДК", kengash: "номер научного совета", shahar: "Город", yil: "год" },
    en: { tashkilot: "Name of the institution", muallif: "Surname, first name, patronymic", mavzu: "Dissertation title", ixtisoslik: "Specialty code and name",
      tarmoq: "field of science", rahbar: "Name, degree and title", uok: "UDC", kengash: "council number", shahar: "City", yil: "year" },
  });
  const katta = (s) => s.toUpperCase().replace(/\(PHD\)/g, "(PhD)").replace(/\(DSC\)/g, "(DSc)");

  /**
   * Titul qatorlari: bolak — {matn, qalin} yoki {maydon, teg, qalin}; oldin — yuqoridagi oraliq (pt);
   * chap — chapdan surilish (pt), bo'lmasa o'rtada; chiziq — ostidagi qalin chiziq.
   * Yozuvda {mavzu} — maydon, {mavzu^} — bosh harflarda, {tarmoq|p} — ruscha kelishikda, *matn* — qalin.
   */
  function qatorlar(tur, daraja, yozuv = "yangi") {
    const s = SOZ[yozuv], dsc = daraja === "DSc", fan = dsc ? s.dsc : s.phd;
    const q = (matn, olcham, oldin, o) => Object.assign({ matn, olcham, oldin }, o);
    const shahar = s.shahri ? `{shahar} ${s.shahri} – {yil} ${s.yil}` : "{shahar} – {yil}";
    const a = !At.ozbekcha(yozuv) ? (tur === "avtoreferat" ? [
      q(`*${s.kengash}* {kengash}`, 14, 0), q(`*${s.beruvchi}*`, 14, 0, { chiziq: true }), q("{tashkilot^}", 14, 2),
      q("{muallif^}", 14, 150), q("{mavzu^}", 14, 50), q("{ixtisoslik}", 12, 50),
      q(`*${s.avto}*`, 14, 24), q(dsc ? s.adsc : s.aphd, 12, 6), q(shahar, 12, 180, { qalin: true }),
    ] : [
      q("{tashkilot^}", 14, 0), q(s.qolyozma, 14, 80, { chap: 270 }), q(`${s.uok}: {uok}`, 14, 6, { chap: 270 }),
      q("{muallif^}", 14, 80), q("{mavzu^}", 14, 50), q("{ixtisoslik}", 12, 50),
      q(`*${s.diss}*`, 14, 50), q(s.uchun, 12, 6), q(fan, 12, 6),
      q(`*${dsc ? s.maslahatchi : s.rahbar}* {rahbar}`, 12, 12), q(shahar, 12, 100, { qalin: true }),
    ]) : tur === "avtoreferat" ? [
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
      bolak: [...x.matn.matchAll(/\{(\w+)(?:\|(\w))?(\^?)\}|\*([^*]+)\*|[^{*]+/g)].map((m) => {
        const qalin = Boolean(x.qalin || m[4]);
        return m[1] ? { maydon: m[1], teg: TEG + m[1] + (m[2] ? "-" + m[2] : "") + (m[3] ? "-b" : ""), qalin } : { matn: m[4] || m[0], qalin };
      }) }));
  }

  const toza = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();
  /** Tegga mos maydon: {maydon, matn}. Maydon to'ldirilmagan bo'lsa matn "". */
  function qiymat(teg, qiymatlar) {
    if (!String(teg).startsWith(TEG)) return null;
    const [maydon, ...belgi] = teg.slice(TEG.length).split("-"), bosh = belgi.includes("b");
    if (!(maydon in MAYDONLAR)) return null;
    // "экономические" -> "по экономическим наукам", "доктора экономических наук"
    const t = toza(qiymatlar[maydon]).replace(/([иы])е(\]?)$/, (m, h, q) => (belgi.includes("p") ? h + "м" + q : belgi.includes("d") ? h + "х" + q : m));
    return { maydon, matn: bosh ? katta(t) : t };
  }
  const namuna = (maydon, yozuv = "yangi") => `[${NAMUNALAR[yozuv][maydon]}]`;
  /** Titulning "fan tarmog'i" qatori shu daraja va tildami? */
  function darajasi(matn, daraja, yozuv) {
    const s = SOZ[yozuv], bolak = (x) => x.split(/\{[^}]*\}/).map((y) => y.trim()).filter(Boolean);
    const bor = (x) => bolak(x).every((y) => matn.toLowerCase().includes(y.toLowerCase())), k = daraja === "DSc" ? "dsc" : "phd";
    return bor(s[k]) || Boolean(s["a" + k] && bor(s["a" + k]));
  }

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
        q.bolak.map((b) => (b.maydon ? `<w:sdt><w:sdtPr><w:alias w:val="${xml(NAMUNALAR[yozuv || "yangi"][b.maydon])}"/><w:tag w:val="${b.teg}"/></w:sdtPr>` +
          `<w:sdtContent>${run(b, qiymat(b.teg, qiymatlar).matn || namuna(b.maydon, yozuv))}</w:sdtContent></w:sdt>` : run(b, b.matn))).join("") +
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

  return { TEG, MAYDONLAR, SOZ, qatorlar, qiymat, namuna, darajasi, abzaslarXml, ooxml, paket };
});
