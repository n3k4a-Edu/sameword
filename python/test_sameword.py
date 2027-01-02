import json
import unittest
from pathlib import Path
from unicodedata import normalize

from sameword import _forms, _pairs, fold, folds, includes, same, search

ROOT = Path(__file__).resolve().parents[1]


def together(letters):
    # Like test/together.js, compare whole spellings including alternatives.
    # These groups can overlap, e.g. ؤ matches both ء and و.
    forms = {letter: _forms(letter) for letter in letters}
    seen = set()
    for letter, keys in forms.items():
        if letter in seen:
            continue
        group = [other for other, variants in forms.items()
                 if any(a == b for a, b in _pairs(keys, variants))]
        seen.update(group)
        if len(group) > 1:
            yield " ".join(group)


class SearchTests(unittest.TestCase):
    def test_folds(self):
        self.assertEqual(folds("Müller"), ["muller", "mueller"])
        self.assertEqual(folds("Нови"), ["нови", "novi"])
        self.assertEqual(folds("abc"), ["abc"])
        self.assertEqual(folds("漢語", chinese=True), folds("汉语"))

    def test_language_examples(self):
        files = sorted((ROOT / "languages").glob("*.json"))
        self.assertTrue(files)
        for path in files:
            language = json.loads(path.read_text(encoding="utf-8"))
            for kind in ("same", "different"):
                for row in language[kind]:
                    text, typed = row["stored"], row["typed"]
                    with self.subTest(language=path.stem, text=text, typed=typed):
                        found = includes(text, typed, chinese=path.stem == "zh")
                        self.assertEqual(found, kind == "same", row["why"])

    def test_alphabets(self):
        alphabets = json.loads((ROOT / "test" / "alphabets.json").read_text(encoding="utf-8"))
        for code, alphabet in alphabets.items():
            with self.subTest(language=code):
                letters = alphabet["letters"].split()
                for letter in letters:
                    key = fold(letter)
                    self.assertEqual(fold(normalize("NFD", letter)), key, letter)
                    if letter not in ("ʼ", "ʻ"):
                        self.assertTrue(key, letter)
                self.assertEqual(list(together(letters)), alphabet["together"])
                for digits in alphabet.get("digits", []):
                    self.assertEqual(fold(digits), "0123456789")

    def test_same_whole_words(self):
        for a, b in [
            ("أحمد", "احمد"),
            ("Müller", "MUELLER"),
            (" Zoë ", "zoe"),
            ("น้ำ", "นำ้"),
            ("ນ້ຳ", "ນຳ້"),
            ("مسئول", "مَسْؤُول"),
            ("رييس", "رَئِيس"),
            ("Жути", "žuti"),
            ("Đorđe", "Ђорђе"),
        ]:
            with self.subTest(a=a, b=b):
                self.assertTrue(same(a, b), f"{a} is the same as {b}")
                self.assertTrue(same(b, a), f"{b} is the same as {a}")
        for a, b in [
            ("أحمد", "احمدي"),
            ("น้ำ", "นำ"),
            ("мои", "мо\u0438\u0306\u0301"),
            ("роза", "рожа"),
            ("сок", "шок"),
            ("зал", "жал"),
            ("час", "цас"),
            ("الشرقاوي", "شرقاوي"),
        ]:
            with self.subTest(a=a, b=b):
                self.assertFalse(same(a, b), f"{a} is not the same as {b}")
                self.assertFalse(same(b, a), f"{b} is not the same as {a}")
        self.assertFalse(same("漢語", "汉语"))
        self.assertTrue(same("漢語", "汉语", chinese=True))

    def test_search_ranking(self):
        people = ["Anna Zoë", "Zoë Müller", "Zoë", "Zoë Lee", "Ben"]
        self.assertEqual(search(people, " zoe "), ["Zoë", "Zoë Müller", "Zoë Lee", "Anna Zoë"])
        self.assertEqual(search(people, "mueller zoe"), ["Zoë Müller"])
        self.assertEqual(search(people, "  "), people)
        names = ["Lee Zoë", "Anna Zoë Lee", "Zoë Lee Smith", "Zoë Lee"]
        self.assertEqual(search(names, "zoe lee"), names[::-1])

    def test_search_key_and_chinese(self):
        cities = [{"name": "Łódź"}, {"name": "Paris"}]
        self.assertEqual(search(cities, "lodz", key=lambda c: c["name"]), [cities[0]])
        self.assertEqual(search(["漢語"], "汉语"), [])
        self.assertEqual(search(["漢語"], "汉语", chinese=True), ["漢語"])

    def test_search_boundaries(self):
        self.assertFalse(includes("an apple", "ana"))
        self.assertFalse(includes("an apple", "  "))
        self.assertFalse(includes("an apple", "'"))
        for mark in ".,;:!?،؛؟۔।॥။።፧។։。、":
            self.assertTrue(includes("Łódź", f"  lodz{mark} "))
        self.assertFalse(includes("Łódź", "lodz#"))
        self.assertTrue(includes("Łódź", normalize("NFD", "Łódź")))
        # Bengali for rally, with a non-joiner, with a joiner and with neither.
        rally = ["র\u200c্যালি", "র\u200d্যালি", "র্যালি"]
        for text in rally:
            for typed in rally:
                self.assertTrue(includes(text, typed))
            self.assertEqual(fold(text), rally[2])

    def test_arabic_article(self):
        for typed, text in [
            ("الشرقاوي", "شرقاوي"),
            ("احمد شرقاوي", "أحمد الشرقاوي"),
            ("احمد الشرقاوي", "أحمد شرقاوي"),
            ("محمد سيد", "محمد السيد"),
            ("محمد السيد", "محمد سيد"),
            ("الشَّرقاوي؟", "شرقاوي"),
            ("ٱلرحمن", "رَحْمٰن"),
            ("الالعاب", "ألعاب"),
        ]:
            with self.subTest(typed=typed, text=text):
                self.assertTrue(includes(text, typed), f"{typed} finds {text}")
        for typed, text in [
            ("إلهام", "هام"),
            (normalize("NFD", "إلهام"), "هام"),
            (normalize("NFD", "أَلوان"), "وان"),
            ("الان", "أن"),
            ("الله", "له"),
            ("الياس", "ياسمين"),
            ("العين", "معين"),
            ("الماني", "مانيلا"),
            ("الالهام", "هام"),
            ("اللـه", "له"),
        ]:
            with self.subTest(typed=typed, text=text):
                self.assertFalse(includes(text, typed), f"{typed} does not find {text}")

    def test_chinese_is_optional(self):
        self.assertNotEqual(fold("漢語"), fold("汉语"))
        self.assertEqual(fold("漢語", chinese=True), fold("汉语", chinese=True))
        self.assertFalse(includes("漢語", "汉语"))


if __name__ == "__main__":
    unittest.main()
