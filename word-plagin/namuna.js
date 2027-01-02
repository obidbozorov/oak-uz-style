/* global OakAtama */
/*
 * Tuzilma uchun namuna matnlar: har bir qismda nima yozilishi (7, 8, 11, 13, 38–41-bandlar) tayyor jumlalar bilan.
 * To'ldiriladigan joy "[obyekt…]" ko'rinishida: uch nuqta tufayli tekshiruv uni havola va iqtibosdan ajratadi. Word'ga bog'liq emas.
 * Belgilar: "@rasm nomi", "@jadval nomi|ustun|ustun|ustun|qator", "#" — maqola sarlavhasi, "=III.1.0" — III bob 2-paragrafining 1-matni, "=III.2" — butun paragraf.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("./atama.js"));
  else root.OakNamuna = factory(OakAtama);
})(typeof self !== "undefined" ? self : this, function (At) {
  "use strict";
  // Bob: [nomi, [paragraf nomi, matnlar…] × 3, [bob xulosalari]]. PhD: I, II, III. DSc: I, II, S, IV
  const MATN = At.bilan({
    lotin: {
      rasm: "Rasm shu yerga qo‘yiladi",
      annotatsiya: [
        "Dissertatsiyada [tadqiqot obyekti…]ni [takomillashtirish, rivojlantirish…] masalasi tadqiq etilgan. Tadqiqot maqsadi – [maqsad, bir gapda…].",
        "Tadqiqotda [qo‘llangan usullar…] usullaridan foydalanilgan. Natijada [asosiy ilmiy natija…] ishlab chiqilgan va [qayerda, qanday sinalgani…].",
        "Natijalardan [foydalanadigan tashkilot yoki soha…]da foydalanish mumkin. Dissertatsiya kirish, {n} ta bob, xulosa va foydalanilgan adabiyotlar ro‘yxatidan iborat.",
        "Kalit so‘zlar: [5–10 ta so‘z yoki ibora, vergul bilan…].",
      ],
      kirish: [
        "Ushbu dissertatsiya “[tadqiqot mavzusi…]” mavzusiga bag‘ishlangan. Bugungi kunda [soha…]da [muammo, bir gapda…] dolzarb bo‘lib turibdi.",
        "Tadqiqotning maqsadi – [maqsad…]. Unga erishish uchun [asosiy vazifalar, qisqacha…] bo‘yicha vazifalar belgilandi.",
        "Tadqiqot obyekti – [obyekt…], predmeti – [predmet…].",
        "Ishning asosiy natijasi shundaki, [eng muhim ilmiy natija, bir-ikki gapda…].",
        "Dissertatsiya kirish, {n} ta bob, xulosa va foydalanilgan adabiyotlar ro‘yxatidan iborat. Matnining hajmi [son…] bet, unda [son…] ta rasm va [son…] ta jadval bor.",
      ],
      xulosa: [
        "“[Tadqiqot mavzusi…]” mavzusida olib borilgan tadqiqot asosida quyidagi xulosalarga kelindi:",
        "1. [Birinchi vazifa…] natijasida [aniqlangan qonuniyat yoki dalil…] asoslandi.",
        "2. [Ikkinchi vazifa…] natijasida [ishlab chiqilgan yechim…] taklif etildi. U [ko‘rsatkich…]ni [son…] foizga yaxshilaydi.",
        "3. [Foydalanuvchi tashkilot…]ga [taklif yoki tavsiya…] tavsiya etiladi.",
        "4. Kelgusida [istiqboldagi tadqiqot yo‘nalishi…]ni o‘rganish maqsadga muvofiq.",
      ],
      tahliliy: [
        "Dissertatsiya [son…] ta ilmiy maqola asosida tayyorlangan. Ularni [umumiy ilmiy muammo…] birlashtiradi.",
        "Mavzuning dolzarbligi [sabab, dalil yoki raqam bilan…] bilan belgilanadi.",
        "Tadqiqotning maqsadi – [maqsad…]. Vazifalari: [vazifalar, maqolalar tartibida…].",
        "Tadqiqotda [usullar…] usullaridan foydalanilgan. Ilmiy yangiligi shundaki, [yangilik…].",
        "Birinchi maqolada [natija…] aniqlangan. Ikkinchi maqola uni [qanday davom ettirgani…] bilan to‘ldiradi.",
        "Natijalar [qo‘llanish doirasi…]da qo‘llanadi. Ularning ilmiy ahamiyati [ilmiy ahamiyati…], amaliy ahamiyati [amaliy ahamiyati…] bilan izohlanadi.",
        "Hammualliflikdagi maqolalarda izlanuvchining shaxsiy hissasi: [nima bajarilgani, maqolalar bo‘yicha…].",
        "#[BIRINCHI MAQOLANING NOMI…]",
        "Maqola [jurnal nomi, yili, soni, betlari, DOI…]da e’lon qilingan. U tadqiqotning [qaysi vazifa…] vazifasini yoritadi va [qaysi maqola…] bilan bog‘liq.",
        "[Maqola matni, e’lon qilingan holida, o‘zgartirishsiz…]",
      ],
      boblar: {
        I: [
          "[TADQIQOT OBYEKTI…]NING NAZARIY-METODOLOGIK ASOSLARI",
          [
            "Mavzuning dolzarbligi va tadqiqot muammosi",
            "[Soha…]ni rivojlantirishda [tadqiqot obyekti…] muhim o‘rin tutadi. [Manba va yil…] ma’lumotlariga ko‘ra, [dolzarblikni ko‘rsatadigan raqam yoki dalil…] [manbaga havola…].",
            "Shunga qaramay, [hal etilmagan masala…] yetarlicha o‘rganilmagan. Bu [qanday salbiy oqibat…]ga olib kelmoqda. Tadqiqot muammosi shundan kelib chiqadi: [muammo, bir gapda…].",
          ],
          [
            "Mavzu bo‘yicha milliy va xorijiy tadqiqotlar tahlili",
            "Xorijiy olimlardan [mualliflar…] [qaysi jihat…]ni tadqiq etgan [manbaga havola…]. Ular [asosiy xulosasi…] degan xulosaga kelgan.",
            "O‘zbekistonda [mualliflar…] [qaysi jihat…]ni o‘rgangan [manbaga havola…]. Bu ishlarda asosiy e’tibor [nimaga…]ga qaratilgan.",
            "Tahlil shuni ko‘rsatadiki, [ilmiy bo‘shliq…] masalasi ochiq qolgan. Ushbu dissertatsiya shu bo‘shliqni to‘ldirishga qaratilgan.",
          ],
          [
            "Tadqiqotning maqsadi, vazifalari va usullari",
            "Tadqiqotning maqsadi – [obyekt…]ni [qanday natijaga olib kelish…] bo‘yicha [model, usul, taklif…] ishlab chiqish.",
            "Tadqiqotning vazifalari:",
            "– [obyekt…]ning nazariy asoslarini tahlil qilish va tizimlashtirish;",
            "– [hozirgi holat…]ni baholash va asosiy omillarni aniqlash;",
            "– [model, usul, mexanizm…]ni ishlab chiqish va sinash;",
            "– natijalarni amaliyotga joriy etish bo‘yicha tavsiyalar berish.",
            "Tadqiqot obyekti – [nima o‘rganiladi…]. Tadqiqot predmeti – [obyektning qaysi jihati, munosabati yoki jarayoni…].",
            "Tadqiqotning nazariy-metodologik asosini [nazariya, konsepsiya, olimlar…] tashkil etadi. Tadqiqotda [tahlil, sintez, taqqoslash, so‘rov, tajriba…] usullaridan foydalanilgan.",
          ],
          [
            "Bobda [tushuncha yoki yondashuv…]ning mazmuni aniqlashtirildi.",
            "Adabiyotlar tahlili [ilmiy bo‘shliq…] mavjudligini ko‘rsatdi.",
            "Tadqiqotning maqsadi, vazifalari va usullari asoslandi.",
          ],
        ],
        II: [
          "[TADQIQOT OBYEKTI…]NING HOZIRGI HOLATI TAHLILI",
          [
            "Tadqiqot materiallari va ma’lumotlarni to‘plash tartibi",
            "Tadqiqot [joyi va davri…]da o‘tkazildi. Unda [tanlanma hajmi, material yoki manbalar…] qamrab olindi.",
            "Ma’lumotlar [to‘plash usuli…] orqali to‘plandi va [dastur yoki statistik usul…] yordamida qayta ishlandi. Tadqiqot bosqichlari rasmda keltirilgan {rasm}.",
            "@rasm Tadqiqot bosqichlari",
          ],
          [
            "[Obyekt…]ning hozirgi holatini baholash",
            "Hozirgi holat [ko‘rsatkichlar…] bo‘yicha baholandi. Natijalar jadvalda keltirilgan {jadval}.",
            "@jadval Asosiy ko‘rsatkichlarning o‘zgarishi|Ko‘rsatkich|[1-yil…]|[2-yil…]|[Ko‘rsatkich nomi, birligi…]",
            "Jadvaldan ko‘rinadiki, [ko‘rsatkich…] [davr…]da [son…] foizga [oshgan yoki kamaygan…]. Bu [sababi…] bilan izohlanadi.",
          ],
          [
            "[Obyekt…]ga ta’sir etuvchi omillar va mavjud muammolar",
            "Tahlil natijasida [obyekt…]ga ta’sir etuvchi asosiy omillar aniqlandi: [omillar…].",
            "Ulardan eng kuchli ta’sir etuvchisi – [omil…], chunki [dalil…].",
            "Mavjud muammolar quyidagilardan iborat: [muammolar, muhimligi tartibida…].",
          ],
          [
            "[Davr…] davomida [asosiy o‘zgarish…] kuzatildi.",
            "[Obyekt…]ga [asosiy omillar…] eng kuchli ta’sir ko‘rsatishi aniqlandi.",
            "Aniqlangan muammolar [taklif etiladigan yechim…]ni ishlab chiqish zarurligini ko‘rsatdi.",
          ],
        ],
        III: [
          "[TADQIQOT OBYEKTI…]NI TAKOMILLASHTIRISH YO‘LLARI",
          [
            "[Model, usul yoki mexanizm…]ni ishlab chiqish",
            "Ikkinchi bobda aniqlangan muammolarni hal etish uchun [model, usul yoki mexanizm…] taklif etiladi. U [tarkibiy qismlari…]dan iborat.",
            "Taklif etilgan yechim mavjudlaridan [asosiy farqi…] bilan farq qiladi.",
            "Uni sinash natijasida [ko‘rsatkich…] [son…] foizga yaxshilandi. Buni [ilmiy talqini…] bilan izohlash mumkin.",
          ],
          [
            "Ilmiy yangilik va natijalarning ishonchliligi",
            "Tadqiqotning ilmiy yangiligi quyidagilardan iborat:",
            "– [birinchi yangilik: nima, nimaning asosida ishlab chiqilgan…];",
            "– [ikkinchi yangilik…].",
            "Izlanuvchining shaxsiy ilmiy hissasi [mustaqil bajarilgan ishlar…]dan iborat.",
            "Natijalarning ishonchliligi [tanlanma hajmi, statistik mezon, tajriba takrori…] bilan asoslanadi. Ularni [qo‘llanish doirasi va chegarasi…]da qo‘llash mumkin.",
          ],
          [
            "Natijalarning ilmiy va amaliy ahamiyati, joriy etilishi",
            "Natijalarning ilmiy ahamiyati [nazariyaga qo‘shgan hissasi…] bilan izohlanadi. Amaliy ahamiyati shundaki, ulardan [kim, nima uchun…] foydalanishi mumkin.",
            "Natijalar [tashkilot…] faoliyatiga joriy etilgan ([hujjat nomi, sanasi, raqami…]). Iqtisodiy samarasi [summa yoki foiz…], ijtimoiy ahamiyati [ahamiyati…].",
            "Tadqiqot natijalari [son…] ta xalqaro va [son…] ta respublika ilmiy anjumanida muhokama qilingan.",
            "Dissertatsiya mavzusi bo‘yicha [son…] ta ilmiy ish, shu jumladan [son…] ta jurnal maqolasi e’lon qilingan.",
          ],
          [
            "[Model, usul yoki mexanizm…] ishlab chiqildi va sinovda [natija…] berdi.",
            "Natijalarning ishonchliligi [mezon…] bilan tasdiqlandi.",
            "Natijalar [tashkilot…]da joriy etilib, [samara…]ga erishildi.",
          ],
        ],
        S: [
          "[TADQIQOT OBYEKTI…]NI RIVOJLANTIRISHNING KONSEPTUAL MODELI",
          [
            "Konsepsiyaning tamoyillari va tuzilishi",
            "Ikkinchi bobdagi tahlil asosida [konsepsiya nomi…] konsepsiyasi taklif etiladi. U [tamoyillar…] tamoyillariga tayanadi.",
            "Konsepsiya [tarkibiy qismlari…]dan iborat. Ular o‘zaro [bog‘liqligi…] orqali bog‘langan.",
          ],
          [
            "[Model yoki usul…]ni ishlab chiqish",
            "Konsepsiya asosida [model yoki usul…] ishlab chiqildi. Uning kirish ma’lumotlari – [ma’lumotlar…], natijasi – [natija…].",
            "Taklif etilgan yechim mavjudlaridan [asosiy farqi…] bilan farq qiladi.",
          ],
          [
            "Modelni sinash va natijalarini baholash",
            "Sinov [joyi, davri, ishtirokchilari…]da o‘tkazildi. Nazorat guruhi yoki solishtirish asosi – [nima bilan solishtirilgani…].",
            "Sinov natijasida [ko‘rsatkich…] [son…] foizga yaxshilandi. Farqning ishonchliligi [statistik mezon…] bilan tekshirildi.",
          ],
          ["[Konsepsiya nomi…] konsepsiyasi ishlab chiqildi.", "Uning asosida [model yoki usul…] yaratildi.", "Sinov [asosiy natija…]ni tasdiqladi."],
        ],
        IV: [
          "TADQIQOT NATIJALARI, ULARNING AHAMIYATI VA JORIY ETILISHI",
          [
            "Natijalar talqini va ilmiy yangilik",
            "Olingan natijalar [oldingi tadqiqotlar…] natijalari bilan [mosligi yoki farqi…]. Buni [ilmiy talqini…] bilan izohlash mumkin [manbaga havola…].",
            "=III.1.0",
            "=III.1.1",
            "=III.1.2",
            "=III.1.3",
          ],
          [
            "Natijalarning ishonchliligi va qo‘llanish doirasi",
            "Natijalarning ishonchliligi [tanlanma hajmi, statistik mezon, tajriba takrori…] bilan asoslanadi.",
            "Ularni [qo‘llanish doirasi…]da qo‘llash mumkin. Tadqiqotning cheklovlari: [cheklovlar…].",
          ],
          ["=III.2"],
          ["Tadqiqotning ilmiy yangiligi [asosiy yangilik…]dan iborat.", "Natijalarning ishonchliligi [mezon…] bilan tasdiqlandi.", "Natijalar [tashkilot…]da joriy etilib, [samara…]ga erishildi."],
        ],
      },
      akirish: [
        ["Mavzuning dolzarbligi", "[Soha…]da [tadqiqot obyekti…] muhim o‘rin tutadi. [Dolzarblikni ko‘rsatadigan raqam yoki dalil…]."],
        ["Hal etilayotgan muammo", "Hozirgacha [hal etilmagan masala…] yetarlicha o‘rganilmagan. Bu [qanday salbiy oqibat…]ga olib kelmoqda."],
        ["Tadqiqot maqsadi", "Tadqiqotning maqsadi – [maqsad…]."],
        ["Tadqiqot vazifalari", "Tadqiqotda quyidagi vazifalar hal etildi: [vazifalar, nuqtali vergul bilan…]."],
      ],
      asosiy: [
        ["Tadqiqot usullari", "Tadqiqotda [usullar…] usullaridan foydalanilgan. Ma’lumotlar [manba va davr…] bo‘yicha to‘plangan."],
        ["Ilmiy yangilik", "Tadqiqotning ilmiy yangiligi shundaki, [yangiliklar…]."],
        [
          "Tadqiqot natijalari",
          "Dissertatsiyada quyidagi asosiy natijalar olindi: [natijalar, boblar tartibida…].",
          "Tadqiqot bosqichlari rasmda keltirilgan {rasm}.",
          "@rasm Tadqiqot bosqichlari",
          "Shu tariqa tadqiqot maqsadiga erishildi, belgilangan vazifalar bajarildi: [dalil…].",
        ],
        ["Natijalarning ishonchliligi", "Natijalarning ishonchliligi [tanlanma hajmi, statistik mezon, tajriba takrori…] bilan asoslanadi."],
        ["Qo‘llanish doirasi", "Natijalarni [qo‘llanish doirasi…]da qo‘llash mumkin."],
        ["Ilmiy va amaliy ahamiyati", "Ilmiy ahamiyati [ilmiy ahamiyati…] bilan, amaliy ahamiyati [amaliy ahamiyati…] bilan izohlanadi. Natijalar [tashkilot…]da joriy etilgan."],
      ],
    },
    kirill: {
      rasm: "Расм шу ерга қўйилади",
      annotatsiya: [
        "Диссертацияда [тадқиқот объекти…]ни [такомиллаштириш, ривожлантириш…] масаласи тадқиқ этилган. Тадқиқот мақсади – [мақсад, бир гапда…].",
        "Тадқиқотда [қўлланган усуллар…] усулларидан фойдаланилган. Натижада [асосий илмий натижа…] ишлаб чиқилган ва [қаерда, қандай синалгани…].",
        "Натижалардан [фойдаланадиган ташкилот ёки соҳа…]да фойдаланиш мумкин. Диссертация кириш, {n} та боб, хулоса ва фойдаланилган адабиётлар рўйхатидан иборат.",
        "Калит сўзлар: [5–10 та сўз ёки ибора, вергул билан…].",
      ],
      kirish: [
        "Ушбу диссертация “[тадқиқот мавзуси…]” мавзусига бағишланган. Бугунги кунда [соҳа…]да [муаммо, бир гапда…] долзарб бўлиб турибди.",
        "Тадқиқотнинг мақсади – [мақсад…]. Унга эришиш учун [асосий вазифалар, қисқача…] бўйича вазифалар белгиланди.",
        "Тадқиқот объекти – [объект…], предмети – [предмет…].",
        "Ишнинг асосий натижаси шундаки, [энг муҳим илмий натижа, бир-икки гапда…].",
        "Диссертация кириш, {n} та боб, хулоса ва фойдаланилган адабиётлар рўйхатидан иборат. Матнининг ҳажми [сон…] бет, унда [сон…] та расм ва [сон…] та жадвал бор.",
      ],
      xulosa: [
        "“[Тадқиқот мавзуси…]” мавзусида олиб борилган тадқиқот асосида қуйидаги хулосаларга келинди:",
        "1. [Биринчи вазифа…] натижасида [аниқланган қонуният ёки далил…] асосланди.",
        "2. [Иккинчи вазифа…] натижасида [ишлаб чиқилган ечим…] таклиф этилди. У [кўрсаткич…]ни [сон…] фоизга яхшилайди.",
        "3. [Фойдаланувчи ташкилот…]га [таклиф ёки тавсия…] тавсия этилади.",
        "4. Келгусида [истиқболдаги тадқиқот йўналиши…]ни ўрганиш мақсадга мувофиқ.",
      ],
      tahliliy: [
        "Диссертация [сон…] та илмий мақола асосида тайёрланган. Уларни [умумий илмий муаммо…] бирлаштиради.",
        "Мавзунинг долзарблиги [сабаб, далил ёки рақам билан…] билан белгиланади.",
        "Тадқиқотнинг мақсади – [мақсад…]. Вазифалари: [вазифалар, мақолалар тартибида…].",
        "Тадқиқотда [усуллар…] усулларидан фойдаланилган. Илмий янгилиги шундаки, [янгилик…].",
        "Биринчи мақолада [натижа…] аниқланган. Иккинчи мақола уни [қандай давом эттиргани…] билан тўлдиради.",
        "Натижалар [қўлланиш доираси…]да қўлланади. Уларнинг илмий аҳамияти [илмий аҳамияти…], амалий аҳамияти [амалий аҳамияти…] билан изоҳланади.",
        "Ҳаммуаллифликдаги мақолаларда изланувчининг шахсий ҳиссаси: [нима бажарилгани, мақолалар бўйича…].",
        "#[БИРИНЧИ МАҚОЛАНИНГ НОМИ…]",
        "Мақола [журнал номи, йили, сони, бетлари, DOI…]да эълон қилинган. У тадқиқотнинг [қайси вазифа…] вазифасини ёритади ва [қайси мақола…] билан боғлиқ.",
        "[Мақола матни, эълон қилинган ҳолида, ўзгартиришсиз…]",
      ],
      boblar: {
        I: [
          "[ТАДҚИҚОТ ОБЪЕКТИ…]НИНГ НАЗАРИЙ-МЕТОДОЛОГИК АСОСЛАРИ",
          [
            "Мавзунинг долзарблиги ва тадқиқот муаммоси",
            "[Соҳа…]ни ривожлантиришда [тадқиқот объекти…] муҳим ўрин тутади. [Манба ва йил…] маълумотларига кўра, [долзарбликни кўрсатадиган рақам ёки далил…] [манбага ҳавола…].",
            "Шунга қарамай, [ҳал этилмаган масала…] етарлича ўрганилмаган. Бу [қандай салбий оқибат…]га олиб келмоқда. Тадқиқот муаммоси шундан келиб чиқади: [муаммо, бир гапда…].",
          ],
          [
            "Мавзу бўйича миллий ва хорижий тадқиқотлар таҳлили",
            "Хорижий олимлардан [муаллифлар…] [қайси жиҳат…]ни тадқиқ этган [манбага ҳавола…]. Улар [асосий хулосаси…] деган хулосага келган.",
            "Ўзбекистонда [муаллифлар…] [қайси жиҳат…]ни ўрганган [манбага ҳавола…]. Бу ишларда асосий эътибор [нимага…]га қаратилган.",
            "Таҳлил шуни кўрсатадики, [илмий бўшлиқ…] масаласи очиқ қолган. Ушбу диссертация шу бўшлиқни тўлдиришга қаратилган.",
          ],
          [
            "Тадқиқотнинг мақсади, вазифалари ва усуллари",
            "Тадқиқотнинг мақсади – [объект…]ни [қандай натижага олиб келиш…] бўйича [модель, усул, таклиф…] ишлаб чиқиш.",
            "Тадқиқотнинг вазифалари:",
            "– [объект…]нинг назарий асосларини таҳлил қилиш ва тизимлаштириш;",
            "– [ҳозирги ҳолат…]ни баҳолаш ва асосий омилларни аниқлаш;",
            "– [модель, усул, механизм…]ни ишлаб чиқиш ва синаш;",
            "– натижаларни амалиётга жорий этиш бўйича тавсиялар бериш.",
            "Тадқиқот объекти – [нима ўрганилади…]. Тадқиқот предмети – [объектнинг қайси жиҳати, муносабати ёки жараёни…].",
            "Тадқиқотнинг назарий-методологик асосини [назария, концепция, олимлар…] ташкил этади. Тадқиқотда [таҳлил, синтез, таққослаш, сўров, тажриба…] усулларидан фойдаланилган.",
          ],
          ["Бобда [тушунча ёки ёндашув…]нинг мазмуни аниқлаштирилди.", "Адабиётлар таҳлили [илмий бўшлиқ…] мавжудлигини кўрсатди.", "Тадқиқотнинг мақсади, вазифалари ва усуллари асосланди."],
        ],
        II: [
          "[ТАДҚИҚОТ ОБЪЕКТИ…]НИНГ ҲОЗИРГИ ҲОЛАТИ ТАҲЛИЛИ",
          [
            "Тадқиқот материаллари ва маълумотларни тўплаш тартиби",
            "Тадқиқот [жойи ва даври…]да ўтказилди. Унда [танланма ҳажми, материал ёки манбалар…] қамраб олинди.",
            "Маълумотлар [тўплаш усули…] орқали тўпланди ва [дастур ёки статистик усул…] ёрдамида қайта ишланди. Тадқиқот босқичлари расмда келтирилган {rasm}.",
            "@rasm Тадқиқот босқичлари",
          ],
          [
            "[Объект…]нинг ҳозирги ҳолатини баҳолаш",
            "Ҳозирги ҳолат [кўрсаткичлар…] бўйича баҳоланди. Натижалар жадвалда келтирилган {jadval}.",
            "@jadval Асосий кўрсаткичларнинг ўзгариши|Кўрсаткич|[1-йил…]|[2-йил…]|[Кўрсаткич номи, бирлиги…]",
            "Жадвалдан кўринадики, [кўрсаткич…] [давр…]да [сон…] фоизга [ошган ёки камайган…]. Бу [сабаби…] билан изоҳланади.",
          ],
          [
            "[Объект…]га таъсир этувчи омиллар ва мавжуд муаммолар",
            "Таҳлил натижасида [объект…]га таъсир этувчи асосий омиллар аниқланди: [омиллар…].",
            "Улардан энг кучли таъсир этувчиси – [омил…], чунки [далил…].",
            "Мавжуд муаммолар қуйидагилардан иборат: [муаммолар, муҳимлиги тартибида…].",
          ],
          [
            "[Давр…] давомида [асосий ўзгариш…] кузатилди.",
            "[Объект…]га [асосий омиллар…] энг кучли таъсир кўрсатиши аниқланди.",
            "Аниқланган муаммолар [таклиф этиладиган ечим…]ни ишлаб чиқиш зарурлигини кўрсатди.",
          ],
        ],
        III: [
          "[ТАДҚИҚОТ ОБЪЕКТИ…]НИ ТАКОМИЛЛАШТИРИШ ЙЎЛЛАРИ",
          [
            "[Модель, усул ёки механизм…]ни ишлаб чиқиш",
            "Иккинчи бобда аниқланган муаммоларни ҳал этиш учун [модель, усул ёки механизм…] таклиф этилади. У [таркибий қисмлари…]дан иборат.",
            "Таклиф этилган ечим мавжудларидан [асосий фарқи…] билан фарқ қилади.",
            "Уни синаш натижасида [кўрсаткич…] [сон…] фоизга яхшиланди. Буни [илмий талқини…] билан изоҳлаш мумкин.",
          ],
          [
            "Илмий янгилик ва натижаларнинг ишончлилиги",
            "Тадқиқотнинг илмий янгилиги қуйидагилардан иборат:",
            "– [биринчи янгилик: нима, ниманинг асосида ишлаб чиқилган…];",
            "– [иккинчи янгилик…].",
            "Изланувчининг шахсий илмий ҳиссаси [мустақил бажарилган ишлар…]дан иборат.",
            "Натижаларнинг ишончлилиги [танланма ҳажми, статистик мезон, тажриба такрори…] билан асосланади. Уларни [қўлланиш доираси ва чегараси…]да қўллаш мумкин.",
          ],
          [
            "Натижаларнинг илмий ва амалий аҳамияти, жорий этилиши",
            "Натижаларнинг илмий аҳамияти [назарияга қўшган ҳиссаси…] билан изоҳланади. Амалий аҳамияти шундаки, улардан [ким, нима учун…] фойдаланиши мумкин.",
            "Натижалар [ташкилот…] фаолиятига жорий этилган ([ҳужжат номи, санаси, рақами…]). Иқтисодий самараси [сумма ёки фоиз…], ижтимоий аҳамияти [аҳамияти…].",
            "Тадқиқот натижалари [сон…] та халқаро ва [сон…] та республика илмий анжуманида муҳокама қилинган.",
            "Диссертация мавзуси бўйича [сон…] та илмий иш, шу жумладан [сон…] та журнал мақоласи эълон қилинган.",
          ],
          [
            "[Модель, усул ёки механизм…] ишлаб чиқилди ва синовда [натижа…] берди.",
            "Натижаларнинг ишончлилиги [мезон…] билан тасдиқланди.",
            "Натижалар [ташкилот…]да жорий этилиб, [самара…]га эришилди.",
          ],
        ],
        S: [
          "[ТАДҚИҚОТ ОБЪЕКТИ…]НИ РИВОЖЛАНТИРИШНИНГ КОНЦЕПТУАЛ МОДЕЛИ",
          [
            "Концепциянинг тамойиллари ва тузилиши",
            "Иккинчи бобдаги таҳлил асосида [концепция номи…] концепцияси таклиф этилади. У [тамойиллар…] тамойилларига таянади.",
            "Концепция [таркибий қисмлари…]дан иборат. Улар ўзаро [боғлиқлиги…] орқали боғланган.",
          ],
          [
            "[Модель ёки усул…]ни ишлаб чиқиш",
            "Концепция асосида [модель ёки усул…] ишлаб чиқилди. Унинг кириш маълумотлари – [маълумотлар…], натижаси – [натижа…].",
            "Таклиф этилган ечим мавжудларидан [асосий фарқи…] билан фарқ қилади.",
          ],
          [
            "Моделни синаш ва натижаларини баҳолаш",
            "Синов [жойи, даври, иштирокчилари…]да ўтказилди. Назорат гуруҳи ёки солиштириш асоси – [нима билан солиштирилгани…].",
            "Синов натижасида [кўрсаткич…] [сон…] фоизга яхшиланди. Фарқнинг ишончлилиги [статистик мезон…] билан текширилди.",
          ],
          ["[Концепция номи…] концепцияси ишлаб чиқилди.", "Унинг асосида [модель ёки усул…] яратилди.", "Синов [асосий натижа…]ни тасдиқлади."],
        ],
        IV: [
          "ТАДҚИҚОТ НАТИЖАЛАРИ, УЛАРНИНГ АҲАМИЯТИ ВА ЖОРИЙ ЭТИЛИШИ",
          [
            "Натижалар талқини ва илмий янгилик",
            "Олинган натижалар [олдинги тадқиқотлар…] натижалари билан [мослиги ёки фарқи…]. Буни [илмий талқини…] билан изоҳлаш мумкин [манбага ҳавола…].",
            "=III.1.0",
            "=III.1.1",
            "=III.1.2",
            "=III.1.3",
          ],
          [
            "Натижаларнинг ишончлилиги ва қўлланиш доираси",
            "Натижаларнинг ишончлилиги [танланма ҳажми, статистик мезон, тажриба такрори…] билан асосланади.",
            "Уларни [қўлланиш доираси…]да қўллаш мумкин. Тадқиқотнинг чекловлари: [чекловлар…].",
          ],
          ["=III.2"],
          ["Тадқиқотнинг илмий янгилиги [асосий янгилик…]дан иборат.", "Натижаларнинг ишончлилиги [мезон…] билан тасдиқланди.", "Натижалар [ташкилот…]да жорий этилиб, [самара…]га эришилди."],
        ],
      },
      akirish: [
        ["Мавзунинг долзарблиги", "[Соҳа…]да [тадқиқот объекти…] муҳим ўрин тутади. [Долзарбликни кўрсатадиган рақам ёки далил…]."],
        ["Ҳал этилаётган муаммо", "Ҳозиргача [ҳал этилмаган масала…] етарлича ўрганилмаган. Бу [қандай салбий оқибат…]га олиб келмоқда."],
        ["Тадқиқот мақсади", "Тадқиқотнинг мақсади – [мақсад…]."],
        ["Тадқиқот вазифалари", "Тадқиқотда қуйидаги вазифалар ҳал этилди: [вазифалар, нуқтали вергул билан…]."],
      ],
      asosiy: [
        ["Тадқиқот усуллари", "Тадқиқотда [усуллар…] усулларидан фойдаланилган. Маълумотлар [манба ва давр…] бўйича тўпланган."],
        ["Илмий янгилик", "Тадқиқотнинг илмий янгилиги шундаки, [янгиликлар…]."],
        [
          "Тадқиқот натижалари",
          "Диссертацияда қуйидаги асосий натижалар олинди: [натижалар, боблар тартибида…].",
          "Тадқиқот босқичлари расмда келтирилган {rasm}.",
          "@rasm Тадқиқот босқичлари",
          "Шу тариқа тадқиқот мақсадига эришилди, белгиланган вазифалар бажарилди: [далил…].",
        ],
        ["Натижаларнинг ишончлилиги", "Натижаларнинг ишончлилиги [танланма ҳажми, статистик мезон, тажриба такрори…] билан асосланади."],
        ["Қўлланиш доираси", "Натижаларни [қўлланиш доираси…]да қўллаш мумкин."],
        ["Илмий ва амалий аҳамияти", "Илмий аҳамияти [илмий аҳамияти…] билан, амалий аҳамияти [амалий аҳамияти…] билан изоҳланади. Натижалар [ташкилот…]да жорий этилган."],
      ],
    },
    ru: {
      rasm: "Место для рисунка",
      annotatsiya: [
        "В диссертации исследован вопрос [совершенствования, развития…] [объект исследования…]. Цель исследования – [цель, одним предложением…].",
        "В исследовании использованы методы [примененные методы…]. В результате разработан [основной научный результат…], который [где и как проверен…].",
        "Результаты можно использовать в [организация или отрасль…]. Диссертация состоит из введения, глав ({n}), заключения и списка использованной литературы.",
        "Ключевые слова: [5–10 слов или словосочетаний через запятую…].",
      ],
      kirish: [
        "Диссертация посвящена теме “[тема исследования…]”. Сегодня в сфере [отрасль…] остается актуальной проблема: [проблема, одним предложением…].",
        "Цель исследования – [цель…]. Для ее достижения поставлены задачи: [основные задачи, кратко…].",
        "Объект исследования – [объект…], предмет – [предмет…].",
        "Основной результат работы состоит в том, что [важнейший научный результат, одно-два предложения…].",
        "Диссертация состоит из введения, глав ({n}), заключения и списка использованной литературы. Объем текста – [число…] с., рисунков – [число…], таблиц – [число…].",
      ],
      xulosa: [
        "По результатам исследования на тему “[тема исследования…]” сделаны следующие выводы:",
        "1. В ходе решения задачи [первая задача…] обоснована [выявленная закономерность или факт…].",
        "2. В ходе решения задачи [вторая задача…] предложено [разработанное решение…]. Оно улучшает [показатель…] на [число…] процентов.",
        "3. Рекомендуется [организация-пользователь…]: [предложение или рекомендация…].",
        "4. В дальнейшем целесообразно изучить [перспективное направление исследований…].",
      ],
      tahliliy: [
        "Диссертация подготовлена на основе научных статей ([число…]). Их объединяет научная проблема: [общая научная проблема…].",
        "Актуальность темы определяется тем, что [причина, с фактами или цифрами…].",
        "Цель исследования – [цель…]. Задачи: [задачи в порядке статей…].",
        "В исследовании использованы методы [методы…]. Научная новизна состоит в том, что [новизна…].",
        "В первой статье установлено: [результат…]. Вторая статья дополняет ее: [как развивает результат…].",
        "Область применения результатов – [область применения…]. Их научная значимость – [научная значимость…], практическая значимость – [практическая значимость…].",
        "Личный вклад соискателя в статьях с соавторами: [что выполнено, по статьям…].",
        "#[НАЗВАНИЕ ПЕРВОЙ СТАТЬИ…]",
        "Статья опубликована: [журнал, год, номер, страницы, DOI…]. Она раскрывает задачу [какая задача…] и связана со статьей [какая статья…].",
        "[Текст статьи в опубликованном виде, без изменений…]",
      ],
      boblar: {
        I: [
          "ТЕОРЕТИКО-МЕТОДОЛОГИЧЕСКИЕ ОСНОВЫ [ОБЪЕКТ ИССЛЕДОВАНИЯ…]",
          [
            "Актуальность темы и проблема исследования",
            "В развитии сферы [отрасль…] важное место занимает [объект исследования…]. По данным [источник и год…], [цифра или факт, показывающие актуальность…] [ссылка на источник…].",
            "При этом вопрос [нерешенный вопрос…] изучен недостаточно. Это приводит к [какие последствия…]. Отсюда вытекает проблема исследования: [проблема, одним предложением…].",
          ],
          [
            "Анализ отечественных и зарубежных исследований по теме",
            "Среди зарубежных ученых [какой аспект…] исследовали [авторы…] [ссылка на источник…]. Они пришли к выводу, что [основной вывод…].",
            "В Узбекистане [какой аспект…] изучали [авторы…] [ссылка на источник…]. Основное внимание в этих работах уделено [чему…].",
            "Анализ показывает, что открытым остается вопрос [научный пробел…]. Диссертация направлена на восполнение этого пробела.",
          ],
          [
            "Цель, задачи и методы исследования",
            "Цель исследования – разработать [модель, метод, предложения…] для [какого результата в отношении объекта…].",
            "Задачи исследования:",
            "– проанализировать и систематизировать теоретические основы [объект…];",
            "– оценить [современное состояние…] и выявить основные факторы;",
            "– разработать и проверить [модель, метод, механизм…];",
            "– дать рекомендации по внедрению результатов в практику.",
            "Объект исследования – [что изучается…]. Предмет исследования – [какая сторона, отношение или процесс…].",
            "Теоретико-методологическую основу исследования составляют [теории, концепции, труды ученых…]. В исследовании использованы методы [анализ, синтез, сравнение, опрос, эксперимент…].",
          ],
          ["В главе уточнено содержание понятия [понятие или подход…].", "Анализ литературы выявил [научный пробел…].", "Обоснованы цель, задачи и методы исследования."],
        ],
        II: [
          "АНАЛИЗ СОВРЕМЕННОГО СОСТОЯНИЯ [ОБЪЕКТ ИССЛЕДОВАНИЯ…]",
          [
            "Материалы исследования и порядок сбора данных",
            "Исследование проведено: [место и период…]. Оно охватило [объем выборки, материалы или источники…].",
            "Данные собраны с помощью [способ сбора…] и обработаны с использованием [программа или статистический метод…]. Этапы исследования показаны на рисунке {rasm}.",
            "@rasm Этапы исследования",
          ],
          [
            "Оценка современного состояния [объект…]",
            "Современное состояние оценено по показателям [показатели…]. Результаты приведены в таблице {jadval}.",
            "@jadval Динамика основных показателей|Показатель|[1-й год…]|[2-й год…]|[Название показателя, единица…]",
            "Из таблицы видно, что [показатель…] за [период…] [вырос или снизился…] на [число…] процентов. Это объясняется тем, что [причина…].",
          ],
          [
            "Факторы, влияющие на [объект…], и существующие проблемы",
            "Анализ выявил основные факторы, влияющие на [объект…]: [факторы…].",
            "Наиболее сильное влияние оказывает [фактор…], поскольку [доказательство…].",
            "Существующие проблемы состоят в следующем: [проблемы по степени важности…].",
          ],
          [
            "За [период…] наблюдалось [основное изменение…].",
            "Установлено, что на [объект…] сильнее всего влияют [основные факторы…].",
            "Выявленные проблемы показали необходимость разработать [предлагаемое решение…].",
          ],
        ],
        III: [
          "ПУТИ СОВЕРШЕНСТВОВАНИЯ [ОБЪЕКТ ИССЛЕДОВАНИЯ…]",
          [
            "Разработка [модель, метод или механизм…]",
            "Для решения проблем, выявленных во второй главе, предлагается [модель, метод или механизм…]. Составные части: [составные части…].",
            "Предложенное решение отличается от существующих тем, что [основное отличие…].",
            "В результате проверки [показатель…] улучшился на [число…] процентов. Это можно объяснить тем, что [научная интерпретация…].",
          ],
          [
            "Научная новизна и достоверность результатов",
            "Научная новизна исследования состоит в следующем:",
            "– [первый пункт новизны: что и на какой основе разработано…];",
            "– [второй пункт новизны…].",
            "Личный научный вклад соискателя: [самостоятельно выполненная работа…].",
            "Достоверность результатов подтверждается [объем выборки, статистический критерий, повторность опытов…]. Область их применения – [область и границы применения…].",
          ],
          [
            "Научная и практическая значимость результатов, их внедрение",
            "Научная значимость результатов состоит в том, что [вклад в теорию…]. Практическая значимость состоит в том, что их может использовать [кто и для чего…].",
            "Результаты внедрены в деятельность [организация…] ([название, дата и номер документа…]). Экономический эффект – [сумма или процент…], социальная значимость – [значимость…].",
            "Результаты обсуждены на международных ([число…]) и республиканских ([число…]) научных конференциях.",
            "По теме диссертации опубликовано научных работ – [число…], в том числе статей в журналах – [число…].",
          ],
          [
            "Разработан [модель, метод или механизм…], проверка которого показала [результат…].",
            "Достоверность результатов подтверждена [критерий…].",
            "Результаты внедрены в [организация…], достигнут [эффект…].",
          ],
        ],
        S: [
          "КОНЦЕПТУАЛЬНАЯ МОДЕЛЬ РАЗВИТИЯ [ОБЪЕКТ ИССЛЕДОВАНИЯ…]",
          [
            "Принципы и структура концепции",
            "На основе анализа, проведенного во второй главе, предлагается концепция [название концепции…]. Она опирается на принципы [принципы…].",
            "Составные части концепции: [составные части…]. Они связаны между собой через [характер связи…].",
          ],
          [
            "Разработка [модель или метод…]",
            "На основе концепции разработан [модель или метод…]. Исходные данные – [данные…], результат – [результат…].",
            "Предложенное решение отличается от существующих тем, что [основное отличие…].",
          ],
          [
            "Проверка модели и оценка результатов",
            "Проверка проведена: [место, период, участники…]. Контрольная группа или база сравнения – [с чем сравнивали…].",
            "В результате проверки [показатель…] улучшился на [число…] процентов. Достоверность различий проверена с помощью [статистический критерий…].",
          ],
          ["Разработана концепция [название концепции…].", "На ее основе создан [модель или метод…].", "Проверка подтвердила [основной результат…]."],
        ],
        IV: [
          "РЕЗУЛЬТАТЫ ИССЛЕДОВАНИЯ, ИХ ЗНАЧИМОСТЬ И ВНЕДРЕНИЕ",
          [
            "Интерпретация результатов и научная новизна",
            "Полученные результаты [согласуются или расходятся…] с данными [предыдущие исследования…]. Это можно объяснить тем, что [научная интерпретация…] [ссылка на источник…].",
            "=III.1.0",
            "=III.1.1",
            "=III.1.2",
            "=III.1.3",
          ],
          [
            "Достоверность и область применения результатов",
            "Достоверность результатов подтверждается [объем выборки, статистический критерий, повторность опытов…].",
            "Область применения результатов – [область применения…]. Ограничения исследования: [ограничения…].",
          ],
          ["=III.2"],
          ["Научная новизна исследования состоит в том, что [основная новизна…].", "Достоверность результатов подтверждена [критерий…].", "Результаты внедрены в [организация…], достигнут [эффект…]."],
        ],
      },
    },
    en: {
      rasm: "The figure goes here",
      annotatsiya: [
        "The dissertation examines how to [improve, develop…] [object of research…]. The aim of the research is [aim, in one sentence…].",
        "The research used [methods applied…]. As a result, [main scientific result…] was developed and [where and how it was tested…].",
        "The results can be used in [organisation or field…]. The dissertation consists of an introduction, {n} chapters, a conclusion and a list of references.",
        "Keywords: [5–10 words or phrases, separated by commas…].",
      ],
      kirish: [
        "This dissertation is devoted to the topic “[research topic…]”. In the field of [field…], the following problem remains relevant today: [problem, in one sentence…].",
        "The aim of the research is [aim…]. To achieve it, the following objectives were set: [main objectives, briefly…].",
        "The object of the research is [object…], and its subject is [subject…].",
        "The main result of the work is that [most important scientific result, one or two sentences…].",
        "The dissertation consists of an introduction, {n} chapters, a conclusion and a list of references. The text is [number…] pages long and contains [number…] figures and [number…] tables.",
      ],
      xulosa: [
        "The research on the topic “[research topic…]” led to the following conclusions:",
        "1. Work on [first objective…] substantiated [pattern or fact established…].",
        "2. Work on [second objective…] produced [solution developed…]. It improves [indicator…] by [number…] per cent.",
        "3. It is recommended that [user organisation…] [proposal or recommendation…].",
        "4. Future research should examine [promising line of research…].",
      ],
      tahliliy: [
        "The dissertation is based on [number…] research articles. They share one scientific problem: [common scientific problem…].",
        "The topic is relevant because [reason, with facts or figures…].",
        "The aim of the research is [aim…]. Its objectives are [objectives, in the order of the articles…].",
        "The research used [methods…]. Its scientific novelty is that [novelty…].",
        "The first article established [result…]. The second article extends it by [how it develops the result…].",
        "The results apply to [scope of application…]. Their scientific significance is [scientific significance…], and their practical significance is [practical significance…].",
        "The author’s personal contribution to the co-authored articles: [work done, by article…].",
        "#[TITLE OF THE FIRST ARTICLE…]",
        "The article was published in [journal, year, issue, pages, DOI…]. It addresses [which objective…] and is related to [which article…].",
        "[Article text as published, without changes…]",
      ],
      boblar: {
        I: [
          "THEORETICAL AND METHODOLOGICAL FOUNDATIONS OF [OBJECT OF RESEARCH…]",
          [
            "Relevance of the topic and the research problem",
            "[Object of research…] plays an important role in the development of [field…]. According to [source and year…], [figure or fact showing relevance…] [citation…].",
            "However, [unresolved question…] has not been studied sufficiently. This leads to [negative consequence…]. The research problem follows from this: [problem, in one sentence…].",
          ],
          [
            "Review of national and international research",
            "Among international scholars, [authors…] studied [aspect…] [citation…]. They concluded that [main conclusion…].",
            "In Uzbekistan, [authors…] studied [aspect…] [citation…]. These works focus mainly on [focus…].",
            "The review shows that [research gap…] remains an open question. This dissertation aims to fill that gap.",
          ],
          [
            "Aim, objectives and methods of the research",
            "The aim of the research is to develop [model, method, proposals…] in order to [intended result for the object…].",
            "The objectives of the research are:",
            "– to analyse and systematise the theoretical foundations of [object…];",
            "– to assess [current state…] and identify the main factors;",
            "– to develop and test [model, method, mechanism…];",
            "– to give recommendations for putting the results into practice.",
            "The object of the research is [what is studied…]. The subject of the research is [which aspect, relation or process…].",
            "The theoretical and methodological basis of the research is [theories, concepts, scholars’ works…]. The research used [analysis, synthesis, comparison, survey, experiment…].",
          ],
          ["The chapter clarified the meaning of [concept or approach…].", "The literature review revealed [research gap…].", "The aim, objectives and methods of the research were substantiated."],
        ],
        II: [
          "ANALYSIS OF THE CURRENT STATE OF [OBJECT OF RESEARCH…]",
          [
            "Research materials and data collection",
            "The research was carried out in [place and period…]. It covered [sample size, materials or sources…].",
            "The data were collected by [collection method…] and processed with [software or statistical method…]. The stages of the research are shown in the figure {rasm}.",
            "@rasm Stages of the research",
          ],
          [
            "Assessment of the current state of [object…]",
            "The current state was assessed by [indicators…]. The results are given in the table {jadval}.",
            "@jadval Changes in the main indicators|Indicator|[Year 1…]|[Year 2…]|[Indicator name, unit…]",
            "The table shows that [indicator…] [rose or fell…] by [number…] per cent over [period…]. This is explained by [reason…].",
          ],
          [
            "Factors affecting [object…] and existing problems",
            "The analysis identified the main factors affecting [object…]: [factors…].",
            "The strongest of them is [factor…], because [evidence…].",
            "The existing problems are as follows: [problems, in order of importance…].",
          ],
          [
            "Over [period…], [main change…] was observed.",
            "It was established that [main factors…] have the strongest effect on [object…].",
            "The problems identified showed the need to develop [proposed solution…].",
          ],
        ],
        III: [
          "WAYS TO IMPROVE [OBJECT OF RESEARCH…]",
          [
            "Development of [model, method or mechanism…]",
            "To solve the problems identified in the second chapter, [model, method or mechanism…] is proposed. It consists of [components…].",
            "The proposed solution differs from existing ones in that [main difference…].",
            "When it was tested, [indicator…] improved by [number…] per cent. This can be explained by [scientific interpretation…].",
          ],
          [
            "Scientific novelty and reliability of the results",
            "The scientific novelty of the research is as follows:",
            "– [first point of novelty: what was developed and on what basis…];",
            "– [second point of novelty…].",
            "The author’s personal scientific contribution is [work done independently…].",
            "The reliability of the results is supported by [sample size, statistical test, repeated experiments…]. They can be applied in [scope and limits of application…].",
          ],
          [
            "Scientific and practical significance of the results and their implementation",
            "The scientific significance of the results is [contribution to theory…]. Their practical significance is that they can be used by [who and for what…].",
            "The results have been implemented at [organisation…] ([document name, date and number…]). The economic effect is [amount or per cent…], and the social significance is [significance…].",
            "The results were discussed at [number…] international and [number…] national research conferences.",
            "On the topic of the dissertation, [number…] works have been published, including [number…] journal articles.",
          ],
          [
            "[Model, method or mechanism…] was developed, and testing showed [result…].",
            "The reliability of the results was confirmed by [test…].",
            "The results were implemented at [organisation…], achieving [effect…].",
          ],
        ],
        S: [
          "A CONCEPTUAL MODEL FOR DEVELOPING [OBJECT OF RESEARCH…]",
          [
            "Principles and structure of the concept",
            "Based on the analysis in the second chapter, the concept of [concept name…] is proposed. It rests on the principles of [principles…].",
            "The concept consists of [components…]. They are linked through [nature of the link…].",
          ],
          [
            "Development of [model or method…]",
            "On the basis of the concept, [model or method…] was developed. Its input is [data…], and its output is [result…].",
            "The proposed solution differs from existing ones in that [main difference…].",
          ],
          [
            "Testing the model and evaluating the results",
            "The model was tested in [place, period, participants…]. The control group or basis for comparison was [what it was compared with…].",
            "In the test, [indicator…] improved by [number…] per cent. The significance of the difference was checked with [statistical test…].",
          ],
          ["The concept of [concept name…] was developed.", "On its basis, [model or method…] was created.", "Testing confirmed [main result…]."],
        ],
        IV: [
          "RESEARCH RESULTS, THEIR SIGNIFICANCE AND IMPLEMENTATION",
          [
            "Interpretation of the results and scientific novelty",
            "The results [agree or disagree…] with those of [earlier studies…]. This can be explained by [scientific interpretation…] [citation…].",
            "=III.1.0",
            "=III.1.1",
            "=III.1.2",
            "=III.1.3",
          ],
          [
            "Reliability and scope of application of the results",
            "The reliability of the results is supported by [sample size, statistical test, repeated experiments…].",
            "The results can be applied in [scope of application…]. The limitations of the research are [limitations…].",
          ],
          ["=III.2"],
          [
            "The scientific novelty of the research is [main novelty…].",
            "The reliability of the results was confirmed by [test…].",
            "The results were implemented at [organisation…], achieving [effect…].",
          ],
        ],
      },
      akirish: [
        "[Object of research…] plays an important role in [field…]. [Figure or fact showing relevance…].",
        "So far, [unresolved question…] has not been studied sufficiently. This leads to [negative consequence…].",
        "The aim of the research is [aim…].",
        "The research addressed the following objectives: [objectives, separated by semicolons…].",
      ],
      asosiy: [
        "The research used [methods…]. The data were collected from [source and period…].",
        "The scientific novelty of the research is that [points of novelty…].",
        "The dissertation produced the following main results: [results, chapter by chapter…].",
        "The aim of the research was achieved and its objectives were fulfilled: [evidence…].",
        "The reliability of the results is supported by [sample size, statistical test, repeated experiments…]. The results can be applied in [scope of application…].",
        "Their scientific significance is [scientific significance…], and their practical significance is [practical significance…]. The results have been implemented at [organisation…].",
      ],
    },
  });
  const BOBLAR = { PhD: ["I", "II", "III"], DSc: ["I", "II", "S", "IV"] };
  /** Namunadan qolgan, to'ldirilmagan joy */
  const BOSH = /\[[^\[\]]*\p{L}[^\[\]]*…\]/u;

  /** Matnlarni tuzilma.js dagi qatorlarga o'giradi. n: rasm va jadval raqami ("2.1", avtoreferatda "1") */
  const qatorlar = (til, a, n) => a.flatMap((x) => {
    if (x[0] === "#") return [[1, x.slice(1)]];
    const m = x.match(/^@(rasm|jadval) (.*)$/);
    if (!m) return [[0, x.replace("{rasm}", At.havolasi(til, "rasm", n, true)).replace("{jadval}", At.havolasi(til, "jadval", n, true))]];
    const raqam = At.yozuvi(til, m[1], n), [nom, ...katak] = m[2].split("|");
    return m[1] === "rasm" ? [["rasm", `[${MATN[til].rasm}…]`], ["rasmNomi", `${raqam}. ${nom}`]]
      : [["raqam", raqam], ["nom", nom], ["jadval", [katak.slice(0, 3), [katak[3], "", ""]]]];
  });

  /**
   * @param {string} til @param {"PhD"|"DSc"} daraja @param {string} [mavzu] titul uchun kiritilgan mavzu: kirish va xulosaga ham yoziladi
   * @returns {Object<string, any>} tuzilma.js TARTIB dagi kalit -> qatorlar; bob(n) -> {nomi, paragraflar: [nomi, qatorlar][], xulosa} yoki null
   */
  function ol(til, daraja, mavzu) {
    const m = MATN[til], e = MATN.en, N = At.NOMLAR, soni = String(BOBLAR[daraja].length), r = {};
    const qism = (t, nom, a) => [[1, N[t][nom]], ...qatorlar(t, a.map((x) => (mavzu && t === til ? x.replace(/“\[[^\]]*…\]”/, () => `“${mavzu}”`) : x).replace("{n}", soni)), "1")];
    for (const k of ["annotatsiya", "kirish", "tahliliy", "xulosa"]) r[k] = qism(til, k, m[k]);
    if (m.akirish && At.ozbekcha(til)) { // avtoreferat: o'zbekcha va inglizcha
      const b = (k, a) => [[1, N[til][k]], ...a.flatMap(([nom, ...x]) => [[2, nom], ...qatorlar(til, x, "1")])];
      Object.assign(r, { "uz.kirish": b("kirish", m.akirish), "uz.asosiy": b("asosiy", m.asosiy), "uz.xulosa": r.xulosa,
        "en.kirish": qism("en", "kirish", e.akirish), "en.asosiy": qism("en", "asosiy", e.asosiy), "en.xulosa": qism("en", "xulosa", e.xulosa) });
    }
    r.bob = (n) => {
      const b = m.boblar[BOBLAR[daraja][n - 1]];
      if (!b) return null;
      const och = (p) => { const x = p[0].match(/^=(\w+)\.(\d)$/); return x ? m.boblar[x[1]][+x[2] + 1] : p; };
      const matn = (x) => { const y = x.match(/^=(\w+)\.(\d)\.(\d)$/); return y ? m.boblar[y[1]][+y[2] + 1][+y[3] + 1] : x; };
      return { nomi: b[0], paragraflar: b.slice(1, 4).map(och).map(([nom, ...x]) => [nom, qatorlar(til, x.map(matn), `${n}.1`)]), xulosa: b[4].map((x, i) => [0, `${i + 1}. ${x}`]) };
    };
    return r;
  }
  return { MATN, BOBLAR, BOSH, ol };
});
