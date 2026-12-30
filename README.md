# Easy Unfold library

https://easyunfold.github.io/ : zoekbare bibliotheek van alle video's, Shorts en gidsen (bio-link van Instagram, TikTok en YouTube).

| Bestand | Doet |
|---|---|
| `bibliotheek.mjs` | haalt openbare video's, hoofdstukken, gidsen, ondertitels en omslagen op: `bieb/data.js`, `bieb/zoek.json`, `bieb/gids/`, `bieb/shorts/` (`--toon` = indeling per video) |
| `bieb.config.json` | onderwerpen (regex op titel), vaste indeling per video, plekken op de wereldbol, gids bij video als de beschrijving geen link heeft |
| `gidsen.mjs` | kopieert de gidsen en maakt doorstuurpagina's voor korte links |
| `bouw.mjs` | bouwt `/`, `/guides/`, `/t/<onderwerp>/`, de balk in elke gids, sitemap |
| `bieb/pagina.mjs` | het HTML-sjabloon, gedeeld met de sites van Why's Trending?, Sweataneous en Lost Encyclopedia (instellingen staan per site) |
| `bieb/app.js`, `bieb/app.css` | de werking en de stijl, ook gedeeld met de andere sites: hier aanpassen, dan daar publiceren |
| `bieb/podium.js` | tekeningen van het podium (huis, lichaam, lucht tot zee) op een raster van 96 × 80, met labelposities |
| `links.json` | socials en voorbeeld-zoekwoorden |
| `publiceer.sh` | alles hierboven, pushen en nameten (draait mee met elke gids-deploy); met `--als-nieuw` alleen als er iets veranderd is. launchd `nl.max.easyunfold-bibliotheek` doet dat om 09:20, 13:20, 15:20 en 21:20 |

Menu en schermen: `/` (Explore), `/?view=videos`, `shorts`, `guides`, `saved` en `ask`. Op de telefoon staat het menu als vaste balk onderaan. Een link opent altijd bovenaan.
Podium: plekken per scène staan in `bieb.config.json` onder `podium` (regex op titel), het spel onder `quiz` (uitleg altijd uit de video zelf).
Video aanvragen: de bezoeker plaatst "Unfold this: ..." als reactie; `_gedeeld/youtube-kanalen/verzoeken.mjs` filtert en zet hem als kandidaat in de planning.

Deelbare links: `/?scene=house` (ook `body`, `dive`, `quiz`), `/t/cubes/`, `/?view=guides&tool=calc`, `/?view=shorts&topic=skills`, `/?kind=myth`, `/?q=lava`, `/?v=<video-ID>`.
Onderwerpen: cubes, games, animals, fitness, space, history, earth, home, tech, mind, skills, body.
