# Písmenková výzva

Slovná hra pre deti (6–11 rokov) na motívy klasickej **šibenice** (pracovný názov projektu: Šibenica). Dieťa háda skryté slovo po písmenách.
Namiesto obesenca je hlavným prvkom obrazovky **postavička podľa zvolenej témy** – snehuliak, robot alebo raketa.
Každé nesprávne písmeno postavičke uberie jednu zo 6 častí (snehuliak sa topí, robot sa rozpadá, raketa stráca
súčiastky). Uhádnuté slovo postavičku zachráni.

Učiteľ si v **editore** pripraví vlastnú hru – názov, postavičku a slová, ku každému slovu **obrázok** (vizuálna
nápoveda, ktorú deti vidia počas hádania) a voliteľne krátku textovú nápovedu. Každá hra má vlastný odkaz,
ktorý učiteľ pošle žiakom.

**Technológie:** React 19 + TypeScript + Vite, čisté CSS, Lucide ikony, SVG postavičky, zvuky cez Web Audio API,
písma Baloo 2 + Nunito (lokálne cez Fontsource). Server: Node 24 (TypeScript spúšťaný priamo), Hono, PostgreSQL.
Nasadenie: Docker na Railway. Dizajn (tokeny „Zvedavci“, tlačidlá, karty, obloha s kopcami, konfety) je spoločný
s hrou *Vlak plný cestujúcich*.

## Adresy

| Adresa | Čo zobrazí |
| --- | --- |
| `/` | voľná hra so vstavanými slovami (výber témy a dĺžky slov) |
| `/hra/<kód>` | hra pripravená v editore (napr. `/hra/jcmxbwzy`) – tento odkaz dostanú žiaci |
| `/editor/<EDITOR_KEY>` | editor hier – kto pozná túto adresu, môže hry upravovať (prihlasovanie zatiaľ nie je) |

Adresa editora obsahuje tajný kľúč z premennej `EDITOR_KEY`. Server ho kontroluje pri každej zmene, posiela
hlavičky `Referrer-Policy: no-referrer` a `X-Robots-Tag: noindex`. Ak kľúč unikne, stačí ho na Railway zmeniť –
stará adresa editora prestane fungovať, odkazy na hry ostanú platné. Výsledky detí sa neukladajú.

## Spustenie

Potrebné: Node.js 24+, PostgreSQL 16+.

```bash
npm install
cp .env.example .env   # doplň DATABASE_URL a EDITOR_KEY
npm run dev:server     # API server na http://localhost:3000 (tabuľky vytvorí sám pri štarte)
npm run dev            # Vite na http://localhost:5173 (volania /api posiela na server)
npm test               # testy hernej logiky (Vitest)
npm run lint           # oxlint
npm run build          # kontrola typov + produkčný build do dist/
npm start              # produkčný server (servíruje dist/ aj API, port z $PORT)
npm run build:single   # voľná hra v jednom súbore dist-single/index.html (bez editora)
```

## API

| Metóda | Adresa | Popis |
| --- | --- | --- |
| GET | `/api/health` | kontrola servera a databázy (healthcheck) |
| GET | `/api/games/:id` | hra pre žiakov |
| GET | `/api/images/:id` | obrázok (nemenný, cache 1 rok) |
| GET/POST | `/api/admin/games` | zoznam hier / nová hra |
| GET/PUT/DELETE | `/api/admin/games/:id` | detail / uloženie / zmazanie hry |
| POST | `/api/admin/images` | nahratie obrázka (WebP, JPEG, PNG, max. 1,5 MB) |

Volania `/api/admin/*` vyžadujú hlavičku `x-editor-key`. Editor obrázky pred nahratím zmenší (max. 800 px, WebP).
Obrázky sú uložené v PostgreSQL; nepoužívané (staršie ako 1 deň) sa mažú pri štarte a pri zmazaní hry.

## Nasadenie na Railway

Projekt `sibenica` na Railway má dve služby: **Postgres** a aplikáciu napojenú na GitHub repozitár
`jarec-code/GameSibenica` – **každý push do `main` sa nasadí automaticky**. Railway zostaví image podľa
[Dockerfile](Dockerfile).

Premenné aplikácie:

| Premenná | Hodnota |
| --- | --- |
| `DATABASE_URL` | `${{Postgres.DATABASE_URL}}` (odkaz na databázu v projekte) |
| `EDITOR_KEY` | náhodný reťazec (min. 16 znakov) – časť adresy editora |
| `PORT` | nastavuje Railway |

## Herný cyklus

1. **Úvod** – výber témy (Snehuliak / Robot / Raketa), dĺžky slov (krátke 3–5, stredné 6–7, dlhé 8+ písmen)
   a prepínač **„Hádať aj dĺžne a mäkčene“**. Nastavenia si prehliadač pamätá (`localStorage`, kľúč `sibenica.settings`).
   - **Ktoré písmená už poznáš?** – pre deti, ktoré sa abecedu ešte učia: po zapnutí sa vyberie aspoň 5 známych
     písmen a hra ponúkne len slová z nich. Klávesnica v hre potom ukazuje len tieto písmená. Dĺžne (Á, Í …)
     patria k svojmu písmenu, písmená s mäkčeňom a Ä, Ô sa vyberajú zvlášť. Pri výbere sa hneď ukáže,
     koľko slov z písmen vyjde.
   - Každé vstavané slovo má obrázok ako nápovedu ([Twemoji](https://github.com/jdecked/twemoji), CC-BY 4.0,
     uložené v `public/emoji/`).
2. **Hra** – 5 slov za sebou. Pri každom slove má dieťa 6 pokusov (bodky pod postavičkou).
   - Písmená sa vyberajú na klávesnici v abecednom poradí alebo na fyzickej klávesnici.
   - **Správne písmeno**: políčka sa otočia, zazelenajú a zaiskria, tlačidlo poskočí, okolo postavičky vybuchnú
     iskry a objaví sa pochvala („Super!“, „Bravo!“ …).
   - **Nesprávne písmeno**: slovo aj tlačidlo sa zatrasú, pódium blikne načerveno, zhasne bodka pokusu
     a postavičke odpadne jedna časť.
   - **Uhádnuté slovo**: vlna písmen, hviezdy a nápis „Výborne!“ nad postavičkou, konfety po celej obrazovke.
   - Opakované písmeno sa nepočíta ako chyba.
   - Ťuknutím na postavičku sa dá s ňou „pohrať“ (poskočí a zaznie zvuk).
   - Po uhádnutí alebo prehre sa zobrazí celé slovo a tlačidlo **Ďalšie slovo**.
   - Nad slovom sa zobrazuje obrázok (a v hre z odkazu aj nápoveda zadaná v editore).
   - Úvod hry z odkazu: veľká postavička s poletujúcimi písmenkami, návod v 3 krokoch a tlačidlo Začať hru.
3. **Výsledok** – hviezdička za každé uhádnuté slovo, počet nesprávnych písmen, bonus za slová bez chyby,
   konfety (pri aspoň polovici uhádnutých slov). **Hrať znova** / **Zmeniť tému**.

### Diakritika

| Režim | Klávesnica | Správanie |
| --- | --- | --- |
| jednoduchý (predvolený) | 26 písmen A–Z | „A“ odkryje A, Á aj Ä; „S“ odkryje S aj Š |
| „Hádať aj dĺžne a mäkčene“ | 43 písmen slovenskej abecedy | Á, Č, Š … sú samostatné písmená |

Dvojhlásky CH, DZ, DŽ sa hádajú ako dve samostatné písmená.

## Štruktúra projektu

```
src/
├── main.tsx                # výber podľa adresy: voľná hra / hra z odkazu / editor
├── App.tsx                 # voľná hra – prepínanie obrazoviek, ukladanie nastavení
├── InstanceApp.tsx         # hra z odkazu /hra/<kód>
├── api.ts                  # volania servera
├── shared/api.ts           # typy a validácia hry – spoločné pre prehliadač aj server
├── editor/                 # editor hier (zoznam s odkazmi, formulár, zmenšovanie obrázkov)
├── logic/                  # čistá logika bez Reactu
│   ├── game.ts             # kolo: hádanie, stav (hrá sa / výhra / prehra), diakritika
│   ├── words.ts            # zoznamy slov podľa náročnosti, výber slov
│   ├── themes.ts           # témy (názov, texty, časti postavičky)
│   ├── sounds.ts           # zvuky (Web Audio)
│   ├── slovak.ts           # skloňovanie podľa čísla
│   └── logic.test.ts       # testy
├── components/
│   ├── Figure.tsx / .css   # SVG postavičky so 6 časťami a animáciami
│   ├── StartScreen.tsx     # úvod
│   ├── GameScreen.tsx      # hra (pódium s postavičkou, slovo, klávesnica)
│   ├── GameResultScreen.tsx
│   ├── ChoiceCards.tsx     # karty na výber témy a náročnosti
│   ├── Keyboard.tsx, WordSlots.tsx
│   └── Scenery, StarIcon, Confetti, ScoreCard, ProgressBar  # prevzaté z hry Vlak plný cestujúcich
└── styles/tokens.css       # dizajnové tokeny
server/
├── index.ts                # Hono server: API + servírovanie dist/
└── db.ts                   # pripojenie k PostgreSQL, schéma, upratovanie obrázkov
```

### Pridanie novej témy

1. Do `ThemeId` v [src/logic/types.ts](src/logic/types.ts) pridať nové id.
2. V [src/logic/themes.ts](src/logic/themes.ts) doplniť texty a názvy 6 častí.
3. V [src/components/Figure.tsx](src/components/Figure.tsx) nakresliť postavičku zo 6 skupín `<Part i={0..5}>`
   (časť s najvyšším číslom odpadne pri prvej chybe).

## Plánované

- [ ] Prihlasovanie a roly v editore
- [ ] Ďalšie témy postavičiek
- [ ] Kategórie slov a nápoveda k slovu
- [ ] Hudba na pozadí

## Autor

Jaro
