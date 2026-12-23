# Macrodemy Classic 0.4.4

An introductory macroeconomics strategy game set in the Republic of Metunia. This CEIT 435 build contains three independent scenarios out of the six-chapter campaign.

| Chapter | Playable role | Instruments |
| --- | --- | --- |
| I. The Fever | Central Bank Governor | Policy rate, public communication, advice to the Finance Ministry |
| III. Stagflation | Finance Minister | Spending, income tax, energy subsidy. The policy rate is read-only and follows an independent rule. |
| IV. Currency Run | Governor and Finance Minister | Policy rate, open market operations, reserve requirement, FX intervention and fiscal instruments |

## Play and develop

Run `npm run check` with Node.js 20 or newer. It builds the site into `public/` and tests all twelve quarters against the generated browser scripts. Serve it locally with `python3 -m http.server 8000 --directory public` and open http://localhost:8000.

Edit the root `index.html` for markup and `src/` for CSS, data and game scripts. The build copies separate assets into `public/assets/`. The Vercel configuration runs the same build and publishes only `public/`.

Extract the full archive and open `public/index.html` to play offline. The root HTML is a build template. No credentials are required. See [Firebase setup](docs/firebase.md) for optional cloud saves.

## Release notes

Based on the 0.4.0 client. The design source is CEIT435 (Copy).fig. The original 1440 × 960 design uses a chapter road, room and ledger. Version 0.4.4 replaces scaled design frames with responsive HTML grids, native buttons and labels, clipped character portraits, and scrollable content. Existing Figma artwork and palette remain; narrow screens use the Road and Ledger drawers and forecast tabs. No page-wide transform or rasterized interface text is used. The controls, figures, charts, dialogue and grading run in JavaScript. Longer cases scroll within the room. Chapters III and IV are available immediately. II, V and VI are planned. The orientation leads straight to chapter choice with automatic guidance.

- [Chapter content](https://docs.google.com/document/d/1rrK9ncWeuMdq086KvNTpiDUdjL23ZxHvAiF_ORdLODg/edit)
- [Engine](https://docs.google.com/document/d/1gyDrmIinNohD4tDav7FlLMMrq63JNIAVjMCsi4cSPAE/edit)
- [IDD §9.3](https://docs.google.com/document/d/1kY6i3burB64F78cClL0izer2wQRjwdrkkvfee10v6PM/edit)

The December 23 clarification overrides the older III opening deficit. It starts at 4.6% of GDP. Other spending by chapter is 2.4, 0.5 and 3.5. III requires Q4 unemployment ≤6.7% and Q1–Q4 inflation ≤7% and deficit ≤6%. IV requires Q4 and Q8 inflation below 6%, Q8 inflation ≥0% and quarterly import cover ≥5 months. The trade channel reads the real exchange rate from two quarters ago.

| Component | I | III and IV |
| --- | ---: | ---: |
| Main target, Q4 and Q8 progress weighted 35 to 25 | 35 | 30 |
| All guardrails | 15 | 15 |
| Quarterly questions | 15 | 15 |
| Hearing | 25 | 30 |
| Q4 credibility divided by ten | 10 | 10 |

Missing a main target or breaching a guardrail caps the score at 59. Passing requires 60 points and 70% on the separate assessment. MSI is reported separately. The available v1.1 bank includes locally reconstructed questions. Check against the final v1.2 bank before formal assessment.

## Verification

Run `npm run check`. The prototype suite covers twelve quarters, chapter review and boundary tests. The live paths suite uses current parameters. The archived Python comparison has an isolated adapter for legacy spending and lag assumptions. It matches 1,691 lab values and 3,092 of 3,192 strategy values. The remaining strategy asks for a +4 spending move outside the +2 limit. Historical notes under docs are retained for context and predate this release.

## Layout checks in 0.4.3

The printed chapter artwork uses the original 1440 × 960 coordinates. Short or narrow game windows show the desk at full available width, with Road and Ledger opening from the header. The footer stays outside the scrolling questions and reports.

Run `npm run check` followed by `node tests/layout-preview.cjs` to generate a temporary public/qa.html. Open it in a browser at each target size and reload after resizing. The output lists horizontal overflow candidates and intentionally scrollable regions separately. It measures rendered test states, not artwork inside static images. Exclude qa.html from deployment.

### 0.4.3

Both index.html in the extracted project and public/index.html load the compiled assets. Keep the public directory intact. The browser scales the complete frame as a single layer. The forecast separates monetary and fiscal instruments in IV. Small windows also separate levers, charts and predictions. Use the tabs in Press Coverage and Chapter Review for the full breakdown. Long assessment questions and some decisions still scroll inside the central pane.
