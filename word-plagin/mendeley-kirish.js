/* global Office */
/* Kirish oynasi: avval Mendeley'ga yo'naltiradi, qaytganda ruxsat kalitini plaginga uzatadi. */
(function () {
  "use strict";
  const ILOVA = "29442";
  const SAHIFA = location.origin + location.pathname;
  const q = new URLSearchParams(location.search), h = new URLSearchParams(location.hash.slice(1));
  const token = h.get("access_token");

  if (q.get("kir") && !token) {
    location.replace("https://api.mendeley.com/oauth/authorize?" + new URLSearchParams({
      client_id: ILOVA, redirect_uri: SAHIFA, response_type: "token", scope: "all", state: q.get("kir"),
    }));
    return;
  }
  // Kalit manzil satrida va tarixda qolmasin
  if (location.hash) history.replaceState(null, "", SAHIFA);

  document.addEventListener("DOMContentLoaded", () => {
    const xabar = document.getElementById("xabar");
    if (!token) {
      xabar.textContent = "Ruxsat olinmadi: " + (h.get("error") || q.get("error") || "bu oynani plagindan oching") + ".";
      return;
    }
    xabar.textContent = "Tayyor. Oyna o‘zi yopiladi.";
    Office.onReady(() => {
      try {
        Office.context.ui.messageParent(JSON.stringify({ token, state: h.get("state"), muddat: Number(h.get("expires_in")) || 3600 }));
      } catch (e) { /* quyidagi qo'lda uzatish yo'li qoladi */ }
    });
    setTimeout(() => {
      const kod = /** @type {HTMLInputElement} */ (document.getElementById("kod"));
      kod.value = token;
      kod.addEventListener("focus", () => kod.select());
      document.getElementById("qolda").hidden = false;
    }, 4000);
  });
})();
