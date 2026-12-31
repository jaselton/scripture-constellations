# Scripture Constellations

[Explore the atlas](https://jaselton.github.io/scripture-constellations/) · [Open the LifeGroup sample](https://jaselton.github.io/scripture-constellations/#lifegroup)

![An atlas of 66 books](preview.png)

Choose a book or Genesis 1:1. Each curve represents one directional passage pair. Blue and purple mark links within the Old and New Testaments respectively. Gold marks links between them in the overview. Brightness reflects overlap and highlights high-vote pairs. Positions within a book are decorative. The vote order reflects reader feedback, not theological authority.

Open index.html locally in a browser. No build or account required. Passage links open Bible Gateway in the ESV. The original sample study is printable. Meeting fields stay on the page until reload and are omitted from print.

## Data

[OpenBible.info Bible Cross References](https://www.openbible.info/labs/cross-references/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The December 28, 2026 export contains 344,799 rows. This visualization samples up to 250 outgoing rows per book, keeping all 62 outgoing Genesis 1:1 rows, then sorts by votes. The resulting 16,267 links balance visual coverage and do not measure relative book importance.

To regenerate links.js, download the [ZIP](https://a.openbible.info/data/cross-references.zip) and run `python3 prepare.py cross-references.zip`. Counts can change in later exports.
