# sameword in Python

Run Python from this folder. The module reads the repository’s [language rules](../languages/) and uses only the standard library.

```python
from sameword import fold, folds, includes, same, search

assert folds("Müller") == ["muller", "mueller"]
assert fold("Łódź") == "lodz"
assert includes("Łódź", "lodz")
assert includes("漢語", "汉语", chinese=True)
assert same("Müller", "MUELLER")
```

Use `fold(text)` for a stored search key. Use `folds(text)` to store each distinct spelling with the main key first. Keep the original text for display and recompute keys when the rules change. Use `includes(text, typed)` to search the original text. It also tries alternate spellings and transliteration where a language defines them. An empty or whitespace-only query returns `False`. Use `same(a, b)` to ask whether two words are one word, typed differently.

The Python version ignores common punctuation at the end of a query, such as `?`, `؟` and `。`. Its list is shorter than the Unicode terminal punctuation set used in JavaScript.

Use `search(items, typed, key=None)` to return exact matches first, then prefixes, phrases and all words in any order. Ties keep their input order. For records, try `search(cities, "lodz", key=lambda c: c["name"])`. A blank query returns all items.

All five accept `chinese=True` to load the optional [OpenCC character pairs](../src/chinese.js) used by the JavaScript library. See [NOTICE](../NOTICE) for attribution.

From the repository root, check all the language examples and alphabet rules with

```sh
python -m unittest discover -s python -v
```
