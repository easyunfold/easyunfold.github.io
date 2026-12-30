# Easy Unfold library

https://easyunfold.github.io/ : zoekbare bibliotheek van alle video's, Shorts en gidsen (bio-link van Instagram, TikTok en YouTube).

| Bestand | Doet |
|---|---|
| `bibliotheek.mjs` | haalt openbare video's, hoofdstukken, gidsen, ondertitels en omslagen op: `bieb/data.js`, `bieb/zoek.json`, `bieb/gids/`, `bieb/shorts/` (`--toon` = indeling per video) |
| `bieb.config.json` | onderwerpen (regex op titel), vaste indeling per video, plekken op de wereldbol, gids bij video als de beschrijving geen link heeft |
| `gidsen.mjs` | kopieert de gidsen en maakt doorstuurpagina's voor korte links |
| `bouw.mjs` | bouwt `/`, `/guides/`, `/t/<onderwerp>/`, de balk in elke gids, sitemap |
| `bieb/app.js`, `bieb/app.css` | de pagina zelf |
| `links.json` | socials en voorbeeld-zoekwoorden |
| `publiceer.sh` | gidsen en pagina's bouwen, pushen en nameten (draait mee met elke gids-deploy); `bibliotheek.mjs` draai je vooraf zelf |

Deelbare links: `/t/cubes/`, `/?view=guides&tool=calc`, `/?view=shorts&topic=skills`, `/?kind=myth`, `/?q=lava`, `/?v=<video-ID>`.
Onderwerpen: cubes, games, animals, fitness, space, history, earth, home, tech, mind, skills, body.
