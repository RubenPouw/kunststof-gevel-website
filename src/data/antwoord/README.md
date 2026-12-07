# Antwoordpagina's

Content levert hier een pagina die later op `/antwoord/[slug]` kan. Een blogpost past niet: die heeft een datum, een kicker en een andere opbouw, en komt vanzelf in `/blog` en de sitemap. Een antwoordpagina is een aparte soort: eerst het korte antwoord, dan een tabel, dan de toelichting, dan de FAQ.

## Aanleveren

Kopieer `voorbeeld.ts` naar een nieuw bestand en voeg het toe in `pages.ts`. Zet `published` pas op `true` als de tekst af is. Tot die tijd geeft de slug een 404, met noindex, en staat de pagina niet in de sitemap.

Velden:

- `slug`: stuk van de url, kleine letters en koppeltekens.
- `title`: documenttitel.
- `description`: meta-omschrijving.
- `answer`: twee of drie zinnen. Dit is het directe antwoord bovenaan.
- `table`: kop (`caption`), kolomkoppen en rijen. Een prijs alleen als die op de productpagina in de shop staat. Geen geschat bedrag.
- `sections`: toelichting. Zelfde vorm als een blogsectie: `heading` en `paragraphs`. Een link schrijf je als `[label](/pad)`.
- `faqs`: vraag (`q`) en antwoord (`a`). Die tekst komt zichtbaar op de pagina. De FAQ-schema gebruikt precies dezelfde zinnen.

## Afspraken

- Geen lang liggend streepje in de tekst.
- Alleen merken die al op de site staan.
- Telefoon alleen als `030 227 1397` of `+31613639368`.
- Geen verzonnen prijzen.
