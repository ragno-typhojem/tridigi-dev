> Archived 0.4.0 notes. See [current release](../README.md) for updated rules.

# Screen review • December
Reference file ilovepdf_merged(1).pdf contains 25 mockups and 25 title pages. This is a responsive implementation. The chapter JSON and team decisions take priority over example figures and sample choices.

| PDF page | Implementation or difference |
| --- | --- |
| 26 | Split main menu, resume and chapter grid. Six slots with I, III and IV available independently. |
| 6, 4, 2, 28 | Four skippable orientation steps. Map and advisor portraits from the PDF. The quarter guide uses text steps. |
| 29 | Diagnostic intentionally omitted per team decision. |
| 31, 49 | Opening story cards precede the mandate letter. |
| 16 | Interactive year map and live ledger. |
| 14, 47 | Owl post precedes each opening newspaper. |
| 45 | Four indicator charts, history selector and model tabs. |
| 43 | Predictions precede trial results to avoid revealing answers. |
| 41 | Advisor portraits, guided options, hints and explanations. |
| 39, 37 | Draggable dial and accessible sliders. Fiscal-only Chapter III. |
| 35 | Press choices include preview headlines. |
| 8, 33 | Separate animated reveal and detailed explanation. Output gap replaces growth for consistency with the prediction rubric. |
| 24 | Council hearing excluded. Chapter Review follows the team decision. |
| 20, 12, 22 | Assessment first, then ceremony and annual report so the verdict includes both thresholds. |
| 10 | Twelve achievements calculated from completed runs. Three reused medal designs. |
| 18 | Searchable concept library in a dialog. Cards are all available for study rather than gated. |

Artwork in src/art was cropped from the team PDF pages 4, 12, 14, 26, 35 and 41. Audio is synthesized in the browser. Automated audio tests validate scheduling and mute behaviour only. See team-review.md for engine comparisons and outstanding checks.
