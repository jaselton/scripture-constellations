# Scripture Constellations

[Explore the atlas](https://jaselton.github.io/scripture-constellations/) · [Explore Genesis 1:1](https://jaselton.github.io/scripture-constellations/#genesis)

## V2 · Genesis cascade

[![Watch the Genesis cascade](cascade.jpg)](https://jaselton.github.io/scripture-constellations/)

The 15-second opening begins with Genesis 1:1. Its 62 outgoing references light up, followed by 1,408 outgoing links from the verses in those passages. The final view expands to the separate 66-book sample. The second wave counts links, including repeated destinations, using the full OpenBible export. Colors identify destination testaments. Positions and timing are illustrative.

Pause or scrub the timeline, press Escape to explore the atlas, or select Replay. Direct book links and reduced-motion preferences bypass autoplay.

## Atlas

![An atlas of 66 books](preview.png)

Choose a book or Genesis 1:1. Each curve represents one directional passage pair. Blue and purple mark links within the Old and New Testaments respectively. Gold marks links between them in the overview. Brightness reflects overlap and highlights high-vote pairs. Positions within a book are decorative. The vote order reflects reader feedback, not theological authority.

Open index.html locally in a browser. No build or account required. Passage links open Bible Gateway in the ESV.

## Data

[OpenBible.info Bible Cross References](https://www.openbible.info/labs/cross-references/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The December 28, 2026 export contains 344,799 rows. This visualization samples up to 250 outgoing rows per book, keeping all 62 outgoing Genesis 1:1 rows, then sorts by votes. The resulting 16,267 links balance visual coverage and do not measure relative book importance.

To regenerate links.js and branches.js, download the [ZIP](https://a.openbible.info/data/cross-references.zip) and run `python3 prepare.py cross-references.zip`. Counts can change in later exports.
