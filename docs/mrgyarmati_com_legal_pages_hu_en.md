# mrgyarmati.com – Jogi dokumentumok (magyar és angol)

**Cél:** a mrgyarmati.com weboldal jogi oldalainak tartalmi alapja, Claude Code általi implementáláshoz.

**Dokumentumok:** Adatkezelési tájékoztató / Privacy Notice; Süti- és külső tartalmakra vonatkozó tájékoztató / Cookie Policy; Felhasználási feltételek / Terms of Use.

**Tervezett hatálybalépés / Last updated:** 2026. december 6.

> **Publikálás előtti kötelező ellenőrzés:** ez egy az ismert technikai felépítéshez igazított, részletes kiinduló szöveg, nem ügyvédi jogi vélemény. A szögletes zárójelben lévő mezőket publikálás előtt ki kell tölteni vagy el kell távolítani. A dokumentumok csak akkor tekinthetők késznek, ha a weboldal tényleges adatkezelése, sütijei, newsletter folyamata és szolgáltatói szerződései megfelelnek a leírtaknak.

## Ismert technikai környezet

| Szolgáltatás | Felhasználás | Ismert helyzet |
|---|---|---|
| Vercel | Hosting, deployment, webes kiszolgálás és technikai naplók | Aktív; a konkrét futtatási régió és naplózási beállítások ellenőrzendők |
| Neon | PostgreSQL adatbázis; production adatbázis | Aktív; EU – Frankfurt |
| Cloudflare R2 | Objektumtárolás, képek és médiafájlok | Aktív; Western Europe Location Hint. Ez optimalizálási jelzés, nem garantált adattárolási hely |
| Payload CMS | CMS és hírlevél-feliratkozási folyamat | Aktív |
| Resend | Hírlevél e-mailek kézbesítése | Aktív; a küldési régió Írország (`eu-west-1`), de a Resend dokumentációja szerint a tárolt ügyféladatok az Egyesült Államokban vannak |
| YouTube | Beágyazott videók | Tervezett; kattintásra betöltődő megoldás |
| Google Analytics | Webanalitika | Még nem aktív |
| Google Ads | Hirdetési / konverziómérési technológiák | Még nem aktív |
| Google AdSense | Hirdetések megjelenítése | Még nem aktív |

## Publikálás előtti változók és ellenőrzések

Claude Code ne találgassa és ne töltse ki önállóan az alábbiakat.

- `[PRIVACY_CONTACT_EMAIL]` – működő, rendszeresen ellenőrzött adatvédelmi kapcsolattartási e-mail-cím. Például `hello@mrgyarmati.com`, de csak akkor használd, ha a postafiók már létrejött és fogad leveleket.
- Ellenőrizni kell a Vercel csomagot, a futtatási régiókat, a logok tartalmát és megőrzési idejét, valamint a vonatkozó adatfeldolgozási feltételeket.
- Ellenőrizni kell a Neon és Cloudflare szerződéses adatfeldolgozási feltételeit és alfeldolgozóit.
- A Cloudflare R2 Western Europe Location Hint nem jelent garantált európai adattárolást. A dokumentum ezt nem állíthatja.
- A Resend küldési régiója Írország (`eu-west-1`): ez azt határozza meg, honnan irányítják és küldik ki az e-maileket. Ez nem azonos az adattárolási régióval. A Resend saját tájékoztatója szerint az ügyféladatokat – többek között az üzenettartalmat, kézbesítési naplókat, webhook-adatokat és fiókadatokat – az Egyesült Államokban tárolja. Az aktuális DPA-t és az Egyesült Királyságra alkalmazható adattovábbítási garanciákat a Resend-fiókban ellenőrizni kell.
- A hírlevél-feliratkozási űrlap tényleges mezőit ellenőrizni kell. Az alábbi szöveg e-mail-címmel számol; ne adj hozzá név- vagy más adatmezőt, ha azt a weboldal nem kéri.
- A hírlevélhez legyen külön, alapértelmezetten üres hozzájárulási jelölőnégyzet, egyértelmű szöveggel. A feliratkozás legyen önkéntes, és minden levél tartalmazzon működő leiratkozási lehetőséget.
- Ellenőrizni kell, hogy a Payload/Neon pontosan milyen adatokat és hozzájárulási bizonyítékot tárol (például feliratkozás időpontja, státusza, megerősítés és leiratkozás időpontja). A Privacy Notice csak a ténylegesen tárolt mezőket nevezze meg.
- Ellenőrizni kell, hogy a Resend open tracking vagy click tracking funkciói aktívak-e. Ha igen, a tájékoztatót és a hozzájárulási megoldást ennek megfelelően ki kell egészíteni, vagy ezeket a funkciókat ki kell kapcsolni.
- YouTube-előnézeti képet lehetőleg saját tárhelyről / R2-ről töltsön be az oldal. A kattintás előtt ne történjen kérés a YouTube vagy Google szerverei felé (ne tölts be távoli YouTube-thumbnailt, iframe-et, IFrame API-t vagy külső scriptet a háttérben).
- A YouTube-lejátszó csak a látogató külön kattintására töltődjön be, a `youtube-nocookie.com` domain használatával, és a gomb mellett legyen rövid, jól látható tájékoztatás arról, hogy a videó betöltésekor a YouTube adatokat kezelhet.
- A weboldal összes sütijét, local storage- és hasonló technológiáját tényleges böngészőben és forráskódban le kell ellenőrizni. A Cookie Policy végleges süti-listáját csak az audit után szabad kiegészíteni.
- Google Analytics, Google Ads és AdSense jelenleg nem aktív. Ezeket ne telepítsd és ne töltsd be addig, amíg a megfelelő adatvédelmi tájékoztatás és – ahol szükséges – előzetes hozzájárulás-kezelés nincs kész.
- AdSense aktiválásakor ellenőrizni kell a Google aktuális UK/EEA CMP-követelményeit; személyre szabott hirdetéseknél a Google által tanúsított, IAB TCF-kompatibilis CMP-re lehet szükség.
- Ha később fiókok, kommentek, kapcsolatfelvételi űrlapok, fizetések, letöltések vagy felhasználói feltöltések jelennek meg, a dokumentumokat az új adatkezelésekhez igazítva frissíteni kell.

---

# 1. Adatkezelési tájékoztató (HU)

**Utoljára frissítve:** 2026. december 6.

## 1. Ki kezeli az adataidat?

A mrgyarmati.com weboldalt Peter Gyarmati üzemelteti magánszemélyként. A weboldalon keresztül kezelt személyes adatok adatkezelője Peter Gyarmati.

Adatvédelmi kérdés, hozzáférési vagy törlési kérelem esetén ezen az e-mail-címen érhetsz el: **[PRIVACY_CONTACT_EMAIL]**.

A weboldal játékfejlesztéssel, saját projektekkel, technikai kísérletekkel és ezek dokumentálásával foglalkozó személyes weboldal. Jelenleg nem kínál felhasználói fiókokat, fizetős előfizetést vagy online vásárlási lehetőséget.

## 2. Milyen adatokat kezelhetek?

### A weboldal használata során

A weboldal kiszolgálása, biztonsága és hibakeresése érdekében a tárhely- és infrastruktúra-szolgáltatók technikai adatokat kezelhetnek. Ezek közé tartozhat az IP-cím, a böngésző és az eszköz technikai adatai, a kért oldal vagy fájl címe, a hivatkozó oldal, a kérés időpontja, valamint a szerver- és hibanaplók adatai.

A pontosan rögzített adatok és azok megőrzési ideje a használt szolgáltatók és a beállított naplózási funkciók függvénye.

### Hírlevél-feliratkozás

Ha feliratkozol a hírlevélre, a feliratkozáshoz szükséges adatokat kezelem. Ez jelenleg elsősorban az e-mail-címed. A hírlevélrendszer működésétől függően a feliratkozás státuszát, a hozzájárulás időpontját, a megerősítés vagy leiratkozás tényét, valamint a kézbesítéshez szükséges technikai adatokat is kezelhetem.

A hírlevél célja, hogy e-mailben értesítést küldjek, amikor új bejegyzés jelenik meg a mrgyarmati.com oldalon. Nem szeretnék kéretlen, gyakori leveleket küldeni. A feliratkozás önkéntes, és bármikor leiratkozhatsz.

A feliratkozás csak akkor legyen élesítve, ha az űrlap külön, előre be nem jelölt és egyértelmű hozzájárulást kér, és a rendszer rögzíti a hozzájárulás tényét. Minden hírlevélben működő leiratkozási lehetőséget kell biztosítani.

### Kapcsolatfelvétel

Ha e-mailben kapcsolatba lépsz velem, kezelem az üzenetedben megadott adatokat – például az e-mail-címedet, a nevedet, ha megadod, valamint az üzenet tartalmát – azért, hogy válaszolni tudjak.

## 3. Mire és milyen jogalapon használom az adatokat?

| Cél | Kezelt adatok | Jogalap |
|---|---|---|
| A weboldal működtetése, kiszolgálása és biztonsága | Technikai adatok, naplók, IP-cím és kérésadatok, amennyiben a szolgáltatók rögzítik | Jogos érdek: a weboldal biztonságos és megbízható működtetése |
| Hírlevél küldése | E-mail-cím, feliratkozási és hozzájárulási státusz, kézbesítési adatok | Hozzájárulás; az e-mailes marketingre vonatkozó PECR-szabályok betartásával |
| Megkeresések megválaszolása | Az üzenetben megadott kapcsolattartási adatok és az üzenet tartalma | Jogos érdek a megkeresés megválaszolására, illetve az adott esetben szükséges szerződéskötést megelőző lépések |
| Jogszabályi kötelezettségek teljesítése | A kötelezettség teljesítéséhez szükséges adatok | Jogi kötelezettség |
| Külső videó betöltése | A kattintás után a YouTube által kezelt technikai adatok | A lejátszó csak a látogató kifejezett kattintása után tölt be; a YouTube saját adatkezelési feltételei és jogalapjai vonatkoznak a YouTube által végzett adatkezelésre |

A jogos érdeken alapuló adatkezeléseknél csak olyan adatokat használok, amelyek a megjelölt célhoz szükségesek, és figyelembe veszem az érintettek jogait és észszerű elvárásait.

## 4. Hírlevél és e-mailes értesítések

A hírlevélre külön, önkéntes hozzájárulással iratkozhatsz fel. A feliratkozás nem lehet más funkció vagy szolgáltatás igénybevételének feltétele.

A feliratkozás célja új blogbejegyzések e-mailes bejelentése. A feliratkozáskor megadott címet nem értékesítem, és nem adom át másoknak saját, független marketingjük céljára.

Bármikor leiratkozhatsz a hírlevelekben található leiratkozási hivatkozással, vagy az adatvédelmi kapcsolattartási címen küldött kéréssel. A leiratkozás után nem küldök több hírlevelet erre a címre. A leiratkozási kérelem teljesítéséhez a rendszer minimális tiltólistás adatot megőrizhet annak érdekében, hogy a címedre később se küldjön újra levelet.

A hírlevél kezeléséhez a Payload CMS-t és a Neon adatbázist használom. Az e-mailek kézbesítését a Resend végzi. A Resend a címzett e-mail-címét, az üzenet tartalmát és a kézbesítéshez kapcsolódó technikai adatokat dolgozhatja fel.

## 5. Kik vesznek részt az adatkezelésben?

A weboldal működtetéséhez az alábbi szolgáltatókat használom:

| Szolgáltató | Feladat | Adatkezeléssel kapcsolatos tudnivaló |
|---|---|---|
| Vercel | Webhosting, deployment, webes kiszolgálás | Technikai kérések és működési/biztonsági adatok feldolgozására kerülhet sor. A pontos régiók és alfeldolgozók a Vercel aktuális dokumentációjától és a csomagtól függenek. |
| Neon | PostgreSQL adatbázis | A production adatbázis régiója EU – Frankfurt. A hírlevél-feliratkozási adatok itt tárolhatók. |
| Cloudflare R2 | Képek és más objektumok tárolása és kiszolgálása | A bucket Western Europe Location Hint beállítást használ. Ez csak földrajzi optimalizálási jelzés, nem garantálja, hogy minden adat kizárólag Nyugat-Európában marad. |
| Payload CMS | Tartalomkezelő és hírlevél-feliratkozási folyamat | A weboldal alkalmazásának része; az adatokat a kapcsolódó adatbázis és e-mail-szolgáltatás tárolhatja vagy dolgozhatja fel. |
| Resend | Hírlevelek e-mailes kézbesítése | A beállított küldési régió Írország (`eu-west-1`), vagyis az e-mailek innen kerülnek kiküldésre. A Resend dokumentációja szerint a tárolt ügyféladatok – például az üzenettartalom és a kézbesítési naplók – az Egyesült Államokban vannak. Az adatkezelésre a Resend adatfeldolgozási feltételei vonatkoznak. |

A szolgáltatók a szolgáltatásuk nyújtásához szükséges mértékben, adatfeldolgozóként vagy saját adatkezelési szerepükben kezelhetnek adatokat. A szolgáltatók alfeldolgozókat is igénybe vehetnek; ezek listája és a szerződéses feltételek idővel változhatnak.

## 6. Nemzetközi adattovábbítás

A production Neon adatbázis régiója Frankfurt, az Európai Unióban.

A Cloudflare R2 bucket Western Europe Location Hint beállítást használ, de ez nem jelent garantált adattárolási helyet vagy kizárólagos európai adattárolást.

A Vercel globális infrastruktúrát és alfeldolgozókat használhat; a pontos adatfeldolgozási helyek a használt terméktől, konfigurációtól és a szolgáltató aktuális alfeldolgozói listájától függenek.

A Resendnél beállított küldési régió Írország (`eu-west-1`), amely az e-mailek útvonalát és küldési helyét határozza meg. Ez azonban nem jelenti azt, hogy a Resend az adatokat is Írországban vagy az EGT-ben tárolja. A Resend saját tájékoztatója szerint az ügyféladatokat – többek között az üzenettartalmat, kézbesítési naplókat, webhook-adatokat és fiókadatokat – az Egyesült Államokban tárolja, és elsődleges adatfeldolgozási műveletei is ott zajlanak. A Resend tájékoztatása szerint az adattovábbításokat az adatfeldolgozási megállapodásban szereplő általános szerződési feltételek, valamint az EU–USA Data Privacy Framework és annak brit kiterjesztése támogatja; a brit adattovábbításoknál a Resend a UK Addendum alkalmazását jelöli meg. A Resend-fiókban ellenőrizni kell az aktuális, aláírt adatfeldolgozási megállapodást.

A szolgáltatók adatfeldolgozási és adattovábbítási dokumentumai:

- Vercel: https://vercel.com/legal/dpa
- Neon – security and DPA information: https://neon.com/security and https://neon.com/pdf/DPA.pdf
- Cloudflare: https://www.cloudflare.com/privacypolicy/ és https://www.cloudflare.com/cloudflare-customer-dpa/
- Resend: https://resend.com/legal/dpa és https://resend.com/security/gdpr/

## 7. YouTube-videók és külső tartalmak

A weboldalon YouTube-videók jelenhetnek meg. A videólejátszót nem töltöm be automatikusan az oldal megnyitásakor. A videó csak akkor kapcsolódik a YouTube-hoz, ha külön a lejátszásra kattintasz.

A videók beágyazásához a YouTube privacy-enhanced módját, a `youtube-nocookie.com` domaint használom. A lejátszás elindításakor a böngésződ kapcsolatba léphet a YouTube/Google rendszereivel, és a szolgáltató technikai adatokat – például IP-címet, böngésző- és eszközadatokat, valamint a lejátszással kapcsolatos adatokat – kezelhet. A YouTube saját adatvédelmi tájékoztatója és feltételei is érvényesek.

A videó előnézeti képét lehetőség szerint a saját tárhelyemről szolgálom ki, hogy a lejátszás előtti oldalbetöltés ne indítson automatikus kérést a YouTube felé.

YouTube adatvédelmi tájékoztató: https://policies.google.com/privacy

## 8. Google Analytics, Google Ads és AdSense

A tájékoztató utolsó frissítésekor a Google Analytics, a Google Ads követőkódjai és a Google AdSense még nincsenek aktiválva a weboldalon.

Ha a jövőben ilyen szolgáltatásokat vezetek be, előzetesen frissítem ezt a tájékoztatót és – ahol a jogszabály megköveteli – a nem szükséges sütik vagy hasonló technológiák betöltése előtt hozzájárulást kérek. A hirdetési és analitikai eszközök nem töltődhetnek be a szükséges hozzájárulás megszerzése előtt.

## 9. Mennyi ideig őrzöm meg az adatokat?

Az adatokat csak addig őrzöm meg, ameddig az adatkezelési cél teljesítéséhez vagy jogi kötelezettség teljesítéséhez szükséges.

- **Hírlevél:** az e-mail-címet és az aktív feliratkozási adatokat addig őrzöm meg, amíg a feliratkozás aktív. Leiratkozás után a hírlevél-küldés leáll. A leiratkozás tényéhez szükséges minimális adatot addig őrizhetem meg, ameddig az a leiratkozás tiszteletben tartásához és a hozzájárulás kezelésének igazolásához szükséges.
- **Resend kézbesítési adatok:** a Resend saját megőrzési szabályai érvényesek. A Resend jelenlegi dokumentációja a Free, Pro és Scale csomagoknál 30 napos e-mail- és naplómegőrzést jelez; az Enterprise csomagnál rugalmas megőrzési beállításokat említ. Az aktuális csomag és beállítások ellenőrzendők.
- **Kapcsolati e-mailek:** az üzeneteket a megkeresés megválaszolásához és az esetleges későbbi kapcsolódó ügyek kezeléséhez szükséges ideig őrzöm meg, majd törlöm vagy anonimizálom, kivéve, ha jogi igény vagy kötelezettség miatt hosszabb megőrzés szükséges.
- **Technikai naplók:** a szolgáltatók és a beállított biztonsági/üzemeltetési folyamatok által meghatározott, a biztonság és hibakeresés céljához szükséges ideig kerülnek megőrzésre.

## 10. Milyen jogaid vannak?

A vonatkozó adatvédelmi jogszabályok alapján – az adott adatkezelés körülményeitől függően – kérheted:

- a rólad tárolt személyes adatokhoz való hozzáférést;
- a pontatlan adatok helyesbítését;
- az adatok törlését;
- az adatkezelés korlátozását;
- az adathordozhatóságot, ha annak feltételei fennállnak;
- a jogos érdeken alapuló adatkezelés elleni tiltakozást;
- a hozzájáruláson alapuló adatkezeléshez adott hozzájárulás visszavonását.

A hozzájárulás visszavonása nem teszi jogellenessé a visszavonás előtti adatkezelést. A hírlevélről bármikor leiratkozhatsz.

A kérelmedet a **[PRIVACY_CONTACT_EMAIL]** címen küldheted el. A válaszadás előtt szükség esetén és arányos módon ellenőrizhetem a személyazonosságodat.

Jogod van panaszt tenni az Egyesült Királyság adatvédelmi felügyeleti hatóságánál, az Information Commissioner's Office-nál (ICO): https://ico.org.uk/make-a-complaint/.

## 11. Biztonság

Észszerű technikai és szervezési intézkedéseket alkalmazok annak érdekében, hogy megvédjem a személyes adatokat a jogosulatlan hozzáféréstől, megváltoztatástól, elvesztéstől vagy nyilvánosságra kerüléstől. Az interneten keresztüli adattovábbítás és az elektronikus tárolás azonban nem garantál teljes biztonságot.

## 12. A tájékoztató módosítása

Ezt a tájékoztatót frissíthetem, ha a weboldal működése, az alkalmazott szolgáltatások vagy az adatkezelési szabályok megváltoznak. A módosított változat ezen az oldalon jelenik meg, a frissítés dátumával.

## 13. Kapcsolat

Adatvédelmi kérdés vagy kérelem esetén:

**Peter Gyarmati**  
E-mail: **[PRIVACY_CONTACT_EMAIL]**  
Weboldal: https://mrgyarmati.com

---

# 2. Süti- és külső tartalmakra vonatkozó tájékoztató (HU)

**Utoljára frissítve:** 2026. december 6.

## 1. Mik azok a sütik és hasonló technológiák?

A sütik (cookie-k) olyan kis adatfájlok, amelyeket a weboldal a böngésződben helyezhet el. Hasonló célra használható a helyi tárhely (local storage), pixelek, szkriptek és más technológiák is.

Ezek segíthetnek a weboldal alapvető működésében, a beállítások megjegyzésében, illetve – ha használatban vannak – a látogatottság mérésében vagy a hirdetések megjelenítésében.

## 2. Milyen technológiákat használ jelenleg az oldal?

A weboldal működéséhez szükséges technikai megoldásokon túl a Google Analytics, a Google Ads és a Google AdSense a tájékoztató frissítésekor még nem aktívak.

A weboldalon YouTube-videók jelenhetnek meg, de a videólejátszó csak akkor töltődik be, ha a látogató a lejátszásra kattint. A lejátszás előtt a weboldal nem tölthet be automatikus YouTube-iframe-et, YouTube API-t vagy Google-szkriptet. Az előnézeti képet a weboldal saját tárhelyéről kell kiszolgálni.

A ténylegesen használt sütik és hasonló technológiák listáját a weboldal technikai auditja alapján kell naprakészen tartani. Nem tüntetek fel olyan cookie-nevet, lejárati időt vagy szolgáltatót, amelyet a weboldal nem használ.

## 3. Szükséges technológiák

Bizonyos technológiák a weboldal biztonságos és megfelelő működéséhez szükségesek lehetnek – például a kérések kiszolgálásához, a biztonság fenntartásához vagy a látogatói beállítások megjegyzéséhez.

A jogszabály szerint szigorúan szükséges technológiákhoz nem kell előzetes hozzájárulást kérni. Erről azonban megfelelő tájékoztatást kell adni.

## 4. YouTube-videók

A YouTube-lejátszó csak a lejátszás gombra kattintás után töltődik be. A beágyazás a `youtube-nocookie.com` domaint használja, amely a YouTube privacy-enhanced módja.

A lejátszás elindításával a böngésződ kapcsolatba lép a YouTube/Google szolgáltatásaival. Ekkor a YouTube technikai adatokat kezelhet, és a saját szabályai szerint sütiket vagy hasonló technológiákat alkalmazhat. A YouTube adatvédelmi tájékoztatója itt érhető el: https://policies.google.com/privacy.

A kattintás előtti előnézeti képnek saját tárhelyről kell betöltődnie. Ha a weboldal a jövőben olyan külső médiaelemet használ, amely a látogató kattintása előtt adatot küld harmadik félnek, azt a megfelelő hozzájárulás-kezelés nélkül nem szabad betölteni.

## 5. Google Analytics és hirdetési technológiák

A Google Analytics, Google Ads követőkódjai és Google AdSense jelenleg nem aktívak.

Ezek későbbi aktiválása előtt frissíteni kell ezt a tájékoztatót a tényleges technológiák, célok, szolgáltatók és megőrzési idők megadásával. A nem szükséges analitikai vagy hirdetési technológiák csak a szükséges hozzájárulás megszerzése után tölthetők be, kivéve, ha egy konkrét beállítás igazolhatóan jogszabályi kivétel alá esik.

AdSense használatakor a Google aktuális brit és európai hozzájárulás-kezelési követelményeit is teljesíteni kell.

## 6. Hogyan kezelheted a sütiket?

A böngésződ beállításaiban megtekintheted, törölheted vagy letilthatod a sütiket. Fontos, hogy a szükséges technológiák letiltása a weboldal bizonyos funkcióit befolyásolhatja.

Ha a weboldal a jövőben analitikai vagy hirdetési technológiákat vezet be, olyan hozzájárulás-kezelő felületet biztosítok, amely lehetővé teszi a nem szükséges kategóriák elfogadását, elutasítását és a korábbi döntés későbbi módosítását.

## 7. Kapcsolat

A sütikkel és adatvédelemmel kapcsolatos kérdéseket a **[PRIVACY_CONTACT_EMAIL]** címen fogadom.

---

# 3. Felhasználási feltételek (HU)

**Utoljára frissítve:** 2026. december 6.

## 1. A feltételekről

A mrgyarmati.com weboldalt Peter Gyarmati üzemelteti. A weboldal játékfejlesztéssel, saját projektekkel, technikai kísérletekkel, cikkekkel és videókkal kapcsolatos tartalmakat tesz közzé.

A weboldal használatával elfogadod ezeket a felhasználási feltételeket. Ha nem értesz egyet velük, kérjük, ne használd az oldalt.

## 2. A weboldal tartalma és szellemi tulajdon

Eltérő jelzés hiányában a weboldalon közzétett szövegek, saját képek, grafikák, videók, arculati elemek és egyéb eredeti tartalmak Peter Gyarmati tulajdonát képezik, illetve azok felhasználására megfelelő jogosultsággal rendelkezem.

A tartalmakat előzetes írásos engedély nélkül nem másolhatod, nem teheted közzé újra, nem értékesítheted, és nem használhatod fel kereskedelmi célra, kivéve, ha ezt jogszabály kifejezetten megengedi, vagy az adott tartalom külön licence mást enged.

A forrás megjelölésével történő hivatkozás és a jogszabály által megengedett idézés természetesen megengedett.

## 3. Kódminták, projektek és letölthető anyagok

A cikkekben vagy projektekben megjelenő kódminták és fejlesztési példák oktatási, tájékoztatási és kísérleti céllal kerülhetnek közzétételre. A kódhoz, assetekhez vagy letölthető anyagokhoz külön licenc vagy felhasználási feltétel tartozhat. Ilyen esetben az adott licenc az irányadó.

Ha egy erőforráshoz nincs külön licenc megadva, az nem jelenti automatikusan azt, hogy korlátozás nélkül másolható, terjeszthető vagy kereskedelmi célra felhasználható.

## 4. A tartalom pontossága

Igyekszem pontos, hasznos és naprakész információkat megosztani, de a játékfejlesztési, technikai és egyéb tartalmak hibákat vagy elavult információkat tartalmazhatnak. A leírások és példák nem minősülnek szakmai, jogi, pénzügyi vagy más személyre szabott tanácsadásnak.

A kódmintákat, projekteket és technikai javaslatokat saját felelősségedre használod. Mielőtt éles vagy üzleti környezetben alkalmaznád őket, ellenőrizd és teszteld a működésüket.

## 5. Külső hivatkozások és szolgáltatások

A weboldal harmadik felek weboldalaira és szolgáltatásaira mutató hivatkozásokat, valamint – a látogató külön kattintása után – beágyazott YouTube-videókat tartalmazhat. Ezeket a külső szolgáltatásokat nem én üzemeltetem, és nem vállalok felelősséget azok tartalmáért, elérhetőségéért vagy adatkezelési gyakorlatáért.

A külső szolgáltatások használatára az adott szolgáltató saját feltételei és adatvédelmi tájékoztatója vonatkozik.

## 6. Elfogadható használat

A weboldalt jogszerűen és úgy használd, hogy az ne veszélyeztesse az oldal biztonságát, elérhetőségét vagy más látogatók használatát. Tilos például az oldal működésének szándékos zavarása, rosszindulatú kód terjesztése, jogosulatlan hozzáférési kísérlet vagy olyan automatizált tevékenység, amely aránytalan terhelést okoz vagy sérti mások jogait.

## 7. Felelősség korlátozása

A jogszabályok által megengedett mértékben nem vállalok garanciát arra, hogy a weboldal folyamatosan, hibamentesen vagy megszakítás nélkül működik, illetve hogy minden közzétett információ teljes, pontos vagy naprakész.

A jelen feltételek semmilyen módon nem korlátozzák vagy zárják ki az olyan felelősséget, amelyet a vonatkozó jogszabályok szerint nem lehet korlátozni vagy kizárni – ideértve például a csalásért, illetve a gondatlanságból eredő halálesetért vagy személyi sérülésért fennálló felelősséget.

## 8. A feltételek módosítása

A feltételeket időről időre frissíthetem. Az aktuális változat ezen az oldalon jelenik meg a frissítés dátumával. A módosítások a közzétételtől alkalmazandók.

## 9. Irányadó jog

Ezekre a feltételekre Anglia és Wales joga irányadó. Ez nem korlátozza azokat a kötelező fogyasztóvédelmi jogokat, amelyek a lakóhelyed szerinti jog alapján megillethetnek.

## 10. Kapcsolat

A feltételekkel kapcsolatos kérdéseket a **[PRIVACY_CONTACT_EMAIL]** címen küldheted el.

---

# 4. Privacy Notice (EN)

**Last updated:** 6 December 2026

## 1. Who is responsible for your information?

The website mrgyarmati.com is operated by Peter Gyarmati as an individual. Peter Gyarmati is the data controller for the personal information described in this notice.

For privacy questions or requests about your personal information, contact me at **[PRIVACY_CONTACT_EMAIL]**.

This is a personal website about game development, personal projects, technical experiments and the work behind them. The website does not currently offer user accounts, paid subscriptions or online purchases.

## 2. What information may I process?

### When you visit the website

To deliver, secure and troubleshoot the website, hosting and infrastructure providers may process technical information. This may include your IP address, browser and device information, the page or file requested, referring page, request time, and server or error log information.

The exact information recorded and how long it is kept depend on the providers and the logging features enabled for the website.

### Newsletter subscriptions

If you subscribe to the newsletter, I process the information needed to manage your subscription. This is primarily your email address. Depending on the newsletter workflow, this may also include your subscription status, the date and time of consent, confirmation or unsubscribe status, and technical information needed to deliver emails.

The newsletter is used to email you when a new post is published on mrgyarmati.com. The aim is to send relevant post notifications, not a stream of unnecessary emails. Subscription is voluntary and you can unsubscribe at any time.

The subscription form must use a separate, clear, unticked consent control. The system must record the consent and every newsletter email must include a working unsubscribe method.

### Contacting me

If you contact me by email, I process the information you include in your message – such as your email address, your name if you provide it, and the contents of your message – so that I can respond.

## 3. Why do I use your information and what is the lawful basis?

| Purpose | Information | Lawful basis |
|---|---|---|
| Operating, delivering and securing the website | Technical request data, logs and IP address where recorded by providers | Legitimate interests: keeping the website secure and reliable |
| Sending the newsletter | Email address, subscription and consent status, delivery information | Consent, together with compliance with PECR rules for electronic mail marketing |
| Replying to enquiries | Contact details and message content you provide | Legitimate interests in responding to your enquiry, or steps taken at your request before entering into a contract where relevant |
| Meeting legal obligations | Information needed to meet the relevant obligation | Legal obligation |
| Loading external video content | Technical information processed by YouTube after you choose to load a video | A user-initiated request for external content; YouTube's own privacy terms also apply |

Where I rely on legitimate interests, I use only information reasonably necessary for the stated purpose and consider your rights and reasonable expectations.

## 4. Newsletter and email updates

You can subscribe to the newsletter by giving separate and voluntary consent. Subscribing is not a condition of using any other feature or service.

The newsletter is intended to notify you by email when new blog posts are published. I do not sell newsletter addresses or provide them to other organisations for their independent marketing.

You can unsubscribe at any time using the link in a newsletter email or by contacting me at the privacy email address. Once you unsubscribe, I will stop sending newsletters to that address. I may retain a minimal suppression record for as long as needed to make sure that the address is not added back to the mailing list and to demonstrate that your request has been respected.

The newsletter workflow uses Payload CMS and a Neon database. Resend is used to deliver emails. Resend may process the recipient's email address, message content and technical delivery information.

## 5. Providers involved in operating the website

I use the following service providers:

| Provider | Role | Privacy information |
|---|---|---|
| Vercel | Website hosting, deployment and delivery | May process technical request, operational and security information. Exact regions and subprocessors depend on the product, configuration and current provider documentation. |
| Neon | PostgreSQL database | The production database is hosted in the EU – Frankfurt region. Newsletter subscription records may be stored here. |
| Cloudflare R2 | Storage and delivery of images and other objects | The bucket uses a Western Europe Location Hint. This is a location preference for optimisation, not a guarantee that all data will remain exclusively in Western Europe. |
| Payload CMS | Content management and newsletter subscription workflow | Forms part of the website application; related information may be stored or processed by the connected database and email provider. |
| Resend | Email delivery for the newsletter | The configured sending region is Ireland (`eu-west-1`), which determines where email is routed and sent from. Resend's documentation says stored customer data, including message content and delivery logs, is held in the United States. Resend's data processing terms apply. |

Providers may process information as processors or in their own role where applicable, and may use subprocessors to deliver their services. Provider lists and contractual terms may change.

## 6. International data transfers

The production Neon database is located in Frankfurt, in the European Union.

The Cloudflare R2 bucket uses a Western Europe Location Hint. This is not a guarantee of a fixed storage location or exclusive storage within Europe.

Vercel may use global infrastructure and subprocessors. Exact processing locations depend on the products and configuration used and the provider's current subprocessor list.

The configured Resend sending region is Ireland (`eu-west-1`). This determines where email is routed and sent from; it does not determine where customer data is stored. Resend states that customer data — including message content, delivery logs, webhook payloads and account records — is stored in the United States, and that its primary processing operations take place there. Newsletter recipient information and email delivery information may therefore be processed in the United States. Resend says that US transfers are covered by the Standard Contractual Clauses in its Data Processing Agreement and its participation in the EU–US Data Privacy Framework, including the UK Extension. For UK transfers, Resend identifies its UK Addendum. Check the current executed DPA in the Resend account.

Provider privacy and data-processing information:

- Vercel: https://vercel.com/legal/dpa
- Neon – security and DPA information: https://neon.com/security and https://neon.com/pdf/DPA.pdf
- Cloudflare: https://www.cloudflare.com/privacypolicy/ and https://www.cloudflare.com/cloudflare-customer-dpa/
- Resend: https://resend.com/legal/dpa and https://resend.com/security/gdpr/

## 7. YouTube videos and external content

YouTube videos may appear on the website. The video player is not loaded automatically when you open a page. It only connects to YouTube after you click the play control.

The player uses YouTube's privacy-enhanced mode through the `youtube-nocookie.com` domain. When playback starts, your browser may connect to YouTube/Google systems. The provider may process technical information such as your IP address, browser and device information, and playback-related data. YouTube's own privacy notice and terms also apply.

Where possible, the video preview image is served from my own storage so that loading the page before you press play does not automatically make a request to YouTube.

YouTube Privacy Policy: https://policies.google.com/privacy

## 8. Google Analytics, Google Ads and AdSense

At the date this notice was last updated, Google Analytics, Google Ads tracking tags and Google AdSense are not active on this website.

If I introduce these services in the future, I will update this notice in advance and, where required by law, obtain consent before loading non-essential cookies or similar technologies. Analytics and advertising tools must not load before the required consent has been obtained.

## 9. How long is information kept?

I keep personal information only for as long as it is needed for the relevant purpose or to meet a legal obligation.

- **Newsletter:** I keep your email address and active subscription information while your subscription remains active. After you unsubscribe, newsletter sending stops. I may retain the minimum information needed to honour the unsubscribe request and demonstrate how consent was managed for as long as that remains necessary.
- **Resend delivery data:** Resend's own retention rules apply. Its current documentation states that email and log data are retained for 30 days on Free, Pro and Scale plans, while Enterprise plans have flexible retention; the account plan and settings should be checked.
- **Contact emails:** I keep messages for as long as needed to respond and deal with any related follow-up, then delete or anonymise them unless a legal obligation or claim requires longer retention.
- **Technical logs:** These are kept for the period needed for security, operation and troubleshooting under the relevant provider's settings and retention rules.

## 10. Your data protection rights

Depending on the circumstances and applicable law, you may have the right to:

- access personal information held about you;
- correct inaccurate information;
- request erasure;
- request restriction of processing;
- request data portability where the legal conditions are met;
- object to processing based on legitimate interests; and
- withdraw consent where processing is based on consent.

Withdrawing consent does not affect the lawfulness of processing carried out before withdrawal. You can unsubscribe from the newsletter at any time.

Send a request to **[PRIVACY_CONTACT_EMAIL]**. I may ask for proportionate information to verify your identity before responding.

You also have the right to complain to the UK's data protection regulator, the Information Commissioner's Office (ICO): https://ico.org.uk/make-a-complaint/.

## 11. Security

I use reasonable technical and organisational measures to protect personal information against unauthorised access, alteration, loss or disclosure. However, transmission over the internet and electronic storage cannot be guaranteed to be completely secure.

## 12. Changes to this notice

I may update this notice when the website, the services used or the applicable data protection requirements change. The latest version will be published on this page with its updated date.

## 13. Contact

For privacy questions or requests:

**Peter Gyarmati**  
Email: **[PRIVACY_CONTACT_EMAIL]**  
Website: https://mrgyarmati.com

---

# 5. Cookie and External Content Policy (EN)

**Last updated:** 6 December 2026

## 1. What are cookies and similar technologies?

Cookies are small data files that a website may store in your browser. Similar technologies include local storage, pixels, scripts and other tools that can store information or access information on your device.

These technologies may support the basic operation of a website, remember preferences, measure visits or display advertising, depending on which tools are enabled.

## 2. What does this website currently use?

The website may use technologies that are necessary to operate and secure it. Google Analytics, Google Ads tracking tags and Google AdSense are not active as of the date of this notice.

YouTube videos may be embedded on the website, but the video player only loads after you click the play control. Before that click, the website must not load a YouTube iframe, YouTube API or Google script automatically. The preview image should be served from the website's own storage.

The exact list of cookies and similar technologies must be maintained following a technical audit of the live website. I will not list cookie names, expiry periods or providers that the website does not actually use.

## 3. Essential technologies

Some technologies may be strictly necessary to deliver and secure the website, for example to route requests, maintain security or remember a visitor's settings.

The law does not require prior consent for technologies that are strictly necessary for a service requested by the visitor. They must still be explained clearly.

## 4. YouTube videos

The YouTube player only loads after you click the play button. The embed uses the `youtube-nocookie.com` domain, which provides YouTube's privacy-enhanced mode.

When playback starts, your browser connects to YouTube/Google services. YouTube may then process technical information and use cookies or similar technologies under its own rules. YouTube's Privacy Policy is available at https://policies.google.com/privacy.

The preview image shown before playback should be served from the website's own storage. If the website later uses an external media element that sends information to a third party before you interact with it, it must not be loaded without the required consent.

## 5. Google Analytics and advertising technologies

Google Analytics, Google Ads tracking tags and Google AdSense are not currently active.

Before any of these services are enabled, this notice must be updated to identify the actual technologies, purposes, providers and retention periods. Non-essential analytics or advertising technologies must only load after the required consent has been obtained, unless a specific configuration clearly falls within a legal exemption.

When AdSense is introduced, the current Google consent requirements for UK and EEA visitors must also be met.

## 6. Managing cookies

You can view, delete or block cookies through your browser settings. Blocking technologies that are necessary for the website may affect some features.

If the website introduces analytics or advertising technologies in the future, I will provide a consent interface that allows you to accept or reject non-essential categories and change your choice later.

## 7. Contact

For questions about cookies or privacy, contact **[PRIVACY_CONTACT_EMAIL]**.

---

# 6. Terms of Use (EN)

**Last updated:** 6 December 2026

## 1. About these terms

The website mrgyarmati.com is operated by Peter Gyarmati. It publishes content about game development, personal projects, technical experiments, articles and videos.

By using this website, you agree to these Terms of Use. If you do not agree with them, please do not use the website.

## 2. Website content and intellectual property

Unless stated otherwise, the text, original images, graphics, videos, visual identity and other original content published on this website belong to Peter Gyarmati or are used with the appropriate permission.

You may not copy, republish, sell or commercially exploit this content without prior written permission, except where applicable law allows it or a separate licence for the specific content permits it.

You may link to the website and quote material where permitted by law, provided that you give appropriate credit and do not misrepresent the source.

## 3. Code samples, projects and downloadable materials

Code samples and development examples may be published for educational, informational or experimental purposes. Code, assets or downloadable materials may have their own licence or usage terms. Where a separate licence is provided, that licence applies to the relevant material.

If no separate licence is provided, that does not automatically mean the material may be copied, redistributed or used commercially without restriction.

## 4. Accuracy of information

I aim to share useful, accurate and up-to-date information, but game development, technical and other content may contain mistakes or become outdated. Articles and examples are not professional, legal, financial or other personalised advice.

You use code samples, projects and technical suggestions at your own risk. Review and test them before using them in production or commercial environments.

## 5. External links and services

The website may link to third-party websites and services and may contain embedded YouTube videos that load only after you choose to play them. These external services are not operated by me, and I am not responsible for their content, availability or privacy practices.

Your use of third-party services is subject to their own terms and privacy notices.

## 6. Acceptable use

You must use the website lawfully and in a way that does not threaten its security, availability or other visitors' use of it. You must not intentionally disrupt the website, distribute malicious code, attempt unauthorised access or carry out automated activity that creates unreasonable load or infringes another person's rights.

## 7. Limitation of liability

To the extent permitted by law, I do not guarantee that the website will be continuously available, error-free or uninterrupted, or that all information published on it will be complete, accurate or up to date.

Nothing in these terms limits or excludes liability that cannot be limited or excluded under applicable law, including liability for fraud or for death or personal injury caused by negligence.

## 8. Changes to these terms

I may update these terms from time to time. The current version will be published on this page with its updated date. Changes apply from the date they are published.

## 9. Governing law

These terms are governed by the laws of England and Wales. This does not limit any mandatory consumer rights that may apply to you under the law of your place of residence.

## 10. Contact

For questions about these terms, contact **[PRIVACY_CONTACT_EMAIL]**.

---

# Claude Code implementation notes

1. Create six localized routes/pages, using the existing language routing convention:
   - HU: `/privacy` (or the site's established Hungarian route) – **Adatkezelési tájékoztató**
   - EN: `/en/privacy` – **Privacy Notice**
   - HU: `/cookies` (or the site's established Hungarian route) – **Süti- és külső tartalmakra vonatkozó tájékoztató**
   - EN: `/en/cookies` – **Cookie and External Content Policy**
   - HU: `/terms` (or the site's established Hungarian route) – **Felhasználási feltételek**
   - EN: `/en/terms` – **Terms of Use**
2. Preserve the existing site's design system, typography, spacing, responsive behaviour, navigation and language switcher. These should be normal content pages, not a new visual design.
3. Add the three legal links to the footer in both languages. Suggested footer label: **Jogi információk** / **Legal**.
4. Replace every `[PRIVACY_CONTACT_EMAIL]` placeholder with the confirmed, working email address. Do not deploy the placeholder publicly.
5. Do not describe Google Analytics, Google Ads or AdSense as active. They are not active yet.
6. Do not claim that Cloudflare R2 guarantees EU-only data storage. Western Europe is a Location Hint, not a residency guarantee.
7. Describe Resend precisely: the configured sending region is Ireland (`eu-west-1`), but this is only the email routing/sending region. Do not describe Resend's data storage as EU-hosted: its current documentation says customer data is stored in the United States. State both facts wherever the Resend region is described.
8. Ensure the YouTube preview image is loaded from local storage/R2 and the player is created only after a deliberate click. Use `https://www.youtube-nocookie.com/embed/VIDEO_ID`.
9. Do not load Google Analytics, Ads, AdSense, YouTube iframe/API or other non-essential third-party scripts before the relevant consent / user action.
10. Do not invent a cookie inventory. Before publishing the Cookie Policy, inspect the production site in a clean browser session and record every cookie, local-storage key, pixel, script and third-party request, including its provider, purpose and lifetime. Then update the public notice if needed.
11. Ensure the newsletter form uses a separate, unticked opt-in to receive email updates, links to the Privacy Notice, records the consent event, and includes a working unsubscribe mechanism in every email. Suggested HU label: `Szeretnék e-mailben értesítést kapni, amikor új bejegyzés jelenik meg a mrgyarmati.com oldalon. Bármikor leiratkozhatok.` Suggested EN label: `I would like to receive email notifications when a new post is published on mrgyarmati.com. I can unsubscribe at any time.` Do not treat simply submitting an email address as marketing consent unless the UI clearly asks for that consent.
12. Check Resend open/click tracking settings. If enabled, update the policy and consent design to explain the tracking; otherwise keep them disabled. Resend currently documents 30-day email/log retention for Free, Pro and Scale accounts and flexible retention for Enterprise accounts.
13. Check the Vercel plan and applicable DPA. The current Vercel DPA page describes its scope for Pro and Enterprise plans; do not assume the same contractual coverage applies to every plan.
14. Before enabling AdSense, select and configure a Google-certified CMP that meets the current UK/EEA requirements applicable to the intended ad serving. Ensure Accept and Reject options are equally accessible and non-essential tags are blocked until consent.
15. Check that language switcher links each legal page to its equivalent translation.
16. Add an accurate `last updated` date and ensure the pages are indexable and reachable from the footer.

## Useful official references for maintainers

These references informed the draft. Re-check them when services are activated or the documents are revised.

- ICO – Right to be informed: https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/individual-rights/individual-rights/right-to-be-informed/
- ICO – PECR electronic mail marketing: https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guidance-on-direct-marketing-using-electronic-mail/how-do-we-comply-with-the-pecr-electronic-mail-marketing-rules/
- ICO – International transfers / adequacy: https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/international-transfers/adequacy-regulations/
- ICO – Complaints: https://ico.org.uk/make-a-complaint/
- Vercel – Data Processing Addendum: https://vercel.com/legal/dpa
- Cloudflare – R2 data location: https://developers.cloudflare.com/r2/reference/data-location/
- Resend – GDPR and data location: https://resend.com/security/gdpr/
- Resend – Data Processing Addendum: https://resend.com/legal/dpa
- YouTube – Privacy-enhanced embeds: https://support.google.com/youtube/answer/171780
- Google – AdSense consent requirements for publishers: https://support.google.com/adsense/answer/13554116

