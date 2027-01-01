"""OAK-PhD.dotx va OAK-DSc.dotx shablonlarini yasaydi: python3 word-plagin/tools/shablon.py (python-docx kerak)."""
import io
import zipfile
from pathlib import Path

from docx import Document
from docx.enum.style import WD_STYLE_TYPE
from docx.enum.text import WD_ALIGN_PARAGRAPH as AL
from docx.oxml import OxmlElement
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


def yasa(daraja, boblar):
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

    def t(x, uslub="OAK matn"):
        return d.add_paragraph(x, uslub)

    def bosh(x):
        return d.add_paragraph(x, "Heading 1")

    shakl = "1-ilovasidagi" if daraja == "PhD" else "2-ilovasidagi"
    t(f"[Titul varag‘ini Qoidalarning {shakl} shakl bo‘yicha to‘ldiring]", "OAK titul")
    bosh("ANNOTATSIYA")
    t("[Annotatsiya matni]")
    t("Kalit so‘zlar: [so‘z, so‘z, so‘z].")
    bosh("MUNDARIJA")
    maydon(d.add_paragraph(style="Normal"), r'TOC \o "1-2" \h \z \u',
           "[Mundarijani yangilash: shu yerni bosing va F9 tugmasini bosing]")
    bosh("KIRISH")
    t("[Kirish matni]")
    for i in range(boblar):
        bosh(f"{RIM[i]} BOB. [BOB NOMI]")
        for j in (1, 2):
            d.add_paragraph(f"§ {i + 1}.{j}. [Paragraf nomi]", "Heading 2")
            t("[Matn]")
        if i == 0:
            t("[Rasm shu yerga qo‘yiladi]", "OAK rasm nomi")
            t("1.1-rasm. [Rasm nomi]", "OAK rasm nomi")
            t("1.1-jadval", "OAK jadval raqami")
            t("[Jadval nomi]", "OAK jadval nomi")
            j = d.add_table(2, 3, "Table Grid")
            for k in range(3):
                j.cell(0, k).text = f"[Ustun {k + 1}]"
    bosh("XULOSA")
    t("1. [Xulosa]")
    bosh("FOYDALANILGAN ADABIYOTLAR RO‘YXATI")
    t("[Ro‘yxatni Mendeley yoki Zotero shu yerga qo‘yadi]", "OAK manba")
    bosh("SHARTLI BELGILAR VA ATAMALAR RO‘YXATI")
    t("[Belgi yoki atama] – [izoh]. Kerak bo‘lmasa, bu qismni o‘chiring.")
    bosh("ILOVALAR")
    t("1-ilova", "OAK jadval raqami")
    t("[Ilova sarlavhasi]. Kerak bo‘lmasa, bu qismni o‘chiring.", "OAK jadval nomi")

    c = d.core_properties
    c.title, c.author, c.comments = f"{daraja} dissertatsiyasi", "", ""
    til = u.element.find(".//" + qn("w:lang"))
    if til is not None:
        til.set(qn("w:val"), "uz-Latn-UZ")

    b = io.BytesIO()
    d.save(b)
    with zipfile.ZipFile(b) as kir, zipfile.ZipFile(JOY / f"OAK-{daraja}.dotx", "w", zipfile.ZIP_DEFLATED) as chiq:
        for n in kir.namelist():
            x = kir.read(n)
            if n == "[Content_Types].xml":
                x = x.replace(b"wordprocessingml.document.main+xml", b"wordprocessingml.template.main+xml")
            chiq.writestr(n, x)


yasa("PhD", 3)
yasa("DSc", 4)
