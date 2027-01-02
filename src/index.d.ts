/** Every place `typed` occurs in `text`, as [start, end] positions in the original text. */
export function find(text: string, typed: string): [start: number, end: number][]
/** Whether `typed` occurs in `text`. */
export function includes(text: string, typed: string): boolean
/** Whether two words are the same word, typed differently. */
export function same(a: string, b: string): boolean
/** The text cut into matching and other parts, ready to be drawn. */
export function parts(text: string, typed: string): { text: string; match: boolean }[]
/** How well `typed` fits: 4 the whole text, 3 its start, 2 the start of a word, 1 inside a word or its words apart, 0 not at all. One less, but not 0, when it fits only without the mark at its end: "Cairo?" for Cairo. */
export function rank(text: string, typed: string): 0 | 1 | 2 | 3 | 4
/** `rank`, and up to a half more: 0.3 when whole words fit, so that `cafe` finds "Café Central" before "Cafeteria", and 0.2 when the text has the very letters that were typed. Sort by it, highest first. */
export function score(text: string, typed: string): number
/** The items that contain every typed word, best first. */
export function filter<T>(items: Iterable<T>, typed: string, text?: (item: T) => string): T[]
/** The form words are compared by. Store it beside a text to search in a database. Never show it. */
export function fold(text: string): string
/** Every form a text can be compared by: `fold(text)`, and one more for each other way it is written. */
export function folds(text: string): string[]
export interface Rules { letters?: Record<string, string>; also?: Record<string, string>; latin?: Record<string, string>; keep?: string }
/** Add letter rules, such as those of `sameword/chinese`. */
export function use(rules: Rules): void
