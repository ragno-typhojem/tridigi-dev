# Macrodemy from tridigi

An introductory macroeconomics strategy game set in the Republic of Metunia. This CEIT 435 build contains three independent scenarios out of the six-chapter campaign.

| Chapter | Playable role | Instruments |
| --- | --- | --- |
| I. The Fever | Central Bank Governor | Policy rate, public communication, advice to the Finance Ministry |
| III. Stagflation | Finance Minister | Spending, income tax, energy subsidy. The policy rate is read-only and follows an independent rule. |
| IV. Currency Run | Governor and Finance Minister | Policy rate, FX intervention, and fiscal instruments |

## Play and develop

Open `index.html` in a modern browser. Everything needed for offline play is inside the file. For a predictable local save origin, serve the directory with `python3 -m http.server 8000` and open http://localhost:8000.

```sh
npm run check
```

Node.js 20+ is enough. There are no npm dependencies. Edit the files in `src/`, rebuild, and commit the generated `index.html` alongside the source. `tests/prototype.cjs` drives all twelve quarters and checks that the economic engine enforces rate, desk and FX limits.

- [Design decisions and engine](docs/design-and-engine.md)
- [Optional Firebase setup](docs/firebase.md)

Chapters II, V and VI and between-chapter state transfer belong to the planned campaign. Save schema 2 starts a new term independently of earlier prototype saves.
