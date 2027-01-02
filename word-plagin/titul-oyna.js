/* global OakTil, OakOyna, OakTitul, OakHujjat */
/* "Tuzilma" bo'limi: titul, boblar va sarlavhalar. Titul ma'lumoti bir marta kiritiladi, dissertatsiyaga ham, avtoreferatga ham yoziladi */
(function () {
  "use strict";
  const _ = OakTil;
  const { el, yangi, holat, bajar, wordda, doimiy } = OakOyna, T = OakTitul, H = OakHujjat;
  const KALIT = "oakTitul";
  const NAMUNA = {
    tashkilot: "O‘zbekiston Milliy universiteti", muallif: "Karimov Anvar Botir o‘g‘li", ixtisoslik: "08.00.05 – Mintaqaviy iqtisodiyot",
    tarmoq: "Iqtisodiyot", rahbar: "Aliyev Botir Salimovich, iqtisodiyot fanlari doktori, professor", kengash: _.n("Avtoreferat uchun"), shahar: "Toshkent", yil: "2027",
  };
  const maydon = {};

  function saqla() {
    doimiy.qoy(KALIT, { tur: el("t-tur").value, yozuv: el("t-yozuv").value, qiymatlar: qiymatlar() });
  }
  const qiymatlar = () => Object.fromEntries(Object.keys(maydon).map((k) => [k, maydon[k].value.trim()]));

  const avtomi = () => el("t-tur").value === "avtoreferat";
  const tanlov = () => ({ tur: el("t-tur").value, daraja: el("daraja").value, yozuv: el("t-yozuv").value, qiymatlar: qiymatlar() });

  async function hammasi() {
    const n = await wordda((c) => H.tuzilmaQoy(c, tanlov()));
    holat([n.nomlar.length ? _`Qo‘yildi: ${n.nomlar.join(", ")}.` : _("Hamma qism joyida, yangisi qo‘yilmadi."), ...titulXabari(n.titul)].join("\n"));
  }
  async function qism(nima) {
    const s = await wordda((c) => H.qismQoy(c, nima, el("t-yozuv").value));
    holat(_`${s} qo‘yildi. Nomini yozing.`);
  }
  async function uslub() {
    const n = await wordda((c) => H.uslubBer(c));
    holat(n.bosh + n.kichik ? _`Uslub berildi: ${n.bosh} ta qism va bob sarlavhasi, ${n.kichik} ta paragraf sarlavhasi. Mundarijani yangilash uchun uni bosib, F9 ni bosing.`
      : _("Sarlavha topilmadi. Ular alohida qatorda, bosh harflarda yozilgan bo‘lsin: KIRISH, I BOB. NOMI, § 1.1. Nomi."));
  }

  async function qoy() {
    holat(titulXabari(await wordda((c) => H.titulQoy(c, { tur: avtomi() ? "avtoreferat" : "dissertatsiya", daraja: el("daraja").value, yozuv: el("t-yozuv").value, qiymatlar: qiymatlar() }))).join("\n"));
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
      i.placeholder = NAMUNA[k] || "";
      i.addEventListener("input", saqla);
      maydon[k] = i;
      l.append(i);
      return l;
    }));
    _.esla(el("t-maydonlar"));
    _.chiz();
    if (s.tur) el("t-tur").value = s.tur === "dissertatsiya" ? "boblar" : s.tur; // 1.2.0 da saqlangan qiymat
    if (!avtomi()) el("shakl").value = el("t-tur").value;
    if (s.yozuv) el("t-yozuv").value = s.yozuv;
    ["t-tur", "t-yozuv"].forEach((x) => el(x).addEventListener("change", saqla));
    el("t-tur").addEventListener("change", () => { if (!avtomi()) el("shakl").value = el("t-tur").value; });
    el("shakl").addEventListener("change", () => { if (!avtomi()) el("t-tur").value = el("shakl").value; });
    // Daraja bitta: ikkala bo'limdagi tanlov bir-biriga ergashadi
    el("t-daraja").value = el("daraja").value;
    el("t-daraja").addEventListener("change", () => { el("daraja").value = el("t-daraja").value; });
    el("daraja").addEventListener("change", () => { el("t-daraja").value = el("daraja").value; });
    const ulash = (id, ish) => el(id).addEventListener("click", () => { holat(_("Bajarilmoqda…")); bajar(ish); });
    ulash("t-hammasi", hammasi);
    ulash("t-bob", () => qism("bob"));
    ulash("t-par", () => qism("paragraf"));
    ulash("t-uslub", uslub);
    ulash("t-qoy", qoy);
  });
})();
