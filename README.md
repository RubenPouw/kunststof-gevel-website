# kunststof-gevel.nl

Webshop voor **kunststof-gevel.nl** (Pouw Online Group B.V.): kunststof gevelbekleding, dakranden en kozijnafwerking.

De huisstijl volgt het designsystem: Luminous Blue als merk, Energy Orange alleen voor actie, Barlow + Barlow Condensed, radius 0, prijzen zonder euroteken.

## Lokaal draaien

```bash
npm install
cp .env.example .env.local   # optioneel, zie Shopify hieronder
npm run dev
```

De ontwikkelserver luistert op `http://127.0.0.1:43147`.

Productie lokaal:

```bash
npm run build
npm start
```

`npm start` bindt op `0.0.0.0` en gebruikt de `PORT`-omgevingsvariabele (Render zet die automatisch).

## Pagina's

- `/` — home (hero, merkenmarquee, assortiment, kleurstalen, bestsellers, projecten)
- `/gevelbekleding`, `/dakranden`, `/kozijnafwerking`, `/montage` — categorieën (filters `?merk=`, `?type=`, `?kleur=`, `?breedte=`, `?voorraad=1`)
- `/producten/[slug]` — productdetail (kleur, lengte-SKU, calculator, stalen)
- `/merken`, `/merken/[slug]` — merken (PLP met sidebarfilters)
- `/stalen` — aanvraag gratis kleurstalen
- `/winkelwagen`, `/afrekenen`: winkelwagen, daarna Shopify-checkout (Storefront cart). Bevat de wagen een kozijn en staat `KOZIJNEN_CHECKOUT_ACTIEF` aan, dan wordt de hele wagen één conceptbestelling met het Admin-token. Het montageblok staat standaard aan, eerst klein, tot de postcode binnen het werkgebied valt. `MONTAGE_ENABLED=false` (of `0`) haalt het hele blok weg, inclusief de review bij de vinkjes, de montageregel en het cart-attribuut `Montage`. De bestelling zelf gaat door. De variabele weglaten of leeg laten houdt het blok aan.

## Montage en postcode

Montage bieden we alleen aan binnen ongeveer een uur rijden van Utrecht. De winkelwagen vraagt de postcode en bewaart die in de browser. De reeksen staan in `src/data/montage-postcodes.ts`. Pas alleen de getallen daar aan. Er is geen externe postcode-API.

Erin, per band van vier cijfers:

- 1011-1109 Amsterdam, 1110-1115 Diemen, 1160-1191 Amstelveen
- 1211-1276 Hilversum en het Gooi, 1300-1363 Almere
- 1380-1412 Weesp en Naarden, 1430-1448 Aalsmeer en Purmerend, 1500-1567 Zaanstad
- 2000-2065 Haarlem, 2100-2106 Heemstede, 2130-2182 Haarlemmermeer
- 2200-2396 Leiden en de Rijnstreek, 2400-2421 Alphen, 2460-2597 Den Haag
- 2600-2740 Delft en Zoetermeer, 2800-3089 Gouda en Rotterdam
- 3110-3162 Schiedam en Vlaardingen, 3300-3381 Dordrecht
- 3401-3481 Nieuwegein en Woerden, 3511-3648 Utrecht, 3700-3769 Zeist en Soest
- 3770-3785 Barneveld, 3800-3836 Amersfoort, 3840-3899 Nijkerk, Harderwijk en Zeewolde
- 3900-3999 Veenendaal en Houten, 4000-4064 Tiel, 4100-4241 Culemborg tot Meerkerk
- 4900-4944 Oosterhout en Raamsdonksveer (Breda-noord, Breda zelf niet)
- 5038-5049 Tilburg-Noord, 5056-5057 Berkel-Enschot, 5070-5071 Udenhout
- 5100-5107 Dongen, 5120-5126 Rijen, 5140-5176 Waalwijk
- 5200-5298 's-Hertogenbosch, 5300-5335 Hedel, 5340-5406 Oss en Uden, 5460-5483 Veghel
- 6500-6564 Nijmegen, 6600-6605 Wijchen, 6640-6678 Elst
- 6700-6741 Ede, 6800-6883 Arnhem, 6920-6932 Duiven
- 8200-8245 Lelystad

Erbuiten, onder meer: Alkmaar 1811, Baarle-Nassau 5111, Breda 4811, Tilburg-Zuid 5022, Eindhoven 5611, Gennep 6591, Apeldoorn 7311, Maastricht 6211.
- `/zoeken` — zoeken op naam, merk, SKU
- `/zakelijk`, `/over-ons`, `/projecten`, `/offerte`, `/contact`
- `/blog`, `/blog/[slug]` — kennisartikelen (prijs, merken, montage, stalen)
- `/inloggen`, `/registreren`, `/account` — klantaccount in de browser (geen serverwachtwoord)
- `/api/health` — health check voor Render

Het offerteformulier valideert op de server. Een aanvraag is pas gelukt als de mailprovider of ActiveCampaign de lead heeft aangenomen. Zonder beide kanalen ziet de bezoeker een fout met het telefoonnummer. Kleurstalen gaan via `/stalen` (max. 4). De winkelwagen is lokaal (browser, `kg-cart-v2`). Afrekenen maakt een Shopify-checkout. Er is geen succespagina zonder betaallink.

`npm test` dekt redirects, de m²-calculator, checkout-weigeringen en leads. `CHECK_BASE=http://127.0.0.1:43147 node scripts/check-redirects.mjs` controleert elke oude URL uit `data/seo/redirects.csv` tegen een draaiende server.

De productpagina rekent een gevelvlak om naar panelen: breedte × hoogte, minus openingen, plus 10% snijverlies. Merkpagina’s en categorieën hebben SEO-tekst; `/blog` bundelt de uitleg. Deze repo wijzigt de oude WordPress-site op kunststof-gevel.nl niet.

## Catalogus

Zonder Shopify-omgevingsvariabelen gebruikt de site de statische JSON in `src/data/catalog/`. Dat is de fallback zodat `npm run build` lokaal en in CI niet stukgaat.

Als `SHOPIFY_STORE_DOMAIN` en `SHOPIFY_STOREFRONT_ACCESS_TOKEN` gezet zijn, is de **Shopify Storefront API** de bron voor productlisting, categorieën, productdetail, zoeken en merken/filters. De shop `ajfust-8f.myshopify.com` is gekoppeld op de Render-ontwikkelomgeving (`*.onrender.com`), niet op het live domein kunststof-gevel.nl.

Routes mappen op Shopify-collecties en `productType` waar die bestaan:

| Site-route | Shopify collectie-handle / product type |
|---|---|
| `/gevelbekleding` | Gevelbekleding, Rabatdelen, Sponningdelen, Wandpanelen |
| `/dakranden` | Dakrand, Dakranden |
| `/plafondpanelen` | Plafondpaneel, Plafondpanelen |
| `/kozijnafwerking` | Kozijnafwerking |
| `/montage` | Kunststof profielen, Montage |

Linerio staat niet meer op de site. `/merken/linerio` en `/producten/linerio-*` wijzen naar `/gevelbekleding`. Wonderboard en het producttype Hygienische wandbekleding blijven uit de catalogus (andere site). Unipanel bouwpanelen en de sierlijst vallen onder dakranden. Florence valt onder plafondpanelen.

Merken komen uit Shopify `vendor`, anders uit de producttitel (Milin, Heering, VinyPlus, …). Productdetail toont titel, varianten (kleur/lengte), prijs in EUR, SKU, leverancier en afbeeldingen als Shopify die heeft.

Collecties moeten op het **Storefront / Headless**-kanaal gepubliceerd staan, anders valt de mapping terug op `productType`, tags en titel. Verzendartikelen (`verzendkosten`, `pakketservice`) worden uitgefilterd.

Shopify-importkolommen voor de statische catalogus: `data/shopify-import.csv` (Barcode/EAN leeg tot leveranciers ze aanleveren). Vernieuw de CSV met `node scripts/export-shopify-csv.mjs`.

### Lokale kopie (Postgres)

Staat `DATABASE_URL`, dan leest de site de catalogus uit Postgres en niet uit Shopify op het moment van een paginaverzoek. De database is de bestaande Render Postgres `kunststofgevel-website-db` in Frankfurt (basic 256 MB). Het schema wordt bij build en start aangemaakt als het er nog niet is. Is de kopie leeg, dan haalt de build de catalogus één keer op via de Storefront API. Lukt dat niet, dan valt de site terug op Shopify en daarna op de statische JSON.

`SHOPIFY_WEBHOOK_SECRET` en `SYNC_SECRET` zet je zelf in het Render-dashboard. Zonder die secrets blijft de site werken. Webhooks en de nachtcontrole blijven dan dicht.

Webhook-URL: `https://<jouw-host>/api/inkomend`  
Nachtcontrole: `POST https://<jouw-host>/api/catalogus/controle` met header `Authorization: Bearer <SYNC_SECRET>`.  
`render.yaml` bevat een cron om 02:20 UTC naar `https://kunststofgevel-website.onrender.com/api/catalogus/controle`. Die cron gaat pas lopen als het blueprint wordt toegepast en `SYNC_SECRET` gezet is.

Registreer in Shopify (Settings, Notifications, Webhooks) deze onderwerpen, API-versie 2025-01, formaat JSON:

- `products/create`
- `products/update`
- `products/delete`
- `collections/create`
- `collections/update`
- `collections/delete`
- `inventory_levels/update`

Voorraadwebhooks worden aangenomen. De Storefront API kent het inventory-item-id niet, dus de voorraad op de site volgt `products/update` en de nachtcontrole. De site gebruikt geen Shopify-metafields. Specificaties komen uit titel, producttype, opties en tags. De kolom `shopify_product.metafields` blijft leeg tot een metafield met bekende namespace en key in de Storefront-query staat.

Lijstpagina's (`/gevelbekleding`, `/dakranden`, `/plafondpanelen`, `/kozijnafwerking`, `/montage`, `/hpl-platen`, `/merken/...`) sturen alleen de eerste 10 kaarten mee. "Toon de volgende" en filters halen `/api/catalogus` op. `?pagina=2` blijft een echte link voor crawlers. Canonical van die URL wijst naar de basis-URL. De basis-URL's en productpagina's worden van tevoren gebouwd (`revalidate` 3600). Een webhook bouwt de geraakte pagina's opnieuw.

## Shopify-omgevingsvariabelen

Kopieer `.env.example` naar `.env.local` voor lokaal. Zet **dezelfde keys** op Render (Dashboard → service → Environment). Commit nooit het echte Storefront-token; `.env*` staat in `.gitignore`.

```
SHOPIFY_STORE_DOMAIN=your-shop.myshopify.com
SHOPIFY_STOREFRONT_ACCESS_TOKEN=your-storefront-access-token
SHOPIFY_API_VERSION=2025-01

# Optioneel. Zonder deze twee keys blijven offerte en stalen werken (log + referentie).
ACTIVECAMPAIGN_API_URL=https://jouwaccount.api-us1.com
ACTIVECAMPAIGN_API_KEY=your-activecampaign-api-key
ACTIVECAMPAIGN_LIST_ID=

LEAD_EMAIL_TO=info@kunststof-gevel.nl
LEAD_EMAIL_FROM=info@kunststof-gevel.nl
LEAD_EMAIL_PROVIDER=smtp
RESEND_API_KEY=
MAILERSEND_API_KEY=
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=info@kunststof-gevel.nl
SMTP_PASS=
SHOPIFY_ADMIN_ACCESS_TOKEN=
NOINDEX=
```

`ACTIVECAMPAIGN_API_URL` is het accountadres zonder `/api/3`. `ACTIVECAMPAIGN_LIST_ID` is het numerieke lijst-id; leeg laten mag. De API-key komt uit ActiveCampaign → Settings → Developer. Zet de drie keys op Render met sync vanuit het dashboard (`render.yaml` declareert ze als `sync: false`). Commit de waarden niet.

Offerte- en staalmail gaat via Gmail SMTP. Een lege `LEAD_EMAIL_PROVIDER` is `smtp`. De namen op Render zijn `SMTP_HOST` (`smtp.gmail.com`), `SMTP_PORT` (`465`), `SMTP_SECURE` (`true` is SSL, `false` is STARTTLS), `SMTP_USER` en `SMTP_PASS` (Google-appwachtwoord, `sync: false`). `LEAD_EMAIL_FROM` en `LEAD_EMAIL_TO` zijn niet verplicht: leeg betekent allebei `info@kunststof-gevel.nl`. Zonder `SMTP_PASS` én zonder ActiveCampaign toont het formulier een fout die `SMTP_PASS` noemt. Een mislukte SMTP-verbinding schrijft een logregel met host, poort en de kans dat Render free poort 465 of 587 blokkeert. `RESEND_API_KEY` en `MAILERSEND_API_KEY` zijn alleen nodig als `LEAD_EMAIL_PROVIDER` op `resend` of `mailersend` staat.

`/staalaanvraag` gebruikt dezelfde variabelen. De winkelmail gaat naar `info@kunststof-gevel.nl`. De bevestiging naar de klant gaat ook vanaf dat adres, naar het e-mailadres uit het formulier. ActiveCampaign krijgt het contact plus de tags Staalaanvraag, de productgroep en Prijsindicatie. Zonder `ACTIVECAMPAIGN_API_URL` en `ACTIVECAMPAIGN_API_KEY` slaat de site dat over. Er zijn geen extra env vars voor dit formulier.

Meting naar GA4 en Google Ads via de eigen server staat uit tot `TRACKING_GA4_ACTIEF` of `TRACKING_ADS_ACTIEF` op `true` staat. Google Tag Manager (GTM-N3DQ6G5) laadt alleen op kunststof-gevel.nl, niet op `*.onrender.com`. `GTM_ID` blijft leeg op de preview. Namen, parameters en de webhook staan in `docs/tracking.md`.

`render.yaml` declareert deze variabelen (`sync: false` voor domain en token, zodat het geheim in het Dashboard blijft). Na een Blueprint-apply of op de bestaande web service de waarden invullen en opnieuw deployen.

Dit is alleen voor de **Onrender-preview / development webshop**. Geen productie-DNS, geen custom domain en geen live betalingen in deze koppeling.

## Design tokens

Tokens staan in `src/styles/tokens/` (kleur, type, spacing). Componenten: `src/components/brand/`. Logo-assets: `public/brand/`.

## Render

`render.yaml` definieert een Node web service (`kunststofgevel-website`) in Frankfurt, plan free.

1. Open de Blueprint: [Render Blueprint](https://dashboard.render.com/blueprint/new?repo=https://github.com/RubenPouw/kunststof-gevel-website).
2. Koppel GitHub als Render daarom vraagt, kies deze repo, en klik Apply.
3. Vul `SHOPIFY_STORE_DOMAIN` en `SHOPIFY_STOREFRONT_ACCESS_TOKEN` in bij Environment. Laat `SHOPIFY_API_VERSION` op `2025-01` tenzij Shopify een nieuwere Storefront-versie vereist. Zet `SMTP_PASS` (Google-appwachtwoord voor `info@kunststof-gevel.nl`). ActiveCampaign blijft optioneel.

Health check: `GET /api/health`.
