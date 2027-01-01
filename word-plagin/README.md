# OAK formatlash yordamchisi (Word plagini)

Dissertatsiyani OAK qoidalari (ro‘yxat raqami 4012, 2027-yil 1-yanvardan amalda) bo‘yicha tekshiradi va formatlaydi. Norasmiy yordamchi, OAK mahsuloti emas. Hujjat matni hech qayerga yuborilmaydi.

## Nima qiladi

**Tekshiradi** (hujjatga tegmaydi):

| Band | Tekshiruv |
|---|---|
| 5, 26 | tarkibiy qismlar, kalit so‘zlar, bosh harflar |
| 10, 27 | boblar soni (PhD 3, DSc 4), rim raqamlari, `§` belgisi |
| 17, 28 | havola shakli `[1; 25–26-b.]`, ro‘yxatda yo‘q yoki havola qilinmagan manbalar |
| 21 | hajm, so‘zda (taxminan) |
| 23 | A4, hoshiyalar, shrift, qator oralig‘i, xatboshi |
| 30, 31, 36 | rasm, jadval va ilovalar raqami |
| 33 | hujjatda yo‘q rasm yoki jadvalga havola |

**Formatlaydi:** A4 va hoshiyalar, asosiy matn, bet raqami. Titul, sarlavhalar, jadvallar, adabiyotlar ro‘yxati va ilovalarga tegmaydi.

**Rasm va jadvallarni raqamlaydi:** nomni talabga mos joyga qo‘yadi (`1.1-rasm. …` pastda va o‘rtada, `1.1-jadval` yuqori o‘ngda), matnga `(1.1-rasmga qarang)` havolasini qo‘shadi. Rasm qo‘shilsa yoki ko‘chirilsa, **Raqam va havolalarni yangilash** hammasini qayta raqamlaydi. O‘chirilgan rasmga havolada `?` chiqadi.

**Mendeley'dan havola qo‘yadi** (“Adabiyotlar” bo‘limi):

1. **Mendeley’ga kirish** ni bosing, o‘z Mendeley hisobingiz bilan kirib, ruxsat bering. Ruxsat bir soat amal qiladi. Har kim faqat o‘z kutubxonasini ko‘radi.
2. Manbani qidirib tanlang, kerak bo‘lsa betini yozing (`25-26`) va tilini to‘g‘rilang.
3. Kursorni matnga qo‘yib, **Havolani kursor turgan joyga qo‘yish** ni bosing.
4. **Ro‘yxatni qo‘yish yoki yangilash** ro‘yxatni sarlavha ostiga yozadi. Havola o‘chirilsa yoki ko‘chirilsa, shu tugmani yana bosing.

Kursor eski havola ichida bo‘lsa, o‘sha havola almashtiriladi. Bitta hujjatda Mendeley Cite bilan birga ishlatmang: ikkalasi alohida raqamlaydi. Manbalar ma'lumoti hujjatning o‘zida saqlanadi, Mendeley'ga hech narsa yozilmaydi.

**Tekshirmaydi:** har qism yangi betdan boshlanishi, formulalar raqami, titul varag‘i, avtoreferat.

Hoshiya va bet raqami uchun kompyuterdagi yangi Word (WordApiDesktop 1.3) kerak. Word’ning boshqa versiyalarida [OAK-PhD.dotx](OAK-PhD.dotx) yoki [OAK-DSc.dotx](OAK-DSc.dotx) shablonidan boshlang.

## O‘rnatish

Plagin fayllari GitHub Pages’da turadi. Repozitoriy egasi uni bir marta yoqadi: **Settings → Pages → Deploy from a branch → main, / (root)**.

Keyin har bir foydalanuvchi [manifest.xml](manifest.xml) faylini yuklab oladi:

- **Word veb-versiyasi:** Home → Add-ins → More Add-ins → My Add-ins → Upload My Add-in, so‘ng `manifest.xml`.
- **Mac:** faylni `~/Library/Containers/com.microsoft.Word/Data/Documents/wef` papkasiga qo‘ying (bo‘lmasa yarating), Word’ni qayta oching, Home → Add-ins.
- **Windows:** faylni umumiy (shared) papkaga qo‘ying. Word’da File → Options → Trust Center → Trust Center Settings → Trusted Add-in Catalogs bo‘limiga papkaning tarmoq manzilini (`\\kompyuter\papka`) qo‘shing, “Show in Menu” ni belgilang va Word’ni qayta oching. So‘ng Home → Add-ins → More Add-ins → Shared Folder.

Home yorlig‘ida **OAK tekshiruvi** tugmasi paydo bo‘ladi.

## Ishlab chiqish

- `qoidalar.js`: tekshiruv qoidalari, Word’ga bog‘liq emas
- `raqamlash.js`: rasm va jadvallarni raqamlash rejasi
- `manbalar.js`: Mendeley yozuvini CSL'ga o‘girish, havola va ro‘yxat matni
- `adabiyotlar.js`: “Adabiyotlar” bo‘limi
- `mendeley.html`, `mendeley-kirish.js`: Mendeley'ga kirish oynasi
  - `ILOVA` raqami plaginning o‘zini bildiradi, shaxsiy hisobni emas. U maxfiy emas, hamma foydalanuvchi uchun bitta. Plaginni boshqa manzilga ko‘chirsangiz, [dev.mendeley.com](https://dev.mendeley.com) da yangi ilova ochib, raqamni `mendeley-kirish.js` da almashtiring.
- `vendor/`: [citeproc-js](https://github.com/Juris-M/citeproc-js) 2.5.0 (Frank Bennett, CPAL 1.0 yoki AGPL 3) va CSL tarjima fayllari (CC BY-SA 3.0), o‘zgartirilmagan
- `oyna.html`, `oyna.js`, `oyna.css`: plagin oynasi
- `node --test word-plagin/test/*.test.js`: testlar
- `python3 word-plagin/tools/shablon.py`: shablonlarni qayta yasash
