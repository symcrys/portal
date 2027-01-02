# symcrys portal

The front page of [symcrys.org](https://symcrys.org): it links the teaching apps, the scientific tools and the
library `symcrys`. The first version is not indexed by search engines yet.

## Build and view

Node 22 or later, no dependencies.

    npm test
    npm run build     # dist/

View `dist/` with any static file server; the link `legal` needs one that serves `legal.html` for `/legal`, as Cloudflare does.

## Structure

| Path | What |
|---|---|
| `src/catalog.json` | the entries: apps, scripts, quizzes, tools, library; a `url` may be one per language (`{en, de}`) |
| `src/template.html`, `src/extra.css` | page and styles |
| `src/legal.html` | legal notice and privacy statement, with the style sheet of the page |
| `src/render.js` | cards and lists; used by the build and in the browser |
| `src/runtime.js` | language, theme, tabs, search |
| `src/examples.json` | the code examples of the library |
| `public/` | fonts with their licences, icons, headers, error page; copied to `dist/` |
| `tools/build.cjs` | build |

Search appears from 9 entries, the topic view from 4 teaching modules or a module without an app (`src/render.js`).

## Link addresses

`/?lang=de` opens German, `/?lang=en` English; `/` opens the language chosen last, else English. Sections:
`#teaching`, `#tools`, `#library`, `#about`.

`/legal` is the legal notice with the privacy statement; `/legal?lang=de` and `/legal?lang=en` as above.

For an app in both languages, the links of the German view carry `?lang=de`, which the app stores as its own
choice; the links of the English view carry no language, so the app opens in the language last chosen there, else
English.

A resource of the kind `learn` leads into the learning area of an app (`#learn=1` of the plane groups app,
which keeps the visitor's state there) and is hidden on a phone, where the app has no such area.

## Publishing

The Cloudflare worker `symcrys-portal` serves `dist/` as static files on the custom domain `symcrys.org`
(`wrangler.jsonc`). Publishing is by hand and only on the maintainer's OK: `npx wrangler@4.176.0 deploy` with a
Cloudflare token. The first version was uploaded through the Cloudflare API.
