import test from 'node:test'
import assert from 'node:assert/strict'
import { find, includes, same, parts, rank, score, filter, fold, folds } from '../src/index.js'
import { check, languages } from '../src/check.js'

const marked = (text, typed) => parts(text, typed).map((p) => (p.match ? `[${p.text}]` : p.text)).join('')

test('matches are marked in the original text', () => {
  assert.equal(marked('الأستاذ أحمد في المكتبة', 'احمد'), 'الأستاذ [أحمد] في المكتبة')
  assert.equal(marked('مُحَمَّد علي', 'محمد'), '[مُحَمَّد] علي')
  assert.equal(marked('Anna Müller, Straße 5', 'strasse'), 'Anna Müller, [Straße] 5')
  assert.equal(marked('Anna Müller', 'mueller'), 'Anna [Müller]')
  assert.equal(marked('हिन्दी फ़िल्म', 'हिंदी'), '[हिन्दी] फ़िल्म')
  assert.equal(marked('新宿カフェ', 'かふぇ'), '新宿[カフェ]')
  assert.equal(marked('서울특별시', 'ㅅㅇ'), '[서울]특별시')
  assert.equal(marked('cafe\u0301 noir', 'cafe'), '[cafe\u0301] noir')
})

test('a match never cuts a letter in half', () => {
  assert.equal(marked('Straße', 'stras'), '[Straß]e')
  assert.equal(marked('दिन', 'द'), '[दि]न')
  assert.deepEqual(find('ßß', 's'), [[0, 1], [1, 2]])
})

test('every match is found', () => {
  assert.deepEqual(find('Ana, ana, ANÁ', 'ana'), [[0, 3], [5, 8], [10, 13]])
  assert.deepEqual(find('aaaa', 'aa'), [[0, 2], [2, 4]])
})

test('the parts always add up to the text', () => {
  for (const l of languages) for (const { typed, stored } of [...l.same, ...l.different]) {
    const text = `x ${stored}, ${stored} y`
    assert.equal(parts(text, typed).map((p) => p.text).join(''), text)
  }
})

test('any text finds itself', () => {
  for (const l of languages) for (const { typed, stored } of [...l.same, ...l.different]) for (const t of [typed, stored]) assert.ok(includes(t, t), `${l.code}: ${t}`)
})

test('folding twice changes nothing', () => {
  for (const l of languages) for (const { typed, stored } of [...l.same, ...l.different]) for (const t of [typed, stored]) assert.equal(fold(fold(t)), fold(t), `${l.code}: ${t}`)
})

test('same compares whole words', () => {
  assert.ok(same('أحمد', 'احمد')); assert.ok(same('Müller', 'MUELLER')); assert.ok(!same('أحمد', 'احمدي')); assert.ok(same(' Zoë ', 'zoe'))
})

test('filter needs every word and puts the best first', () => {
  const people = ['سلمى أحمد', 'أحمد علي', 'محمد أحمد علي', 'Zoë Müller']
  assert.deepEqual(filter(people, 'احمد'), ['أحمد علي', 'سلمى أحمد', 'محمد أحمد علي'])
  assert.deepEqual(filter(people, 'علي محمد'), ['محمد أحمد علي'])
  assert.deepEqual(filter([{ n: 'Łódź' }, { n: 'Lublin' }], 'lodz', (x) => x.n), [{ n: 'Łódź' }])
  assert.deepEqual(filter(people, '  '), people)
})

test('rank tells a start from a middle', () => {
  assert.deepEqual(['zoe', 'Zoë Müller', 'Anna Zoë', 'Azoe', 'Anna'].map((t) => rank(t, 'zoe')), [4, 3, 2, 1, 0])
})

test('empty and odd input', () => {
  assert.deepEqual(find('', 'a'), []); assert.deepEqual(find('a', ''), []); assert.deepEqual(find(null, undefined), [])
  assert.deepEqual(find("it's", "'"), [[2, 3]]); assert.ok(includes('a\ud800b', 'b')); assert.ok(includes('😀 ok', 'ok')); assert.deepEqual(find('😀 ok', 'ok'), [[3, 5]])
})

test('check reports missed and confused words', async () => {
  const none = await check(() => false), all = await check(() => true), broken = await check(() => { throw new Error('no') })
  assert.equal(none.passed, 0); assert.equal(none.confused, 0); assert.equal(all.missed, 0); assert.ok(all.confused > 20); assert.equal(broken.passed, 0)
  assert.equal(broken.languages[0].failed[0].error, 'no')
  assert.equal((await check(async (t, q) => includes(t, q), { only: ['ar', 'tr'] })).passed, 2)
})

test('a name is found however it is spaced', () => {
  assert.equal(marked('السيد عبد الرحمن علي', 'عبدالرحمن'), 'السيد [عبد الرحمن] علي')
  assert.equal(marked('عَبْدُ الرَّحْمٰن', 'عبدالرحمن'), '[عَبْدُ الرَّحْمٰن]')
  assert.equal(marked('Bay, Đà Nẵng', 'danang'), 'Bay, [Đà Nẵng]')
  assert.equal(marked('Baden-Württemberg', 'baden wurttemberg'), '[Baden-Württemberg]')
  for (const [a, b] of [['أبو بكر', 'أبوبكر'], ['عبدالله', 'عبد الله'], ['Wi-Fi', 'wifi'], ['New York', 'newyork']]) { assert.equal(rank(a, b), 4, `${b} and ${a}`); assert.equal(rank(b, a), 4, `${a} and ${b}`) }
  for (let i = 1; i <= 9; i++) assert.ok(includes('عبد الرحمن', 'عبدالرحمن'.slice(0, i)), 'it stays in the list while it is typed')
})

test('Arabic names and words are found the way a reader on Reddit types them', () => {
  const typed = [
    ['اسلام', 'إسلام'], ['فاطمه', 'فاطمة'], ['محمد', 'محـــمد'], ['يوسف', 'يُوسُف'], ['علي', 'على'], ['هنا', 'هُنَا'],
    ['قهوه', 'قهوة'], ['الشرقيه', 'الشرقية'], ['مغسله', 'مغسلة'], ['أبوبكر', 'أبو بكر'], ['ابو بكر', 'أبو بكر'], ['عبد الله', 'عبدالله'], ['cafe', 'café']
  ]
  for (const [query, value] of typed) assert.equal(rank(value, query), 4, `${query} and ${value}`)
})

test('words that only touch are not joined', () => {
  for (const [text, typed] of [['an apple', 'ana'], ['magic atlas', 'cat'], ['I am Sam', 'iam'], ['cat apple', 'cata'], ['amanda', 'a man']]) assert.ok(!includes(text, typed), `${typed} in ${text}`)
  assert.deepEqual(filter(['no table here', 'a notable event', 'notable'], 'notable'), ['notable', 'a notable event', 'no table here'])
})

test('Thai and Lao tone marks are found in either order', () => {
  assert.equal(marked('ดื่มน้ำเย็น', 'นำ้'), 'ดื่ม[น้ำ]เย็น'); assert.ok(same('น้ำ', 'นำ้')); assert.ok(same('ນ້ຳ', 'ນຳ້')); assert.ok(!same('น้ำ', 'นำ'))
})

test('a rule holds for a letter with a vowel or a stress mark on it', () => {
  assert.ok(same('مسئول', 'مَسْؤُول')); assert.ok(same('رييس', 'رَئِيس')); assert.ok(!same('мои', 'мо\u0438\u0306\u0301'))
  assert.equal(fold('مسئول'), fold('مسؤول'), 'one key, so that a database and other libraries find it too')
})

test('two alphabets meet, but one alphabet keeps its letters apart', () => {
  assert.ok(same('Жути', 'žuti')); assert.ok(includes('Жути', 'zuti')); assert.ok(same('Đorđe', 'Ђорђе'))
  for (const [a, b] of [['роза', 'рожа'], ['сок', 'шок'], ['зал', 'жал'], ['час', 'цас']]) { assert.ok(!same(a, b), `${a} ${b}`); assert.ok(!includes(a, b), `${a} ${b}`) }
})

test('a Korean syllable in pieces is found by its first consonants', () => {
  assert.equal(marked('부산 서울'.normalize('NFD'), 'ㅅㅇ').normalize('NFC'), '부산 [서울]')
})

test('the spelling that was typed comes first', () => {
  assert.deepEqual(filter(['far', 'får'], 'får'), ['får', 'far']); assert.deepEqual(filter(['far', 'får'], 'far'), ['far', 'får'])
  assert.deepEqual([score('Zoë', 'zoë'), score('Zoë', 'zoe'), score('Zoë', 'ana')], [4.5, 4.3, 0])
  assert.deepEqual(filter(['Cafeteria', 'Café Central', 'Cafés', 'Decaf', 'cafe'], 'cafe'), ['cafe', 'Café Central', 'Cafeteria', 'Cafés'])
  assert.deepEqual(filter(['Annabel Lee', 'Lee, Anna', 'Lee Annabel'], 'anna lee'), ['Lee, Anna', 'Annabel Lee', 'Lee Annabel'])
})

test('a non-joiner before a vowel sign or a virama is no space', () => {
  const rally = ['র\u200c্যালি', 'র\u200d্যালি', 'র্যালি'] // Bengali
  for (const a of rally) { assert.equal(fold(a), rally[2]); for (const b of rally) assert.deepEqual(find(a, b), [[0, a.length]]) }
  assert.equal(fold('می\u200cخواهم'), fold('می خواهم')) // between two letters it still is one
})

test('invisible characters alone find nothing and do not hang', () => {
  for (const c of ['\u200c', '\u200d', '\u200f', '\u0301', '\u0640', '"', '-', ' ', '\ufeff']) for (const text of ['', 'abc', 'می\u200cخواهم', c]) assert.ok(Array.isArray(find(text, c)))
  assert.deepEqual(find('abc', '\u200c'), [])
})

test('folds gives one form for each way a text is written', () => {
  assert.deepEqual(folds('Müller'), ['muller', 'mueller']); assert.deepEqual(folds('Нови'), ['нови', 'novi']); assert.deepEqual(folds('abc'), ['abc'])
})

test('time grows with the length of the text, whatever it holds', () => {
  for (const bit of ['a', 'é', 'א"', "'", '\u0301', '\u1100', 'न्', 'کھ', 'a ', '-', 'ß']) {
    const time = (n) => { const text = bit.repeat(n); const start = performance.now(); find(text, 'xyz'); find(text, bit.repeat(50) + 'x'); return performance.now() - start }
    time(2000); const small = time(20000), large = time(160000)
    assert.ok(large < 60 * small + 200, `"${bit}": ${small.toFixed()} ms for 20,000 and ${large.toFixed()} ms for 160,000`)
  }
})

test('a long list is searched quickly', () => {
  const list = Array.from({ length: 50000 }, (_, i) => `أحمد محمود رقم ${i}`)
  filter(list, 'احمد 99'); const start = performance.now(); filter(list, 'احمد 999')
  assert.ok(performance.now() - start < 1000)
})

// Asked for by a reader on Reddit: a family name is stored with the article or without it.
test('the Arabic article may be left out or added', () => {
  for (const [typed, text] of [['الشرقاوي', 'شرقاوي'], ['احمد شرقاوي', 'أحمد الشرقاوي'], ['احمد الشرقاوي', 'أحمد شرقاوي'], ['محمد سيد', 'محمد السيد'], ['محمد السيد', 'محمد سيد'], ['الشَّرقاوي؟', 'شرقاوي'], ['ٱلرحمن', 'رَحْمٰن']]) {
    assert.ok(includes(text, typed), `${typed} finds ${text}`); assert.ok(rank(text, typed) > 0, typed)
  }
  assert.equal(marked('السيد أَحْمَد الشَّرْقَاوِيّ هنا', 'احمد شرقاوي'), 'السيد [أَحْمَد الشَّرْقَاوِيّ] هنا')
  assert.deepEqual(find('محمد شرقاوي'.normalize('NFD'), 'الشرقاوي'), [[5, 11]])
  // What is written as it was typed comes first.
  assert.deepEqual(filter(['شرقاوي', 'أحمد شرقاوي', 'الشرقاوي', 'حسن'], 'الشرقاوي'), ['الشرقاوي', 'شرقاوي', 'أحمد شرقاوي'])
  assert.deepEqual(filter(['أحمد شرقاوي'], 'الشرقاوي احمد'), ['أحمد شرقاوي'])
  // ال with a hamza is part of a word, and so is the one in الآن (now) and الله.
  for (const [typed, text] of [['إلهام', 'هام'], ['إلهام'.normalize('NFD'), 'هام'], ['أَلوان'.normalize('NFD'), 'وان'], ['الان', 'أن'], ['الله', 'له'], ['الياس', 'ياسمين'], ['العين', 'معين'], ['الماني', 'مانيلا']]) assert.ok(!includes(text, typed), `${typed} does not find ${text}`)
  assert.ok(!same('الشرقاوي', 'شرقاوي'))
})

test('a mark after the last word does not hide the result', () => {
  for (const [typed, text] of [['كيف حالك؟', 'كيف حالك'], ['القاهره،', 'القاهرة'], ['سلام۔', 'سلام'], ['東京。', '東京'], ['नमस्ते।', 'नमस्ते'], ['ሰላም።', 'ሰላም'], ['Cairo?', 'Cairo'], ['cairo ...', 'New Cairo'], ['hello…', 'Hello']]) {
    assert.ok(includes(text, typed), typed); assert.ok(score(text, typed) > 0, typed)
  }
  assert.deepEqual(find('New Cairo', 'cairo?'), [[4, 9]])
  assert.equal(rank('Anna Müller', 'muller, anna'), 1)
  assert.deepEqual(['New York', 'New York City', 'In New York', 'York New', 'York'].map((t) => rank(t, 'new york?')), [3, 2, 1, 1, 0])
  assert.equal(rank('كيف حالك', 'كيف حالك؟'), 3)
  // What has the mark too comes first, and a mark that is part of a name still counts.
  assert.deepEqual(filter(['What', 'What?'], 'what?'), ['What?', 'What'])
  assert.deepEqual(filter(['v1', 'v1.2'], 'v1.'), ['v1.2', 'v1'])
  for (const [typed, text] of [['c#', 'C'], ['c++', 'C'], ['50%', '50'], ['?', 'abc'], ['...', 'abc']]) assert.ok(!includes(text, typed), typed)
})
