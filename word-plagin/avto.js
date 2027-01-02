/* global OakTil, Office, Word, OakOyna */
// @ts-check
/*
 * Tugmasiz yangilash. Word plaginlarga "hujjat saqlanmoqda" degan xabar bermaydi, shuning uchun raqamlar
 * hujjat o'zgargandan keyin, foydalanuvchi bir necha soniya to'xtaganda yangilanadi.
 */
(function () {
  "use strict";
  const _ = OakTil;
  const { el, avtoIshlar, bandmi, xatoMatni, doimiy } = OakOyna;
  const TINCH = 3000; // foydalanuvchi shuncha vaqt to'xtasa boshlanadi
  const ULUSH = 20; // katta hujjatda ham vaqtning 1/20 qismidan ko'pini olmaydi
  const YOZUVDA = 30000; // oddiy yozuv rasm raqamini kam o'zgartiradi, tekshirish uchun esa butun hujjat o'qiladi
  const SOZLAMA = "oakAvto";

  let yoqilgan = true, toxtadi = false, xatolar = 0, soat = null, birgaEdi = false;
  // vaqt: ish qachon kerak (Infinity: kerak emas), keyin: undan oldin boshlanmasin, oldin: bir marta bajarilgan
  avtoIshlar.forEach((i) => Object.assign(i, { vaqt: 0, keyin: 0, oldin: false }));
  const navbati = (i) => Math.max(i.vaqt, i.keyin);

  const yoz = (m) => { el("avto-holat").textContent = m; };
  const hozir = () => new Date().toTimeString().slice(0, 5);

  function rejala() {
    clearTimeout(soat);
    const v = Math.min(...avtoIshlar.map(navbati));
    if (!yoqilgan || toxtadi || v === Infinity) return;
    soat = setTimeout(yur, Math.max(TINCH, v - Date.now()));
  }
  /** Hujjat o'zgardi. @param {string} [nom] bitta ishga tegishli bo'lsa, nomi @param {number} [kech] necha ms dan keyin */
  function kerak(nom, kech = 0) {
    avtoIshlar.forEach((i) => { if (!nom || i.nom === nom) i.vaqt = Math.min(i.vaqt, Date.now() + kech); });
    rejala();
  }
  OakOyna.avtoKerak = kerak;

  /** O'zgarishdan keyin saqlangan hujjatni qayta saqlash mumkinmi? Veb-versiya o'zi saqlaydi, nomsiz hujjat esa so'rov oynasini chiqaradi. */
  const saqlasaBoladi = () => Office.context.platform !== Office.PlatformType.OfficeOnline &&
    /[\\/]/.test(Office.context.document.url || "") && Office.context.document.mode !== Office.DocumentMode.ReadOnly;

  async function yur() {
    if (bandmi()) { rejala(); return; } // tugma ishi tugasin
    const xabar = [];
    let kutadi = false;
    for (const i of avtoIshlar.filter((x) => navbati(x) <= Date.now())) {
      const boshi = Date.now();
      i.vaqt = Infinity;
      try {
        const n = await i.ish(i.oldin && saqlasaBoladi());
        xatolar = 0;
        if (n && n.kut) { i.vaqt = 0; kutadi = true; continue; } // kursor raqam ichida: undan chiqqanda davom etadi
        i.oldin = true;
        if (n) birga();
        if (n && n.toxta) xabar.push(n.toxta);
        else if (n && n.bekor) xabar.push(_("Ctrl+Z bosilgani uchun raqamlar qayta yangilanmadi. Kerak bo‘lsa, yangilash tugmasini bosing."));
        else if (n && n.ozgardi) xabar.push(_`${hozir()} da yangilandi${n.saqlandi ? _(" va saqlandi") : ""}.`);
      } catch (e) {
        i.vaqt = 0;
        if (e && e.kod === "tarmoq") { i.keyin = Date.now() + 60000; xabar.push(e.message); continue; }
        xatolar += 1;
        if (xatolar > 1) {
          toxtadi = true;
          yoz(_`To‘xtadi: ${xatoMatni(e)} Davom ettirish uchun belgini o‘chirib, qayta yoqing.`);
          return;
        }
      }
      i.keyin = Math.max(i.keyin, Date.now() + (Date.now() - boshi) * ULUSH);
    }
    if (xabar.length) yoz([...new Set(xabar)].join(" "));
    if (!kutadi) rejala(); // kutayotgan bo'lsa, keyingi harakat o'zi uyg'otadi
  }

  /** Hujjatda raqamlarimiz bor: uni ochganda plagin ham ishga tushsin. Plagin o'rnatilmagan kompyuterda bu sozlama ta'sir qilmaydi. */
  function birga() {
    if (birgaEdi) return;
    birgaEdi = true;
    boshlanish(true);
  }
  function boshlanish(ha) {
    try {
      if (Office.context.requirements.isSetSupported("SharedRuntime", "1.1")) {
        Office.addin.setStartupBehavior(ha ? Office.StartupBehavior.load : Office.StartupBehavior.none).catch(() => {});
        return;
      }
      const s = Office.context.document.settings, K = "Office.AutoShowTaskpaneWithDocument";
      if (Boolean(s.get(K)) === ha) return;
      if (ha) s.set(K, true); else s.remove(K);
      s.saveAsync();
    } catch (e) { /* Word'ning bu versiyasida yo'q: oyna tugma bilan ochiladi */ }
  }

  /** Nima o'zgarganini Word 1.6 dan aytadi. Eskisida kursor harakati yetarli belgi: ko'chirish ham, o'chirish ham usiz bo'lmaydi. */
  async function quloqSol() {
    let hodisa = false;
    if (Office.context.requirements.isSetSupported("WordApi", "1.6")) {
      const q = (/** @type {() => void} */ ish) => async (/** @type {any} */ a) => { if (a.source !== "Remote") ish(); };
      try {
        await Word.run(async (context) => {
          const d = context.document;
          d.onParagraphChanged.add(q(() => { kerak("havola"); kerak("raqam", YOZUVDA); }));
          d.onParagraphAdded.add(q(() => kerak()));
          d.onParagraphDeleted.add(q(() => kerak()));
          await context.sync();
        });
        hodisa = true;
      } catch (e) { /* kursor harakati bilan ishlaymiz */ }
    }
    Office.context.document.addHandlerAsync(Office.EventType.DocumentSelectionChanged, () => { if (hodisa) rejala(); else kerak(); });
  }

  OakOyna.tilda(() => yoz(""));
  OakOyna.tayyor(() => {
    const belgi = el("avto");
    yoqilgan = doimiy.ol(SOZLAMA) !== false;
    belgi.checked = yoqilgan;
    belgi.addEventListener("change", () => {
      yoqilgan = belgi.checked;
      toxtadi = false; xatolar = 0; birgaEdi = false;
      doimiy.qoy(SOZLAMA, yoqilgan);
      yoz("");
      if (yoqilgan) kerak(); else { clearTimeout(soat); boshlanish(false); }
    });
    quloqSol();
    rejala();
  });
})();
