/* global OakTil, Office, OakOyna, OakManbalar, OakHujjat, OakTuzilma */
/* Mendeley kutubxonasi va havola qo'yish oynasi. Hujjatning o'zidagi ishlar hujjat.js da */
(function () {
  "use strict";
  const _ = OakTil;
  const { el, yangi, holat, bajar, wordda, xatoMatni, doimiy, vaqtincha, hujjatTili } = OakOyna, M = OakManbalar, H = OakHujjat;
  const STILLAR = [["OAKUZ-koptilli.csl", _.n("Har bir manba o‘z tilida (B. / С. / P.)")], ["OAKUZ.csl", _.n("Hammasi o‘zbekcha (B.)")],
    ["OAKUZ-alifbo.csl", _.n("Alifbo tartibida")], ["OAKUZ-kirill.csl", _.n("Kirill (Б.)")]];
  const TILLAR = [["uz", _.n("O‘zbekcha")], ["ru", _.n("Ruscha")], ["en-GB", _.n("Inglizcha")]];
  const KALIT = "mendeley", NUSXA = "oakKutubxona";

  let kutubxona = [], xarita = new Map(), ism = "", sana = 0;
  let tanlangan = []; // {c: manba, bet, til: foydalanuvchi o'zi tanlagan til}
  let tahrir; // o'zgartirilayotgan havolaning id si
  let manbaTili = {}; // shu hujjatda manbalar uchun tanlangan tillar

  const xato = (matn, kod) => Object.assign(new Error(matn), { kod: kod || "holat" });

  // ---------- Tarmoq ----------
  const kut = (ms) => new Promise((ok) => { setTimeout(ok, ms); });
  /** Aloqa uzilsa yoki server band bo'lsa, ikki marta qayta so'raydi. */
  async function sora(url, headers) {
    for (let n = 1; ; n++) {
      const t = new AbortController(), soat = setTimeout(() => t.abort(), 30000);
      let status = 0, matn = "";
      try {
        const r = await fetch(url, { headers, signal: t.signal });
        matn = await r.text();
        status = r.status;
      } catch (e) { /* javob to'liq kelmadi */ } finally { clearTimeout(soat); }
      if (status && status !== 429 && status < 500) return { status, matn };
      if (n === 3) {
        const joy = new URL(url, location.href).host;
        throw xato(status ? _`${joy} hozir javob bermayapti (${status}). Birozdan keyin qaytadan bosing.`
          : _`${joy} bilan aloqa yo‘q. Internetni tekshiring. Tarmoq administratori bu saytni to‘sib qo‘ygan bo‘lishi ham mumkin.`, "tarmoq");
      }
      await kut(status === 429 ? 5000 : 1500 * n);
    }
  }

  // ---------- Kirish ----------
  let kalit = null; // {token, tugash}
  function kalitOl() {
    kalit = kalit || vaqtincha.ol(KALIT);
    if (kalit && kalit.tugash <= Date.now()) kalitOchir();
    return kalit ? kalit.token : null;
  }
  function kalitQoy(token, muddat) {
    kalit = { token, tugash: Date.now() + (muddat - 60) * 1000 };
    vaqtincha.qoy(KALIT, kalit);
  }
  function kalitOchir() { kalit = null; vaqtincha.ochir(KALIT); }

  const OCHILMADI = {
    12004: _.n("Word kirish sahifasini ishonchsiz deb hisobladi. Plaginni manifest.xml orqali qaytadan o‘rnating."),
    12007: _.n("Kirish oynasi allaqachon ochiq. Uni yopib, qaytadan bosing."),
    12009: _.n("Kirish oynasiga ruxsat berilmadi. Qaytadan bosib, so‘ralganda “Allow” (Ruxsat berish) ni tanlang."),
    12011: _.n("Brauzer kirish oynasini to‘sib qo‘ydi. Manzil satri yonidagi belgidan shu sayt uchun yangi oyna (pop-up) ochishga ruxsat bering."),
  };
  const YOPILDI = {
    12002: _.n("Kirish sahifasi ochilmadi. Internetni tekshiring."), 12003: _.n("Kirish sahifasi himoyasiz manzilga o‘tdi, shuning uchun Word uni yopdi."),
    12006: _.n("Kirish oynasi yopildi."),
  };
  let kirish = null; // kirish oynasi ochiq bo'lsa, uni yakunlaydigan funksiya

  function kir() {
    const state = _.til() + "-" + [...crypto.getRandomValues(new Uint8Array(12))].map((b) => b.toString(16).padStart(2, "0")).join("");
    return new Promise((/** @type {(x?: any) => void} */ ok, rad) => {
      let oyna = null, tugadi = false;
      const tugat = (/** @type {string} */ sabab) => {
        if (tugadi) return;
        tugadi = true;
        kirish = null;
        if (oyna) try { oyna.close(); } catch (e) { /* foydalanuvchi o'zi yopgan */ }
        korinish();
        if (sabab) rad(xato(sabab)); else ok();
      };
      kirish = tugat;
      korinish();
      const url = new URL("mendeley.html?kir=" + state, location.href).href;
      Office.context.ui.displayDialogAsync(url, { height: 70, width: 40 }, (r) => {
        if (r.status !== Office.AsyncResultStatus.Succeeded) { tugat(_(OCHILMADI[r.error.code]) || _`Kirish oynasi ochilmadi: ${r.error.message} (${r.error.code})`); return; }
        oyna = r.value;
        if (tugadi) { oyna.close(); return; }
        oyna.addEventHandler(Office.EventType.DialogMessageReceived, (/** @type {any} */ a) => {
          let m;
          try { m = JSON.parse(a.message); } catch (e) { m = {}; }
          if (m.state !== state) { tugat(_("Kirish javobi mos kelmadi. Qaytadan urinib ko‘ring.")); return; }
          if (!m.token) { tugat(m.rad === "access_denied" ? _("Mendeley sahifasida ruxsat berilmadi.") : _`Mendeley kirishga ruxsat bermadi (${m.rad}).`); return; }
          kalitQoy(m.token, m.muddat);
          tugat("");
        });
        oyna.addEventHandler(Office.EventType.DialogEventReceived, (/** @type {any} */ a) => tugat(_(YOPILDI[a.error]) || _`Kirish oynasi yopildi (${a.error}).`));
      });
    });
  }

  async function kirVaYukla() {
    if (!kalitOl()) {
      holat(_("Mendeley oynasida kiring…"));
      await kir();
    }
    await bajar(kutubxonaniYukla, [el("m-kir")]);
  }

  /** Kirish oynasi yopilmay qolsa, undagi kod qo'lda ko'chiriladi. */
  async function kodniQabulQil() {
    const t = el("m-kod").value.trim(), m = t.match(/access_token=([^&\s]+)/);
    el("m-kod").value = "";
    if (!t) return;
    kalitQoy(m ? decodeURIComponent(m[1]) : t.replace(/\s+/g, ""), 3600);
    if (kirish) kirish(""); else await kirVaYukla(); // kutib turgan kirish kutubxonani o'zi yuklaydi
  }

  function chiq() {
    kalitOchir();
    doimiy.ochir(NUSXA);
    kutubxonaniOl([], 0);
    tanlangan = []; tahrir = undefined; ism = "";
    el("m-soz").value = "";
    savat();
    holat(_("Hisobdan chiqdingiz, kutubxona nusxasi bu kompyuterdan o‘chirildi. Hujjatdagi havolalar o‘z joyida qoladi.\nBoshqa hisobga o‘tish uchun mendeley.com saytidan ham chiqing, aks holda u eski hisobni eslab qolishi mumkin."));
  }

  // ---------- Kutubxona ----------
  function kutubxonaniOl(a, vaqt) {
    kutubxona = a;
    xarita = new Map(a.map((c) => [c.id, c]));
    sana = vaqt;
    natija();
    ishlarniChiqar();
  }

  const MENDELEY = "https://api.mendeley.com/";
  const sarlavha = (token, tur) => ({ Authorization: "Bearer " + token, Accept: `application/vnd.mendeley-${tur}.1+json` });

  /** Kim kirgani faqat ko'rsatish uchun: olinmasa ham kutubxona yuklanaveradi. */
  async function hisobniOl(token) {
    try {
      const r = await sora(MENDELEY + "profiles/me", sarlavha(token, "profiles"));
      const p = r.status === 200 ? JSON.parse(r.matn) : {};
      if (kalitOl() === token) ism = p.display_name || [p.first_name, p.last_name].filter(Boolean).join(" ");
    } catch (e) { /* ismsiz ham ishlaydi */ }
    korinish();
  }

  async function kutubxonaniYukla() {
    const token = kalitOl(), hammasi = new Map(), LIMIT = 500;
    const hisob = hisobniOl(token);
    let marker = "", uzildi = "";
    for (;;) {
      holat(hammasi.size ? _`Mendeley: ${hammasi.size} ta manba yuklandi…` : _("Mendeley: kutubxona yuklanmoqda…"));
      const u = new URLSearchParams({ view: "all", limit: String(LIMIT), order: "asc" });
      if (marker) u.set("marker", marker);
      let r;
      try { r = await sora(MENDELEY + "documents?" + u, sarlavha(token, "document")); } catch (e) {
        if (!hammasi.size) throw e;
        uzildi = e.message; // yuklanib bo'lgani bekor ketmasin
        break;
      }
      if (kalitOl() !== token) return; // yuklash paytida hisobdan chiqilgan
      if (r.status === 401 || r.status === 403) { kalitOchir(); korinish(); throw xato(_("Mendeley bergan ruxsatning muddati tugagan yoki kod noto‘g‘ri. Qaytadan kiring.")); }
      if (r.status !== 200) throw xato(_`Mendeley kutilmagan javob qaytardi (${r.status}). Birozdan keyin qaytadan bosing.`);
      const a = JSON.parse(r.matn), oldin = hammasi.size;
      a.forEach((d) => hammasi.set(d.id, M.cslga(d)));
      // Keyingi bet havolasi (Link) brauzerga ko'rinmaydi, shuning uchun oxirgi yozuvdan davom etamiz
      if (a.length < LIMIT || hammasi.size === oldin) break;
      marker = a[a.length - 1].id;
    }
    await hisob;
    if (uzildi) kutubxona.forEach((c) => { if (!hammasi.has(c.id)) hammasi.set(c.id, c); });
    const a = [...hammasi.values()].sort((x, y) => x.title.localeCompare(y.title)), vaqt = Date.now();
    if (!uzildi && !doimiy.qoy(NUSXA, { a, vaqt, ism })) doimiy.ochir(NUSXA); // sig'masa, eski nusxa chalg'itmasin
    kutubxonaniOl(a, vaqt);
    holat(uzildi ? _`${hammasi.size} ta manba bor, qolgani yuklanmadi. ${uzildi}` : a.length ? _`Mendeley: ${a.length} ta manba yuklandi.`
      : _("Mendeley kutubxonangiz bo‘sh. Manbalarni Mendeley Reference Manager’da qo‘shib, qaytadan yangilang."));
    OakOyna.avtoKerak("havola"); // Mendeley'da tuzatilgan manbalar hujjatga ham o'tadi
  }

  // ---------- Oyna ----------
  const qisqa = (c) => {
    const m = (c.author || c.editor || [])[0];
    return [m ? m.family || m.literal : "", c.issued ? c.issued["date-parts"][0][0] : ""].filter(Boolean).join(", ");
  };
  const ikki = (n) => String(n).padStart(2, "0");
  const vaqtMatni = (v) => { const d = new Date(v); return `${ikki(d.getDate())}.${ikki(d.getMonth() + 1)}.${d.getFullYear()} ${ikki(d.getHours())}:${ikki(d.getMinutes())}`; };

  function korinish() {
    const bor = Boolean(kalitOl()) || kutubxona.length > 0;
    el("m-kir").textContent = kirish ? _("Kirishni bekor qilish") : bor ? _("Kutubxonani yangilash") : _("Mendeley’ga kirish");
    el("m-kir").classList.toggle("asosiy", !bor); // kutubxona bor bo'lsa, asosiy ish qidirib qo'yish
    el("m-tushuntir").hidden = bor;
    el("m-hisob").hidden = !bor;
    el("m-ism").textContent = ism ? _("Hisob: ") + ism : _("Mendeley kutubxonasi");
    el("m-sana").textContent = sana ? _`${kutubxona.length} ta manba, ${vaqtMatni(sana)} da yuklangan` : "";
    el("m-qidiruv").hidden = !kutubxona.length;
  }

  function natija() {
    korinish();
    const r = M.qidir(kutubxona, el("m-soz").value);
    el("m-natija").replaceChildren(...r.slice(0, 30).map((c) => {
      const b = yangi("button", "manba"), ichi = yangi("span", "", c.title);
      b.append(ichi, yangi("span", "izoh", qisqa(c)));
      b.addEventListener("click", () => {
        let i = tanlangan.findIndex((x) => x.c.id === c.id);
        if (i < 0) i = tanlangan.push({ c, bet: "" }) - 1;
        savat();
        el("m-savat").children[i].querySelector("input").focus();
      });
      const li = yangi("li");
      li.append(b);
      return li;
    }));
    el("m-soni").textContent = r.length > 30 ? _`${r.length} tadan 30 tasi ko‘rsatildi, qidiruvni aniqlashtiring.` : r.length ? "" : _("Hech narsa topilmadi.");
  }

  function savat() {
    el("m-savat").replaceChildren(...tanlangan.map((x) => {
      const q = yangi("li", "tanlangan");
      q.append(yangi("div", "", `${x.c.title} (${qisqa(x.c)})`));
      const bet = document.createElement("input");
      bet.type = "text"; bet.placeholder = _("Bet: 25-26"); bet.value = x.bet; bet.setAttribute("aria-label", _("Bet"));
      bet.addEventListener("input", () => { x.bet = bet.value; });
      bet.addEventListener("keydown", (e) => { if (e.key === "Enter") el("m-qoy").click(); });
      const til = document.createElement("select"), hozirgi = x.til || manbaTili[x.c.id] || x.c.language;
      til.setAttribute("aria-label", _("Manba tili"));
      TILLAR.forEach(([v, n]) => til.append(new Option(_(n), v, false, hozirgi === v)));
      til.addEventListener("change", () => { x.til = til.value; });
      const och = yangi("button", "", "✕");
      och.setAttribute("aria-label", _("Olib tashlash"));
      och.addEventListener("click", () => { tanlangan = tanlangan.filter((y) => y !== x); savat(); });
      const qator = yangi("div", "uch");
      qator.append(bet, til, och);
      q.append(qator);
      return q;
    }));
    el("m-qoy").hidden = !tanlangan.length;
    el("m-qoy").textContent = tahrir === undefined ? _("Havolani kursor turgan joyga qo‘yish") : _("O‘zgarishni saqlash");
    el("m-bekor").hidden = tahrir === undefined && !tanlangan.length;
  }
  function savatniBoshat() { tanlangan = []; tahrir = undefined; savat(); }

  // ---------- Havola va ro'yxat matni ----------
  let resurs = null, oxirgi = { kalit: "", natija: null };
  const stillar = {};
  const fayl = async (u) => {
    const r = await sora(u);
    if (r.status !== 200) throw xato(_`Plagin fayli yuklanmadi: ${u} (${r.status}). Birozdan keyin qaytadan bosing.`, "tarmoq");
    return r.matn;
  };
  async function dvigatel() {
    resurs = resurs || (async () => {
      const lokal = {};
      const [kod] = await Promise.all([fayl("vendor/citeproc.js"),
        ...["en-US", "en-GB", "ru-RU"].map(async (l) => { lokal[l] = await fayl(`vendor/locales-${l}.xml`); })]);
      const m = { exports: {} };
      new Function("module", "exports", kod)(m, m.exports); // kutubxona CommonJS ko'rinishida, o'zgartirilmagan
      return { CSL: m.exports, lokal };
    })();
    try {
      const r = await resurs, nom = H.ombor().stil;
      stillar[nom] = stillar[nom] || await fayl("../" + nom);
      return { CSL: r.CSL, manba: { stil: stillar[nom], lokal: r.lokal }, nom };
    } catch (e) { resurs = null; throw e; }
  }
  async function tuz(yozuvlar, havolalar) {
    const { CSL, manba, nom } = await dvigatel(), k = JSON.stringify([nom, yozuvlar, havolalar, hujjatTili()]);
    if (k !== oxirgi.kalit) oxirgi = { kalit: k, natija: M.tuz(CSL, manba, yozuvlar, havolalar, hujjatTili()) };
    return oxirgi.natija;
  }

  // ---------- Hujjat ----------
  const sozlamasi = (q) => Object.assign({ tuz, kutubxona: xarita, til: hujjatTili() }, q);
  function qabulQil(n) {
    el("m-boshidan").hidden = !(n && n.boshidan);
    if (n) manbaTili = n.til;
  }
  function yakunla(n) {
    qabulQil(n);
    holat(n ? [_`${n.havola} ta havola, ${n.manba} ta manba.` + (n.royxat ? "" : _(" Ro‘yxat hali qo‘yilmagan.")), ...n.izoh].join("\n")
      : _("Hujjatda hali havola yo‘q."));
  }

  async function havolaQoy() {
    await dvigatel(); // yuklanmasa, hujjatga tegmaymiz
    const m = tanlangan.map((x) => ({ c: x.c, b: M.bet(x.bet), l: x.til }));
    const n = await wordda((c) => H.havolaQoy(c, m, sozlamasi(tahrir === undefined ? {} : { tahrir })));
    savatniBoshat();
    yakunla(n);
  }
  async function tahrirla() {
    const r = await wordda(H.kursordagiHavola);
    tahrir = r.id;
    tanlangan = r.m.map((x) => ({ c: x.c, bet: x.b || "", til: x.l }));
    savat();
    holat(_("Betni o‘zgartiring, manba qo‘shing yoki olib tashlang, keyin “O‘zgarishni saqlash” ni bosing."));
  }
  async function royxatQoy(qayta) {
    await dvigatel();
    yakunla(await wordda((c) => H.royxatQoy(c, sozlamasi({ qayta }))));
  }
  async function stilAlmashtir() {
    const s = H.ombor();
    s.stil = el("m-stil").value;
    await H.saqla(s);
    await dvigatel();
    yakunla(await wordda((c) => H.havolalarniYangila(c, sozlamasi())));
  }

  // ---------- Avtoreferat: e'lon qilingan ishlar ----------
  let ishlar = new Map(); // id -> {c, b}: shu hujjat uchun tanlangan ishlar
  const ishlarniSaqla = () => { const s = H.ombor(); s.ishlar = [...ishlar.values()]; return H.saqla(s); };
  function ishlarniChiqar() {
    el("i-bolim").hidden = !kutubxona.length && !ishlar.size;
    const soz = el("i-soz").value, topilgan = soz.trim() ? M.qidir(kutubxona, soz) : kutubxona;
    const a = [...[...ishlar.values()].map((x) => xarita.get(x.c.id) || x.c), ...topilgan.filter((c) => !ishlar.has(c.id)).slice(0, 50)];
    el("i-natija").replaceChildren(...a.map((c) => {
      const li = yangi("li", "ish"), nom = yangi("span", "", c.title), b = document.createElement("select"), x = ishlar.get(c.id);
      nom.append(yangi("span", "izoh", qisqa(c)));
      b.setAttribute("aria-label", _("Bo‘lim: ") + c.title);
      [["", "—"], ["1", _("I bo‘lim")], ["2", _("II bo‘lim")]].forEach(([v, n]) => b.append(new Option(n, v, false, v === String(x ? x.b : ""))));
      b.addEventListener("change", () => {
        if (b.value) ishlar.set(c.id, { c, b: +b.value }); else ishlar.delete(c.id);
        ishlarSoni(topilgan.length);
        ishlarniSaqla();
      });
      li.append(nom, b);
      return li;
    }));
    ishlarSoni(topilgan.length);
  }
  function ishlarSoni(jami) {
    const n = (b) => [...ishlar.values()].filter((x) => x.b === b).length;
    el("i-soni").textContent = _`I bo‘limda ${n(1)} ta, II bo‘limda ${n(2)} ta ish.` + (jami > 50 ? _(" Hammasi sig‘madi, familiyangiz bilan qidiring.") : "");
  }
  async function ishlarQoy() {
    if (!ishlar.size) { holat(_("Avval ro‘yxatdagi ishlaringiz yonida I yoki II bo‘limni tanlang.")); return; }
    const { CSL, manba } = await dvigatel(), til = OakTuzilma.avtoTili(hujjatTili());
    const a = [...ishlar.values()].map((x) => ({ c: xarita.get(x.c.id) || x.c, b: x.b }));
    const qatorlar = M.ishlarRoyxati(CSL, manba, a, til);
    const izoh = await wordda((c) => H.ishlarQoy(c, qatorlar, til));
    ishlar = new Map(a.map((x) => [x.c.id, x]));
    await ishlarniSaqla();
    const yilsiz = a.filter((x) => !x.c.issued).length;
    holat([_`Ishlar ro‘yxati qo‘yildi: ${a.length} ta ish.`, yilsiz ? _`${yilsiz} ta ishning yili Mendeley’da yozilmagan, ular bo‘lim oxirida turibdi.` : "", izoh].filter(Boolean).join("\n"));
  }

  OakOyna.avtoIshlar.push({ nom: "havola", ish: async (saqla) => {
    const n = await wordda((c) => H.havolalarniYangila(c, sozlamasi({ avto: true, saqla })));
    if (n && !n.kut) qabulQil(n);
    return n;
  } });

  OakOyna.tayyor(() => {
    const stil = H.ombor().stil, nusxa = doimiy.ol(NUSXA);
    ishlar = new Map((H.ombor().ishlar || []).map((x) => [x.c.id, x]));
    el("i-soz").value = ((doimiy.ol("oakTitul") || {}).qiymatlar || { muallif: "" }).muallif.split(" ")[0]; // titulda yozilgan familiya
    const stillarniChiz = () => el("m-stil").replaceChildren(...STILLAR.map(([v, n]) => new Option(_(n), v, false, v === (el("m-stil").value || stil))));
    stillarniChiz();
    OakOyna.tilda(() => { stillarniChiz(); natija(); savat(); ishlarniChiqar(); });
    if (nusxa && Array.isArray(nusxa.a)) { ism = nusxa.ism || ""; kutubxonaniOl(nusxa.a, nusxa.vaqt); }
    korinish();
    savat();
    ishlarniChiqar();
    el("i-soz").addEventListener("input", ishlarniChiqar);
    el("i-qoy").addEventListener("click", () => { holat(_("Ro‘yxat yozilmoqda…")); bajar(ishlarQoy); });
    el("m-kir").addEventListener("click", () => {
      if (kirish) { kirish(_("Kirish bekor qilindi.")); return; }
      kirVaYukla().catch((e) => holat(xatoMatni(e)));
    });
    el("m-chiq").addEventListener("click", chiq);
    el("m-kod").addEventListener("change", () => kodniQabulQil().catch((e) => holat(xatoMatni(e))));
    el("m-soz").addEventListener("input", natija);
    el("m-qoy").addEventListener("click", () => { holat(_("Havola qo‘yilmoqda…")); bajar(havolaQoy); });
    el("m-tahrir").addEventListener("click", () => bajar(tahrirla));
    el("m-bekor").addEventListener("click", () => { savatniBoshat(); holat(""); });
    el("m-royxat").addEventListener("click", () => { holat(_("Yangilanmoqda…")); bajar(() => royxatQoy(false)); });
    el("m-boshidan").addEventListener("click", () => { holat(_("Yangilanmoqda…")); bajar(() => royxatQoy(true)); });
    el("m-stil").addEventListener("change", () => bajar(stilAlmashtir));
  });
})();
