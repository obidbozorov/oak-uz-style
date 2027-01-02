/* global OakTil, OakAtama */
/* Hujjat tuzilmasi: yetishmagan qismlar, yangi bob va paragraf (5, 10, 25–27, 38 va 46-bandlar). Word'ga bog'liq emas. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("./qoidalar.js"), require("./atama.js"));
  else root.OakTuzilma = factory(root.OakQoidalar, OakAtama);
})(typeof self !== "undefined" ? self : this, function (Q, At) {
  "use strict";
  const _ = typeof OakTil !== "undefined" ? OakTil : require("./til.js"); // matnlarni oyna tiliga o'giradi

  // Qator: [uslub, matn]. 1, 2 — sarlavha darajasi, 0 — oddiy matn, "toc" — mundarija maydoni
  const N = At.NOMLAR;
  const bolimlar = (matn, ...a) => a.flatMap((x) => [[2, x], [0, matn]]);
  const SOZ = At.bilan({
    lotin: {
      annotatsiya: [[1, N.lotin.annotatsiya], [0, "[Annotatsiya matni]"], [0, "Kalit so‘zlar: [so‘z, so‘z, so‘z]."]],
      mundarija: [[1, N.lotin.mundarija], ["toc", "[Mundarijani yangilash: shu yerni bosing va F9 tugmasini bosing]"]],
      kirish: [[1, N.lotin.kirish], [0, "[Kirish matni]"]],
      tahliliy: [[1, N.lotin.tahliliy], [0, "[Matn]"], [1, "[BIRINCHI MAQOLANING NOMI]"], [0, "[Maqolaning tadqiqotdagi o‘rni va bibliografik tavsifi, keyin maqola matni]"]],
      xulosa: [[1, N.lotin.xulosa], [0, "1. [Xulosa]"]],
      adabiyotlar: [[1, N.lotin.adabiyotlar], [0, "[Ro‘yxatni Mendeley yoki Zotero shu yerga qo‘yadi]"]],
      akirish: [[1, N.lotin.kirish], ...bolimlar("[Matn]", "Mavzuning dolzarbligi", "Hal etilayotgan muammo", "Tadqiqot maqsadi", "Tadqiqot vazifalari")],
      asosiy: [[1, N.lotin.asosiy], ...bolimlar("[Matn]", "Tadqiqot usullari", "Ilmiy yangilik", "Tadqiqot natijalari", "Natijalarning ishonchliligi", "Qo‘llanish doirasi", "Ilmiy va amaliy ahamiyati")],
      ishlar: [[1, N.lotin.ishlar], [0, "[Ishlar ro‘yxatini plagin shu yerga qo‘yadi]"]],
      belgilar: [[1, N.lotin.belgilar], [0, "[Belgi yoki atama] – [izoh]. Kerak bo‘lmasa, bu qismni o‘chiring."]],
      ilovalar: [[1, N.lotin.ilovalar], ["raqam", "1-ilova"], ["nom", "[Ilova sarlavhasi]. Kerak bo‘lmasa, bu qismni o‘chiring."]],
      xulosasi: "{0} bob bo‘yicha xulosalar", xulosaMatni: "[Bob bo‘yicha xulosalar matni]", bobNomi: "[BOB NOMI]", parNomi: "[Paragraf nomi]", matn: "[Matn]",
      rasm: "[Rasm shu yerga qo‘yiladi]", rasmNomi: "[Rasm nomi]", jadvalNomi: "[Jadval nomi]", ustun: "[Ustun {0}]",
    },
    kirill: {
      annotatsiya: [[1, N.kirill.annotatsiya], [0, "[Аннотация матни]"], [0, "Калит сўзлар: [сўз, сўз, сўз]."]],
      mundarija: [[1, N.kirill.mundarija], ["toc", "[Мундарижани янгилаш: шу ерни босинг ва F9 тугмасини босинг]"]],
      kirish: [[1, N.kirill.kirish], [0, "[Кириш матни]"]],
      tahliliy: [[1, N.kirill.tahliliy], [0, "[Матн]"], [1, "[БИРИНЧИ МАҚОЛАНИНГ НОМИ]"], [0, "[Мақоланинг тадқиқотдаги ўрни ва библиографик тавсифи, кейин мақола матни]"]],
      xulosa: [[1, N.kirill.xulosa], [0, "1. [Хулоса]"]],
      adabiyotlar: [[1, N.kirill.adabiyotlar], [0, "[Рўйхатни Mendeley ёки Zotero шу ерга қўяди]"]],
      akirish: [[1, N.kirill.kirish], ...bolimlar("[Матн]", "Мавзунинг долзарблиги", "Ҳал этилаётган муаммо", "Тадқиқот мақсади", "Тадқиқот вазифалари")],
      asosiy: [[1, N.kirill.asosiy], ...bolimlar("[Матн]", "Тадқиқот усуллари", "Илмий янгилик", "Тадқиқот натижалари", "Натижаларнинг ишончлилиги", "Қўлланиш доираси", "Илмий ва амалий аҳамияти")],
      ishlar: [[1, N.kirill.ishlar], [0, "[Ишлар рўйхатини плагин шу ерга қўяди]"]],
      belgilar: [[1, N.kirill.belgilar], [0, "[Белги ёки атама] – [изоҳ]. Керак бўлмаса, бу қисмни ўчиринг."]],
      ilovalar: [[1, N.kirill.ilovalar], ["raqam", "1-илова"], ["nom", "[Илова сарлавҳаси]. Керак бўлмаса, бу қисмни ўчиринг."]],
      xulosasi: "{0} боб бўйича хулосалар", xulosaMatni: "[Боб бўйича хулосалар матни]", bobNomi: "[БОБ НОМИ]", parNomi: "[Параграф номи]", matn: "[Матн]",
      rasm: "[Расм шу ерга қўйилади]", rasmNomi: "[Расм номи]", jadvalNomi: "[Жадвал номи]", ustun: "[Устун {0}]",
    },
    ru: {
      annotatsiya: [[1, N.ru.annotatsiya], [0, "[Текст аннотации]"], [0, "Ключевые слова: [слово, слово, слово]."]],
      mundarija: [[1, N.ru.mundarija], ["toc", "[Обновить содержание: щелкните здесь и нажмите F9]"]],
      kirish: [[1, N.ru.kirish], [0, "[Текст введения]"]],
      tahliliy: [[1, N.ru.tahliliy], [0, "[Текст]"], [1, "[НАЗВАНИЕ ПЕРВОЙ СТАТЬИ]"], [0, "[Место статьи в исследовании и ее библиографическое описание, затем текст статьи]"]],
      xulosa: [[1, N.ru.xulosa], [0, "1. [Вывод]"]],
      adabiyotlar: [[1, N.ru.adabiyotlar], [0, "[Список вставит сюда Mendeley или Zotero]"]],
      belgilar: [[1, N.ru.belgilar], [0, "[Обозначение или термин] – [пояснение]. Если раздел не нужен, удалите его."]],
      ilovalar: [[1, N.ru.ilovalar], ["raqam", "Приложение 1"], ["nom", "[Заголовок приложения]. Если раздел не нужен, удалите его."]],
      xulosasi: "Выводы по главе {0}", xulosaMatni: "[Текст выводов по главе]", bobNomi: "[НАЗВАНИЕ ГЛАВЫ]", parNomi: "[Название параграфа]", matn: "[Текст]",
      rasm: "[Место для рисунка]", rasmNomi: "[Название рисунка]", jadvalNomi: "[Название таблицы]", ustun: "[Графа {0}]",
    },
    en: {
      annotatsiya: [[1, N.en.annotatsiya], [0, "[Abstract text]"], [0, "Keywords: [word, word, word]."]],
      mundarija: [[1, N.en.mundarija], ["toc", "[To update the contents, click here and press F9]"]],
      kirish: [[1, N.en.kirish], [0, "[Introduction text]"]],
      tahliliy: [[1, N.en.tahliliy], [0, "[Text]"], [1, "[TITLE OF THE FIRST ARTICLE]"], [0, "[The article’s place in the research and its bibliographic description, then the article text]"]],
      xulosa: [[1, N.en.xulosa], [0, "1. [Conclusion]"]],
      adabiyotlar: [[1, N.en.adabiyotlar], [0, "[Mendeley or Zotero puts the list here]"]],
      belgilar: [[1, N.en.belgilar], [0, "[Symbol or term] – [explanation]. Delete this part if it is not needed."]],
      ilovalar: [[1, N.en.ilovalar], ["raqam", "Appendix 1"], ["nom", "[Appendix title]. Delete this part if it is not needed."]],
      xulosasi: "Conclusions to Chapter {0}", xulosaMatni: "[Text of the chapter conclusions]", bobNomi: "[CHAPTER TITLE]", parNomi: "[Section title]", matn: "[Text]",
      rasm: "[The figure goes here]", rasmNomi: "[Figure title]", jadvalNomi: "[Table title]", ustun: "[Column {0}]",
    },
  });
  /** Ro'yxat qo'yiladigan joydagi o'rinbosar matnlar, hamma tilda (1.5 gacha kirill shablonda ham lotincha edi) */
  const ORINBOSAR = (qism) => new Set(Object.values(SOZ).filter((s) => s[qism]).map((s) => s[qism][1][1]));
  /** Avtoreferat o'zbek va ingliz tillarida tayyorlanadi (44-band), dissertatsiya rus yoki ingliz tilida bo'lsa ham */
  const avtoTili = (til) => (At.ozbekcha(til) ? til : "yangi");
  const INGLIZ = { kirish: [[1, N.en.kirish], [0, "[Text]"]], asosiy: [[1, N.en.asosiy], [0, "[Text]"]], xulosa: [[1, N.en.xulosa], [0, "1. [Text]"]] };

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
  /** namuna: namuna.js dagi bob. Bo'lmasa, bo'sh o'rinlar qo'yiladi */
  const bobQatorlari = (til, n, namuna = null, s = SOZ[til]) => (namuna ? [[1, `${At.bob(til, rim(n))}. ${namuna.nomi}`],
    ...namuna.paragraflar.flatMap(([nom, q], i) => [[2, `§ ${n}.${i + 1}. ${nom}`], ...q]), [2, s.xulosasi.replace("{0}", rim(n))], ...namuna.xulosa] : [[1, `${At.bob(til, rim(n))}. ${s.bobNomi}`], ...[1, 2, 3].flatMap((i) => paragraf(s, n, i)),
    [2, s.xulosasi.replace("{0}", rim(n))], [0, s.xulosaMatni]]);

  const xato = (matn) => Object.assign(new Error(matn), { kod: "holat" });

  /**
   * Yetishmagan qismlar va ularning o'rni.
   * @param {{tur: "boblar"|"maqolalar"|"avtoreferat", daraja: "PhD"|"DSc", yozuv: string, namuna?: Object<string, any>}} o  namuna: OakNamuna.ol(...), bo'sh o'rinlar o'rniga namuna matnlar
   * @returns {{oldin: number|null, qatorlar: any[][], nomlar: string[]}[]} oldin: shu abzasdan oldin qo'yiladi, null: hujjat oxiriga
   */
  function reja(abzaslar, o) {
    const avto = o.tur === "avtoreferat", yozuv = avto ? avtoTili(o.yozuv) : o.yozuv, s = SOZ[yozuv], t = Q.tuzilma(abzaslar), namuna = o.namuna || {};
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
      const qatorlar = k === "bob" ? Array.from({ length: kerak }, (_, i) => bobQatorlari(yozuv, t.boblar.length + i + 1, namuna.bob && namuna.bob(t.boblar.length + i + 1))).flat()
        : namuna[k] ? namuna[k] : til === "en" ? INGLIZ[qism] : s[k === "uz.kirish" ? "akirish" : qism];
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
      return { oldin: keyingiQism(t, asos), qatorlar: bobQatorlari(yozuv, n + 1), nomi: s.bobNomi, sarlavha: At.bob(yozuv, rim(n + 1)) };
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
  // Rasm va jadval namunasi (30, 31-bandlar): [oldin, keyin, tekislash, keyingisidan ajralmaydi]
  const KORINISH = { rasm: [0, 0, "center", true], rasmNomi: [0, 12, "center", false], raqam: [12, 0, "right", true], nom: [0, 6, "center", true] };
  function jadvalXml(a) {
    const n = a[0].length, eni = Math.floor(9354 / n); // matn eni: 21 − 3 − 1,5 sm
    const katak = (x) => `<w:tc><w:tcPr><w:tcW w:w="${eni}" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="240" w:lineRule="auto"/>` +
      `<w:ind w:left="0" w:right="0" w:firstLine="0"/><w:jc w:val="left"/></w:pPr><w:r>${rPr(false)}<w:t xml:space="preserve">${xml(x)}</w:t></w:r></w:p></w:tc>`;
    return `<w:tbl><w:tblPr><w:tblW w:w="${eni * n}" w:type="dxa"/><w:tblBorders>` + ["top", "left", "bottom", "right", "insideH", "insideV"].map((x) => `<w:${x} w:val="single" w:sz="4" w:space="0" w:color="auto"/>`).join("") +
      `</w:tblBorders><w:tblLayout w:type="fixed"/></w:tblPr><w:tblGrid>${`<w:gridCol w:w="${eni}"/>`.repeat(n)}</w:tblGrid>${a.map((q) => `<w:tr>${q.map(katak).join("")}</w:tr>`).join("")}</w:tbl>`;
  }
  function abzasXml([u, matn], betdan) {
    if (u === "jadval") return jadvalXml(matn);
    const k = KORINISH[u];
    const [oldin, keyin] = k || ORALIQ[u] || [0, 0], run = (x) => `<w:r>${rPr(Boolean(ORALIQ[u]))}${x}</w:r>`, belgi = (x) => run(`<w:fldChar w:fldCharType="${x}"/>`);
    const t = run(`<w:t xml:space="preserve">${xml(matn)}</w:t>`);
    return "<w:p><w:pPr>" + (ORALIQ[u] ? `<w:pStyle w:val="Heading${u}"/><w:keepNext/>` : k && k[3] ? "<w:keepNext/>" : "") + (betdan ? "<w:pageBreakBefore/>" : "") +
      `<w:spacing w:before="${oldin * 20}" w:after="${keyin * 20}" w:line="360" w:lineRule="auto"/><w:ind w:left="0" w:right="0" w:firstLine="${u === 0 ? 720 : 0}"/>` +
      `<w:jc w:val="${k ? k[2] : ORALIQ[u] ? "center" : "both"}"/></w:pPr>` +
      (u === "toc" ? belgi("begin") + run('<w:instrText xml:space="preserve"> TOC \\o "1-2" \\h \\z \\u </w:instrText>') + belgi("separate") + t + belgi("end") : t) + "</w:p>";
  }
  /** Har bir katta qism yangi betdan (25-band). birinchisi: birinchi sarlavha ham yangi betdanmi */
  const qatorlarXml = (a, birinchisi = true) => a.map((q, i) => abzasXml(q, q[0] === 1 && (i > 0 || birinchisi))).join("");
  const USLUBLAR = '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>' +
    [1, 2].map((n) => `<w:style w:type="paragraph" w:styleId="Heading${n}"><w:name w:val="heading ${n}"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:uiPriority w:val="9"/><w:qFormat/>` +
      `<w:pPr><w:keepNext/><w:outlineLvl w:val="${n - 1}"/></w:pPr>${rPr(true)}</w:style>`).join("");

  return { SOZ, ORALIQ, ORINBOSAR, avtoTili, bobQatorlari, TARTIB, INGLIZ, reja, yangi, sarlavhalar, qatorlarXml, USLUBLAR };
});
