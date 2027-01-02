/* global OakTil, Office */
/* Kirish oynasi: avval Mendeley'ga yo'naltiradi, qaytganda ruxsat kalitini plaginga uzatadi. */
(function () {
  "use strict";
  const _ = OakTil;
  const ILOVA = "29442";
  const SAHIFA = location.origin + location.pathname;
  const q = new URLSearchParams(location.search), h = new URLSearchParams(location.hash.slice(1));
  _.qoy((h.get("state") || q.get("state") || q.get("kir") || "").split("-")[0]); // plagin tilni state boshida beradi
  const token = h.get("access_token"), rad = h.get("error") || q.get("error");

  // Kalit manzil satrida va tarixda qolmasin. office.js yuklangach history o'zgartirib bo'lmaydi, shuning uchun hozir
  if (location.hash || rad) history.replaceState(null, "", SAHIFA);

  const yonaltir = () => location.replace("https://api.mendeley.com/oauth/authorize?" + new URLSearchParams({
    client_id: ILOVA, redirect_uri: SAHIFA, response_type: "token", scope: "all", state: q.get("kir") || "",
  }));

  const uzat = (javob) => {
    try {
      Office.context.ui.messageParent(JSON.stringify(Object.assign({ state: h.get("state") || q.get("state") }, javob)));
    } catch (e) { /* quyidagi qo'lda uzatish yo'li qoladi */ }
  };

  document.addEventListener("DOMContentLoaded", () => {
    _.esla(document.body);
    _.chiz();
    const xabar = document.getElementById("xabar"), office = typeof Office !== "undefined";
    if (!token && !rad && q.get("kir")) {
      xabar.textContent = _("Mendeley sahifasi ochilmoqda…");
      // Word veb-versiyasida office.js oynani faqat birinchi sahifada taniydi va buni eslab qoladi.
      // Uni kutmasak, qaytgan sahifa kalitni plaginga uzata olmaydi
      let otdi = false;
      const ot = () => { if (!otdi) { otdi = true; yonaltir(); } };
      if (office) Office.onReady(ot);
      setTimeout(ot, office ? 6000 : 0);
      return;
    }
    if (!token) {
      xabar.textContent = rad === "access_denied" ? _("Ruxsat berilmadi. Oynani yoping.") : rad
        ? _`Mendeley kirishga ruxsat bermadi (${rad}). Oynani yopib, qaytadan urinib ko‘ring.`
        : _("Bu oynani plagindagi “Mendeley’ga kirish” tugmasi bilan oching.");
      if (rad && office) Office.onReady(() => uzat({ rad }));
      return;
    }
    xabar.textContent = _("Tayyor. Oyna o‘zi yopiladi.");
    if (office) Office.onReady(() => uzat({ token, muddat: Number(h.get("expires_in")) || 3600 }));
    setTimeout(() => {
      const kod = /** @type {HTMLInputElement} */ (document.getElementById("kod"));
      kod.value = token;
      kod.addEventListener("focus", () => kod.select());
      document.getElementById("qolda").hidden = false;
    }, office ? 4000 : 0);
  });
})();
