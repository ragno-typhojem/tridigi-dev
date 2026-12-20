# Macrodemy

An introductory macroeconomics strategy game set in the Republic of Metunia. This CEIT 435 build contains three independent scenarios out of the six-chapter campaign.

| Chapter | Playable role | Instruments |
| --- | --- | --- |
| I. The Fever | Central Bank Governor | Policy rate, public communication, advice to the Finance Ministry |
| III. Stagflation | Finance Minister | Spending, income tax, energy subsidy. The policy rate is read-only and follows an independent rule. |
| IV. Currency Run | Governor and Finance Minister | Policy rate, FX intervention, and fiscal instruments |

## Play and develop

Run `npm run check` with Node.js 20 or newer. It builds the site into `public/` and tests all twelve quarters against the generated browser scripts. Serve it locally with `python3 -m http.server 8000 --directory public` and open http://localhost:8000.

Edit the root `index.html` for markup and `src/` for CSS, data and game scripts. The build copies separate assets into `public/assets/`. The Vercel configuration runs the same build and publishes only `public/`.

- [Design decisions and engine](docs/design-and-engine.md)
- [Optional Firebase setup](docs/firebase.md)

Chapters II, V and VI and between-chapter state transfer belong to the planned campaign. Save schema 2 starts a new term independently of earlier prototype saves.

See [screen review](docs/screen-review.md) for PDF mapping and differences. For offline play, extract the complete archive and open `public/index.html`.
