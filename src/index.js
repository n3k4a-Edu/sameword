// sameword: find a word however people type it.
// The letter rules live in languages/*.json. This file only knows how to apply them.
// Every text is folded into the letters it is compared by, and each folded letter remembers where it came from.
import { LETTERS, ALSO, LATIN, KEEP } from './letters.js'

const letters = new Map(Object.entries(LETTERS))
const also = new Map(Object.entries(ALSO))
const latin = new Map(Object.entries(LATIN))
const keep = new Set(KEEP)

// One unit of writing: a base character with everything attached to it.
const UNIT = /[\u1100-\u115f][\u1160-\u11a7]?[\u11a8-\u11ff]?|[\uff66-\uff9d][\uff9e\uff9f]?|\P{M}\p{M}*|\p{M}+/gu
// Marks people leave out when they type, and characters nobody can see.
const DROP = /[\u0300-\u036f\u0483-\u0487\u0591-\u05bd\u05bf\u05c1\u05c2\u05c4\u05c5\u05c7\u0610-\u061a\u0640\u064b-\u065f\u0670\u06d6-\u06ed\u093c\u1ab0-\u1aff\u1dc0-\u1dff\u20d0-\u20f0\ufe00-\ufe0f\ufe20-\ufe2f\u00ad\u061c\u200b\u200d-\u200f\u202a-\u202e\u2060\u2066-\u2069\ufeff]/
const APOSTROPHE = /['`\u00b4\u02b9\u02bb-\u02bf\u02c8\u2018-\u201b\u2032\u05f3\u05f4\u00b7]/
const DASH = /[\u05be\u2010-\u2015\u2212]/
const DIGIT = /\p{Nd}/u
const KANA = /^[\u3041-\u30ff]+$/
const HANGUL = /^[\uac00-\ud7a3]$/
const HEBREW = /^[\u05d0-\u05ea]/
const INITIALS_ONLY = /^[\u3131-\u314e]+$/
const PLAIN = /^[\x00-\x26\x28-\x5f\x61-\x7f]*$/ // ASCII without apostrophes
// In Hindi, Marathi, Nepali and Gujarati a nasal before a consonant of its own row is also written as a dot.
const NASAL = {
  'ङ्': /^[क-ङ]/, 'ञ्': /^[च-ञ]/, 'ण्': /^[ट-ण]/, 'न्': /^[त-न]/, 'म्': /^[प-म]/,
  'ઙ્': /^[ક-ઙ]/, 'ઞ્': /^[ચ-ઞ]/, 'ણ્': /^[ટ-ણ]/, 'ન્': /^[ત-ન]/, 'મ્': /^[પ-મ]/,
}
// In Urdu this letter after one of these consonants is part of their sound: کھا (eat) is not کہا (said).
// Elsewhere it is one more way to write h, in Urdu and in Kurdish.
const BREATH = 'ھ', TAKES_BREATH = /^[بپتٹجچدڈڑکكگ]/
const INITIALS = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'

// The ways to fold: by the letters alone, with their second spellings, and with other alphabets in Latin letters too.
const LETTER = 0, SECOND = 1, IN_LATIN = 2

function digit(c) {
  let n = c.codePointAt(0), value = 0
  while (value < 9 && DIGIT.test(String.fromCodePoint(n - 1))) { n--; value++ }
  return String(value)
}

/** One unit, folded in one way. */
function foldUnit(unit, way) {
  // A rule for a letter also holds when a vowel or a stress mark is written on it.
  const [low, ...marks] = unit.toLowerCase().normalize('NFC')
  if (marks.every((c) => DROP.test(c))) {
    if (way === IN_LATIN && latin.has(low)) return latin.get(low)
    if (way && also.has(low)) return also.get(low)
    if (keep.has(low)) return low
    if (letters.has(low)) return letters.get(low)
  }
  if (unit === '\u200c') return ' '
  const wide = unit.toLowerCase().normalize('NFKC')
  if (KANA.test(wide)) return [...wide].map((c) => (c >= '\u30a1' && c <= '\u30f6' ? String.fromCharCode(c.charCodeAt(0) - 0x60) : c)).join('')
  if (HANGUL.test(wide)) return wide
  let out = ''
  for (let c of unit.toLowerCase().normalize('NFKD').toLowerCase()) {
    // A non-joiner before a vowel or a virama is inside a letter, as in Bengali র‌্যালি (rally), so it is no space.
    if (DROP.test(c) || APOSTROPHE.test(c) || c === '\u200c') continue
    if (DASH.test(c)) c = '-'
    else if (c > '\x7f' && DIGIT.test(c)) c = digit(c)
    c = letters.get(c) ?? c
    out += (way === IN_LATIN && latin.get(c)) || (way && also.get(c)) || c
  }
  return out
}

// The same few hundred units make up most text, so each one is folded once.
const units = new Map()
function foldAll(unit) {
  let all = units.get(unit)
  if (all) return all
  all = [LETTER, SECOND, IN_LATIN].map((way) => foldUnit(unit, way))
  if (units.size >= 50000) units.clear()
  units.set(unit, all)
  return all
}

/** The letters that depend on their neighbours, or undefined. */
function inPlace(unit, before, next) {
  if (unit === '"') return before && next && HEBREW.test(before) && HEBREW.test(next) ? '' : undefined // ארה"ב
  if (unit[0] === BREATH) return before && TAKES_BREATH.test(before) ? BREATH : undefined
  return next && NASAL[unit]?.test(next) ? (unit < '\u0980' ? 'ं' : 'ં') : undefined
}

/** A text folded in every way: three times { key, from }, or the same one again where nothing changes. */
function build(text) {
  if (PLAIN.test(text)) { const form = { key: text.toLowerCase(), from: null }; return [form, form, form] }
  // In Thai and Lao the tone mark comes before am, but people type them in either order: น้ำ and นำ้.
  const list = text.replace(/([\u0e33\u0e4d\u0eb3\u0ecd])([\u0e48-\u0e4b\u0ec8-\u0ecb])/g, '$2$1').match(UNIT) ?? []
  const folded = [], differs = [true, false, false]
  let even = true // every unit is one character and folds to one, so positions need no list
  for (let i = 0; i < list.length; i++) {
    const unit = list[i], special = inPlace(unit, list[i - 1], list[i + 1])
    const all = special === undefined ? foldAll(unit) : [special, special, special]
    if (all[1] !== all[0]) differs[SECOND] = true
    if (all[2] !== all[1]) differs[IN_LATIN] = true
    if (unit.length !== 1 || all[0].length !== 1) even = false
    folded.push(all)
  }
  const forms = []
  for (let way = 0; way < 3; way++) forms.push(differs[way] ? join(list, folded, way, even && way === LETTER) : forms[way - 1])
  return forms
}

/** `from` holds the place in the text that every folded letter came from. Without it they are at the same places. */
function join(list, folded, way, even) {
  let key = '', at = 0
  if (even) { for (const all of folded) key += all[way]; return { key, from: null } }
  const from = []
  for (let i = 0; i < list.length; i++) {
    const letters = folded[i][way]
    for (let k = 0; k < letters.length; k++) from.push(at)
    key += letters; at += list[i].length
  }
  return { key, from }
}

// Texts are remembered, since a search box asks about the same ones at every key. The oldest go first.
const ROOM = 4e7 // bytes, roughly
const known = new Map()
let used = 0
const size = (text, forms) => 150 + text.length * (forms[0].from ? 10 : 2)
function read(text) {
  let forms = known.get(text)
  if (forms) return forms
  forms = build(text)
  const need = size(text, forms)
  if (need > ROOM / 2) return forms
  known.set(text, forms); used += need
  if (used > ROOM) for (const [old, was] of known) { known.delete(old); used -= size(old, was); if (used <= ROOM * 0.75) break }
  return forms
}

/** The text with every Korean syllable cut down to its first consonant. */
function initials({ key, from }) {
  const first = (c) => { const n = c.charCodeAt(0); return INITIALS[n < 0xac00 ? n - 0x1100 : Math.floor((n - 0xac00) / 588)] }
  return { key: key.replace(/[\u1100-\u1112\uac00-\ud7a3]/g, first), from }
}

/** Folded letters `p` to `stop` as positions in the text. A match goes on to where the next letter starts, so it takes its last letter's marks with it. */
function place(from, p, stop, end) {
  if (!from) return [p, stop]
  while (stop < from.length && from[stop] === from[stop - 1]) stop++
  return [from[p], from[stop] ?? end]
}
const add = (hits, hit) => { if (!hits.length || hit[0] >= hits[hits.length - 1][1]) hits.push(hit) }

function locate({ key, from }, needle, end) {
  const hits = [], size = needle.length, last = needle.charCodeAt(size - 1)
  if (!size) return hits
  // A Korean syllable without a final consonant may still be in the middle of being typed.
  const open = last >= 0xac00 && last <= 0xd7a3 && (last - 0xac00) % 28 === 0
  const head = open ? needle.slice(0, -1) : needle
  for (let p = key.indexOf(head); p > -1 && p + size <= key.length; p = key.indexOf(head, p + 1)) {
    if (open) { const c = key.charCodeAt(p + size - 1); if (c < last || c > last + 27) continue }
    add(hits, place(from, p, p + size, end))
  }
  return hits
}

const LETTER_LIKE = /[\p{L}\p{M}\p{N}]/u
const GAPS = /[ -]/g
const long = (piece, least) => piece.normalize('NFD').length >= least // a Korean syllable is two letters or three
const ARTICLE = 'ال' // after عبد people are still typing عبدالرحمن

/**
 * The places that fit once spaces and hyphens are left out on both sides: عبدالرحمن for عبد الرحمن, danang for Đà Nẵng.
 * They begin where a word begins. A letter or two of the next word are too few, so that "ana" does not find "an apple".
 */
function locateJoined({ key, from }, typed, end) {
  const needle = typed.replace(GAPS, ''), bare = key.replace(GAPS, ''), hits = []
  let p = needle ? bare.indexOf(needle) : -1
  if (p < 0 || (needle === typed && bare === key)) return hits
  const at = []
  for (let i = 0; i < key.length; i++) if (key[i] !== ' ' && key[i] !== '-') at.push(i)
  for (; p > -1; p = bare.indexOf(needle, p + 1)) {
    const first = at[p], stop = at[p + needle.length - 1] + 1
    if (first && LETTER_LIKE.test(key[first - 1])) continue
    const ends = stop === key.length || !LETTER_LIKE.test(key[stop])
    const joins = [key.slice(first, stop), typed].every((side) => {
      const pieces = side.split(' '), last = pieces[pieces.length - 1]
      return pieces.length < 2 || pieces.slice(0, -1).every((x) => !x || long(x, 2)) && (long(last, ends ? 2 : 3) || ARTICLE.startsWith(last))
    })
    if (joins) add(hits, place(from, first, stop, end))
  }
  return hits
}

/** The pairs of forms to compare, simplest first. */
function pairs(t, q) {
  const out = [[t[LETTER], q[LETTER].key]]
  if (t[SECOND] !== t[LETTER] || q[SECOND] !== q[LETTER]) out.push([t[SECOND], q[SECOND].key])
  // Latin letters find another alphabet and the other way round, but only one side is changed:
  // written in Latin letters, Russian роза (rose) and рожа (mug) would be one word.
  if (t[IN_LATIN] !== t[SECOND]) out.push([t[IN_LATIN], q[SECOND].key])
  if (q[IN_LATIN] !== q[SECOND]) out.push([t[SECOND], q[IN_LATIN].key])
  return out
}

/** Where `typed` is in `text`, letter by letter. `typed` is trimmed and not empty. */
function direct(text, typed) {
  const t = read(text), q = read(typed), end = text.length
  if (INITIALS_ONLY.test(typed)) { const hits = locate(initials(t[LETTER]), typed, end); if (hits.length) return hits }
  if (!q[LETTER].key) { const p = text.indexOf(typed); return p < 0 ? [] : [[p, p + typed.length]] } // only marks were typed
  for (const [form, key] of pairs(t, q)) { const hits = locate(form, key, end); if (hits.length) return hits }
  return []
}

/** The same, however the words are spaced. Tried last. */
function joined(text, typed) {
  for (const [form, key] of pairs(read(text), read(typed))) { const hits = locateJoined(form, key, text.length); if (hits.length) return hits }
  return []
}

function equal(a, b) {
  const [x, y] = [read(a), read(b)]
  return pairs(x, y).some(([form, key]) => form.key === key)
}

const string = (value) => String(value ?? '')
const plain = (text) => text.normalize('NFC').toLowerCase()
// A question mark, a comma or a full stop after the last word, in any script: ؟ ، ۔ । 。 A # or a % is part of a name.
const MARK = /[\p{Terminal_Punctuation}…\s]/u
function unmarked(typed) {
  let end = typed.length
  while (end && MARK.test(typed[end - 1])) end--
  return typed.slice(0, end)
}

// A family name is written with or without the article: الشرقاوي and شرقاوي. Three letters have to follow it, or الآن (now) would find every أن (that).
const THREE = /^\p{L}{3}/u

/** A form without the article at the start of its words, or the very same form. The ال of إلهام has a hamza, so it is part of the name. */
function bare(text, form) {
  const { key, from } = form, at = []
  let out = '', last = 0
  for (let p = key.indexOf(ARTICLE); p > -1; p = key.indexOf(ARTICLE, p + 2)) {
    const raw = from ? from[p] : p
    if ((p && LETTER_LIKE.test(key[p - 1])) || !THREE.test(key.slice(p + 2, p + 5)) || !'اٱ'.includes(text.slice(raw, raw + 6).normalize('NFKC')[0])) continue
    for (; last < p; last++) { out += key[last]; at.push(from ? from[last] : last) }
    last = p + 2
  }
  if (!last) return form
  for (; last < key.length; last++) { out += key[last]; at.push(from ? from[last] : last) }
  return { key: out, from: at }
}

/** The places that fit once the article is left out on both sides. They begin where a word begins. Up to four letters have to fit to the end of the word, or الماني (German) finds Manila. */
function articled(text, typed) {
  const strip = (s) => read(s).reduce((list, form, i, all) => [...list, i && form === all[i - 1] ? list[i - 1] : bare(s, form)], [])
  const q = strip(typed), cut = q[LETTER] !== read(typed)[LETTER]
  if (!cut && !(/\s/u.test(typed) && text.includes('ل'))) return []
  const t = strip(text)
  if (!cut && t[LETTER] === read(text)[LETTER]) return []
  const final = (form) => form.key.slice(form.key.lastIndexOf(' ') + 1)
  const whole = final(q[LETTER]).length < 5 && final(q[LETTER]) !== final(read(typed)[LETTER])
  for (const [{ key, from }, needle] of pairs(t, q)) {
    const hits = []
    for (let p = key.indexOf(needle); p > -1; p = key.indexOf(needle, p + 1)) {
      const stop = p + needle.length
      if ((p && LETTER_LIKE.test(key[p - 1])) || (whole && stop < key.length && LETTER_LIKE.test(key[stop]))) continue
      add(hits, place(from, p, stop, text.length))
    }
    if (hits.length) return hits
  }
  return []
}

/** Where `typed` is in `text`, with everything that was typed. */
function places(text, typed) {
  for (const look of [direct, joined, articled]) { const hits = look(text, typed); if (hits.length) return hits }
  return []
}

/** Every place `typed` occurs in `text`, as [start, end] positions in the original text. */
export function find(text, typed) {
  text = string(text); typed = string(typed).trim()
  if (!typed) return []
  const hits = places(text, typed), words = unmarked(typed)
  return hits.length || words === typed ? hits : find(text, words)
}

/** Whether `typed` occurs in `text`. */
export const includes = (text, typed) => find(text, typed).length > 0

/** Whether two words are the same word, typed differently. */
export const same = (a, b) => equal(string(a).trim(), string(b).trim())

/** The text cut into matching and other parts, ready to be drawn. */
export function parts(text, typed) {
  text = string(text)
  const out = []; let p = 0
  for (const [a, b] of find(text, typed)) { if (a > p) out.push({ text: text.slice(p, a), match: false }); out.push({ text: text.slice(a, b), match: true }); p = b }
  if (p < text.length) out.push({ text: text.slice(p), match: false })
  return out
}

/**
 * How well `typed` fits: 4 the whole text, 3 its start, 2 the start of a word, 1 inside a word or its words apart, 0 not at all.
 * One less, but not 0, when it fits only without the mark at its end: "Cairo?" for Cairo.
 */
export function rank(text, typed) {
  text = string(text).trim(); typed = string(typed).trim()
  if (!typed) return 1
  const r = fit(text, typed), words = unmarked(typed)
  if (r > 1 || !words || words === typed) return r
  const without = fit(text, words)
  return Math.max(r, without > 1 ? without - 1 : without)
}

function fit(text, typed) {
  const hits = direct(text, typed)
  if (hits.length) return equal(text, typed) ? 4 : hits[0][0] === 0 ? 3 : hits.some(([a]) => !LETTER_LIKE.test(text[a - 1])) ? 2 : 1
  const spaced = joined(text, typed)
  if (spaced.length) return spaced[0][1] - spaced[0][0] === text.length ? 4 : 2
  if (articled(text, typed).length) return 2
  const words = typed.split(/\s+/u).map(unmarked).filter(Boolean)
  return words.length > 1 && words.every((w) => direct(text, w).length || articled(text, w).length) ? 1 : 0
}

/** Whether `typed` is in `text` as whole words, not only as the start or the middle of longer ones. */
const whole = (text, typed) => places(text, typed).some(([a, b]) => !/[\p{L}\p{M}\p{N}]$/u.test(text.slice(Math.max(0, a - 2), a)) && !LETTER_LIKE.test(String.fromCodePoint(text.codePointAt(b) ?? 32)))

/** `rank`, and up to a half more: 0.3 when whole words fit, so that علي comes before عليا, and 0.2 when the text has the very letters that were typed. Sort by it, highest first. */
export function score(text, typed) {
  text = string(text); typed = string(typed).trim()
  const r = rank(text, typed)
  if (!r) return 0
  const words = typed.split(/\s+/u), low = plain(text)
  const entire = r === 4 || whole(text, typed) || (words.length > 1 && words.every((w) => whole(text, w)))
  return r + (entire ? 0.3 : 0) + (plain(typed).split(/\s+/u).every((w) => low.includes(w)) ? 0.2 : 0)
}

/** The items that contain every typed word, best first. */
export function filter(items, typed, text = (item) => item) {
  if (!string(typed).trim()) return [...items]
  return [...items].map((item) => [score(text(item), typed), item]).filter(([s]) => s).sort((a, b) => b[0] - a[0]).map(([, item]) => item)
}

/** The form words are compared by. Store it beside a text to search in a database. Never show it. */
export const fold = (text) => read(string(text))[LETTER].key

/** Every form a text can be compared by: `fold(text)`, and one more for each other way it is written. */
export const folds = (text) => [...new Set(read(string(text)).map((form) => form.key))]

/** Add letter rules, such as those of `sameword/chinese`. */
export function use(rules) {
  for (const [name, table] of [['letters', letters], ['also', also], ['latin', latin]]) for (const [k, v] of Object.entries(rules[name] ?? {})) table.set(k, v)
  for (const k of rules.keep ?? '') keep.add(k)
  units.clear(); known.clear(); used = 0
}
