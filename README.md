<p align="center"><a href="https://n3k4a-edu.github.io/sameword/"><img src="docs/banner.png" alt="A keyboard with one key for each of 75 languages. Typing the Arabic word without its hamza finds the word with it." width="100%"></a></p>

<p align="center"><b>Search that finds the word, however people type it.</b><br>75 languages, no dependencies, 4.1 KB gzipped.</p>

<p align="center"><a href="https://www.npmjs.com/package/sameword"><img src="https://img.shields.io/npm/v/sameword?label=npm&color=17160f" alt="npm version"></a> <a href="https://www.npmjs.com/package/sameword"><img src="https://img.shields.io/npm/dm/sameword?label=downloads&color=17160f" alt="npm downloads in the last month"></a> <a href="https://github.com/n3k4a-Edu/sameword/actions/workflows/ci.yml"><img src="https://github.com/n3k4a-Edu/sameword/actions/workflows/ci.yml/badge.svg" alt="Tests"></a> <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-17160f" alt="MIT license"></a> <a href="https://github.com/n3k4a-Edu/sameword/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22"><img src="https://img.shields.io/github/issues/n3k4a-Edu/sameword/good%20first%20issue?label=good%20first%20issues&color=17160f" alt="Open good first issues"></a></p>

<p align="center"><a href="https://n3k4a-edu.github.io/sameword/">Try it</a> · <a href="#use-it">Use it</a> · <a href="#add-it-to-the-search-you-have">Add it to your search</a> · <a href="#test-your-own-search">Test your search</a> · <a href="CONTRIBUTING.md">Check your language</a> · <a href="README.ar.md">العربية</a></p>

People leave out accents, swap look-alike letters and type on the wrong keyboard. Most search boxes then say there is nothing to find.

| Someone types | They mean | Why ordinary search misses it |
|---|---|---|
| احمد | أحمد | the hamza is usually not typed |
| عبدالرحمن | عبد الرحمن | names are written joined or with a space |
| lodz | Łódź | `ł` has no Unicode decomposition, so stripping marks does not help |
| mueller | Müller | `ü` is typed `ue` |
| हिंदी | हिन्दी | both spellings are correct |
| とうきょう | トウキョウ | two scripts for the same sounds |
| ㅅㅇ | 서울 | people search by first consonants |
| beograd | Београд | Serbian is written in two alphabets |

Stripping every mark is not the answer either. It turns दिन (day) and दान (donation) into the same word.

<p align="center"><a href="https://n3k4a-edu.github.io/sameword/film-en.mp4"><img src="docs/film-en.jpg" alt="The number 74 above a keyboard with one key for each language, nearly all of them lit" width="80%"></a><br><a href="https://n3k4a-edu.github.io/sameword/film-en.mp4">Watch the film, 53 seconds</a></p>

## Use it

```sh
npm install sameword
```

```js
import { includes, filter, parts, find, same, fold } from 'sameword'

includes('أحمد عبد الرحمن', 'احمد')     // true
filter(cities, 'lodz', (c) => c.name)   // every city that fits, best match first
parts('Anna Müller', 'mueller')         // [{ text: 'Anna ', match: false }, { text: 'Müller', match: true }]
find('Anna Müller', 'mueller')          // [[5, 11]], positions in the original text
same('Straße', 'STRASSE')               // true
fold('Łódź')                            // 'lodz', a key to store and search in a database
```

| Function | What it gives |
|---|---|
| `includes(text, typed)` | whether the typed word is in the text |
| `filter(items, typed, getText?)` | the items that contain every typed word, best first |
| `parts(text, typed)` | the text cut into pieces, each with `match: true` or `false`, for highlighting |
| `find(text, typed)` | the positions of every match in the original text |
| `rank(text, typed)` | 4 the whole text, 3 its start, 2 the start of a word, 1 anywhere else, 0 not found |
| `score(text, typed)` | `rank`, and up to a half more: whole words come before longer ones, "Café Central" before "Cafeteria", and then the spelling that was typed, "far" before "får" |
| `same(a, b)` | whether two words are one word, typed differently |
| `fold(text)`, `folds(text)` | the main form a text is compared by, and all of its forms |
| `use(rules)` | adds letter rules, such as the Chinese table below |

It runs in Node 20 and later and in browsers since 2020, with `import` or `require`, and has its own TypeScript types.

If you store `fold()` in a database, compute the column again when you update sameword. The [changelog](CHANGELOG.md) says when keys have changed. In Python, [python/](python/) has `fold`, `folds`, `includes` and `same` with the same rules.

Simplified and traditional Chinese find each other once you add their table, which is 16 KB gzipped:

```js
import { use } from 'sameword'
import { chinese } from 'sameword/chinese'
use(chinese)
```

## Add it to the search you have

```jsx
import { cmdkFilter, reactSelectFilter } from 'sameword/adapters'

<Command filter={cmdkFilter}>
<Select filterOption={reactSelectFilter} />
```

[See cmdk with and without it](https://n3k4a-edu.github.io/sameword/cmdk/), side by side, or read [the code of that page](examples/cmdk/main.jsx).

[The Vue page](https://n3k4a-edu.github.io/sameword/vue/) compares an ordinary computed filter with `filter` and `parts` from sameword. [Its code](examples/vue/App.vue) is one short file.

```js
import { fuseGetFn, miniSearchOptions, fold, folds } from 'sameword/adapters'

const fuse = new Fuse(people, { keys: ['name'], getFn: fuseGetFn(Fuse) })
fuse.search(fold(typed))

new MiniSearch({ fields: ['name'], ...miniSearchOptions })

matchSorter(people, fold(typed), { keys: [(p) => folds(p.name)] })
```

## Scores

How many languages each library gets completely right, on its own and with sameword. The settings are in [engines.js](scoreboard/engines.js). If a library deserves better ones, please send them.

<!-- scoreboard -->
| | Downloads a month | Languages right | With sameword | Words not found | Words confused |
|---|--:|--:|--:|--:|--:|
| [cmdk](https://www.npmjs.com/package/cmdk) | 222M | 2 | **74** | 163 | 16 |
| [fuzzysort](https://www.npmjs.com/package/fuzzysort) | 99M | 32 | **69** | 84 | 3 |
| [fuse.js](https://www.npmjs.com/package/fuse.js) | 85M | 25 | **70** | 99 | 18 |
| [remove-accents](https://www.npmjs.com/package/remove-accents) | 71M | 26 |  | 117 | 3 |
| [react-select](https://www.npmjs.com/package/react-select) | 50M | 24 | **74** | 119 | 0 |
| [minisearch](https://www.npmjs.com/package/minisearch) | 32M | 1 | **71** | 178 | 0 |
| [diacritics](https://www.npmjs.com/package/diacritics) | 21M | 25 |  | 115 | 0 |
| [match-sorter](https://www.npmjs.com/package/match-sorter) | 20M | 28 | **67** | 105 | 3 |
| [flexsearch](https://www.npmjs.com/package/flexsearch) | 6M | 23 | **70** | 88 | 17 |
| [@stll/text-normalize](https://www.npmjs.com/package/@stll/text-normalize) | 18K | 28 |  | 80 | 5 |
| [accent-folding](https://www.npmjs.com/package/accent-folding) | 8K | 27 |  | 110 | 0 |
| [@talkbar/search-text](https://www.npmjs.com/package/@talkbar/search-text) | 251 | 28 |  | 88 | 1 |
| `Intl.Collator` |  | 30 |  | 82 | 3 |
| `normalize("NFD")` |  | 22 |  | 120 | 4 |
| `normalize("NFD") and \p{M}` |  | 21 |  | 111 | 18 |
| **sameword** |  | 74 |  | 2 | 0 |
<!-- /scoreboard -->

"Words confused" counts different words that were taken for each other. The examples were written for this project, so sameword passes nearly all of them by design. The one language it misses is Chinese, which needs the extra table.

## How it is tested

Passing your own examples proves little, so sameword is also run on words that other people collected. `npm run checks` does it, and [results.json](checks/results.json) has the counts for each language.

- **74,174 names** of countries, languages, scripts, months and days from [Unicode CLDR](https://cldr.unicode.org), in all 75 languages. Every one is found when it is typed in capitals, in decomposed characters or without its accents. 93 of them share their folded form with another name, such as Estònia (Estonia) and estonià (Estonian) in Catalan.
- **6.5 million words** from 39 spelling dictionaries. Every one is found in the same ways.
- **879 Serbian names**, stored in Cyrillic and typed in Latin letters. Every one is found.
- **The whole alphabet** of each language, from CLDR. [alphabets.json](test/alphabets.json) lists which letters count as one, so a rule for one language cannot quietly change another.
- **Random mixtures** of all the languages, to check positions, highlighting and speed.

## Test your own search

Write a file that says whether a typed word is found in a text:

```js
// my-search.js
import { mySearch } from './search.js'
export default (text, typed) => mySearch([text], typed).length > 0
```

```sh
npx sameword check ./my-search.js
```

```
Polish (pl)
  "lodz" does not find "Łódź": ł has no Unicode decomposition, so stripping marks does not help
Hindi (hi)
  "दिन" wrongly finds "दान": day, donation
```

It also runs inside your own tests, so a language that works keeps working:

```js
import { check } from 'sameword/check'

const report = await check((text, typed) => mySearch([text], typed).length > 0)
assert.ok(report.passed >= 60)
```

The examples are plain JSON in [languages/](languages), so you can use them from any programming language.

## Is your language right?

Each language is one small file, and most of them still need someone who reads and writes them. That is the most useful thing you can do here. Pick your language from the [open issues](https://github.com/n3k4a-Edu/sameword/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22): each one lists the examples to check. It takes a few minutes and no setup. [CONTRIBUTING.md](CONTRIBUTING.md) has the details.

## What it does not do

- It does not correct typos. Use it together with a fuzzy search library for that.
- It does not know word forms: "run" does not find "ran".
- It is generous with accents. Typing "año" also finds "ano", after the exact spelling. In Vietnamese, where tone marks carry much of the meaning, this brings many words together.
- It is generous with spaces too. When nothing else fits, "notable" finds "no table".
- In Arabic it also tries a word without its article. When nothing else fits, الشرقاوي finds شرقاوي.
- It does not guess the language, so every rule holds for all of them. "ü" is also "ue" in Turkish names.

## Contributors

<!-- Made by scripts/contributors.js. -->
People who read and write them have checked 3 of the 75 languages so far.

<table>
  <tr>
    <td align="center" valign="top" width="160"><a href="https://github.com/4onv"><img src="https://github.com/4onv.png?size=200" width="100" height="100" alt=""><br><sub><b>4onv</b></sub></a><br><kbd>Py</kbd><br><sub><a href="https://github.com/n3k4a-Edu/sameword/pulls?q=is%3Apr+is%3Amerged+author%3A4onv">wrote the Python version</a></sub></td>
    <td align="center" valign="top" width="160"><a href="https://github.com/77sorryz"><img src="https://github.com/77sorryz.png?size=200" width="100" height="100" alt=""><br><sub><b>77sorryz</b></sub></a><br><kbd>[ ]</kbd><br><sub><a href="https://github.com/n3k4a-Edu/sameword/pulls?q=is%3Apr+is%3Amerged+author%3A77sorryz">added folds to Python</a></sub></td>
    <td align="center" valign="top" width="160"><a href="https://github.com/ar-amitabh"><img src="https://github.com/ar-amitabh.png?size=200" width="100" height="100" alt=""><br><sub><b>ar-amitabh</b></sub></a><br><kbd>হ</kbd><br><sub><a href="https://github.com/n3k4a-Edu/sameword/pulls?q=is%3Apr+is%3Amerged+author%3Aar-amitabh">checked Bengali</a></sub></td>
    <td align="center" valign="top" width="160"><a href="https://github.com/Blessing-co"><img src="https://github.com/Blessing-co.png?size=200" width="100" height="100" alt=""><br><sub><b>Blessing-co</b></sub></a><br><kbd>ال</kbd><br><sub><a href="https://github.com/n3k4a-Edu/sameword/pulls?q=is%3Apr+is%3Amerged+author%3ABlessing-co">taught Python the Arabic article</a></sub></td>
    <td align="center" valign="top" width="160"><a href="https://github.com/brawlokan12-maker"><img src="https://github.com/brawlokan12-maker.png?size=200" width="100" height="100" alt=""><br><sub><b>brawlokan12-maker</b></sub></a><br><kbd>ı</kbd><br><sub><a href="https://github.com/n3k4a-Edu/sameword/pulls?q=is%3Apr+is%3Amerged+author%3Abrawlokan12-maker">checked Turkish</a></sub></td>
  </tr>
  <tr>
    <td align="center" valign="top" width="160"><a href="https://github.com/namanraii"><img src="https://github.com/namanraii.png?size=200" width="100" height="100" alt=""><br><sub><b>namanraii</b></sub></a><br><kbd>Vue</kbd><br><sub><a href="https://github.com/n3k4a-Edu/sameword/pulls?q=is%3Apr+is%3Amerged+author%3Anamanraii">wrote the Vue example</a></sub></td>
    <td align="center" valign="top" width="160"><a href="https://github.com/Thakonkert"><img src="https://github.com/Thakonkert.png?size=200" width="100" height="100" alt=""><br><sub><b>Thakonkert</b></sub></a><br><kbd>น้</kbd><br><sub><a href="https://github.com/n3k4a-Edu/sameword/pulls?q=is%3Apr+is%3Amerged+author%3AThakonkert">checked Thai</a></sub></td>
    <td align="center" valign="top" width="160"><a href="https://github.com/n3k4a-Edu/sameword/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22"><img src="https://github.com/n3k4a-Edu/sameword/raw/main/docs/you.svg" width="100" height="100" alt=""><br><sub><b>You</b></sub></a><br><kbd>?</kbd><br><sub>Pick your language</sub></td>
  </tr>
</table>
<!-- End of the contributors. -->

## License

MIT. The Chinese table comes from [OpenCC](https://github.com/BYVoid/OpenCC), Apache-2.0. See [NOTICE](NOTICE).
