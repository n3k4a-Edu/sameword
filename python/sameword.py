"""Search using sameword's shared language rules. No external packages."""

import json
import re
from functools import lru_cache
from pathlib import Path
from unicodedata import category, decimal, normalize

_ROOT = Path(__file__).resolve().parents[1]


def _rules():
    tables = {"letters": {}, "also": {}, "latin": {}}
    keep = set()
    for path in sorted((_ROOT / "languages").glob("*.json")):
        data = json.loads(path.read_text(encoding="utf-8"))
        for name, table in tables.items():
            for letter, value in data.get(name, {}).items():
                if table.setdefault(letter, value) != value:
                    raise ValueError(f"Conflicting {name} rule for {letter!r} in {path.name}")
        keep.update(data.get("keep", ""))
    return tables["letters"], tables["also"], tables["latin"], keep


_LETTERS, _ALSO, _LATIN, _KEEP = _rules()

# Match the sets in src/index.js. Some combining marks distinguish letters.
_DROP = re.compile(
    r"[\u0300-\u036f\u0483-\u0487\u0591-\u05bd\u05bf\u05c1\u05c2\u05c4\u05c5\u05c7"
    r"\u0610-\u061a\u0640\u064b-\u065f\u0670\u06d6-\u06ed\u093c\u1ab0-\u1aff"
    r"\u1dc0-\u1dff\u20d0-\u20f0\ufe00-\ufe0f\ufe20-\ufe2f\u00ad\u061c\u200b"
    r"\u200d-\u200f\u202a-\u202e\u2060\u2066-\u2069\ufeff]"
)
_APOSTROPHE = re.compile(r"['\x60\u00b4\u02b9\u02bb-\u02bf\u02c8\u2018-\u201b\u2032\u05f3\u05f4\u00b7]")
_DASH = re.compile(r"[\u05be\u2010-\u2015\u2212]")
# Marks typed at the end of a search, in the scripts of the languages here.
_TERMINAL = ".,;:!?…\u037e։׃،؛؟۔।॥๚๛၊။፡።፣፤፥፦፧፨។៕៖៚、。｡､！，．：；？"
_INITIALS = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ"
_NASAL = {
    "ङ्": "कङ", "ञ्": "चञ", "ण्": "टण", "न्": "तन", "म्": "पम",
    "ઙ્": "કઙ", "ઞ્": "ચઞ", "ણ્": "ટણ", "ન્": "તન", "મ્": "પમ",
}


def _units(text):
    # Put Thai and Lao tone marks before am. Compose Hangul and half-width kana.
    text = re.sub(r"([\u0e33\u0e4d\u0eb3\u0ecd])([\u0e48-\u0e4b\u0ec8-\u0ecb])", r"\2\1", text)
    text = re.sub(r"[\uff66-\uff9d][\uff9e\uff9f]?", lambda m: normalize("NFKC", m[0]), text)
    text = normalize("NFC", text)
    start = 0
    for i, c in enumerate(text):
        if i and category(c)[0] != "M":
            yield text[start:i]
            start = i
    if text:
        yield text[start:]


def _context(unit, before, after):
    if unit == '"' and "א" <= before <= "ת" and "א" <= after <= "ת":
        return ""
    if unit.startswith("ھ") and before and before in "بپتٹجچدڈڑکكگ":
        return "ھ"
    if unit in _NASAL:
        first, last = _NASAL[unit]
        if first <= after <= last:
            return "ं" if unit < "\u0980" else "ં"
    return None


@lru_cache(maxsize=4096)
def _unit_key(unit, way):
    # Try a letter rule before decomposing, so that e.g. й remains distinct.
    lower = unit.lower()
    composed = normalize("NFC", lower)
    head = composed[0]
    if all(_DROP.match(c) for c in composed[1:]):
        if way == "latin" and head in _LATIN:
            return _LATIN[head]
        if way != "main" and head in _ALSO:
            return _ALSO[head]
        if head in _KEEP:
            return head
        if head in _LETTERS:
            return _LETTERS[head]
    if unit == "\u200c":
        return " "
    wide = normalize("NFKC", lower)
    if re.fullmatch(r"[\u3041-\u30ff]+", wide):
        return "".join(chr(ord(c) - 96) if "ァ" <= c <= "ヶ" else c for c in wide)
    if re.fullmatch(r"[가-힣]", wide):
        return wide

    result = []
    for c in normalize("NFKD", lower).lower():
        # A non-joiner before a vowel or a virama is inside a letter, as in Bengali র‌্যালি (rally).
        if _DROP.match(c) or _APOSTROPHE.match(c) or c == "\u200c":
            continue
        if _DASH.match(c):
            c = "-"
        elif category(c) == "Nd":
            c = str(decimal(c))
        c = _LETTERS.get(c, c)
        if way == "latin" and c in _LATIN:
            c = _LATIN[c]
        elif way != "main":
            c = _ALSO.get(c, c)
        result.append(c)
    return "".join(result)


@lru_cache(maxsize=1)
def _chinese():
    # Reuse the optional OpenCC character pairs shipped with sameword (see NOTICE).
    source = (_ROOT / "src" / "chinese.js").read_text(encoding="utf-8")
    match = re.search(r"^const PAIRS = '([^']+)'", source, re.MULTILINE)
    if not match or len(match[1]) % 2:
        raise ValueError("Expected traditional/simplified pairs in src/chinese.js")
    pairs = match[1]
    return str.maketrans(pairs[::2], pairs[1::2])


def _forms(text, chinese=False, ways=("main", "also", "latin")):
    if chinese:
        text = text.translate(_chinese())
    if text.isascii() and "'" not in text and "\x60" not in text:
        return (text.lower(),) * len(ways)
    forms = {way: [] for way in ways}
    units = _units(text)
    before, unit = "", next(units, "")
    while unit:
        after = next(units, "")
        special = _context(unit, before[:1], after[:1])
        for way, parts in forms.items():
            parts.append(special if special is not None else _unit_key(unit, way))
        before, unit = unit, after
    return tuple("".join(parts) for parts in forms.values())


def fold(text, *, chinese=False):
    """Return the main key to store for a string."""
    return _forms(text, chinese, ("main",))[0]


def folds(text, *, chinese=False):
    """Return distinct search keys in spelling order, main key first."""
    return list(dict.fromkeys(_forms(text, chinese)))


def _pairs(text, query):
    main, other, latin = text
    key, alt, roman = query
    yield main, key
    if other != main or alt != key:
        yield other, alt
    # Transliterate only one side. Two distinct words may share a Latin spelling.
    if latin != other:
        yield latin, alt
    if roman != alt:
        yield other, roman


def _initial(c):
    if "가" <= c <= "힣":
        return _INITIALS[(ord(c) - 0xac00) // 588]
    if "\u1100" <= c <= "\u1112":
        return _INITIALS[ord(c) - 0x1100]
    return c


def _direct(text, needle):
    if not needle:
        return False
    # A Korean syllable may still be awaiting its final consonant.
    last = needle[-1]
    if "가" <= last <= "힣" and (ord(last) - 0xac00) % 28 == 0:
        return re.search(re.escape(needle[:-1]) + f"[{last}-{chr(ord(last) + 27)}]", text) is not None
    return needle in text


def _can_join(side, ends):
    pieces = side.split(" ")
    if len(pieces) == 1:
        return True
    final = pieces[-1]
    return (all(not p or len(normalize("NFD", p)) >= 2 for p in pieces[:-1])
            and (len(normalize("NFD", final)) >= (2 if ends else 3) or "ال".startswith(final)))


def _joined(text, typed):
    # Joining words must not turn a short query like "ana" into a match for "an apple".
    needle = typed.replace(" ", "").replace("-", "")
    bare = text.replace(" ", "").replace("-", "")
    if not needle or (needle == typed and bare == text):
        return False
    pos = bare.find(needle)
    if pos < 0:
        return False
    offsets = [i for i, c in enumerate(text) if c not in " -"]
    while pos >= 0:
        start = offsets[pos]
        stop = offsets[pos + len(needle) - 1] + 1
        if not start or category(text[start - 1])[0] not in "LMN":
            ends = stop == len(text) or category(text[stop])[0] not in "LMN"
            if _can_join(text[start:stop], ends) and _can_join(typed, ends):
                return True
        pos = bare.find(needle, pos + 1)
    return False


def _letter_like(c):
    return category(c)[0] in "LMN"


def _has_three_letters(text, start):
    count = 0
    for ch in text[start:]:
        kind = category(ch)[0]
        # The tatweel only stretches a word, but Unicode calls it a letter.
        if kind == "M" or ch == "\u0640":
            continue
        if kind != "L":
            return False
        count += 1
        if count == 3:
            return True
    return False


def _without_articles(text):
    text = normalize("NFC", text)
    out = []
    i = 0
    changed = False
    while i < len(text):
        # The letter before is read from the text: الالعاب (the games) loses one article, not two.
        if text[i] in "\u0627\u0671" and not (i and _letter_like(text[i - 1])):
            cluster = i + 1
            while cluster < len(text) and category(text[cluster])[0] == "M":
                cluster += 1
            first = normalize("NFKC", text[i:cluster])[:1]
            lam = cluster
            while lam < len(text) and (category(text[lam])[0] == "M" or text[lam] == "\u0640"):
                lam += 1
            if (first in ("\u0627", "\u0671") and lam < len(text) and text[lam] == "\u0644"
                    and _has_three_letters(text, lam + 1)):
                i = lam + 1
                changed = True
                continue
        out.append(text[i])
        i += 1
    return "".join(out) if changed else text


def _articled(text, typed, chinese):
    bare_text = _without_articles(text)
    bare_typed = _without_articles(typed)
    if bare_text == text and bare_typed == typed:
        return False
    text_forms = _forms(bare_text, chinese)
    typed_forms = _forms(bare_typed, chinese)
    final = typed_forms[0].rsplit(" ", 1)[-1]
    original = _forms(typed, chinese)[0].rsplit(" ", 1)[-1]
    whole = len(final) < 5 and final != original
    for key, needle in _pairs(text_forms, typed_forms):
        if not needle:
            continue
        pos = key.find(needle)
        while pos >= 0:
            stop = pos + len(needle)
            if (pos == 0 or not _letter_like(key[pos - 1])) and not (
                    whole and stop < len(key) and _letter_like(key[stop])):
                return True
            pos = key.find(needle, pos + 1)
    return False


def includes(text, typed, *, chinese=False):
    """Return whether the query occurs in the text using any supported spelling."""
    typed = typed.strip()
    if not typed:
        return False
    source = _forms(text, chinese)
    query = _forms(typed, chinese)
    if not query[0]:
        return typed in text
    if re.fullmatch(r"[ㄱ-ㅎ]+", typed) and typed in "".join(map(_initial, source[0])):
        return True
    for key, needle in _pairs(source, query):
        if _direct(key, needle) or _joined(key, needle):
            return True
    if _articled(text, typed, chinese):
        return True
    end = len(typed)
    while end and (typed[end - 1].isspace() or typed[end - 1] in _TERMINAL):
        end -= 1
    return end < len(typed) and includes(text, typed[:end], chinese=chinese)


def same(text, typed, *, chinese=False):
    """Return whether two strings are the same word using any supported spelling."""
    text = ("" if text is None else str(text)).strip()
    typed = ("" if typed is None else str(typed)).strip()
    return any(key == needle for key, needle in _pairs(_forms(text, chinese), _forms(typed, chinese)))


def search(items, typed, *, key=None, chinese=False):
    """Return matching items in stable order by exact, prefix, phrase and word matches."""
    typed = typed.strip()
    if not typed:
        return list(items)

    needle = fold(typed, chinese=chinese)
    words = typed.split()
    exact, prefix, phrase, scattered = [], [], [], []
    for item in items:
        text = item if key is None else key(item)
        if same(text, typed, chinese=chinese):
            exact.append(item)
        elif needle and fold(text, chinese=chinese).startswith(needle):
            prefix.append(item)
        elif includes(text, typed, chinese=chinese):
            phrase.append(item)
        elif len(words) > 1 and all(includes(text, word, chinese=chinese) for word in words):
            scattered.append(item)
    return exact + prefix + phrase + scattered
