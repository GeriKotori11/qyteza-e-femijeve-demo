# Pyetje për Qytezën e Fëmijëve dhe QSK-në

Pyetje që dokumenti “Platforma digjitale e Qytezës së Fëmijëve”, versioni 1.0, i lë të hapura. Në faqen e fundit është lista e materialeve që na duhen prej jush.

## Para se të përgatisim ekranet

1. Cili emër do të shfaqet në platformë? A keni ngjyra zyrtare, përveç atyre të logos?
2. Në dokument përdoren edhe “prenotim”, edhe “rezervim”. Cilin term preferoni?
3. A mund të na dërgoni disa shembuj realë kursesh, me grupmoshën, orarin, numrin e vendeve dhe tarifën? Nuk na duhen të dhëna fëmijësh.
4. Cilat dokumente duhet të paraqesë prindi kur aplikon?
5. Sa kohë ka familja për ta pranuar vendin e ofruar? Po për të paguar?
6. Kur familja e refuzon vendin ose i kalon afati, a duhet ta miratojë stafi çdo ofertë të radhës?
7. A mund të kenë llogari të dy prindërit për të njëjtin fëmijë?
8. Për prezencën, a mjaftojnë “i pranishëm”, “mungesë”, “mungesë e justifikuar” dhe “pa shënuar”? Kush e justifikon mungesën dhe deri kur mund të korrigjohet prezenca?
9. A duhet që instruktori t’i lërë prindit një shënim të shkurtër pas seancës? Dokumenti nuk e përmend.
10. A duhet të ruhen të dhëna shëndetësore, si alergjitë? Nëse po, kush mund t’i shohë?
11. Cilat të dhëna të fëmijëve mund të shohë stafi i World Vision?
12. A do të hyjë Bashkia vetë në platformë, apo do të marrë vetëm raporte?

## Para se të ndërtojmë sistemin

13. Sa kohë mbahet orari i një fushe derisa të kryhet pagesa?
14. Çfarë abonimesh ofroni dhe çfarë përfshin secili?
15. Me cilën bankë do të punohet për pagesat online dhe POS-in?
16. Për Android dhe iOS, a pranohet që ekranet e platformës web të paketohen si aplikacion (Capacitor), apo kërkohen aplikacione të zhvilluara veçmas?
17. Ku do të vendoset platforma: në serverë lokalë, te Bashkia ose QSK-ja, apo në cloud? Nëse në cloud, a lejohet që të dhënat, përfshirë ato të fëmijëve, të ruhen jashtë Shqipërisë, për shembull në një vend të BE-së?

## Arkitektura që propozojmë, sipas fazave

Platforma ndërtohet hap pas hapi. Çdo fazë përfundon me diçka që mund ta shihni ose ta përdorni.

| Faza | Çfarë ndërtohet | Në fund të fazës |
|---|---|---|
| 1. Ekranet demo | Ekranet kryesore me të dhëna “demo”, pa bazë të dhënash dhe pa llogari | Ju i provoni ekranet dhe miratoni rregullat |
| 2. Versioni i parë (Supabase) | Baza e të dhënave PostgreSQL, llogaritë dhe rolet. Kurset, lista e pritjes, prezenca dhe rezervimet. Pagesat i verifikon Financa | Pilot me disa grupe dhe disa ambiente |
| 3. Backend-i i plotë | Server i veçantë për rregullat, historikun e veprimeve dhe raportet. Kontratat dhe abonimet. Baza e të dhënave mbetet PostgreSQL | Përdorim në të gjitha grupet dhe ambientet |
| 4. Pagesat online | Lidhja me bankën, POS-in dhe fiskalizimin | Pagesat verifikohen automatikisht |
| 5. Aplikacionet | Android dhe iOS, me njoftime në telefon dhe SMS sipas nevojës | Aplikacionet publikohen në Google Play dhe App Store |

Faza 2 ndërtohet dhe testohet me të dhëna “demo”. Të dhënat reale të fëmijëve përdoren vetëm për pilotin, pasi të jenë miratuar vendi ku ruhen dhe kush ka akses (pyetjet 11 dhe 17).

18. A jeni dakord me këto faza? Dokumenti juaj i përfshin edhe pagesat online, edhe aplikacionet që në nisje. Nëse ndonjëra prej tyre duhet të jetë gati më herët, cila është?

## Pyetje që dolën nga ekranet demo

19. Kur stafi kërkon plotësim, sa kohë ka familja për t’u përgjigjur? Çfarë ndodh me aplikimin kur kalon afati?
20. Kur familja e refuzon ofertën ose i kalon afati, a kthehet në listën e pritjes? Nëse po, në cilin vend?
21. A e sheh familja numrin e saj në listën e pritjes?
22. Deri kur mund të anulohet një regjistrim ose rezervim i paguar? Kur kthehen paratë, përfshirë rastin kur stafi nuk e miraton?
23. A merr familja njoftim edhe për mungesën e justifikuar?
24. Cili është orari, kohëzgjatja e lejuar dhe tarifa për çdo fushë dhe palestër?
25. Kur pagesa nuk përputhet me detyrimin (e pjesshme, me tepricë, me vonesë ose me referencë të pasaktë), si mbyllet rasti që hap Financa? Çfarë duhet të bëjë familja ose qytetari, dhe a mbahet vendi ndërkohë?
26. Kur një pagesë është verifikuar gabimisht, a mund të anulohet verifikimi? Kush e autorizon?
27. A mund të shënohet prezenca para se të fillojë seanca?
28. Si llogaritet përqindja e prezencës? A hyjnë në të mungesat e justifikuara dhe fëmijët pa shënuar?

## Pyetje për kontratat

29. Kush e përgatit kontratën? Kush e miraton në hapin “Kontroll dhe miratim”, dhe kush është “përgjegjësi i autorizuar” që e aktivizon? A duhet që miratimi dhe aktivizimi të bëhen nga dy persona të ndryshëm?
30. Dokumenti thotë se QSK miraton “përparësitë e kalendarit”. A mund të zërë një kontratë një orar ku ka tashmë një rezervim, mirëmbajtje ose mësim shkolle? Nëse po, kush njoftohet?
31. Kur kontrata është në kontroll, a mbahen datat e propozuara në kalendar, apo bllokohen vetëm pas aktivizimit?
32. A lihen jashtë automatikisht festat zyrtare? Cilën listë festash përdorni, dhe a ka ditë të tjera kur ambientet mbyllen?
33. Si paguan pala: çdo muaj, për çdo datë apo paraprakisht? Cili është afati i pagesës? A përdoret tarifa orare e ambientit, apo tarifa caktohet veçmas në çdo kontratë?
34. Sa kohë para mbarimit të kontratës duhet ta sinjalizojë sistemi rinovimin?
35. Kur bëhet përjashtim për një datë, a ndryshon detyrimi i palës? Kush njoftohet dhe si?
36. A kalojnë edhe aneksi dhe rinovimi nga kontrolli dhe aktivizimi? Kur kontrata pezullohet, a lirohen datat në kalendar dhe a ndalen detyrimet?
37. Cilat dokumente duhen para se kontrata të dërgohet në kontroll?

## Çfarë na duhet prej jush

Ju lutemi, mos na dërgoni të dhëna reale të fëmijëve ose të familjeve. Formularët dhe modelet na duhen bosh.

### Tani, për ekranet demo

- [ ] Logoja në skedarin origjinal (SVG, PDF ose AI) dhe versioni për sfond të errët, nëse e keni
- [ ] Lista e plotë e kurseve, bashkë me shembujt e pyetjes 3
- [ ] Lista e fushave dhe e palestrave, me emrat që përdorni, sportet që luhen në secilën dhe të dhënat e pyetjes 24
- [ ] Formulari që plotëson sot prindi për ta regjistruar fëmijën
- [ ] Fleta e prezencës që përdorin sot instruktorët
- [ ] Emri dhe kontakti i personit që do t’u përgjigjet pyetjeve dhe do t’i miratojë ekranet

### Për versionin e parë

- [ ] Rregullat e pranimit, të pagesës dhe të anulimit, nëse i keni të shkruara
- [ ] Modeli i kontratës me klubet dhe institucionet
- [ ] Disa kontrata të sotme si shembuj, pa të dhëna personale
- [ ] Modeli i dokumentit të pagesës që sjell familja
- [ ] Oraret e shkollave për palestrat që përdoren bashkë me to
- [ ] Numri i përdoruesve për çdo rol: stafi i Qytezës, instruktorët, Recepsioni, Financa dhe partnerët
- [ ] Grupet dhe ambientet me të cilat do të nisë piloti
- [ ] Kontaktet e juristit dhe të personit të IT-së, për mbrojtjen e të dhënave dhe vendin ku do të ruhen
- [ ] Adresa e internetit që dëshironi për platformën

### Më vonë, për pagesat online dhe aplikacionet

- [ ] Kontaktet në bankë dhe te Zyra e Financës, për pagesat online, POS-in dhe fiskalizimin
- [ ] Llogaritë në Google Play dhe App Store, të hapura në emër të institucionit
