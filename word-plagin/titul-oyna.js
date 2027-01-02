/* global OakTil, OakAtama, OakNamuna, OakTuzilma, OakOyna, OakTitul, OakHujjat */
/* "Tuzilma" bo'limi: titul, boblar va sarlavhalar. Titul ma'lumoti bir marta kiritiladi, dissertatsiyaga ham, avtoreferatga ham yoziladi */
(function () {
  "use strict";
  const _ = OakTil;
  const { el, yangi, holat, bajar, wordda, doimiy, hujjatTili } = OakOyna, T = OakTitul, H = OakHujjat, At = OakAtama;
  const KALIT = "oakTitul";
  const NAMUNA = At.bilan({
    lotin: { tashkilot: "O‘zbekiston Milliy universiteti", muallif: "Karimov Anvar Botir o‘g‘li", mavzu: "Hududlarda xizmat ko‘rsatish sohasini rivojlantirish yo‘llari", ixtisoslik: "08.00.05 – Mintaqaviy iqtisodiyot",
      tarmoq: "Iqtisodiyot", rahbar: "Aliyev Botir Salimovich, iqtisodiyot fanlari doktori, professor", shahar: "Toshkent" },
    kirill: { tashkilot: "Ўзбекистон Миллий университети", muallif: "Каримов Анвар Ботир ўғли", mavzu: "Ҳудудларда хизмат кўрсатиш соҳасини ривожлантириш йўллари", ixtisoslik: "08.00.05 – Минтақавий иқтисодиёт",
      tarmoq: "Иқтисодиёт", rahbar: "Алиев Ботир Салимович, иқтисодиёт фанлари доктори, профессор", shahar: "Тошкент" },
    ru: { tashkilot: "Национальный университет Узбекистана", muallif: "Каримов Анвар Ботир угли", mavzu: "Пути развития сферы услуг в регионах", ixtisoslik: "08.00.05 – Региональная экономика",
      tarmoq: "экономические", rahbar: "Алиев Ботир Салимович, доктор экономических наук, профессор", shahar: "Ташкент" },
    en: { tashkilot: "National University of Uzbekistan", muallif: "Karimov Anvar Botir ugli", mavzu: "Ways to develop the service sector in the regions", ixtisoslik: "08.00.05 – Regional economics",
      tarmoq: "economic", rahbar: "Aliyev Botir Salimovich, Doctor of Economic Sciences, Professor", shahar: "Tashkent" },
  });
  const namunalar = () => Object.keys(maydon).forEach((k) => {
    maydon[k].placeholder = k === "yil" ? "2027" : k === "kengash" ? _("Avtoreferat uchun") : NAMUNA[hujjatTili()][k] || "";
  });
  const maydon = {};

  function saqla() {
    doimiy.qoy(KALIT, { tur: el("t-tur").value, qiymatlar: qiymatlar() });
  }
  const qiymatlar = () => Object.fromEntries(Object.keys(maydon).map((k) => [k, maydon[k].value.trim()]));

  const avtomi = () => el("t-tur").value === "avtoreferat";
  const tanlov = () => ({ tur: el("t-tur").value, daraja: el("daraja").value, yozuv: hujjatTili(), qiymatlar: qiymatlar() });

  async function hammasi() {
    const n = await wordda((c) => H.tuzilmaQoy(c, tanlov()));
    holat([n.nomlar.length ? _`Qo‘yildi: ${n.nomlar.join(", ")}.` : _("Hamma qism joyida, yangisi qo‘yilmadi."), ...titulXabari(n.titul),
      avtomi() && !At.ozbekcha(hujjatTili()) ? _("Avtoreferat o‘zbek va ingliz tillarida tayyorlanadi (44-band), shuning uchun qismlar shu ikki tilda qo‘yildi.") : ""].filter(Boolean).join("\n"));
  }
  /** Tuzilma namuna matnlar bilan. Titulning bo'sh maydonlariga ham namuna qavsda yoziladi: tekshiruv ularni topadi */
  async function namunali() {
    const t = tanlov(), til = avtomi() ? OakTuzilma.avtoTili(t.yozuv) : t.yozuv;
    const namunalar = Object.fromEntries(Object.entries(Object.assign({ yil: "2027" }, NAMUNA[til])).map(([k, v]) => [k, `[${v}]`]));
    const n = await wordda((c) => H.tuzilmaQoy(c, Object.assign(t, { namuna: OakNamuna.ol(til, t.daraja, t.qiymatlar.mavzu), namunalar })));
    // Namunadagi rasm va jadval raqamlari darhol ulanadi. Alohida so'rovda: kutubxona abzaslar to'plamini eslab qoladi
    if (n.nomlar.length) await wordda((c) => H.raqamlarniYangila(c, { til }));
    holat((n.nomlar.length ? [_`Namuna qo‘yildi: ${n.nomlar.join(", ")}.`, _("Kvadrat qavsdagi joylarni o‘zingiznikiga almashtiring. Qolib ketganini “Hujjatni tekshirish” topadi."), n.titul.izoh]
      : [_("Hamma qism joyida, yangisi qo‘yilmadi."), _("Namuna faqat yo‘q qismlarga qo‘yiladi. To‘liq ko‘rish uchun tugmani bo‘sh hujjatda bosing.")]).filter(Boolean).join("\n"));
  }
  async function qism(nima) {
    const s = await wordda((c) => H.qismQoy(c, nima, hujjatTili()));
    holat(_`${s} qo‘yildi. Nomini yozing.`);
  }
  async function uslub() {
    const n = await wordda((c) => H.uslubBer(c));
    holat(n.bosh + n.kichik ? _`Uslub berildi: ${n.bosh} ta qism va bob sarlavhasi, ${n.kichik} ta paragraf sarlavhasi. Mundarijani yangilash uchun uni bosib, F9 ni bosing.`
      : _`Sarlavha topilmadi. Ular alohida qatorda, bosh harflarda yozilgan bo‘lsin: ${At.NOMLAR[hujjatTili()].kirish}, ${At.bob(hujjatTili(), "I")}. ${At.SOZ[hujjatTili()].bobNomi}, § 1.1. ${At.SOZ[hujjatTili()].parNomi}.`);
  }

  async function qoy() {
    holat(titulXabari(await wordda((c) => H.titulQoy(c, { tur: avtomi() ? "avtoreferat" : "dissertatsiya", daraja: el("daraja").value, yozuv: hujjatTili(), qiymatlar: qiymatlar() }))).join("\n"));
  }
  function titulXabari(n) {
    const bosh = Object.keys(maydon).filter((k) => !maydon[k].value.trim() && (k !== "kengash" || avtomi()) &&
      (!["rahbar", "uok"].includes(k) || !avtomi()));
    return [n.yangi ? _("Titul varag‘i hujjat boshiga qo‘yildi.") : n.maydon ? _`Titulda ${n.maydon} ta joy yangilandi.` : _("Titulda o‘zgarish yo‘q."),
      n.izoh, bosh.length ? _("To‘ldirilmagan: ") + bosh.map((k) => (k === "uok" ? _(T.MAYDONLAR[k]) : _(T.MAYDONLAR[k]).toLowerCase())).join(", ") + "." : ""].filter(Boolean);
  }

  OakOyna.tayyor(() => {
    const s = doimiy.ol(KALIT) || {}, q = s.qiymatlar || {};
    el("t-maydonlar").append(...Object.keys(T.MAYDONLAR).map((k) => {
      const l = yangi("label", "", T.MAYDONLAR[k]), i = document.createElement(k === "mavzu" ? "textarea" : "input");
      if (i instanceof HTMLInputElement) i.type = "text";
      i.id = "t-" + k;
      i.value = q[k] || "";
      i.addEventListener("input", saqla);
      maydon[k] = i;
      l.append(i);
      return l;
    }));
    _.esla(el("t-maydonlar"));
    _.chiz();
    namunalar();
    OakOyna.hujjatTilida(namunalar);
    OakOyna.tilda(namunalar);
    if (s.tur) el("t-tur").value = s.tur === "dissertatsiya" ? "boblar" : s.tur; // 1.2.0 da saqlangan qiymat
    if (!avtomi()) el("shakl").value = el("t-tur").value;
    el("t-tur").addEventListener("change", saqla);
    el("t-tur").addEventListener("change", () => { if (!avtomi()) el("shakl").value = el("t-tur").value; });
    el("shakl").addEventListener("change", () => { if (!avtomi()) el("t-tur").value = el("shakl").value; });
    // Daraja bitta: ikkala bo'limdagi tanlov bir-biriga ergashadi
    el("t-daraja").value = el("daraja").value;
    el("t-daraja").addEventListener("change", () => { el("daraja").value = el("t-daraja").value; });
    el("daraja").addEventListener("change", () => { el("t-daraja").value = el("daraja").value; });
    const ulash = (id, ish) => el(id).addEventListener("click", () => { holat(_("Bajarilmoqda…")); bajar(ish); });
    ulash("t-hammasi", hammasi);
    ulash("t-namuna", namunali);
    ulash("t-bob", () => qism("bob"));
    ulash("t-par", () => qism("paragraf"));
    ulash("t-uslub", uslub);
    ulash("t-qoy", qoy);
  });
})();
