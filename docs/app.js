import { parts, rank, filter, fold, use } from './lib/index.js'
import { languages } from './lib/languages.js'
import { chinese } from './lib/chinese.js'
import { board, checks, keys } from './data.js'
import { text } from './i18n.js'
use(chinese)

const $ = (id) => document.getElementById(id), REPO = 'https://github.com/n3k4a-Edu/sameword'
const el = (tag, props = {}, ...children) => { const e = Object.assign(document.createElement(tag), props); e.append(...children); return e }
const store = { get(k) { try { return localStorage.getItem(k) } catch { return null } }, set(k, v) { try { localStorage.setItem(k, v) } catch {} } }
const byCode = new Map(languages.map((l) => [l.code, l]))

// The words of the page
let lang = 'en'
const RTL = new Set(['ar', 'ckb', 'fa', 'he', 'ps', 'ug', 'ur', 'yi'])
const t = (k) => text[lang][k] ?? text.en[k]
function speak(next) {
  lang = text[next] ? next : 'en'
  document.documentElement.lang = lang; document.documentElement.dir = RTL.has(lang) ? 'rtl' : 'ltr'; $('lang').value = lang
  for (const e of document.querySelectorAll('[data-t]')) e.textContent = t(e.dataset.t)
  const n = (x, o) => new Intl.NumberFormat(lang === 'ar' ? 'ar-u-nu-latn' : lang, o).format(x)
  $('proof').textContent = t('proof').replace('{names}', n(checks.names)).replace('{all}', board.languages).replace('{words}', n(checks.words, { notation: 'compact', compactDisplay: 'long', maximumFractionDigits: 1, roundingMode: 'trunc' })).replace('{books}', checks.dictionaries)
  search(); scores(); grid()
}

// The search box
// Places people try first, next to the words of the language files.
const PLACES = { ar: 'القاهرة الإسكندرية', cs: 'Plzeň Děčín', de: 'Zürich München Düsseldorf Österreich', el: 'Θεσσαλονίκη', es: 'Bogotá Córdoba México', fr: 'Genève Montréal', hu: 'Győr', is: 'Reykjavík', pl: 'Kraków Gdańsk Wrocław', pt: 'Brasília', ro: 'Timișoara', sv: 'Göteborg', tr: 'İzmir Eskişehir' }
const words = [...new Map(languages.flatMap((l) => [...[...l.same, ...l.different].map((x) => x.stored), ...(PLACES[l.code]?.split(' ') ?? [])].map((word) => [word + l.code, { word, native: l.native }]))).values()]
const strip = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
const show = (host, found, typed, tip) => {
  if (!found.length) return host.replaceChildren(el('p', { className: 'none', textContent: t('none') }), ...(tip ? [el('p', { className: 'tip', textContent: tip })] : []))
  host.replaceChildren(el('ul', {}, ...found.slice(0, 3).map(({ word, native }) => el('li', {}, el('bdi', {}, ...(typed ? parts(word, typed).map((p) => (p.match ? el('mark', { textContent: p.text }) : p.text)) : [word])), el('small', { textContent: native, dir: 'auto' })))))
}
let press = () => {}, pressed = null
// The word a key types: one with the letter on the key, if there is one, and not a number, which many languages share.
const sample = (l) => {
  const low = (s) => s.normalize('NFC').toLowerCase(), letter = low(keys[l.code]), list = l.same.filter((x) => !/^\d+$/.test(x.typed))
  return list.find((x) => low(x.stored).includes(letter)) ?? list.find((x) => low(x.typed).includes(letter)) ?? list[0] ?? l.same[0]
}
function search() {
  const typed = $('q').value.trim(), own = (w) => w.native === pressed?.native
  const near = (list) => [...list].sort((a, b) => own(b) - own(a) || rank(b.word, typed) - rank(a.word, typed))
  show($('plain'), typed ? near(words.filter((w) => strip(w.word).includes(strip(typed)))) : [])
  show($('ours'), typed ? near(filter(words, typed, (w) => w.word)) : [], typed, t('hint')) // the page knows only its own words
  const letters = new Set(fold(typed)), found = new Set(typed ? filter(words, typed, (w) => w.word).map((w) => w.native) : [])
  press(new Set(languages.filter((l) => { if (l === pressed) return true; const k = fold(keys[l.code]); return [...k].some((c) => letters.has(c)) && (k.length === 1 || typed && (fold(typed).includes(k) || found.has(l.native))) }).map((l) => l.code)))
}
let timer = 0
const stop = () => { clearTimeout(timer); timer = -1 }
$('q').addEventListener('input', () => { stop(); pressed = null; search() }); $('q').addEventListener('focus', stop)
const DEMO = ['ar', 'pl', 'hi', 'tr', 'ja', 'de', 'ko', 'vi', 'he', 'ru']
function demo(i = 0) {
  const word = [...byCode.get(DEMO[i % DEMO.length]).same[0].typed]; let n = 0
  const type = () => { if (timer === -1) return; $('q').value = word.slice(0, ++n).join(''); search(); timer = n < word.length ? setTimeout(type, 170) : setTimeout(() => demo(i + 1), 3200) }
  type()
}

// The film
const film = $('film'), video = film.querySelector('video')
$('watch').addEventListener('click', () => {
  const name = lang === 'ar' ? 'ar' : 'en'
  if (!video.src.endsWith(`film-${name}.mp4`)) { video.poster = `film-${name}.jpg`; video.src = `film-${name}.mp4` }
  stop(); film.showModal(); video.play().catch(() => {})
})
film.addEventListener('close', () => video.pause()); film.addEventListener('click', (e) => { if (e.target === film) film.close() })

// The scores
const short = (n) => new Intl.NumberFormat(lang === 'ar' ? 'ar-u-nu-latn' : lang, { notation: 'compact', maximumFractionDigits: 0 }).format(n)
function scores() {
  const open = new Set([...document.querySelectorAll('#board details[open]')].map((d) => d.dataset.n)), total = board.languages
  $('board').replaceChildren(...board.rows.filter((r) => !r.own).map((r) => {
    const bar = el('div', { className: 'bar' }), best = r.together?.passed ?? 0
    if (best) bar.append(el('i', { className: 'y' })); bar.append(el('i'))
    bar.lastChild.style.width = (r.alone.passed / total) * 100 + '%'; if (best) bar.firstChild.style.width = (best / total) * 100 + '%'
    const fails = el('div', { className: 'fails' }, ...Object.entries(r.alone.failing).flatMap(([c, list]) => list.slice(0, 1).map(([typed, stored, wrong]) => el('span', { title: byCode.get(c).language }, el('bdi', { textContent: typed }), el('em', { textContent: wrong ? '=' : '≠' }), el('bdi', { textContent: stored })))))
    const d = el('details', { open: open.has(r.name) }, el('summary', {}, el('div', {}, el('b', {}, el('bdi', { textContent: r.name })), el('small', { textContent: r.downloads ? `${short(r.downloads)} ${t('perMonth')}` : t('builtin') })), bar, el('output', {}, String(r.alone.passed), el('span', { textContent: ` / ${total}` }))), fails)
    d.dataset.n = r.name; return d
  }))
}

// The languages
let everything = false
function grid() {
  const typed = $('find').value.trim(), found = filter(languages, typed, (l) => `${l.native} ${l.language} ${l.code}`)
  $('all').hidden = everything || typed || found.length < 13; $('all').textContent = t('all').replace('{n}', languages.length)
  $('grid').replaceChildren(...(everything || typed ? found : [...found].sort((a, b) => (b.code === lang) - (a.code === lang)).slice(0, 12)).map((l) => {
    const x = l.same[0]
    return el('article', {}, el('h3', {}, el('bdi', { textContent: l.native }), ' ', el('small', { textContent: l.language })), el('p', {}, el('bdi', { textContent: x.typed }), RTL.has(lang) ? ' ← ' : ' → ', el('bdi', { textContent: x.stored })),
      l.reviewedBy.length ? el('a', { href: `https://github.com/${l.reviewedBy[0]}`, textContent: `${t('reviewed')} ${l.reviewedBy.join(', ')}` }) : el('a', { href: `${REPO}/edit/main/languages/${l.code}.json`, textContent: t('needs') }))
  }))
}
$('find').addEventListener('input', grid); $('all').addEventListener('click', () => { everything = true; grid() }); $('find').placeholder = 'turkce, عربي, 日本語'

// The code
const CODE = {
  JavaScript: `npm install sameword\n\nimport { filter, parts, includes } from 'sameword'\n\nincludes('أحمد عبد الرحمن', 'احمد')      // true\nfilter(cities, 'lodz', (c) => c.name)    // finds Łódź, best match first\nparts('Anna Müller', 'mueller')          // [{ text: 'Anna ', match: false },\n                                         //  { text: 'Müller', match: true }]`,
  cmdk: `import { cmdkFilter } from 'sameword/adapters'\n\n<Command filter={cmdkFilter}>\n  ...\n</Command>`,
  'fuse.js': `import Fuse from 'fuse.js'\nimport { fuseGetFn, fold } from 'sameword/adapters'\n\nconst fuse = new Fuse(people, { keys: ['name'], getFn: fuseGetFn(Fuse) })\nfuse.search(fold(typed))`,
  'react-select': `import { reactSelectFilter } from 'sameword/adapters'\n\n<Select options={options} filterOption={reactSelectFilter} />`,
  'match-sorter': `import { matchSorter } from 'match-sorter'\nimport { fold, folds } from 'sameword'\n\nmatchSorter(people, fold(typed), { keys: [(p) => folds(p.name)] })`,
  MiniSearch: `import MiniSearch from 'minisearch'\nimport { miniSearchOptions } from 'sameword/adapters'\n\nnew MiniSearch({ fields: ['name'], ...miniSearchOptions })`,
  SQL: `import { fold } from 'sameword'\n\n// Store the folded name beside the real one, and search that column.\nawait db.insert({ name, name_key: fold(name) })\nawait db.query('select * from people where name_key like ?', ['%' + fold(typed) + '%'])`,
}
const pick = (name) => { $('code').textContent = CODE[name]; for (const b of $('tabs').children) b.setAttribute('aria-selected', b.textContent === name) }
$('tabs').append(...Object.keys(CODE).map((name) => el('button', { type: 'button', role: 'tab', textContent: name, onclick: () => pick(name) }))); pick('JavaScript')
$('copy').addEventListener('click', async () => { try { await navigator.clipboard.writeText($('code').textContent); $('copy').textContent = t('copied'); setTimeout(() => { $('copy').textContent = t('copy') }, 1600) } catch {} })

$('install').addEventListener('click', async () => { const c = $('install').firstChild, was = 'npm install sameword'; try { await navigator.clipboard.writeText(was); c.textContent = t('copied'); setTimeout(() => { c.textContent = was }, 1600) } catch {} })

$('lang').append(...Object.entries(text).map(([value, { name }]) => el('option', { value, textContent: name })))
$('lang').addEventListener('change', () => { store.set('sameword-lang', $('lang').value); speak($('lang').value) })
$('q').value = 'احمد'
speak(store.get('sameword-lang') ?? navigator.languages?.map((l) => l.split('-')[0]).find((l) => text[l]) ?? 'en')

try {
  const { keyboard } = await import('./keys3d.js')
  const kb = await keyboard($('keys'), languages.map((l) => l.code), keys, {
    onPress(code) { stop(); pressed = byCode.get(code); $('q').value = sample(pressed).typed; search(); $('q').scrollIntoView({ block: 'center' }) },
    onHover(code) { $('hint').textContent = code ? `${byCode.get(code).native} · ${byCode.get(code).language}` : t('hint') },
  })
  press = kb.press; search()
} catch (e) { console.warn('The 3D keyboard could not start.', e); document.querySelector('.stage').remove() }
if (timer !== -1 && !matchMedia('(prefers-reduced-motion: reduce)').matches) timer = setTimeout(() => demo(1), 2600)
