# Design decisions and engine

## December 10 feedback

- Chapter selection opens the journey directly. There is no opening diagnostic or manual guidance picker. Chapter I starts guided, reduces assistance from Q2 and becomes independent in Q4. Chapter III uses reduced help. Chapter IV assumes independent play.
- The end-of-chapter sequence is Chapter Review: a learning-objective quiz followed by the year report. In-quarter committee discussion remains part of policy deliberation.
- Questions in the review use a provisional, tagged pool based on Integrated Design Document §3.9. A run stores five item IDs from its chapter blueprint. The pool can be replaced with the team's final assessment content without editing the economy model.
- The prototype presents the monetary, fiscal, and combined desks in Chapters I, III, and IV. Difficulty refers to guidance and instruments, independently of campaign progress. The combined desk splits monetary and fiscal inputs across two screens.

## Implementation

`src/engine.js` contains pure quarterly calculations transcribed from the later Integrated Design Document v0.2 §8, including expectations, credibility, FX cover and the Taylor rule. The simulation enforces the ±2 point rate limit in the engine and the controls. Spending, income tax and subsidies are changes relative to baseline, measured in GDP percentage points. Earlier decisions remain in lag queues. The hold comparison uses the same previous state and event as the player's decision.

The forecast shows a trial path and a hold path through Q8. After Q4, scheduled chapter shocks end, guidance is neutral and settings persist. Chapter I's target is evaluated at Q8. The display is a deterministic scenario comparison. The introductory AD–AS, Phillips and IS–LM views are teaching diagrams.

Assumptions that need team validation:

- The independent Python reference implementation mentioned in the design document was not included. This build has directional, deterministic and gameplay tests. Numerical parity to 0.01 with the team's Python fixtures is unverified. Exact event mappings for Jean, the strike, and Valdora are web-prototype assumptions.
- The Chapter Review score uses mandate, guardrails, quarterly questions, directional forecasts, credibility and stability. It replaces the retired hearing contribution. Gameplay and assessment pass thresholds are 60/100 and 70%.
- The engine uses the v0.2 chapter instrument unlocks. OMO and reserve requirements belong to future chapters. No interactive learner account, educator dashboard, or analytics is included.
- Credibility, approval, and early-term thresholds are separate from quiz performance. This version follows the v0.2 boundary of 25 for the two indices and 150% of GDP for debt.

Source layout: `game.js` handles navigation and views, `atlas.js` handles the journey and ledger, `systems.js` handles forecasts and debriefs, and `assessment.js` contains the review pool. Chapter I source JSON lives in `src/chapter-one.json`. `scripts/build.mjs` copies the HTML and separate CSS and JavaScript assets into the public directory.
