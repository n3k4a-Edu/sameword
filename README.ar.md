<p align="center"><a href="https://n3k4a-edu.github.io/sameword/"><img src="docs/banner.png" alt="لوحة مفاتيح فيها مفتاح لكل لغة من 75 لغة. كتابة أحمد من غير همزة تجد الاسم بالهمزة." width="100%"></a></p>

<div dir="rtl">

<p align="center"><b>بحث يجد الكلمة كيفما كُتبت.</b><br>75 لغة، من غير أي اعتماديات، وحجمه 4.1 كيلوبايت بعد الضغط.</p>

<p align="center" dir="ltr"><a href="https://www.npmjs.com/package/sameword"><img src="https://img.shields.io/npm/v/sameword?label=npm&color=17160f" alt="npm version"></a> <a href="https://www.npmjs.com/package/sameword"><img src="https://img.shields.io/npm/dm/sameword?label=downloads&color=17160f" alt="npm downloads in the last month"></a> <a href="https://github.com/n3k4a-Edu/sameword/actions/workflows/ci.yml"><img src="https://github.com/n3k4a-Edu/sameword/actions/workflows/ci.yml/badge.svg" alt="Tests"></a> <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-17160f" alt="MIT license"></a> <a href="https://github.com/n3k4a-Edu/sameword/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22"><img src="https://img.shields.io/github/issues/n3k4a-Edu/sameword/good%20first%20issue?label=good%20first%20issues&color=17160f" alt="Open good first issues"></a></p>

<p align="center"><a href="https://n3k4a-edu.github.io/sameword/">جرّبه</a> · <a href="#أضفه-إلى-بحثك">أضفه إلى بحثك</a> · <a href="#اختبر-بحثك">اختبر بحثك</a> · <a href="CONTRIBUTING.md">راجع لغتك</a> · <a href="README.md">English</a></p>

الناس يكتبون من غير همزات ولا علامات، ويبدّلون الحروف المتشابهة، ويكتبون بلوحة مفاتيح لغة أخرى. وأغلب مربعات البحث ترد وقتها بأنه لا توجد نتائج.

| ما يكتبه المستخدم | ما يقصده | لماذا لا يجده البحث العادي |
|---|---|---|
| احمد | أحمد | الهمزة لا تُكتب غالبًا |
| مكتبه | مكتبة | التاء المربوطة تُكتب هاءً |
| مسئول | مسؤول | الكتابتان مستعملتان |
| عبدالرحمن | عبد الرحمن | الاسم يُكتب متصلًا أو بمسافة |
| 2026 | ٢٠٢٦ | أرقام عربية وأرقام هندية |
| lodz | Łódź | الحرف ł لا يتفكك في يونيكود |
| istanbul | İstanbul | حرف i الكبير في التركية فوقه نقطة |

وحذف كل العلامات ليس حلًّا، لأنه يجعل كلمتين هنديتين مختلفتين، दिन (يوم) و दान (تبرع)، كلمة واحدة.

<p align="center"><a href="https://n3k4a-edu.github.io/sameword/film-ar.mp4"><img src="docs/film-ar.jpg" alt="الرقم 74 فوق لوحة مفاتيح فيها مفتاح لكل لغة، وكلها تقريبًا مضاءة" width="80%"></a><br><a href="https://n3k4a-edu.github.io/sameword/film-ar.mp4">شاهد الفيديو، 53 ثانية</a></p>

## الاستخدام

</div>

```sh
npm install sameword
```

```js
import { includes, filter, parts, fold } from 'sameword'

includes('أحمد عبد الرحمن', 'احمد')     // true
filter(cities, 'lodz', (c) => c.name)   // كل المدن المطابقة، والأفضل أولًا
parts('الأستاذ أحمد', 'احمد')            // أجزاء النص، ومعها علامة على الجزء المطابق
fold('مكتبة')                           // مفتاح تخزنه في قاعدة البيانات وتبحث فيه
```

<div dir="rtl">

## أضفه إلى بحثك

</div>

```jsx
import { cmdkFilter, reactSelectFilter, fuseGetFn, miniSearchOptions, fold } from 'sameword/adapters'

<Command filter={cmdkFilter}>
<Select filterOption={reactSelectFilter} />

const fuse = new Fuse(people, { keys: ['name'], getFn: fuseGetFn(Fuse) })
fuse.search(fold(typed))

new MiniSearch({ fields: ['name'], ...miniSearchOptions })
```

<div dir="rtl">

[شاهد cmdk من غيره ومعه](https://n3k4a-edu.github.io/sameword/cmdk/) جنبًا إلى جنب، أو اقرأ [كود الصفحة](examples/cmdk/main.jsx). وهناك [صفحة مثلها بـVue](https://n3k4a-edu.github.io/sameword/vue/) و[كودها](examples/vue/App.vue).

وفي [python/](python/) نسخة أولى بلغة Python، فيها `fold` و`folds` و`includes` و`same` بالقواعد نفسها.

## النتائج

عدد اللغات التي تنجح فيها كل مكتبة نجاحًا كاملًا، وحدها ثم مع sameword. الإعدادات في [engines.js](scoreboard/engines.js).

</div>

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

<div dir="rtl">

الأمثلة مكتوبة لهذا المشروع، فمن الطبيعي أن ينجح sameword في أغلبها. واللغة الوحيدة التي تفوته هي الصينية، لأنها تحتاج جدولًا إضافيًا.

## كيف نختبره

النجاح في أمثلتنا نحن لا يثبت الكثير، ولهذا نجرّب sameword أيضًا على كلمات جمعها غيرنا. الأمر `npm run checks` يفعل ذلك، والأعداد لكل لغة في [results.json](checks/results.json).

- **74,174 اسمًا** للدول واللغات والشهور والأيام من [Unicode CLDR](https://cldr.unicode.org) في اللغات الـ75 كلها، وقد وجدها جميعًا بالحروف الكبيرة وبالحروف المفككة ومن غير علامات.
- **6.5 مليون كلمة** من 39 قاموسًا إملائيًّا، وقد وجدها جميعًا بالطرق نفسها.
- **879 اسمًا صربيًّا** مخزنًا بالسيريلية ومكتوبًا بحروف لاتينية، وقد وجدها جميعًا.
- **أبجدية كل لغة كاملة** من CLDR، حتى لا تغيّر قاعدةٌ وُضعت للغة ما لغةً أخرى من غير أن ننتبه.

## اختبر بحثك

اكتب ملفًا يقول هل الكلمة المكتوبة موجودة في النص، ثم شغّل الاختبار:

</div>

```js
// my-search.js
export default (text, typed) => mySearch([text], typed).length > 0
```

```sh
npx sameword check ./my-search.js
```

<div dir="rtl">

## هل لغتك صحيحة هنا؟

كل لغة ملف صغير واحد، ومعظم اللغات ما زالت تحتاج إلى من يقرؤها ويكتبها ليراجعها، وهذه أنفع مساهمة يمكنك تقديمها. اختر لغتك من [الطلبات المفتوحة](https://github.com/n3k4a-Edu/sameword/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22)، ففي كل طلب الأمثلة التي تحتاج إلى مراجعة. يستغرق ذلك دقائق ولا يحتاج إلى تثبيت أي شيء، والتفاصيل في [CONTRIBUTING.md](CONTRIBUTING.md).

## المساهمون

<!-- Made by scripts/contributors.js. -->
اللغات التي راجعها من يقرؤها ويكتبها حتى الآن: 3 من 75.

<table>
  <tr>
    <td align="center" valign="top" width="160"><a href="https://github.com/4onv"><img src="https://github.com/4onv.png?size=200" width="100" height="100" alt=""><br><sub><b>4onv</b></sub></a><br><kbd>Py</kbd><br><sub><a href="https://github.com/n3k4a-Edu/sameword/pulls?q=is%3Apr+is%3Amerged+author%3A4onv">كتابة نسخة Python</a></sub></td>
    <td align="center" valign="top" width="160"><a href="https://github.com/77sorryz"><img src="https://github.com/77sorryz.png?size=200" width="100" height="100" alt=""><br><sub><b>77sorryz</b></sub></a><br><kbd>[ ]</kbd><br><sub><a href="https://github.com/n3k4a-Edu/sameword/pulls?q=is%3Apr+is%3Amerged+author%3A77sorryz">إضافة folds إلى نسخة Python</a></sub></td>
    <td align="center" valign="top" width="160"><a href="https://github.com/ar-amitabh"><img src="https://github.com/ar-amitabh.png?size=200" width="100" height="100" alt=""><br><sub><b>ar-amitabh</b></sub></a><br><kbd>হ</kbd><br><sub><a href="https://github.com/n3k4a-Edu/sameword/pulls?q=is%3Apr+is%3Amerged+author%3Aar-amitabh">مراجعة البنغالية</a></sub></td>
    <td align="center" valign="top" width="160"><a href="https://github.com/Blessing-co"><img src="https://github.com/Blessing-co.png?size=200" width="100" height="100" alt=""><br><sub><b>Blessing-co</b></sub></a><br><kbd>ال</kbd><br><sub><a href="https://github.com/n3k4a-Edu/sameword/pulls?q=is%3Apr+is%3Amerged+author%3ABlessing-co">إضافة ال التعريف إلى نسخة Python</a></sub></td>
    <td align="center" valign="top" width="160"><a href="https://github.com/brawlokan12-maker"><img src="https://github.com/brawlokan12-maker.png?size=200" width="100" height="100" alt=""><br><sub><b>brawlokan12-maker</b></sub></a><br><kbd>ı</kbd><br><sub><a href="https://github.com/n3k4a-Edu/sameword/pulls?q=is%3Apr+is%3Amerged+author%3Abrawlokan12-maker">مراجعة التركية</a></sub></td>
  </tr>
  <tr>
    <td align="center" valign="top" width="160"><a href="https://github.com/namanraii"><img src="https://github.com/namanraii.png?size=200" width="100" height="100" alt=""><br><sub><b>namanraii</b></sub></a><br><kbd>Vue</kbd><br><sub><a href="https://github.com/n3k4a-Edu/sameword/pulls?q=is%3Apr+is%3Amerged+author%3Anamanraii">كتابة مثال Vue</a></sub></td>
    <td align="center" valign="top" width="160"><a href="https://github.com/Thakonkert"><img src="https://github.com/Thakonkert.png?size=200" width="100" height="100" alt=""><br><sub><b>Thakonkert</b></sub></a><br><kbd>น้</kbd><br><sub><a href="https://github.com/n3k4a-Edu/sameword/pulls?q=is%3Apr+is%3Amerged+author%3AThakonkert">مراجعة التايلاندية</a></sub></td>
    <td align="center" valign="top" width="160"><a href="https://github.com/n3k4a-Edu/sameword/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22"><img src="https://github.com/n3k4a-Edu/sameword/raw/main/docs/you.svg" width="100" height="100" alt=""><br><sub><b>أنت</b></sub></a><br><kbd>?</kbd><br><sub>اختر لغتك</sub></td>
  </tr>
</table>
<!-- End of the contributors. -->

## الرخصة

MIT. جدول الصينية من [OpenCC](https://github.com/BYVoid/OpenCC) برخصة Apache-2.0.

</div>
