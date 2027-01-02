# Changelog

## 0.2.3

- Arabic names are found with and without the article: الشرقاوي finds شرقاوي, and احمد شرقاوي finds أحمد الشرقاوي. Asked for by a reader on Reddit. `fold()` still keeps the article. The Python version does it too, by [Blessing-co](https://github.com/Blessing-co).
- ٱ (alef wasla) is found by a plain alef: الله finds ٱلله. Its key has changed, so compute stored `fold()` values again if your text has that letter, as the Quran does.
- `filter()` and `score()` put whole words before longer ones: `cafe` finds Café Central before Cafeteria, and علي finds على حسن before عليا محمد. `score()` still goes up to 4.5. 231 Arabic names are now tested for wrong results: of all their pairs only يسري and يسرى are taken for one. The idea came from a reader on Reddit.
- `rank()` puts a whole phrase with a mark after it, such as `New York?`, above results that only hold its words.
- In Bengali, words such as র‌্যালি (rally) are found with and without the invisible character inside them. Their keys have changed, so compute stored `fold()` values again if you have Bengali text.
- There is a first version for Python in [python/](python/), with `fold`, `folds`, `includes` and `same`. By [@4onv](https://github.com/4onv), with `folds` by [77sorryz](https://github.com/77sorryz) and `same` by [Blessing-co](https://github.com/Blessing-co).

## 0.2.2

- A question mark, a comma or a full stop after the last word no longer hides the result, in any script: كيف حالك؟ finds كيف حالك. Reported by a reader on Reddit.
- 13 more Arabic searches are tested, from a list by a reader on Reddit. All of them already worked.
- The scoreboard uses match-sorter 8.4.10, which now gets 28 of the 75 languages right.

## 0.2.1

- Thai and Lao words are found when the tone mark is typed after am: นำ้ and น้ำ. Thanks to [Thakonkert](https://github.com/Thakonkert), who checked Thai and reported it.
- A Vue example by [namanraii](https://github.com/namanraii).

If you store `fold()` of Thai or Lao text, compute that column again. The keys of words typed in that other order have changed.

## 0.2.0

Please update: a search for a single invisible character (U+200C, on every Persian keyboard) made 0.1.0 hang.

If you store `fold()` in a database, compute that column again. Keys have changed for ؤ and ئ, for ھ in Urdu, for ဩ in Burmese and for nasal consonants in Gujarati.

Fixed

- A single zero-width non-joiner no longer hangs the page.
- Russian, Ukrainian, Bulgarian and other Cyrillic languages keep ж and з, ш and с, and ч and ц apart. A rule for Serbian had joined them, so роза (rose) found рожа (mug).
- Urdu keeps کہا (said) and کھا (eat) apart.
- Korean is found by its first consonants in decomposed text, such as file names from a Mac.
- A rule for a letter also holds when a vowel or a stress mark is written on it: مَسْؤُول and مسئول.
- Lists of more than 20,000 items are searched quickly at every key, and so are texts with many quotes. The memory in use has a limit.

New

- Names are found with or without their spaces and hyphens: عبدالرحمن and عبد الرحمن, danang and Đà Nẵng, wifi and wi-fi. Thanks to the reader on Reddit who tried it on Arabic names.
- `score`, which is `rank` and a half more for the exact spelling. `filter` and `cmdkFilter` use it, so "får" comes before "far" when someone types "får".
- `require` works everywhere, Jest included.
- Second spellings in Gujarati, Burmese, Armenian and Catalan.
- 64 more examples. Most of their words come from Unicode CLDR and from spelling dictionaries.
- `npm run checks`, which tries 74,174 names and 6.5 million dictionary words, and a test of the whole alphabet of every language.
- Bengali was checked by [ar-amitabh](https://github.com/ar-amitabh), who also added an example.

## 0.1.0

The first version.

- `includes`, `find`, `parts`, `filter`, `rank`, `same`, `fold` and `folds`
- Rules and examples for 75 languages
- `sameword check`, which scores any search
- Adapters for cmdk, react-select, fuse.js and MiniSearch
- Simplified and traditional Chinese, as an extra table
- A site in eight languages, and a narrated film in Arabic and English
