"""Dissertatsiya va avtoreferat shablonlarini yasaydi: python3 word-plagin/tools/shablon.py (python-docx va node kerak)."""
import io
import json
import subprocess
import zipfile
from pathlib import Path

from docx import Document
from docx.enum.style import WD_STYLE_TYPE
from docx.enum.text import WD_ALIGN_PARAGRAPH as AL
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor

JOY = Path(__file__).resolve().parent.parent
RIM = ["I", "II", "III", "IV"]


def shrift(uslub, qalin=False):
    f = uslub.font
    f.name, f.size, f.bold, f.italic, f.color.rgb = "Times New Roman", Pt(12), qalin, False, RGBColor(0, 0, 0)
    rf = uslub.element.get_or_add_rPr().get_or_add_rFonts()
    for k in list(rf.attrib):
        if "Theme" in k:
            del rf.attrib[k]
    for k in ("w:ascii", "w:hAnsi", "w:cs", "w:eastAsia"):
        rf.set(qn(k), "Times New Roman")


def abzas(uslub, tekis=None, xatboshi=0.0, oldin=0, keyin=0, **k):
    f = uslub.paragraph_format
    f.alignment, f.first_line_indent, f.line_spacing = tekis, Cm(xatboshi), 1.5
    f.space_before, f.space_after = Pt(oldin), Pt(keyin)
    for n, v in k.items():
        setattr(f, n, v)


def node(kod):
    bosh = "".join(f"const {n} = require({str(JOY / f)!r});" for n, f in (("T", "titul.js"), ("Z", "tuzilma.js"), ("At", "atama.js")))
    return subprocess.run(["node", "-e", bosh + kod], check=True, capture_output=True, text=True, encoding="utf8").stdout


def maydon(p, kod, matn=""):
    for tur in ("begin", None, "separate", "matn", "end"):
        r = p.add_run()
        if tur is None:
            e = OxmlElement("w:instrText")
            e.set(qn("xml:space"), "preserve")
            e.text = f" {kod} "
            r._r.append(e)
        elif tur == "matn":
            r.text = matn
        else:
            e = OxmlElement("w:fldChar")
            e.set(qn("w:fldCharType"), tur)
            r._r.append(e)


def titul(d, tur, daraja, til):
    """Titul varag'i plagindagi bilan bir xil: titul.js"""
    x = node(f"console.log(T.abzaslarXml({tur!r}, {daraja!r}, {til!r}))")
    w = "http://schemas.openxmlformats.org/wordprocessingml/2006/main"
    for p in list(parse_xml(f'<w:body xmlns:w="{w}">{x}</w:body>')):
        d.element.body.insert_element_before(p, "w:sectPr")


def yasa(tur, daraja, til, fayl):
    d = Document()
    s = d.sections[0]
    s.page_width, s.page_height = Cm(21), Cm(29.7)
    s.top_margin = s.bottom_margin = Cm(2)
    s.left_margin, s.right_margin = Cm(3), Cm(1.5)
    s.different_first_page_header_footer = True

    u = d.styles
    shrift(u["Normal"])
    abzas(u["Normal"])
    for nom in ("Heading 1", "Heading 2", "Heading 3"):
        shrift(u[nom], True)
    abzas(u["Heading 1"], AL.CENTER, keyin=12, page_break_before=True, keep_with_next=True)
    abzas(u["Heading 2"], AL.CENTER, oldin=12, keyin=12, keep_with_next=True)
    abzas(u["Heading 3"], None, 1.27, oldin=6, keyin=6, keep_with_next=True)

    def yangi(nom, **k):
        x = u.add_style(nom, WD_STYLE_TYPE.PARAGRAPH)
        x.base_style = u["Normal"]
        x.quick_style = True
        abzas(x, **k)
        return x

    matn = yangi("OAK matn", tekis=AL.JUSTIFY, xatboshi=1.27)
    yangi("OAK rasm nomi", tekis=AL.CENTER, keyin=12)
    raqam = yangi("OAK jadval raqami", tekis=AL.RIGHT, oldin=12, keep_with_next=True)
    jnom = yangi("OAK jadval nomi", tekis=AL.CENTER, keyin=6, keep_with_next=True)
    yangi("OAK titul", tekis=AL.CENTER)
    yangi("OAK manba", tekis=AL.JUSTIFY)
    for h in ("Heading 1", "Heading 2", "Heading 3"):
        u[h].next_paragraph_style = matn
    raqam.next_paragraph_style = jnom

    p = s.footer.paragraphs[0]
    p.alignment = AL.RIGHT
    maydon(p, "PAGE", "2")

    titul(d, tur, daraja, til)
    # Matnlar plagin qo'yadigani bilan bir xil: tuzilma.js. Shablonda ustiga rasm va jadval namunasi ham bor
    m = json.loads(node(f"""
      const til = {til!r}, s = Z.SOZ[til], en = Z.INGLIZ, avto = {str(tur == "avtoreferat").lower()}, qator = [];
      const namuna = (n) => [["OAK rasm nomi", s.rasm], ["OAK rasm nomi", At.yozuvi(til, "rasm", n) + ". " + s.rasmNomi], ["OAK jadval raqami", At.yozuvi(til, "jadval", n)],
        ["OAK jadval nomi", s.jadvalNomi], ["jadval", [1, 2, 3].map((i) => s.ustun.replace("{{0}}", i))]];
      for (const k of Z.TARTIB[avto ? "avtoreferat" : "boblar"].concat(avto ? [] : ["belgilar", "ilovalar"])) {{
        const [t, q] = k.includes(".") ? k.split(".") : ["uz", k];
        if (k === "bob") for (let n = 1; n <= {3 if daraja == "PhD" else 4}; n++) {{
          const b = Z.bobQatorlari(til, n);
          if (n === 1) b.splice(3, 0, ...namuna("1.1"));
          qator.push(...b);
        }} else {{
          const b = (t === "en" ? en[q] : s[k === "uz.kirish" ? "akirish" : q]).slice();
          if (k === "uz.asosiy") b.splice(7, 0, ...namuna("1"));
          qator.push(...b.map((x) => (["adabiyotlar", "ishlar"].includes(k) && x[0] === 0 ? ["OAK manba", x[1]] : x)));
        }}
      }}
      console.log(JSON.stringify(qator))"""))
    uslub = {0: "OAK matn", 1: "Heading 1", 2: "Heading 2", "raqam": "OAK jadval raqami", "nom": "OAK jadval nomi"}
    for k, x in m:
        if k == "toc":
            maydon(d.add_paragraph(style="Normal"), r'TOC \o "1-2" \h \z \u', x)
        elif k == "jadval":
            j = d.add_table(2, 3, "Table Grid")
            for n, y in enumerate(x):
                j.cell(0, n).text = y
        else:
            d.add_paragraph(x, uslub.get(k, k))

    c = d.core_properties
    c.title, c.author, c.comments = f"{daraja} {tur}", "", ""
    lang = u.element.find(".//" + qn("w:lang"))
    if lang is not None:
        lang.set(qn("w:val"), {"kirill": "uz-Cyrl-UZ", "ru": "ru-RU", "en": "en-GB"}.get(til, "uz-Latn-UZ"))

    b = io.BytesIO()
    d.save(b)
    with zipfile.ZipFile(b) as kir, zipfile.ZipFile(JOY / fayl, "w", zipfile.ZIP_DEFLATED) as chiq:
        for n in kir.namelist():
            x = kir.read(n)
            if n == "[Content_Types].xml":
                x = x.replace(b"wordprocessingml.document.main+xml", b"wordprocessingml.template.main+xml")
            chiq.writestr(n, x)


# Avtoreferat o'zbek va ingliz tillarida bo'ladi (44-band): ruscha va inglizcha shabloni yo'q
for til, q in (("yangi", ""), ("lotin", "-eski"), ("kirill", "-kirill"), ("ru", "-ru"), ("en", "-en")):
    for dr in ("PhD", "DSc"):
        yasa("dissertatsiya", dr, til, f"OAK-{dr}{q}.dotx")
        if til not in ("ru", "en"):
            yasa("avtoreferat", dr, til, f"OAK-{dr}-avtoreferat{q}.dotx")
