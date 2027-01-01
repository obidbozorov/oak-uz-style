/* global Office, Word, OakOyna, OakQoidalar, OakManbalar */
// Mendeley kutubxonasi, matndagi havolalar va adabiyotlar ro'yxati
(function () {
  "use strict";
  const { el, yangi, holat, bajar } = OakOyna, M = OakManbalar, Q = OakQoidalar;
  const HAVOLA = "oak-manba-", ROYXAT = "oak-royxat", SOZLAMA = "oakAdabiyotlar";
  const STILLAR = [["OAKUZ-koptilli.csl", "Har bir manba o‘z tilida (B. / С. / P.)"], ["OAKUZ.csl", "Hammasi o‘zbekcha (B.)"],
    ["OAKUZ-alifbo.csl", "Alifbo tartibida"], ["OAKUZ-kirill.csl", "Kirill (Б.)"]];

  /** Hujjat ichida saqlanadi: manbalar, har bir havolaning tarkibi va tanlangan stil. */
  let ombor = { manbalar: {}, havolalar: {}, stil: STILLAR[0][0] };
  let kutubxona = [], tanlangan = [], ism = "";

  const omborniOqi = () => {
    const x = Office.context.document.settings.get(SOZLAMA);
    if (x) ombor = Object.assign(ombor, JSON.parse(x));
  };
  const omborniYoz = () => new Promise((/** @type {(x?: any) => void} */ ok, xato) => {
    Office.context.document.settings.set(SOZLAMA, JSON.stringify(ombor));
    Office.context.document.settings.saveAsync((r) =>
      (r.status === Office.AsyncResultStatus.Succeeded ? ok() : xato(r.error)));
  });

  // ---------- Kirish ----------
  const kalit = {
    ol() {
      try { const k = JSON.parse(sessionStorage.getItem("mendeley") || "null"); return k && k.tugash > Date.now() ? k.token : null; } catch (e) { return this.x || null; }
    },
    qoy(token, muddat) {
      this.x = token;
      try { sessionStorage.setItem("mendeley", JSON.stringify({ token, tugash: Date.now() + (muddat - 60) * 1000 })); } catch (e) { /* xotirada qoladi */ }
    },
    ochir() { this.x = null; try { sessionStorage.removeItem("mendeley"); } catch (e) { /* */ } },
  };

  function kir() {
    const state = [...crypto.getRandomValues(new Uint8Array(12))].map((b) => b.toString(16).padStart(2, "0")).join("");
    return new Promise((/** @type {(x?: any) => void} */ ok, xato) => {
      const url = new URL("mendeley.html?kir=" + state, location.href).href;
      Office.context.ui.displayDialogAsync(url, { height: 70, width: 40 }, (r) => {
        if (r.status !== Office.AsyncResultStatus.Succeeded) { xato(new Error("kirish oynasi ochilmadi: " + r.error.message)); return; }
        const oyna = r.value;
        oyna.addEventHandler(Office.EventType.DialogMessageReceived, (/** @type {any} */ a) => {
          oyna.close();
          let m;
          try { m = JSON.parse(a.message); } catch (e) { m = {}; }
          if (!m.token || m.state !== state) { xato(new Error("kirish javobi mos kelmadi, qaytadan urinib ko‘ring")); return; }
          kalit.qoy(m.token, m.muddat);
          ok();
        });
        oyna.addEventHandler(Office.EventType.DialogEventReceived, () => xato(new Error("kirish oynasi yopildi")));
      });
    });
  }

  /** Kim kirgani faqat ko'rsatish uchun: olinmasa ham kutubxona yuklanaveradi. */
  async function hisobniOl() {
    ism = "";
    const token = kalit.ol();
    try {
      const r = await fetch("https://api.mendeley.com/profiles/me", {
        headers: { Authorization: "Bearer " + token, Accept: "application/vnd.mendeley-profiles.1+json" },
      });
      const p = r.ok ? await r.json() : {};
      if (kalit.ol() === token) ism = p.display_name || [p.first_name, p.last_name].filter(Boolean).join(" ");
    } catch (e) { /* ismsiz ham ishlaydi */ }
    korinish();
  }

  function chiq() {
    kalit.ochir();
    kutubxona = []; tanlangan = []; ism = "";
    el("m-soz").value = "";
    el("m-natija").replaceChildren();
    savat();
    korinish();
    holat("Hisobdan chiqdingiz. Hujjatdagi havolalar o‘z joyida qoladi.\nBoshqa hisobga o‘tish uchun mendeley.com saytidan ham chiqing, aks holda u eski hisobni eslab qolishi mumkin.");
  }

  async function kutubxonaniYukla() {
    const token = kalit.ol();
    hisobniOl();
    const hammasi = new Map();
    const LIMIT = 500;
    let marker = "";
    for (;;) {
      const u = new URLSearchParams({ view: "all", limit: String(LIMIT), order: "asc" });
      if (marker) u.set("marker", marker);
      const r = await fetch("https://api.mendeley.com/documents?" + u, {
        headers: { Authorization: "Bearer " + token, Accept: "application/vnd.mendeley-document.1+json" },
      });
      if (r.status === 401) { kalit.ochir(); korinish(); throw new Error("Mendeley ruxsati tugagan, qaytadan kiring"); }
      if (!r.ok) throw new Error(`Mendeley javobi: ${r.status}`);
      const a = await r.json();
      if (kalit.ol() !== token) return; // yuklash paytida hisobdan chiqilgan
      const oldin = hammasi.size;
      a.forEach((d) => hammasi.set(d.id, M.cslga(d)));
      holat(`Mendeley: ${hammasi.size} ta manba yuklandi…`);
      // Keyingi bet havolasi (Link) brauzerga ko'rinmaydi, shuning uchun oxirgi yozuvdan davom etamiz
      if (a.length < LIMIT || hammasi.size === oldin) break;
      marker = a[a.length - 1].id;
    }
    kutubxona = [...hammasi.values()].sort((a, b) => a.title.localeCompare(b.title));
    holat(`Mendeley: ${kutubxona.length} ta manba.`);
    natija();
  }

  // ---------- Oyna ----------
  const qisqa = (c) => {
    const m = (c.author || c.editor || [])[0];
    return [m ? m.family || m.literal : "", c.issued ? c.issued["date-parts"][0][0] : ""].filter(Boolean).join(", ");
  };
  function korinish() {
    const b = Boolean(kalit.ol());
    el("m-kir").textContent = b ? "Kutubxonani yangilash" : "Mendeley’ga kirish";
    el("m-tushuntir").hidden = b;
    el("m-hisob").hidden = !b;
    el("m-ism").textContent = ism ? "Hisob: " + ism : "Mendeley’ga kirilgan";
    el("m-qidiruv").hidden = !kutubxona.length;
  }
  function natija() {
    korinish();
    const r = M.qidir(kutubxona, el("m-soz").value);
    el("m-natija").replaceChildren(...r.slice(0, 30).map((c) => {
      const b = yangi("button", "manba"), ichi = yangi("span", "", c.title);
      b.append(ichi, yangi("span", "izoh", qisqa(c)));
      b.addEventListener("click", () => {
        if (!tanlangan.some((x) => x.id === c.id)) tanlangan.push({ id: c.id, c, bet: "" });
        savat();
      });
      const li = yangi("li"); li.append(b); return li;
    }));
    el("m-soni").textContent = r.length > 30 ? `${r.length} tadan 30 tasi ko‘rsatildi, qidiruvni aniqlashtiring.` : r.length ? "" : "Hech narsa topilmadi.";
  }
  function savat() {
    el("m-savat").replaceChildren(...tanlangan.map((x) => {
      const q = yangi("li", "tanlangan");
      q.append(yangi("div", "", `${x.c.title} (${qisqa(x.c)})`));
      const bet = document.createElement("input");
      bet.type = "text"; bet.placeholder = "Bet: 25-26"; bet.value = x.bet; bet.setAttribute("aria-label", "Bet");
      bet.addEventListener("input", () => { x.bet = bet.value; });
      const til = document.createElement("select");
      til.setAttribute("aria-label", "Manba tili");
      [["uz", "O‘zbekcha"], ["ru", "Ruscha"], ["en-GB", "Inglizcha"]].forEach(([v, n]) => til.append(new Option(n, v, false, x.c.language === v)));
      til.addEventListener("change", () => { x.c.language = til.value; });
      const och = yangi("button", "", "✕");
      och.setAttribute("aria-label", "Olib tashlash");
      och.addEventListener("click", () => { tanlangan = tanlangan.filter((y) => y !== x); savat(); });
      const qator = yangi("div", "uch"); qator.append(bet, til, och);
      q.append(qator);
      return q;
    }));
    el("m-qoy").hidden = !tanlangan.length;
  }

  // ---------- Hujjat ----------
  let resurs = null;
  const yuklangan = {};
  const matnOl = async (u) => {
    const r = await fetch(u);
    if (!r.ok) throw new Error(`${u} yuklanmadi (${r.status})`);
    return r.text();
  };
  async function dvigatel() {
    if (!resurs) {
      resurs = (async () => {
        const lokal = {};
        await Promise.all(["en-US", "en-GB", "ru-RU"].map(async (l) => { lokal[l] = await matnOl(`vendor/locales-${l}.xml`); }));
        const w = /** @type {any} */ (window);
        w.module = { exports: {} }; // citeproc.js CommonJS ko'rinishida, o'zgartirilmagan
        await new Promise((ok, xato) => {
          const s = document.createElement("script");
          s.src = "vendor/citeproc.js"; s.onload = ok; s.onerror = () => xato(new Error("citeproc.js yuklanmadi"));
          document.head.append(s);
        });
        const CSL = w.module.exports;
        delete w.module;
        return { CSL, lokal };
      })();
      resurs.catch(() => { resurs = null; });
    }
    const r = await resurs, nom = ombor.stil;
    if (!yuklangan[nom]) yuklangan[nom] = await matnOl("../" + nom);
    return { CSL: r.CSL, manba: { stil: yuklangan[nom], lokal: r.lokal } };
  }

  const yangiId = () => Math.random().toString(36).slice(2, 12);

  async function havolaQoy() {
    await dvigatel(); // yuklanmasa, hujjatga tegmaymiz
    const id = yangiId();
    await Word.run(async (context) => {
      const tanlov = context.document.getSelection(), ota = tanlov.parentContentControlOrNullObject;
      ota.load("tag");
      await context.sync();
      const teg = ota.isNullObject ? "" : String(ota.tag);
      if (teg === ROYXAT) throw new Error("kursor adabiyotlar ro‘yxati ichida, uni matnga qo‘ying");
      tanlangan.forEach((x) => { ombor.manbalar[x.id] = x.c; });
      ombor.havolalar[id] = tanlangan.map((x) => ({ id: x.id, bet: M.bet(x.bet) }));
      await omborniYoz();
      let c = ota;
      if (!teg.startsWith(HAVOLA)) {
        c = tanlov.getRange("End").insertText("[…]", "End").insertContentControl();
        c.title = "OAK havolasi";
        c.appearance = "Hidden";
      }
      c.tag = HAVOLA + id; // kursor eski havola ichida bo'lsa, o'sha almashtiriladi
      await context.sync();
      const xabar = await yangila(context);
      c.getRange("After").select();
      await context.sync();
      tanlangan = [];
      savat();
      holat(xabar);
    });
  }

  /** @param {Word.RequestContext} context */
  async function yangila(context) {
    const k = context.document.body.contentControls;
    k.load("items/tag,items/text");
    await context.sync();
    const hav = k.items.filter((c) => String(c.tag).startsWith(HAVOLA));
    const malum = hav.filter((c) => ombor.havolalar[c.tag.slice(HAVOLA.length)]);
    const { CSL, manba } = await dvigatel();
    const r = M.tuz(CSL, manba, ombor.manbalar, malum.map((c) => ombor.havolalar[c.tag.slice(HAVOLA.length)]));
    malum.forEach((c, i) => { if (c.text !== r.havolalar[i]) c.insertText(r.havolalar[i], "Replace"); });
    const royxat = k.items.find((c) => c.tag === ROYXAT);
    if (royxat) await royxatniYoz(context, royxat, r.royxat);
    await context.sync();
    const begona = hav.length - malum.length;
    return [`${malum.length} ta havola, ${r.royxat.length} ta manba.` + (royxat ? "" : " Ro‘yxat hali qo‘yilmagan."),
      begona ? `${begona} ta havolaning ma’lumoti bu hujjatda yo‘q (boshqa fayldan ko‘chirilgan), ularni qaytadan qo‘ying.` : "",
      k.items.some((c) => /^MENDELEY_CITATION/.test(c.tag)) ? "Diqqat: hujjatda Mendeley Cite havolalari ham bor. Ikkalasi alohida raqamlaydi, bittasini tanlang." : ""]
      .filter(Boolean).join("\n");
  }

  async function royxatniYoz(context, c, qatorlar) {
    const matn = qatorlar.join("\n") || "[Adabiyotlar ro‘yxati bo‘sh]";
    if (c.text.replace(/[\r\v\n]+/g, "\n").trim() === matn) return;
    c.insertText(matn, "Replace");
    const p = c.paragraphs;
    p.load("items");
    await context.sync();
    p.items.forEach((x) => {
      x.alignment = "Justified"; x.firstLineIndent = 0; x.leftIndent = 0; x.lineSpacing = Q.ME_YOR.qator;
      x.font.name = Q.ME_YOR.shrift; x.font.size = Q.ME_YOR.olcham; x.font.bold = false;
    });
  }

  async function royxatQoy() {
    await Word.run(async (context) => {
      const k = context.document.body.contentControls, toplam = context.document.body.paragraphs;
      k.load("items/tag");
      toplam.load("items/text,items/styleBuiltIn,items/alignment,items/tableNestingLevel");
      await context.sync();
      if (!k.items.some((c) => c.tag === ROYXAT)) {
        const a = toplam.items.map((p) => ({ text: p.text, builtIn: p.styleBuiltIn, align: p.alignment, table: p.tableNestingLevel > 0 }));
        const s = Q.tuzilma(a).qismlar.filter((x) => x.tur === "adabiyotlar").pop();
        if (!s) { holat("“FOYDALANILGAN ADABIYOTLAR RO‘YXATI” sarlavhasi topilmadi. Avval uni yozing."); return; }
        const keyingi = toplam.items[s.joy + 1];
        const joy = keyingi && /^\[Ro‘yxatni Mendeley/.test(keyingi.text) ? keyingi : toplam.items[s.joy].insertParagraph("", "After");
        joy.styleBuiltIn = Word.BuiltInStyleName.normal;
        const c = joy.insertContentControl();
        c.tag = ROYXAT;
        c.title = "Adabiyotlar ro‘yxati";
        await context.sync();
      }
      holat(await yangila(context));
    });
  }

  OakOyna.tayyor(() => {
    omborniOqi();
    STILLAR.forEach(([v, n]) => el("m-stil").append(new Option(n, v, false, v === ombor.stil)));
    korinish();
    savat();
    el("m-kir").addEventListener("click", () => { holat("Mendeley…"); bajar(async () => {
      if (!kalit.ol()) await kir();
      await kutubxonaniYukla();
    }); });
    el("m-chiq").addEventListener("click", chiq);
    el("m-kod").addEventListener("change", () => bajar(async () => {
      const t = el("m-kod").value.trim();
      el("m-kod").value = "";
      if (!t) return;
      kalit.qoy(t, 3600);
      await kutubxonaniYukla();
    }));
    el("m-soz").addEventListener("input", natija);
    el("m-qoy").addEventListener("click", () => { holat("Havola qo‘yilmoqda…"); bajar(havolaQoy); });
    el("m-royxat").addEventListener("click", () => { holat("Yangilanmoqda…"); bajar(royxatQoy); });
    el("m-stil").addEventListener("change", () => bajar(async () => {
      ombor.stil = el("m-stil").value;
      await omborniYoz();
      await Word.run(async (c) => { holat(await yangila(c)); });
    }));
  });
})();
