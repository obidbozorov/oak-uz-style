/* global OakOyna, OakTitul, OakHujjat */
/* "Titul" bo'limi: ma'lumot bir marta kiritiladi, dissertatsiya va avtoreferat tituliga yoziladi */
(function () {
  "use strict";
  const { el, yangi, holat, bajar, wordda, doimiy } = OakOyna, T = OakTitul, H = OakHujjat;
  const KALIT = "oakTitul";
  const NAMUNA = {
    tashkilot: "O‘zbekiston Milliy universiteti", muallif: "Karimov Anvar Botir o‘g‘li", ixtisoslik: "08.00.05 – Mintaqaviy iqtisodiyot",
    tarmoq: "Iqtisodiyot", rahbar: "Aliyev Botir Salimovich, iqtisodiyot fanlari doktori, professor", kengash: "Avtoreferat uchun", shahar: "Toshkent", yil: "2027",
  };
  const maydon = {};

  function saqla() {
    doimiy.qoy(KALIT, { tur: el("t-tur").value, yozuv: el("t-yozuv").value, qiymatlar: qiymatlar() });
  }
  const qiymatlar = () => Object.fromEntries(Object.keys(maydon).map((k) => [k, maydon[k].value.trim()]));

  async function qoy() {
    const n = await wordda((c) => H.titulQoy(c, { tur: el("t-tur").value, daraja: el("daraja").value, yozuv: el("t-yozuv").value, qiymatlar: qiymatlar() }));
    const bosh = Object.keys(maydon).filter((k) => !maydon[k].value.trim() && (k !== "kengash" || el("t-tur").value === "avtoreferat") &&
      (!["rahbar", "uok"].includes(k) || el("t-tur").value === "dissertatsiya"));
    holat([n.yangi ? "Titul varag‘i hujjat boshiga qo‘yildi." : n.maydon ? `Titulda ${n.maydon} ta joy yangilandi.` : "Titulda o‘zgarish yo‘q.",
      n.izoh, bosh.length ? "To‘ldirilmagan: " + bosh.map((k) => T.MAYDONLAR[k].toLowerCase()).join(", ").replace("uo‘k", "UO‘K") + "." : ""].filter(Boolean).join("\n"));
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
    if (s.tur) el("t-tur").value = s.tur;
    if (s.yozuv) el("t-yozuv").value = s.yozuv;
    ["t-tur", "t-yozuv"].forEach((x) => el(x).addEventListener("change", saqla));
    // Daraja bitta: ikkala bo'limdagi tanlov bir-biriga ergashadi
    el("t-daraja").value = el("daraja").value;
    el("t-daraja").addEventListener("change", () => { el("daraja").value = el("t-daraja").value; });
    el("daraja").addEventListener("change", () => { el("t-daraja").value = el("daraja").value; });
    el("t-qoy").addEventListener("click", () => { holat("Titul qo‘yilmoqda…"); bajar(qoy); });
  });
})();
