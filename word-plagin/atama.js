/* global OakTil */
/*
 * Hujjat tilidagi atamalar: sarlavhalar, "1.1-rasm", "(1.1-rasmga qarang)" va boshqalar. Word'ga bog'liq emas.
 * Dissertatsiya o'zbek, rus, qoraqalpoq yoki ingliz tilida yoziladi (3-band). Qoidalar atamalarni faqat o'zbekcha beradi:
 * ruscha va inglizchasi ilmiy matnlarda odat bo'lgan shaklda olingan.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("./til.js"));
  else root.OakAtama = factory(OakTil);
})(typeof self !== "undefined" ? self : this, function (_) {
  "use strict";
  // yangi — yangi lotin alifbosi (O'RQ-1184), lotin — eskisi. Yangisi eskisidan yasaladi, alohida yozilmaydi
  const TILLAR = ["yangi", "lotin", "kirill", "ru", "en"];
  const yangila = (x) => (typeof x === "string" ? _.yangiAlifbo(x) : Array.isArray(x) ? x.map(yangila)
    : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, yangila(v)])) : x);
  const bilan = (x) => Object.assign({ yangi: yangila(x.lotin) }, x);

  const NOMLAR = bilan({
    lotin: { annotatsiya: "ANNOTATSIYA", mundarija: "MUNDARIJA", kirish: "KIRISH", tahliliy: "UMUMLASHTIRUVCHI ILMIY-TAHLILIY QISM",
      asosiy: "ASOSIY MAZMUN", xulosa: "XULOSA", adabiyotlar: "FOYDALANILGAN ADABIYOTLAR RO‘YXATI", belgilar: "SHARTLI BELGILAR VA ATAMALAR RO‘YXATI",
      ilovalar: "ILOVALAR", ishlar: "E’LON QILINGAN ILMIY ISHLAR RO‘YXATI" },
    kirill: { annotatsiya: "АННОТАЦИЯ", mundarija: "МУНДАРИЖА", kirish: "КИРИШ", tahliliy: "УМУМЛАШТИРУВЧИ ИЛМИЙ-ТАҲЛИЛИЙ ҚИСМ",
      asosiy: "АСОСИЙ МАЗМУН", xulosa: "ХУЛОСА", adabiyotlar: "ФОЙДАЛАНИЛГАН АДАБИЁТЛАР РЎЙХАТИ", belgilar: "ШАРТЛИ БЕЛГИЛАР ВА АТАМАЛАР РЎЙХАТИ",
      ilovalar: "ИЛОВАЛАР", ishlar: "ЭЪЛОН ҚИЛИНГАН ИЛМИЙ ИШЛАР РЎЙХАТИ" },
    ru: { annotatsiya: "АННОТАЦИЯ", mundarija: "СОДЕРЖАНИЕ", kirish: "ВВЕДЕНИЕ", tahliliy: "ОБОБЩАЮЩАЯ НАУЧНО-АНАЛИТИЧЕСКАЯ ЧАСТЬ",
      asosiy: "ОСНОВНОЕ СОДЕРЖАНИЕ", xulosa: "ЗАКЛЮЧЕНИЕ", adabiyotlar: "СПИСОК ИСПОЛЬЗОВАННОЙ ЛИТЕРАТУРЫ", belgilar: "СПИСОК УСЛОВНЫХ ОБОЗНАЧЕНИЙ И ТЕРМИНОВ",
      ilovalar: "ПРИЛОЖЕНИЯ", ishlar: "СПИСОК ОПУБЛИКОВАННЫХ НАУЧНЫХ РАБОТ" },
    en: { annotatsiya: "ABSTRACT", mundarija: "CONTENTS", kirish: "INTRODUCTION", tahliliy: "GENERAL SCIENTIFIC AND ANALYTICAL PART",
      asosiy: "MAIN CONTENT", xulosa: "CONCLUSION", adabiyotlar: "REFERENCES", belgilar: "LIST OF SYMBOLS AND TERMS",
      ilovalar: "APPENDICES", ishlar: "LIST OF PUBLISHED SCIENTIFIC WORKS" },
  });
  const SOZ = bilan({
    lotin: { kalit: "Kalit so‘zlar", havola: "[1; 25–26-b.]", bobNomi: "NOMI", parNomi: "Nomi", bosh: "[Adabiyotlar ro‘yxati bo‘sh]",
      rasm: "rasm", jadval: "jadval", formula: "formula", ilova: "ilova", bolim: "bo‘lim", qarang: "ga qarang", bob: "BOB" },
    kirill: { kalit: "Калит сўзлар", havola: "[1; 25–26-б.]", bobNomi: "НОМИ", parNomi: "Номи", bosh: "[Адабиётлар рўйхати бўш]",
      rasm: "расм", jadval: "жадвал", formula: "формула", ilova: "илова", bolim: "бўлим", qarang: "га қаранг", bob: "БОБ" },
    ru: { kalit: "Ключевые слова", havola: "[1; с. 25–26]", bobNomi: "НАЗВАНИЕ", parNomi: "Название", bosh: "[Список литературы пуст]",
      rasm: "рис.", jadval: "табл.", formula: "формула", ilova: "Приложение", bolim: "часть", bob: "ГЛАВА" },
    en: { kalit: "Keywords", havola: "[1; pp. 25–26]", bobNomi: "TITLE", parNomi: "Title", bosh: "[The reference list is empty]",
      rasm: "Figure", jadval: "Table", formula: "Equation", ilova: "Appendix", bolim: "Part", bob: "CHAPTER" },
  });
  // Titulning kiritilmagan maydonlariga yoziladigan namuna. Tekshiruv muallif, mavzu va rahbar namunaligicha qolganini topadi
  const STANDART = bilan({
    lotin: { tashkilot: "O‘zbekiston Milliy universiteti", muallif: "Aliyev Vali", mavzu: "Hududlarda xizmat ko‘rsatish sohasini rivojlantirish yo‘llari",
      ixtisoslik: "08.00.05 – Mintaqaviy iqtisodiyot", tarmoq: "Iqtisodiyot", rahbar: "Karimov Anvar Botirovich, iqtisodiyot fanlari doktori, professor", shahar: "Toshkent" },
    kirill: { tashkilot: "Ўзбекистон Миллий университети", muallif: "Алиев Вали", mavzu: "Ҳудудларда хизмат кўрсатиш соҳасини ривожлантириш йўллари",
      ixtisoslik: "08.00.05 – Минтақавий иқтисодиёт", tarmoq: "Иқтисодиёт", rahbar: "Каримов Анвар Ботирович, иқтисодиёт фанлари доктори, профессор", shahar: "Тошкент" },
    ru: { tashkilot: "Национальный университет Узбекистана", muallif: "Алиев Вали", mavzu: "Пути развития сферы услуг в регионах",
      ixtisoslik: "08.00.05 – Региональная экономика", tarmoq: "экономические", rahbar: "Каримов Анвар Ботирович, доктор экономических наук, профессор", shahar: "Ташкент" },
    en: { tashkilot: "National University of Uzbekistan", muallif: "Aliyev Vali", mavzu: "Ways to develop the service sector in the regions",
      ixtisoslik: "08.00.05 – Regional economics", tarmoq: "economic", rahbar: "Karimov Anvar Botirovich, Doctor of Economic Sciences, Professor", shahar: "Tashkent" },
  });
  Object.values(STANDART).forEach((x) => Object.assign(x, { uok: "338.46", kengash: "DSc.00/00.00.0000.I.00.00", yil: "2027" }));
  const ozbekcha = (til) => til !== "ru" && til !== "en";

  const raqami = (tur, raqam) => (tur === "formula" ? `(${raqam})` : raqam);
  /** Matndagi nomi: "1.1-rasm", "рис. 1.1", "Figure 1.1", "(1.1)-formula", "формула (1.1)" */
  const nomi = (til, tur, raqam) => (ozbekcha(til) ? `${raqami(tur, raqam)}-${SOZ[til][tur]}` : `${SOZ[til][tur]} ${raqami(tur, raqam)}`);
  /** Rasm ostidagi va jadval ustidagi nom: "1.1-rasm", "Рис. 1.1", "Таблица 1.1" */
  const yozuvi = (til, tur, raqam) => (til === "ru" ? `${tur === "rasm" ? "Рис." : "Таблица"} ${raqam}` : nomi(til, tur, raqam));
  /** "(1.1-rasmga qarang)", "(см. рис. 1.1)", "(see Figure 1.1)". qavssiz: o'zbekcha "(1.1-formulaga qarang)" */
  function havolasi(til, tur, raqam, qavsda, qavssiz) {
    const n = ozbekcha(til) && qavssiz ? `${raqam}-${SOZ[til][tur]}` : nomi(til, tur, raqam);
    if (!qavsda) return n;
    return til === "ru" ? `(см. ${n.replace("формула", "формулу")})` : til === "en" ? `(see ${n})` : `(${n}${SOZ[til].qarang})`;
  }
  const ilova = (til, n) => (ozbekcha(til) ? `${n}-${SOZ[til].ilova}` : `${SOZ[til].ilova} ${n}`);
  /** Ishlar ro'yxatidagi bo'lim: "I bo'lim", "I часть", "Part I" */
  const bolim = (til, n) => (til === "en" ? `Part ${n}` : `${n} ${SOZ[til].bolim}`);
  /** "I BOB", "ГЛАВА I", "CHAPTER I" */
  const bob = (til, n) => (ozbekcha(til) ? `${n} ${SOZ[til].bob}` : `${SOZ[til].bob} ${n}`);

  // ---------- Hujjat qaysi tilda ----------
  const bir = (s) => String(s || "").normalize("NFC").replace(/[\u02BB\u02BC\u2018\u0060\u00B4]/g, "’").replace(/\s+/g, " ").trim().replace(/[.:]$/, "");
  const BELGI = new Map(); // sarlavha -> til. Ikki tilda bir xil yoziladigani (АННОТАЦИЯ) olinmaydi
  for (const t of TILLAR) for (const k of Object.keys(NOMLAR[t])) {
    const n = bir(NOMLAR[t][k]), g = ozbekcha(t) && t !== "kirill" ? "lotin" : t;
    BELGI.set(n, BELGI.has(n) && BELGI.get(n) !== g ? null : g);
  }
  [["ОГЛАВЛЕНИЕ", "ru"], ["СПИСОК ЛИТЕРАТУРЫ", "ru"], ["LIST OF REFERENCES", "en"], ["TABLE OF CONTENTS", "en"]].forEach(([n, t]) => BELGI.set(n, t));
  const soni = (matn, re) => (matn.match(re) || []).length;

  /** Hujjat tili: avval sarlavhalar, bo'lmasa matn bo'yicha. Aniqlab bo'lmasa null. @param {{text: string}[]} abzaslar */
  function aniqla(abzaslar) {
    const ball = { lotin: 0, kirill: 0, ru: 0, en: 0 };
    let matn = "";
    for (const p of abzaslar) {
      const t = bir(p.text);
      if (!t) continue;
      if (t.length < 60) {
        const g = BELGI.get(t.toUpperCase()) || (/^([IVXLC]+|\d+)\s*[-–.]?\s*BOB\b/.test(t) ? "lotin" : /^([IVXLC]+|\d+)\s*[-–.]?\s*БОБ(?![А-Яа-я])/.test(t) ? "kirill"
          : /^ГЛАВА\s+([IVXLC]+|\d+)/.test(t) ? "ru" : /^CHAPTER\s+([IVXLC]+|\d+)/.test(t) ? "en" : null);
        if (g) ball[g] += 1;
      }
      if (matn.length < 200000) matn += t + "\n";
    }
    let til = Object.keys(ball).reduce((a, b) => (ball[b] > ball[a] ? b : a));
    if (!ball[til]) {
      const k = soni(matn, /[а-яёўқғҳ]/gi), l = soni(matn, /[a-zöğşç]/gi);
      if (k + l < 40) return null;
      if (k > l) til = soni(matn, /[ўқғҳ]/gi) > k / 200 ? "kirill" : "ru";
      else if (soni(matn, /\b(the|of|and|in|is)\b/gi) > soni(matn, /\S+/g) / 20) til = "en";
      else if (/\b(va|bilan|uchun|uçun|hamda)\b/i.test(matn)) til = "lotin";
      else return null;
    }
    if (til !== "lotin") return til;
    // Inglizcha abzaslarda (avtoreferatning yarmi, adabiyotlar) ham "sh", "ch" bor: ular sanalmaydi
    const uz = matn.split("\n").filter((x) => !/\b(the|of|and)\b/i.test(x)).join("\n");
    const yangi = soni(uz, /[öğşç]/gi), eski = soni(uz, /[og]’|sh|ch/gi);
    return yangi * 3 >= eski ? "yangi" : "lotin"; // farqlaydigan harf bo'lmasa: yangi
  }

  return { TILLAR, yangila, NOMLAR, SOZ, STANDART, bilan, ozbekcha, nomi, yozuvi, havolasi, ilova, bolim, bob, aniqla };
});
