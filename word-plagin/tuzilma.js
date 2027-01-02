/* global OakTil */
/* Hujjat tuzilmasi: yetishmagan qismlar, yangi bob va paragraf (5, 10, 25–27, 38 va 46-bandlar). Word'ga bog'liq emas. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("./qoidalar.js"));
  else root.OakTuzilma = factory(root.OakQoidalar);
})(typeof self !== "undefined" ? self : this, function (Q) {
  "use strict";
  const _ = typeof OakTil !== "undefined" ? OakTil : require("./til.js"); // matnlarni oyna tiliga o'giradi

  // Qator: [uslub, matn]. 1, 2 — sarlavha darajasi, 0 — oddiy matn, "toc" — mundarija maydoni
  const SOZ = {
    lotin: {
      annotatsiya: [[1, "ANNOTATSIYA"], [0, "[Annotatsiya matni]"], [0, "Kalit so‘zlar: [so‘z, so‘z, so‘z]."]],
      mundarija: [[1, "MUNDARIJA"], ["toc", "[Mundarijani yangilash: shu yerni bosing va F9 tugmasini bosing]"]],
      kirish: [[1, "KIRISH"], [0, "[Kirish matni]"]],
      tahliliy: [[1, "UMUMLASHTIRUVCHI ILMIY-TAHLILIY QISM"], [0, "[Matn]"], [1, "[BIRINCHI MAQOLANING NOMI]"], [0, "[Maqolaning tadqiqotdagi o‘rni va bibliografik tavsifi, keyin maqola matni]"]],
      xulosa: [[1, "XULOSA"], [0, "1. [Xulosa]"]],
      adabiyotlar: [[1, "FOYDALANILGAN ADABIYOTLAR RO‘YXATI"], [0, "[Ro‘yxatni Mendeley yoki Zotero shu yerga qo‘yadi]"]],
      akirish: [[1, "KIRISH"], ...["Mavzuning dolzarbligi", "Hal etilayotgan muammo", "Tadqiqot maqsadi", "Tadqiqot vazifalari"].flatMap((x) => [[2, x], [0, "[Matn]"]])],
      asosiy: [[1, "ASOSIY MAZMUN"], ...["Tadqiqot usullari", "Ilmiy yangilik", "Tadqiqot natijalari", "Natijalarning ishonchliligi", "Qo‘llanish doirasi", "Ilmiy va amaliy ahamiyati"]
        .flatMap((x) => [[2, x], [0, "[Matn]"]])],
      ishlar: [[1, "E’LON QILINGAN ILMIY ISHLAR RO‘YXATI"], [0, "[Ishlar ro‘yxatini plagin shu yerga qo‘yadi]"]],
      bob: "BOB", xulosasi: "bob bo‘yicha xulosalar", xulosaMatni: "[Bob bo‘yicha xulosalar matni]", bobNomi: "[BOB NOMI]", parNomi: "[Paragraf nomi]", matn: "[Matn]",
    },
    kirill: {
      annotatsiya: [[1, "АННОТАЦИЯ"], [0, "[Аннотация матни]"], [0, "Калит сўзлар: [сўз, сўз, сўз]."]],
      mundarija: [[1, "МУНДАРИЖА"], ["toc", "[Мундарижани янгилаш: шу ерни босинг ва F9 тугмасини босинг]"]],
      kirish: [[1, "КИРИШ"], [0, "[Кириш матни]"]],
      tahliliy: [[1, "УМУМЛАШТИРУВЧИ ИЛМИЙ-ТАҲЛИЛИЙ ҚИСМ"], [0, "[Матн]"], [1, "[БИРИНЧИ МАҚОЛАНИНГ НОМИ]"], [0, "[Мақоланинг тадқиқотдаги ўрни ва библиографик тавсифи, кейин мақола матни]"]],
      xulosa: [[1, "ХУЛОСА"], [0, "1. [Хулоса]"]],
      adabiyotlar: [[1, "ФОЙДАЛАНИЛГАН АДАБИЁТЛАР РЎЙХАТИ"], [0, "[Ro‘yxatni Mendeley yoki Zotero shu yerga qo‘yadi]"]],
      akirish: [[1, "КИРИШ"], ...["Мавзунинг долзарблиги", "Ҳал этилаётган муаммо", "Тадқиқот мақсади", "Тадқиқот вазифалари"].flatMap((x) => [[2, x], [0, "[Матн]"]])],
      asosiy: [[1, "АСОСИЙ МАЗМУН"], ...["Тадқиқот усуллари", "Илмий янгилик", "Тадқиқот натижалари", "Натижаларнинг ишончлилиги", "Қўлланиш доираси", "Илмий ва амалий аҳамияти"]
        .flatMap((x) => [[2, x], [0, "[Матн]"]])],
      ishlar: [[1, "ЭЪЛОН ҚИЛИНГАН ИЛМИЙ ИШЛАР РЎЙХАТИ"], [0, "[Ishlar ro‘yxatini plagin shu yerga qo‘yadi]"]],
      bob: "БОБ", xulosasi: "боб бўйича хулосалар", xulosaMatni: "[Боб бўйича хулосалар матни]", bobNomi: "[БОБ НОМИ]", parNomi: "[Параграф номи]", matn: "[Матн]",
    },
  };
  const INGLIZ = { kirish: [[1, "INTRODUCTION"], [0, "[Text]"]], asosiy: [[1, "MAIN CONTENT"], [0, "[Text]"]], xulosa: [[1, "CONCLUSION"], [0, "1. [Text]"]] };

  const TARTIB = {
    boblar: ["annotatsiya", "mundarija", "kirish", "bob", "xulosa", "adabiyotlar"],
    maqolalar: ["annotatsiya", "mundarija", "tahliliy", "xulosa", "adabiyotlar"],
    avtoreferat: ["uz.kirish", "uz.asosiy", "uz.xulosa", "en.kirish", "en.asosiy", "en.xulosa", "ishlar"],
  };
  const OXIRI = ["belgilar", "ilovalar"]; // bo'lishi shart emas, lekin bor bo'lsa, qolganlari ulardan oldin turadi

  function rim(n) {
    let r = "";
    for (const [q, s] of /** @type {[number, string][]} */ ([[50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]])) for (; n >= q; n -= q) r += s;
    return r;
  }
  const paragraf = (s, b, n) => [[2, `§ ${b}.${n}. ${s.parNomi}`], [0, s.matn]];
  const bobQatorlari = (s, n) => [[1, `${rim(n)} ${s.bob}. ${s.bobNomi}`], ...[1, 2, 3].flatMap((i) => paragraf(s, n, i)),
    [2, `${rim(n)} ${s.xulosasi}`], [0, s.xulosaMatni]];

  const xato = (matn) => Object.assign(new Error(matn), { kod: "holat" });

  /**
   * Yetishmagan qismlar va ularning o'rni.
   * @param {{tur: "boblar"|"maqolalar"|"avtoreferat", daraja: "PhD"|"DSc", yozuv: "lotin"|"kirill"}} o
   * @returns {{oldin: number|null, qatorlar: any[][], nomlar: string[]}[]} oldin: shu abzasdan oldin qo'yiladi, null: hujjat oxiriga
   */
  function reja(abzaslar, o) {
    const s = SOZ[o.yozuv], t = Q.tuzilma(abzaslar), avto = o.tur === "avtoreferat";
    if (t.avtoreferat && !avto) throw xato(_("Ochiq hujjat avtoreferatga o‘xshaydi. “Hujjat” ro‘yxatidan Avtoreferat ni tanlang."));
    if (avto && !t.avtoreferat && (t.boblar.length || t.qismlar.some((q) => !["kirish", "xulosa"].includes(q.tur)))) {
      throw xato(_("Ochiq hujjat dissertatsiyaga o‘xshaydi. Avtoreferat uchun yangi hujjat oching."));
    }
    const kalit = (q) => (avto && q.tur !== "ishlar" ? `${q.til || "uz"}.${q.tur}` : q.tur);
    const borlar = t.qismlar.map((q) => ({ k: kalit(q), joy: q.joy })).concat(t.boblar.map((b) => ({ k: "bob", joy: b.joy })));
    const tartib = TARTIB[o.tur].concat(OXIRI), natija = [];
    TARTIB[o.tur].forEach((k, n) => {
      const kerak = k === "bob" ? Q.ME_YOR.boblar[o.daraja] - t.boblar.length : borlar.some((b) => b.k === k) ? 0 : 1;
      if (kerak <= 0) return;
      const keyingilar = borlar.filter((b) => tartib.indexOf(b.k) > n).map((b) => b.joy);
      const oldin = keyingilar.length ? Math.min(...keyingilar) : null;
      const [til, qism] = k.includes(".") ? k.split(".") : ["uz", k];
      const qatorlar = k === "bob" ? Array.from({ length: kerak }, (_, i) => bobQatorlari(s, t.boblar.length + i + 1)).flat()
        : til === "en" ? INGLIZ[qism] : s[k === "uz.kirish" ? "akirish" : qism];
      let g = natija.find((x) => x.oldin === oldin);
      if (!g) natija.push(g = { oldin, qatorlar: [], nomlar: [] });
      g.qatorlar.push(...qatorlar);
      g.nomlar.push(k === "bob" ? _`${kerak} ta bob` : qatorlar[0][1]);
    });
    return natija;
  }

  /** joy dan keyingi birinchi katta qism yoki bob */
  const keyingiQism = (t, joy) => {
    const a = t.qismlar.concat(t.boblar).map((x) => x.joy).filter((j) => j > joy);
    return a.length ? Math.min(...a) : null;
  };
  /** Yangi bob oxirgi bobdan keyin, yangi paragraf kursor turgan (bo'lmasa oxirgi) bobning oxirida, bob xulosalaridan oldin. @param {number} kursor abzas indeksi, -1: noma'lum */
  function yangi(abzaslar, nima, yozuv, kursor) {
    const s = SOZ[yozuv], t = Q.tuzilma(abzaslar), n = t.boblar.length;
    if (t.avtoreferat) throw xato(_("Avtoreferat boblarga bo‘linmaydi."));
    if (nima === "bob") {
      const asos = n ? t.boblar[n - 1].joy : Math.max(-1, ...t.qismlar.filter((q) => ["annotatsiya", "mundarija", "kirish"].includes(q.tur)).map((q) => q.joy));
      return { oldin: keyingiQism(t, asos), qatorlar: bobQatorlari(s, n + 1), nomi: s.bobNomi, sarlavha: `${rim(n + 1)} ${s.bob}` };
    }
    if (!n) throw xato(_("Hujjatda bob topilmadi. Avval “Yangi bob” ni bosing."));
    const b = (t.joylar[kursor] || {}).bob || n;
    const bor = abzaslar.filter((p, i) => t.joylar[i].bob === b && paragrafmi(p)).length;
    const xulosasi = abzaslar.findIndex((p, i) => t.joylar[i].bob === b && Q.bobXulosasi(p));
    return { oldin: xulosasi < 0 ? keyingiQism(t, t.boblar[b - 1].joy) : xulosasi, qatorlar: paragraf(s, b, bor + 1), nomi: s.parNomi, sarlavha: `§ ${b}.${bor + 1}` };
  }

  /** "§ 1.1. Nomi", "1.1-§. Nomi" yoki Heading 2 dagi sarlavha */
  function paragrafmi(p) {
    const t = Q.norm(p.text);
    if (!t || p.table || t.length > 250 || Q.bobXulosasi(p)) return false;
    return p.builtIn === "Heading2" || /^(§\s*\d+(\.\d+)*|\d+(\.\d+)*\.?\s*-?\s*§)[\s.]*\p{Lu}/u.test(t);
  }
  /** Sarlavhalarning darajasi: abzas indeksi -> 1 yoki 2 */
  function sarlavhalar(abzaslar) {
    const { joylar } = Q.tuzilma(abzaslar), r = new Map();
    abzaslar.forEach((p, i) => {
      if (joylar[i].tur) r.set(i, 1);
      else if (["bob", "kirish", "asosiy", "tahliliy"].includes(joylar[i].qism) && (paragrafmi(p) || Q.bobXulosasi(p))) r.set(i, 2);
    });
    return r;
  }

  // ---------- Word ko'rinishi ----------
  const xml = (m) => m.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const rPr = (qalin) => '<w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:eastAsia="Times New Roman" w:cs="Times New Roman"/>' +
    `<w:b w:val="${+qalin}"/><w:i w:val="0"/><w:color w:val="000000"/><w:sz w:val="24"/><w:szCs w:val="24"/></w:rPr>`;
  // Oraliqlar shablondagi bilan bir xil (punkt): yuqorida, pastda
  const ORALIQ = { 1: [0, 12], 2: [12, 12] };
  function abzasXml([u, matn], betdan) {
    const [oldin, keyin] = ORALIQ[u] || [0, 0], run = (x) => `<w:r>${rPr(Boolean(ORALIQ[u]))}${x}</w:r>`, belgi = (x) => run(`<w:fldChar w:fldCharType="${x}"/>`);
    const t = run(`<w:t xml:space="preserve">${xml(matn)}</w:t>`);
    return "<w:p><w:pPr>" + (ORALIQ[u] ? `<w:pStyle w:val="Heading${u}"/><w:keepNext/>` : "") + (betdan ? "<w:pageBreakBefore/>" : "") +
      `<w:spacing w:before="${oldin * 20}" w:after="${keyin * 20}" w:line="360" w:lineRule="auto"/><w:ind w:left="0" w:right="0" w:firstLine="${u === 0 ? 720 : 0}"/>` +
      `<w:jc w:val="${ORALIQ[u] ? "center" : "both"}"/></w:pPr>` +
      (u === "toc" ? belgi("begin") + run('<w:instrText xml:space="preserve"> TOC \\o "1-2" \\h \\z \\u </w:instrText>') + belgi("separate") + t + belgi("end") : t) + "</w:p>";
  }
  /** Har bir katta qism yangi betdan (25-band). birinchisi: birinchi sarlavha ham yangi betdanmi */
  const qatorlarXml = (a, birinchisi = true) => a.map((q, i) => abzasXml(q, q[0] === 1 && (i > 0 || birinchisi))).join("");
  const USLUBLAR = '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>' +
    [1, 2].map((n) => `<w:style w:type="paragraph" w:styleId="Heading${n}"><w:name w:val="heading ${n}"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:uiPriority w:val="9"/><w:qFormat/>` +
      `<w:pPr><w:keepNext/><w:outlineLvl w:val="${n - 1}"/></w:pPr>${rPr(true)}</w:style>`).join("");

  return { SOZ, ORALIQ, reja, yangi, sarlavhalar, qatorlarXml, USLUBLAR };
});
