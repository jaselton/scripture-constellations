# Scripture Constellations

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="launch-still.webp">
  <img src="launch.webp" width="100%" alt="Scripture Constellations. Follow 16,267 cross-references.">
</picture>


[Explore the atlas](https://jaselton.github.io/scripture-constellations/) · [Explore Genesis 1:1](https://jaselton.github.io/scripture-constellations/#genesis)

## Verse journeys

Select **Journey** on the atlas, animation or reader to see your stops. Reading a verse or starting a cascade adds it to the trail. Consecutive repeats count once. Replaying an earlier stop moves the current position without erasing later stops. New discoveries append to the end.

**Copy journey link** saves a snapshot of the ordered references and current position in the URL fragment. **Share** opens the system share sheet on supported browsers. Anyone with the link can read the journey. The app uses tab session storage when available. Copy a link before closing the tab to keep a journey. A shared journey opens separately. **My journey** returns to the local trail.

[Try a four-stop journey](https://jaselton.github.io/scripture-constellations/#journey=0.k3h.k3j.k60~1)

## Follow a star

Click or tap an illuminated star to pause and read it. **Pause to explore stars** holds both waves in place. Press the same button again to browse all illuminated passages by keyboard. A nearby-stars menu separates crowded targets. For a range, choose a verse within it and press **Start cascade here** to follow its links. Closing the reader restores the prior playback state. At the final atlas, each book star opens its first verse. The book labels still filter the atlas.

The built-in reader uses [King James Version text](https://github.com/thiagobodruk/bible/blob/master/json/en_kjv.json), with spaces before punctuation normalized. Both 3 John 1:14 and 1:15 display the combined KJV verse 14. The ESV link opens Bible Gateway.

## Choose any verse

Choose a book, chapter and verse, then press **Watch cascade**. The URL updates for sharing. Try [John 3:16](https://jaselton.github.io/scripture-constellations/#v=John.3.16) or [Psalm 23:1](https://jaselton.github.io/scripture-constellations/#v=Ps.23.1).

The animation uses the full 344,799-row export for the selected passage. For 29,364 addresses the first wave shows outgoing references. For 1,685 others it shows distinct sources pointing to the verse or a range containing it. For the remaining 54 it explicitly switches to chapter context, taking up to 48 unique destinations in verse order. The next wave follows outgoing references from the displayed passages, excluding immediate returns to the selected verse in incoming mode. Counts include repeated destinations. The final atlas is a separate overview.

Chapter lengths in counts.json follow the [KJV chapter index](https://github.com/thiagobodruk/bible/blob/master/json/en_kjv.json) with 3 John 1:15 included to match OpenBible. Numbering can vary by translation. Some ESV links may reference footnotes.

## Genesis cascade

[![Watch the Genesis cascade](cascade.jpg)](https://jaselton.github.io/scripture-constellations/)

The 15-second opening begins with Genesis 1:1. Its 62 outgoing references light up, followed by 1,408 outgoing links from the verses in those passages. The final view expands to the separate 66-book sample. The second wave counts links, including repeated destinations, using the full OpenBible export. Colors identify destination testaments. Positions and timing are illustrative.

Pause or scrub the timeline, press Escape to explore the atlas, or select Replay. Direct book links and reduced-motion preferences bypass autoplay.

## Atlas

![An atlas of 66 books](preview.png)

Choose a book or Genesis 1:1. Each curve represents one directional passage pair. Blue and purple mark links within the Old and New Testaments respectively. Gold marks links between them in the overview. Brightness reflects overlap and highlights high-vote pairs. Positions within a book are decorative. The vote order reflects reader feedback, not theological authority.

## Preview locally and share a journey

Open `index.html` directly in a browser. No build or account is required. Passage links open Bible Gateway in the ESV.

To preview over HTTP, run `python3 -m http.server 8000 --bind 127.0.0.1` from the repository root. Open `http://127.0.0.1:8000/#journey=0.k3h.k3j.k60~1` and check that **Shared journey** shows four stops with the second marked **Current**. Press Ctrl+C in the terminal to stop the server.

**Before sharing**, check the start of the copied link. A `file://` link can reveal your local folder path, and a loopback address points to the recipient’s own computer. To share a local journey, copy only the fragment starting with `#journey=` and append it to `https://jaselton.github.io/scripture-constellations/`. Open the resulting link in a new tab to check the stops and selected passage.

## Data

[OpenBible.info Bible Cross References](https://www.openbible.info/labs/cross-references/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The December 28, 2026 export contains 344,799 rows. This visualization samples up to 250 outgoing rows per book, keeping all 62 outgoing Genesis 1:1 rows, then sorts by votes. The resulting 16,267 links balance visual coverage and do not measure relative book importance.

To regenerate links.js and network.js, download the [ZIP](https://a.openbible.info/data/cross-references.zip) and run `python3 prepare.py cross-references.zip`. Counts can change in later exports.
