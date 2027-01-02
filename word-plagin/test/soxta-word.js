/*
 * Sun'iy Word: hujjat.js va plagin oynasini Word'siz sinash uchun.
 *
 * Microsoft'ning haqiqiy Word kutubxonasi yuborgan so'rovlarni xotiradagi oddiy hujjatda bajaradi. Boshqa plaginlarda
 * uchragan g'alatiliklarni ham ko'rsata oladi: tartibsiz to'plam, Track Changes, uzilish, yopishqoq kursor, Ctrl+Z.
 * Bu Word'ning o'zi emas: sinovlar o'tgani haqiqiy Word'da sinash kerakligini bekor qilmaydi.
 *
 * Hujjat tugunlar zanjiri: "ch" harf, "p" abzas oxiri, "<" va ">" content control chegarasi, "T<" va "T>" jadval
 * chegarasi, "m" joy belgisi (Range uchi). Katta harfli nomlar (InsertText, Tag) Word so'rovidagi nomlar.
 */
(function (root) {
  "use strict";
  const BOSH_MATN = "Click or tap here to enter text.";
  const SHRIFT = { Name: "Calibri", Size: 11, Bold: false, Italic: false, Color: "#000000", Underline: "None" };
  const ABZAS = { StyleBuiltIn: "Normal", Alignment: "Left", FirstLineIndent: 0, LeftIndent: 0, RightIndent: 0,
    SpaceBefore: 0, SpaceAfter: 8, LineSpacing: 12.95, list: null };
  const ODATDA = {
    api: 1.6, desktop: 0, // WordApi va WordApiDesktop to'plami
    web: false, // veb-versiya: bo'shagan belgi matni "", kompyuterda "Click or tap here…"
    tartibsiz: false, // content control'lar hujjatdagi tartibda kelmaydi
    kuzatuv: "Off", // Track Changes
    kursorYopishadi: false, // belgi ortiga qo'yilgan kursor uning ichida qoladi
    ooxmlBosh: false, // insertOoxml oxiriga bo'sh abzas qo'shadi
    formulaYoq: false, // insertOoxml tenglamani yo'qotadi
    htmlXato: false, htmlBuzadi: false, htmlUslub: false, // insertHtml: yiqiladi, matnni buzadi, CSS ni qo'llaydi
    satr: "\r", // abzas oxiri qaysi belgi bilan keladi
    savedYoq: false, // Document.saved yo'q
    tarix: false, // Ctrl+Z uchun har bir so'rovdan oldingi holat saqlansin
    xato: null, // (amal nomi) => true bo'lsa, shu amal yiqiladi
  };
  const YANGI_API = { "Document.ChangeTrackingMode": 1.4, "ContentControl.GetReviewedText": 1.4 }; // 1.3 dan yangilari
  // So'rovdagi raqamlar: OfficeExtension.ActionType va ObjectPathType
  const AMAL = { och: 1, oqi: 2, usul: 3, yoz: 4, iz: 5 };
  const YOL = { hujjat: 1, yangi: 2, usul: 3, xossa: 4, ref: 6, yoq: 7 };

  class XatoWord extends Error {
    constructor(kod, matn) { super(matn || kod); this.kod = kod; }
  }
  const nusxa = (x) => Object.assign({}, x);
  const katta = (k) => k[0].toUpperCase() + k.slice(1);
  let oxirgiId = 1000; // hujjatlar orasida ham takrorlanmaydi

  function yarat(xulq) {
    const C = Object.assign({}, ODATDA, xulq);
    const S = { sync: 0, amal: 0, saqlangan: 0 }; // nechta so'rov, amal va saqlash bo'ldi
    const qissalar = { body: null, izoh: null }; // asosiy matn va satr osti izohi
    let tanlov = null, kuzatuv = C.kuzatuv, saqlandi = true, ozgardi = false, tarix = [];
    const ozgar = () => { ozgardi = true; saqlandi = false; };

    // ---------- Tugunlar zanjiri ----------
    function yangiQissa() {
      const bosh = { t: "bosh", i: 0 }, oxir = { t: "oxir", i: 1e9, prev: bosh };
      bosh.next = oxir;
      return { bosh, oxir };
    }
    /** n ni a dan keyin ulaydi. i: ikki joyni taqqoslash uchun tartib raqami. */
    function keyin(a, n) {
      n.prev = a; n.next = a.next; a.next.prev = n; a.next = n;
      n.i = Math.min(a.i + 1, (a.i + n.next.i) / 2);
      if (n.i <= a.i || n.i >= n.next.i) raqamla(n);
      return n;
    }
    function raqamla(n) {
      while (n.prev) n = n.prev;
      for (let i = n.i; n; n = n.next) n.i = n.next ? i++ : Math.max(n.i, i * 2);
    }
    const uz = (n) => { n.prev.next = n.next; n.next.prev = n.prev; n.uzilgan = true; };
    /** a va b orasidagi tugunlar. Aylanayotganda tugunni o'chirsa ham bo'ladi. */
    function* oraliq(a, b) {
      for (let n = a.next, k; n && n !== b; n = k) { k = n.next; yield n; }
    }
    const turdagi = (a, b, ...t) => [...oraliq(a, b)].filter((n) => t.includes(n.t));
    const matnlar = (a, b) => turdagi(a, b, "ch", "p");
    const matnOl = (a, b) => matnlar(a, b).map((n) => (n.t === "p" ? C.satr : n.c)).join("");
    const bloki = (n) => (n.t === "<" || n.t === ">") && n.cc.blok;
    function abzasBoshi(p) {
      let n = p.prev;
      while (!["bosh", "p", "T<", "T>"].includes(n.t) && !bloki(n)) n = n.prev;
      return n;
    }
    function abzasOxiri(n) { while (n && n.t !== "p") n = n.next; return n; }
    /** Shu joyda yozilsa, matn qaysi shriftda bo'ladi? */
    function shrifti(n) {
      for (let x = n; x && x.t !== "p" && x.t !== "bosh"; x = x.prev) if (x.t === "ch") return x.f;
      const p = abzasOxiri(n);
      return (p && p.f) || SHRIFT;
    }
    /** a tugunidan keyin yozadi, oxirgi yozilgan tugunni qaytaradi. */
    function matnQoy(a, matn, f, pr) {
      for (const c of matn) {
        if (c === "\n") { const p = abzasOxiri(a); a = keyin(a, { t: "p", pr: nusxa(pr || (p ? p.pr : ABZAS)), f: nusxa(f) }); }
        else a = keyin(a, { t: "ch", c, f: nusxa(f), ins: kuzatuv !== "Off" });
      }
      ozgar();
      return a;
    }
    /** a va b orasini o'chiradi. Track Changes yoqilgan bo'lsa, matn faqat "o'chirilgan" deb belgilanadi. */
    function ochir(a, b) {
      const qoladi = kuzatuv !== "Off";
      for (const n of matnlar(a, b)) { if (qoladi && n.t === "ch" && !n.ins) n.del = true; else uz(n); }
      if (!qoladi) turdagi(a, b, "<").forEach((n) => { if (turdagi(n, b, ">").includes(n.cc.gt)) { uz(n.cc.gt); uz(n); } });
      ozgar();
    }

    // ---------- Word obyektlari ----------
    const joy = (a, b) => { const s = keyin(a, { t: "m" }); return new Joy(s, keyin(b === a ? s : b, { t: "m" })); }; // a dan keyin … b dan keyin
    const tartibi = (a) => (C.tartibsiz ? a.slice().sort((x, y) => (x.Id * 7919) % 1009 - (y.Id * 7919) % 1009) : a);
    const belgilari = (a, b) => tartibi(turdagi(a, b, "<").map((n) => n.cc));
    /** a … b ni o'rab turgan eng yaqin content control. */
    function otasi(a, b) {
      for (let n = a; n; n = n.prev) {
        if (n.t === "<") for (let x = b; x; x = x.next) if (x === n.cc.gt) return n.cc;
      }
      return null;
    }
    function tanla(a, b) {
      const e = keyin(b, { t: "m" }), s = keyin(a, { t: "m" });
      if (tanlov) { uz(tanlov.s); uz(tanlov.e); } // a yoki b eski belgining o'zi bo'lishi mumkin
      tanlov = new Joy(s, e);
    }

    /** Range, ContentControl va Paragraph uchun umumiy amallar. */
    class Asos {
      get Text() { return matnOl(...this.uchlari()); }
      get Font() { return new Shrift(this); }
      get ContentControls() { const [a, b] = this.uchlari(); return new Toplam(belgilari(a, b)); }
      get ParentContentControlOrNullObject() { return otasi(...this.uchlari()); }
      Search(matn, q) {
        if (matn.length > 255) throw new XatoWord("SearchStringInvalidOrTooLong");
        const x = (s) => (q && q.MatchCase ? s : s.toLowerCase()), k = x(matn), r = [], [a, b] = this.uchlari();
        let satr = [];
        const qidir = () => {
          const t = x(satr.map((n) => n.c).join(""));
          for (let i = t.indexOf(k); i >= 0; i = t.indexOf(k, i + k.length)) r.push(joy(satr[i].prev, satr[i + k.length - 1]));
          satr = [];
        };
        for (const n of matnlar(a, b)) { if (n.t === "p") qidir(); else satr.push(n); }
        qidir();
        return new Toplam(r);
      }
    }

    class Joy extends Asos { // Range
      constructor(s, e) { super(); this.s = s; this.e = e; }
      uchlari() { return [this.s, this.e]; }
      GetRange(qayer) {
        const { s, e } = this;
        return { Whole: () => joy(s, e.prev), Content: () => joy(s, e.prev), Start: () => joy(s, s), End: () => joy(e.prev, e.prev),
          Before: () => joy(s.prev, s.prev), After: () => joy(e, e) }[qayer || "Whole"]();
      }
      InsertText(matn, qayer) {
        if (qayer === "Replace") { ochir(this.s, this.e); const a = this.e.prev; return joy(a, matnQoy(a, matn, SHRIFT)); }
        const a = { Start: this.s, End: this.e.prev, Before: this.s.prev, After: this.e }[qayer];
        return joy(a, matnQoy(a, matn, shrifti(qayer === "Start" ? this.s : this.e.prev)));
      }
      InsertContentControl() {
        const c = new Belgi(false);
        keyin(this.s, c.lt); keyin(this.e.prev, c.gt); ozgar();
        return c;
      }
      get Paragraphs() { return new Toplam([...new Set([this.s, ...matnlar(this.s, this.e)].map(abzasOxiri))].map((p) => new Abzas(p))); }
      get Tables() { return new Toplam(turdagi(this.s, this.e, "T<").map((n) => n.jadval)); }
      get ParentTableOrNullObject() {
        for (let n = this.s, ichki = 0; n; n = n.prev) {
          if (n.t === "T>") ichki += 1;
          if (n.t === "T<" && !ichki--) { for (let x = this.e; x; x = x.next) if (x === n.jadval.gt) return n.jadval; return null; }
        }
        return null;
      }
      CompareLocationWith(b) {
        const a = this, [x1, x2, y1, y2] = [a.s.i, a.e.i, b.s.i, b.e.i];
        const yonma = (n, m) => !turdagi(n, m, "ch", "p", "T<", "T>").length;
        if (x2 <= y1) return yonma(a.e, b.s) ? "AdjacentBefore" : "Before";
        if (y2 <= x1) return yonma(b.e, a.s) ? "AdjacentAfter" : "After";
        if (x1 >= y1 && x2 <= y2) return "Inside";
        if (x1 <= y1 && x2 >= y2) return "Contains";
        return x1 < y1 ? "OverlapsBefore" : "OverlapsAfter";
      }
      GetOoxml() { return ooxmlOl(this.s, this.e); }
      InsertOoxml(xml, qayer) { if (qayer !== "Start") throw new XatoWord("NotImplemented"); return ooxmlQoy(xml, this.s.prev); }
      ExpandTo(b) { const a = this; return joy((a.s.i < b.s.i ? a : b).s, (a.e.i > b.e.i ? a : b).e.prev); }
      Delete() { ochir(this.s, this.e); }
      Select() {
        const a = this.ortida && C.kursorYopishadi ? this.ortida.gt.prev : null;
        tanla(a || this.s, a || (this.e === this.s ? this.s : this.e.prev));
      }
    }

    class Belgi extends Asos { // ContentControl. blok: butun abzaslarni o'raydi
      constructor(blok) {
        super();
        Object.assign(this, { blok, Id: ++oxirgiId, Title: "", Appearance: "BoundingBox", teg: "" });
        this.lt = { t: "<", cc: this };
        this.gt = { t: ">", cc: this };
      }
      uchlari() { return [this.lt, this.gt]; }
      get Tag() { return this.teg; }
      set Tag(x) { this.teg = x; ozgar(); }
      get ParentContentControlOrNullObject() { return otasi(this.lt.prev, this.gt.next); }
      get Text() {
        if (!this.blok && !matnlar(this.lt, this.gt).length) return C.web ? "" : BOSH_MATN;
        const t = matnOl(this.lt, this.gt);
        return this.blok && t.endsWith(C.satr) ? t.slice(0, -1) : t;
      }
      GetReviewedText(v) {
        return matnlar(this.lt, this.gt).filter((n) => (v === "Current" ? !n.del : !n.ins)).map((n) => (n.t === "p" ? C.satr : n.c)).join("");
      }
      GetRange(qayer) {
        const { lt, gt } = this;
        return { Whole: () => joy(lt.prev, gt), Content: () => joy(lt, gt.prev), Start: () => joy(lt, lt), End: () => joy(gt.prev, gt.prev),
          Before: () => joy(lt.prev, lt.prev), After: () => Object.assign(joy(gt, gt), { ortida: this }) }[qayer || "Whole"]();
      }
      get Paragraphs() { return new Toplam((this.blok ? turdagi(this.lt, this.gt, "p") : [abzasOxiri(this.gt)]).map((p) => new Abzas(p))); }
      InsertText(matn, qayer) {
        if (qayer !== "Replace") { const a = qayer === "Start" ? this.lt : this.gt.prev; return joy(a, matnQoy(a, matn, shrifti(this.gt.prev))); }
        if (!this.blok) { ochir(this.lt, this.gt); const a = this.gt.prev; return joy(a, matnQoy(a, matn, SHRIFT)); }
        const p = turdagi(this.lt, this.gt, "p").pop(); // oxirgi abzas belgisi qoladi
        for (const n of oraliq(this.lt, this.gt)) if (n !== p && n.t !== "m") uz(n);
        const a = p.prev;
        return joy(a, matnQoy(a, matn, SHRIFT, p.pr));
      }
      InsertHtml(html, qayer) {
        if (qayer !== "Replace") throw new XatoWord("NotImplemented");
        if (C.htmlXato) throw new XatoWord("GeneralException");
        const q = [...html.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/g)].map((m) => m[1].replace(/<[^>]+>/g, "")
          .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&"));
        const pr = Object.assign({}, ABZAS, C.htmlUslub ? { Alignment: "Justified", SpaceAfter: 0, LineSpacing: 18 } : { StyleBuiltIn: "Other", SpaceBefore: 5, SpaceAfter: 5 });
        const f = Object.assign({}, SHRIFT, C.htmlUslub ? { Name: "Times New Roman", Size: 12 } : { Name: "Times", Color: "#111111" });
        for (const n of oraliq(this.lt, this.gt)) if (n.t !== "m") uz(n);
        const a = this.gt.prev, abzas = (x) => keyin(x, { t: "p", pr: nusxa(pr), f: SHRIFT });
        let x = a;
        q.forEach((t, i) => {
          x = matnQoy(x, C.htmlBuzadi ? t + " " : t, f);
          if (!C.htmlBuzadi || i === q.length - 1) x = abzas(x);
        });
        if (!C.htmlUslub) x = abzas(x); // Word oxiriga bo'sh abzas qo'shib qo'yadi
        ozgar();
        return joy(a, x);
      }
      Delete(matnQolsin) {
        if (!matnQolsin) { const k = kuzatuv; kuzatuv = "Off"; ochir(this.lt, this.gt); kuzatuv = k; }
        uz(this.lt); uz(this.gt); ozgar();
      }
    }

    class Abzas extends Asos { // Paragraph
      constructor(p) { super(); this.p = p; }
      uchlari() { return [abzasBoshi(this.p), this.p]; }
      GetRange(qayer) {
        const s = abzasBoshi(this.p), p = this.p;
        return { Whole: () => joy(s, p), Content: () => joy(s, p.prev), Start: () => joy(s, s), End: () => joy(p.prev, p.prev), After: () => joy(p, p) }[qayer || "Whole"]();
      }
      get TableNestingLevel() { let d = 0; for (let n = this.p; n; n = n.prev) d += { "T<": 1, "T>": -1 }[n.t] || 0; return d; }
      GetNextOrNullObject() { const n = abzasOxiri(this.p.next); return n ? new Abzas(n) : null; }
      GetOoxml() { return ooxmlOl(abzasBoshi(this.p), this.p); }
      Clear() { for (const n of oraliq(abzasBoshi(this.p), this.p)) if (n.t !== "m") uz(n); ozgar(); }
      get ParentTableOrNullObject() { return this.GetRange("Whole").ParentTableOrNullObject; }
      GetPreviousOrNullObject() { let n = abzasBoshi(this.p); while (n && n.t !== "p") n = n.prev; return n ? new Abzas(n) : null; }
      get IsListItem() { return Boolean(this.p.pr.list); }
      get ListItemOrNullObject() { return this.p.pr.list ? { ListString: this.p.pr.list } : null; }
      DetachFromList() { if (!this.p.pr.list) throw new XatoWord("InvalidArgument"); this.p.pr.list = null; ozgar(); }
      InsertText(t, qayer) { return this.GetRange("Content").InsertText(t, qayer); }
      InsertParagraph(t, qayer) { // yangi abzas shu abzasning ko'rinishini oladi
        const pr = nusxa(this.p.pr), f = nusxa(shrifti(this.p.prev));
        const p = keyin(matnQoy(qayer === "After" ? this.p : abzasBoshi(this.p), t, f, pr), { t: "p", pr, f });
        return new Abzas(p);
      }
      InsertContentControl() {
        const c = new Belgi(true);
        keyin(abzasBoshi(this.p), c.lt); keyin(this.p, c.gt); ozgar();
        return c;
      }
      Delete() {
        if (!abzasOxiri(this.p.next)) throw new XatoWord("GeneralException"); // hujjatning oxirgi abzasi o'chmaydi
        for (const n of oraliq(abzasBoshi(this.p), this.p)) if (n.t !== "m") uz(n);
        uz(this.p); ozgar();
      }
      Select() { const r = this.GetRange("Content"); tanla(r.s, r.e.prev); }
    }
    Object.keys(ABZAS).filter((k) => k !== "list").forEach((k) => Object.defineProperty(Abzas.prototype, k, {
      get() { return this.p.pr[k]; }, set(v) { this.p.pr[k] = v; ozgar(); },
    }));

    class Jadval { // Table
      constructor() { this.lt = { t: "T<", jadval: this }; this.gt = { t: "T>", jadval: this }; this.RowCount = 1; }
      GetRange() { return joy(this.lt.prev, this.gt); }
      Delete() { for (const n of oraliq(this.lt.prev, this.gt)) if (n.t !== "m") uz(n); ozgar(); }
      InsertParagraph(t, qayer) {
        return new Abzas(keyin(matnQoy(qayer === "Before" ? this.lt.prev : this.gt, t, SHRIFT, ABZAS), { t: "p", pr: nusxa(ABZAS), f: SHRIFT }));
      }
    }

    class Shrift { // Font
      constructor(ega) { this.ega = ega; }
      tugunlar() {
        const r = turdagi(...this.ega.uchlari(), "ch");
        return r.length || !(this.ega instanceof Abzas) ? r : [this.ega.p];
      }
    }
    const ARALASH = { Name: "", Underline: "Mixed" }; // bo'lakda har xil bo'lsa Word'ning javobi, qolganlariga null
    Object.keys(SHRIFT).forEach((k) => Object.defineProperty(Shrift.prototype, k, {
      get() {
        const v = [...new Set(this.tugunlar().map((n) => n.f[k]))];
        return v.length === 1 ? v[0] : k in ARALASH ? ARALASH[k] : null;
      },
      set(v) {
        const t = this.ega instanceof Abzas ? [...this.tugunlar(), this.ega.p] : this.tugunlar();
        t.forEach((n) => { n.f = Object.assign({}, n.f, { [k]: v }); });
        ozgar();
      },
    }));

    class Toplam { // har qanday Collection
      constructor(a) { this.a = a; }
      GetFirstOrNullObject() { return this.a[0] || null; }
      GetFirst() { if (!this.a.length) throw new XatoWord("ItemNotFound"); return this.a[0]; }
      GetLast() { if (!this.a.length) throw new XatoWord("ItemNotFound"); return this.a[this.a.length - 1]; }
      GetByTag(t) { return new Toplam(this.a.filter((x) => x.Tag === t)); }
      GetByIdOrNullObject(id) { return this.a.find((x) => x.Id === id) || null; }
    }

    /** getOoxml: a va b orasidagi matn. Cambria Math harflari tenglama bo'ladi. C.formulaYoq: Word formulani yo'qotadi */
    function ooxmlOl(a, b) {
      const q = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
      let t = "", m = "", o = "";
      const yop = () => { if (o) t += `<m:oMathPara><m:oMath><m:r><m:t>${q(o)}</m:t></m:r></m:oMath></m:oMathPara>`; if (m) t += `<w:r><w:t xml:space="preserve">${q(m)}</w:t></w:r>`; m = o = ""; };
      for (const n of oraliq(a, b)) if (n.t === "ch") { const f = n.formula || n.f.Name === "Cambria Math"; if (f ? m : o) yop(); if (f) { if (!C.formulaYoq || !n.formula) o += n.c; } else m += n.c; }
      yop();
      return `<pkg:package><w:document><w:body><w:p w:rsidR="00A1"><w:pPr><w:pStyle w:val="Normal"/><w:ind w:firstLine="720"/><w:rPr><w:b/></w:rPr></w:pPr>${t}</w:p><w:sectPr/></w:body></w:document></pkg:package>`;
    }
    /** insertOoxml: oddiy abzas, matn bo'lagi va satr ichidagi content control. a tugunidan keyin qo'yadi. */
    function ooxmlQoy(xml, a) {
        const xos = (t, n) => (t.match(new RegExp(`<w:${n}\\b[^>]*?w:val="([^"]*)"`)) || [])[1];
        const ochiq = (t) => t.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
        let x = a;
        const jadvallar = [];
        for (const [butuni, p] of xml.matchAll(/<w:tbl>|<\/w:tbl>|<w:p(?:\s[^>]*)?>([\s\S]*?)<\/w:p>/g)) {
          if (butuni === "<w:tbl>") { jadvallar.push(new Jadval()); x = keyin(x, jadvallar[jadvallar.length - 1].lt); continue; }
          if (butuni === "</w:tbl>") { x = keyin(x, jadvallar.pop().gt); continue; }
          let f = SHRIFT, c = null;
          for (const [b] of p.matchAll(/<w:sdt>|<\/w:sdt>|<w:tag [^>]*>|<w:r>[\s\S]*?<\/w:r>|<m:oMath>[\s\S]*?<\/m:oMath>/g)) {
            if (b.startsWith("<m:")) { f = Object.assign({}, SHRIFT, { Name: "Cambria Math" }); for (const h of ochiq(b.replace(/<[^>]+>/g, ""))) x = keyin(x, { t: "ch", c: h, f, formula: true }); continue; }
            if (b === "<w:sdt>") { c = new Belgi(false); x = keyin(x, c.lt); }
            else if (b === "</w:sdt>") x = keyin(x, c.gt);
            else if (b.startsWith("<w:tag")) c.teg = ochiq(xos(b, "tag"));
            else {
              f = Object.assign({}, SHRIFT, { Name: "Times New Roman", Size: xos(b, "sz") / 2, Bold: xos(b, "b") === "1" });
              for (const h of ochiq((b.match(/<w:t [^>]*>([^<]*)/) || ["", b.includes("<w:br") ? "\f" : ""])[1])) x = keyin(x, { t: "ch", c: h, f });
            }
          }
          x = keyin(x, { t: "p", pr: Object.assign({}, ABZAS, { StyleBuiltIn: ((p.match(/<w:pStyle w:val="(\w+)"/) || [])[1] || "Normal"), Betdan: p.includes("<w:pageBreakBefore/>"),
            Alignment: { center: "Centered", both: "Justified", left: "Left", right: "Right" }[xos(p, "jc")], SpaceBefore: +(p.match(/w:before="(\d+)"/) || [0, 0])[1] / 20, SpaceAfter: 0 }), f });
        }
        ozgar();
        if (C.ooxmlBosh) x = keyin(x, { t: "p", pr: nusxa(ABZAS), f: SHRIFT }); // Word oxiriga bo'sh abzas qo'shib qo'yishi mumkin
        return joy(a, x);
    }

    const butun = (q) => [q.bosh, q.oxir];
    const tana = { // Body
      get Paragraphs() { return new Toplam(turdagi(...butun(qissalar.body), "p").map((p) => new Abzas(p))); },
      get ContentControls() { return new Toplam(belgilari(...butun(qissalar.body))); },
      InsertOoxml(xml, qayer) { return ooxmlQoy(xml, qayer === "Start" ? qissalar.body.bosh : qissalar.body.oxir.prev); },
      GetRange(qayer) { const { bosh, oxir } = qissalar.body; return qayer === "Start" ? joy(bosh, bosh) : joy(bosh, oxir.prev); },
    };
    const hujjat = { // Document
      get Body() { return tana; },
      get ContentControls() { return new Toplam(tartibi(Object.values(qissalar).flatMap((q) => belgilari(...butun(q))))); },
      get ChangeTrackingMode() { return kuzatuv; }, set ChangeTrackingMode(x) { kuzatuv = x; },
      get Saved() { if (C.savedYoq) throw new XatoWord("NotImplemented"); return saqlandi; },
      GetSelection() { return new Joy(tanlov.s, tanlov.e); },
      Save() { saqlandi = true; S.saqlangan += 1; },
    };

    // ---------- So'rovlarni bajarish ----------
    const nomi = (o) => (o === hujjat ? "Document" : o === tana ? "Body" : o instanceof Belgi ? "ContentControl" : o.constructor.name);
    const refs = new Map();
    let refSoni = 0;
    const ref = (o) => { if (!o.ref) Object.defineProperty(o, "ref", { value: "r" + ++refSoni }); refs.set(o.ref, o); return o.ref; };
    function talab(o, a) { // bu Word'da shu amal bormi?
      if ((YANGI_API[`${nomi(o)}.${a}`] || 0) > C.api) throw new XatoWord("ApiNotFound", `${nomi(o)}.${a}`);
      if (!(a in o)) throw new XatoWord("NotImplemented", `sun'iy Word bilmaydi: ${nomi(o)}.${a}`);
      if (C.xato && C.xato(a)) throw new XatoWord("GeneralException");
    }
    function tirik(o) { // o'chirilgan obyektga murojaat
      const n = o.s || o.lt || o.p;
      if (n && n.uzilgan) throw new XatoWord("ItemNotFound", "The object has been deleted.");
      return o;
    }
    function oqi(o, xossalar) { // ["tag", "font/size"] -> {Tag: …, Font: {Size: …}}
      const r = { _ReferenceId: ref(o) };
      if (o.Id !== undefined) r.Id = o.Id;
      xossalar.forEach((x) => {
        const [k, ichki] = x.split("/").map(katta);
        talab(o, k);
        if (ichki) r[k] = Object.assign(r[k] || {}, oqi(o[k], [ichki])); else r[k] = o[k] instanceof Shrift ? oqi(o[k], Object.keys(SHRIFT)) : o[k];
      });
      return r;
    }
    function bajar(xabar) {
      const { ObjectPaths, Actions } = xabar.Body, topilgan = new Map(), natija = [], oldin = C.tarix ? holat() : null;
      S.sync += 1;
      ozgardi = false;
      const qiymatlar = (q) => ((q && q.Arguments) || []).map((x, i) => (q.ReferencedObjectPathIds && q.ReferencedObjectPathIds[i] ? top(q.ReferencedObjectPathIds[i]) : x));
      function top(id) {
        if (!topilgan.has(id)) topilgan.set(id, och(ObjectPaths[id]));
        return topilgan.get(id);
      }
      function och(y) {
        if (y.ObjectPathType === YOL.hujjat) return hujjat;
        if (y.ObjectPathType === YOL.yangi) return { yangi: y.Name }; // masalan, SearchOptions
        if (y.ObjectPathType === YOL.yoq) return null;
        if (y.ObjectPathType === YOL.ref) { if (!refs.has(y.Name)) throw new XatoWord("InvalidObjectPath"); return refs.get(y.Name); }
        const ota = top(y.ParentObjectPathId);
        if (ota === null) return null;
        talab(ota, y.Name);
        return y.ObjectPathType === YOL.usul ? tirik(ota)[y.Name](...qiymatlar(y.ArgumentInfo)) : ota[y.Name];
      }
      function amal(a) {
        const o = top(a.ObjectPathId), q = qiymatlar(a.ArgumentInfo);
        S.amal += 1;
        if (a.ActionType === AMAL.och) return o && { _ReferenceId: ref(o), Id: o.Id };
        if (a.ActionType === AMAL.oqi) {
          const x = (a.QueryInfo.Select || []).filter((s) => s !== "items");
          return o instanceof Toplam ? { _ReferenceId: ref(o), _Items: o.a.map((y) => oqi(tirik(y), x)) } : o && oqi(tirik(o), x);
        }
        if (a.ActionType === AMAL.iz || a.Name === "_KeepReference" || a.Name === "_RemoveReference") return null;
        if (o === null) throw new XatoWord("InvalidObjectPath");
        if (o.yangi) { o[a.Name] = q[0]; return null; }
        talab(o, a.Name);
        if (a.ActionType === AMAL.yoz) { tirik(o)[a.Name] = q[0]; return null; }
        const r = tirik(o)[a.Name](...q);
        return r === undefined ? null : r;
      }
      let xato;
      try { Actions.forEach((a) => natija.push({ ActionId: a.Id, Value: amal(a) })); } catch (e) {
        if (!(e instanceof XatoWord)) throw e;
        xato = { Code: e.kod, Message: e.message, Location: "", ActionIndex: natija.length };
      }
      if (oldin && ozgardi) tarix.push(oldin);
      return { HttpStatusCode: 200, ErrorCode: "", ErrorMessage: "", Headers: {}, Body: { Results: natija, Error: xato } };
    }

    // ---------- Hujjatni yasash va ko'rish ----------
    /** Abzaslar: "matn {teg|[1]} davomi", ["matn", {xossalar; blok: teg}] yoki {jadval: ["katak", …]} */
    function qissaYasa(a) {
      const q = yangiQissa();
      let x = q.bosh;
      const harflar = (t, f) => { for (const c of t) x = keyin(x, { t: "ch", c, f }); };
      const abzas = (t, o = {}) => {
        const ol = (asos) => Object.keys(asos).reduce((r, k) => Object.assign(r, { [k]: k in o ? o[k] : asos[k] }), {});
        const pr = ol(ABZAS), f = ol(SHRIFT), blok = o.blok ? Object.assign(new Belgi(true), { teg: o.blok }) : null;
        if (blok) x = keyin(x, blok.lt);
        t.split(/(\{[^{}|]*\|[^{}]*\})/).forEach((b) => {
          const m = b.match(/^\{([^{}|]*)\|([^{}]*)\}$/);
          if (!m) { harflar(b, f); return; }
          const c = Object.assign(new Belgi(false), { teg: m[1] });
          x = keyin(x, c.lt); harflar(m[2], f); x = keyin(x, c.gt);
        });
        x = keyin(x, { t: "p", pr, f });
        if (blok) x = keyin(x, blok.gt);
      };
      a.forEach((e) => {
        if (!e.jadval) { abzas(...[].concat(e)); return; }
        const j = new Jadval();
        x = keyin(x, j.lt); e.jadval.forEach((t) => abzas(t)); x = keyin(x, j.gt);
      });
      return q;
    }
    function yasa(a, izoh) {
      qissalar.body = qissaYasa(a);
      qissalar.izoh = qissaYasa(izoh || [""]);
      tanla(qissalar.body.bosh, qissalar.body.bosh);
      saqlandi = true; tarix = [];
    }
    /** "Matn⟦[1]⟧.¶": ⟦⟧ content control, ⟦⟦⟧⟧ butun abzaslarni o'ragani, ̶ Track Changes o'chirgan harf. */
    const chiz = (q = {}) => [...oraliq(...butun(qissalar[q.qissa || "body"]))].map((n) => ({
      ch: (n.del ? "̶" : "") + n.c, p: "¶", "<": n.cc && n.cc.blok ? "⟦⟦" : "⟦", ">": n.cc && n.cc.blok ? "⟧⟧" : "⟧", "T<": "<jadval>", "T>": "</jadval>",
    }[n.t] || "")).join("");
    const abzaslar = () => tana.Paragraphs.a.map((p) => Object.assign({ matn: p.Text, jadval: p.TableNestingLevel > 0, shrift: p.Font.Name, olcham: p.Font.Size,
      qalin: p.Font.Bold, rang: p.Font.Color }, p.p.pr));
    const belgilar = () => hujjat.ContentControls.a.map((c) => ({ id: c.Id, tag: c.Tag, text: c.Text, blok: c.blok }));

    // ---------- Foydalanuvchi ishlari ----------
    const tarixga = () => { if (C.tarix) tarix.push(holat()); };
    const abzasi = (matn) => turdagi(...butun(qissalar.body), "p").find((p) => matnOl(abzasBoshi(p), p).includes(matn));
    /** Kursorni shu matndan keyin qo'yadi (n: nechanchisi). ichida: content control ichida qoladi, belgila: matnni belgilaydi. */
    function kursor(matn, q = {}) {
      const a = matnlar(...butun(qissalar[q.qissa || "body"])), t = a.map((n) => (n.t === "p" ? "¶" : n.c)).join("");
      let i = -1;
      for (let k = 0; k <= (q.n || 0); k++) i = t.indexOf(matn, i + 1);
      if (i < 0) throw new Error("topilmadi: " + matn);
      let b = a[i + matn.length - 1];
      if (!q.ichida) while (b.next.t === ">" || (b.next.t === "m" && b.next.next.t === ">")) b = b.next;
      tanla(q.belgila ? a[i].prev : b, b);
    }
    function yozadi(t) { tarixga(); const x = matnQoy(tanlov.e.prev, t, shrifti(tanlov.e.prev)); tanla(x, x); }
    function ochiradi(matn, q) { tarixga(); kursor(matn, Object.assign({ belgila: true }, q)); ochir(tanlov.s, tanlov.e); }
    /** Abzasni kesib, boshqa abzasdan oldin qo'yadi. */
    function kochiradi(kimni, qayerdan) {
      tarixga();
      const p = abzasi(kimni), a = [...oraliq(abzasBoshi(p), p), p];
      a.forEach(uz);
      a.reduce((x, n) => { n.uzilgan = false; return keyin(x, n); }, abzasBoshi(abzasi(qayerdan)));
      ozgar();
    }
    /** Abzas nusxasini (content control bilan birga) boshqa abzasdan oldin qo'yadi. */
    function nusxala(kimni, qayerdan) {
      tarixga();
      const p = abzasi(kimni), yangi = new Map();
      [...oraliq(abzasBoshi(p), p), p].filter((n) => n.t !== "m").reduce((x, n) => {
        if (n.t === "<") yangi.set(n.cc, Object.assign(new Belgi(n.cc.blok), { teg: n.cc.teg }));
        return keyin(x, n.cc ? yangi.get(n.cc)[n.t === "<" ? "lt" : "gt"] : { t: n.t, c: n.c, f: nusxa(n.f), pr: n.pr && nusxa(n.pr) });
      }, abzasBoshi(abzasi(qayerdan)));
      ozgar();
    }
    function abzasQoy(matn, qayerdan, pr) {
      tarixga();
      keyin(matnQoy(abzasBoshi(abzasi(qayerdan)), matn, SHRIFT, ABZAS), { t: "p", pr: Object.assign({}, ABZAS, pr), f: SHRIFT });
    }
    function abzasOchir(matn) { tarixga(); const p = abzasi(matn); for (const n of oraliq(abzasBoshi(p), p)) uz(n); uz(p); ozgar(); }

    // ---------- Ctrl+Z ----------
    function holat() {
      const tugun = (n) => {
        if (n.t === "m") return n === tanlov.s ? { t: "S" } : n === tanlov.e ? { t: "E" } : null;
        if (n.cc) return { t: n.t, id: n.cc.Id, cc: { blok: n.cc.blok, teg: n.cc.teg, Title: n.cc.Title, Appearance: n.cc.Appearance } };
        return { t: n.t, c: n.c, f: n.f, pr: n.pr, ins: n.ins, del: n.del };
      };
      return JSON.stringify(Object.keys(qissalar).map((k) => [k, [...oraliq(...butun(qissalar[k]))].map(tugun).filter(Boolean)]));
    }
    function tikla(j) {
      const ccs = new Map(), ochiq = [];
      let s = null, e = null;
      JSON.parse(j).forEach(([k, a]) => {
        const q = yangiQissa();
        let x = q.bosh;
        a.forEach((n) => {
          if (n.t === "S") { s = x; return; }
          if (n.t === "E") { e = x; return; }
          if (n.t === "<") ccs.set(n.id, Object.assign(new Belgi(n.cc.blok), n.cc, { Id: n.id }));
          if (n.t === "T<") ochiq.push(new Jadval());
          x = keyin(x, n.cc ? ccs.get(n.id)[n.t === "<" ? "lt" : "gt"] : n.t === "T<" ? ochiq[ochiq.length - 1].lt : n.t === "T>" ? ochiq.pop().gt : n);
        });
        qissalar[k] = q;
      });
      tanlov = null;
      tanla(s || qissalar.body.bosh, e || s || qissalar.body.bosh);
      refs.clear(); saqlandi = false;
    }
    const bekorQil = (n = 1) => { for (; n && tarix.length; n--) tikla(tarix.pop()); };

    return {
      C, S, yasa, chiz, abzaslar, belgilar, kursor, yozadi, ochiradi, kochiradi, nusxala, abzasQoy, abzasOchir, bekorQil,
      get kuzatuv() { return kuzatuv; }, set kuzatuv(x) { kuzatuv = x; },
      get saqlandi() { return saqlandi; }, set saqlandi(x) { saqlandi = x; },
      get tarixSoni() { return tarix.length; }, tarixniTozala: () => { tarix = []; },
      ijrochi: { executeAsync: (a, b, xabar) => new Promise((ok) => { setTimeout(() => ok(bajar(JSON.parse(JSON.stringify(xabar))))); }) },
    };
  }

  /** Microsoft'ning Word kutubxonasi (so'rovlarni u yig'adi). Bir marta yuklanadi va .kesh papkasida turadi. Olib bo'lmasa null. */
  function kutubxona() {
    const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
    const kesh = path.join(__dirname, ".kesh", "word.js");
    if (fs.existsSync(kesh)) return fs.readFileSync(kesh, "utf8");
    let t;
    try {
      t = execFileSync("curl", ["-fsSL", "--max-time", "50", "https://appsforoffice.microsoft.com/lib/1/hosted/word-web-16.00.debug.js"],
        { encoding: "utf8", maxBuffer: 2 ** 26 }).replace(/\r\n/g, "\n");
    } catch (e) { return null; }
    // Fayldan ikki bo'lak kerak: so'rov yig'uvchi (OfficeExtension) va Word obyektlari
    const a = t.indexOf("\nvar OfficeExtension;\n(function (OfficeExtension) {\n    var _Internal;"), b = t.indexOf("\nvar OfficeCore;", a);
    const c = t.indexOf("\nvar Word;\n(function (Word) {"), oxiri = "\n})(Word || (Word = {}));", d = t.lastIndexOf(oxiri) + oxiri.length;
    if (a < 0 || b < a || c < b || d < c) throw new Error("Microsoft Word kutubxonasining tuzilishi o'zgargan: soxta-word.js dagi kutubxona() ni moslang");
    const matn = `(function () { var window = globalThis, Office = globalThis.Office;
var __extends = function (d, b) { Object.setPrototypeOf(d, b); function X() { this.constructor = d; } X.prototype = b.prototype; d.prototype = new X(); };
${t.slice(a, b)}
var OfficeCore = { RequestContext: function (url) { return OfficeExtension.ClientRequestContext.call(this, url) || this; } };
__extends(OfficeCore.RequestContext, OfficeExtension.ClientRequestContext);
${t.slice(c, d)}
OfficeExtension.Utility._doApiNotSupportedCheck = true; // versiyada yo'q usul darhol xato beradi
Object.assign(globalThis, { Word: Word, OfficeExtension: OfficeExtension }); })();`;
    fs.mkdirSync(path.dirname(kesh), { recursive: true });
    fs.writeFileSync(kesh, matn);
    return matn;
  }

  if (typeof module === "object" && module.exports) module.exports = { yarat, kutubxona };
  else root.SoxtaWord = { yarat };
})(typeof self !== "undefined" ? self : this);
