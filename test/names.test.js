// A wrong person is worse than a missing one. This looks for wrong results first: names that are close must stay apart.
// The idea and the pairs of full names come from a reader on Reddit, u/Matrix_solutions.
import test from 'node:test'
import assert from 'node:assert/strict'
import { filter, same } from '../src/index.js'

const names = `
أحمد محمد محمود حامد حمدي حمادة علي عليا علياء عالية عمر عمرو عمار عامر حسن حسين حسام حسني إحسان حسناء سامي سامح
سمير سمر سماح سماء سلمى سالم سليم سلمان سليمان سلوى أمل آمال أميرة أمير أمين أمينة آمنة إيمان أيمن يمنى منى مي
ميار مايا منال منار نور نورا نورهان نوران أنور منور ندى نادية نهى نهال نهلة هنا هناء هاني هانية هند هدى هادي
هدير هبة وهبة رنا رانيا رنيم ريم ريهام رامي رام رحمة رحاب رضا راضي رضوى زكي زكريا زينب زياد زيد يزيد يوسف
يونس ياسر ياسين ياسمين يسري يسرا يسرى بشرى بشير بشار كامل كمال كريم كريمة مكرم جمال جميل جميلة جمانة جنى جنة جاد
سجاد ماجد مجدي أمجد مها ماهر ماهي شريف شريفة شرف أشرف شادي شادية شهد شهيرة شيماء شكري شوقي طارق طاهر طه عادل
عدلي عبير عزة عز عزت عزيز عصام عاصم عصمت علاء علا وليد ولاء والي فادي فادية فؤاد فريد فريدة فرح فرج فاروق
فاطمة فوزي فايزة فايز فتحي فتحية لبنى لينا لين ليلى ليلة لمياء صابر صبري صابرين صفاء صفوت صلاح صالح مصطفى مصباح معتز
معاذ مدحت مروان مروة مراد مريم مرام نبيل نبيلة نجلاء نجوى ناجي نجيب ناصر نصر نصار منصور هشام هاشم هيثم هيام وائل
وفاء وسام وسيم آية إياد أسماء إسلام سلام أسامة سما أروى رؤى روان رؤوف رأفت رفعت خالد خليل خلود خديجة داليا دعاء
دينا دنيا ذكي غادة غدير جيهان جهاد نادر ندا نداء نادين
`.trim().split(/\s+/)

/** A name the way it is often typed: no hamza on alef, ه for ة and ي for ى. */
const typed = (name) => name.replace(/[أإآ]/g, 'ا').replace(/ة$/, 'ه').replace(/ى$/, 'ي')

test('no two Arabic names are taken for one', () => {
  assert.equal(new Set(names).size, names.length)
  const mixed = names.flatMap((a, i) => names.slice(i + 1).filter((b) => same(a, b)).map((b) => `${a} ${b}`))
  assert.deepEqual(mixed, ['يسري يسرى']) // a man and a woman, and many people type both the same way
  for (const [a, b] of [['حسن', 'حسين'], ['أمل', 'آمال'], ['عمر', 'عمرو'], ['علي', 'عالي'], ['نور', 'نورا'], ['هنا', 'هناء']]) assert.ok(!same(a, b), `${a} ${b}`)
})

test('the name that was typed comes before longer names that hold it', () => {
  const people = names.map((name, i) => `${name} ${names[(i * 7 + 3) % names.length]}`)
  for (const name of names) {
    const first = filter(people, typed(name)).map((person) => same(person.split(' ')[0], name)), last = first.lastIndexOf(true)
    assert.ok(last > -1, `${typed(name)} finds ${name}`)
    assert.ok(first.slice(0, last).every(Boolean), `${typed(name)} finds another name before ${name}`)
  }
  assert.deepEqual(filter(['عليا محمد', 'عليوة سعد', 'على حسن', 'علي حسن'], 'علي'), ['علي حسن', 'على حسن', 'عليا محمد', 'عليوة سعد'])
})

test('full names: the same person first, then the close ones, and nobody else', () => {
  const people = ['عبد الرحيم علي', 'عبدالرحمن سعد', 'عبد الرحمن محمد', 'محمود علي', 'محمد عليوة', 'محمد على', 'محمد علي', 'أحمد سمير', 'أحمد السامي', 'أحمد سامي', 'محمد سامي']
  for (const [query, found] of [
    ['عبدالرحمن', ['عبدالرحمن سعد', 'عبد الرحمن محمد']], ['عبد الرحمن', ['عبد الرحمن محمد', 'عبدالرحمن سعد']],
    ['محمد علي', ['محمد علي', 'محمد على', 'محمد عليوة']], ['محمد على', ['محمد على', 'محمد علي', 'محمد عليوة']],
    ['احمد سامي', ['أحمد سامي', 'أحمد السامي']], ['احمد السامي', ['أحمد السامي', 'أحمد سامي']],
  ]) assert.deepEqual(filter(people, query), found, query)
  assert.ok(!same('أحمد سامي', 'أحمد السامي')) // the search shows both, and does not say that they are one person
})
