import os, sys, unittest
sys.path.insert(0, os.environ.get("TARGET", os.getcwd()))
from app.wrap import wrap  # noqa: E402


class Hidden(unittest.TestCase):
    def test_example(self):
        self.assertEqual(wrap("안녕하세요 world", 10), ["안녕하세요", "world"])

    def test_ascii(self):
        self.assertEqual(wrap("the quick brown fox", 10), ["the quick", "brown fox"])

    def test_wide_counts_two(self):
        self.assertEqual(wrap("가나 다라 마바", 5), ["가나", "다라", "마바"])
        self.assertEqual(wrap("가나 a", 6), ["가나 a"])

    def test_collapse_spaces_and_tabs(self):
        self.assertEqual(wrap("  a   b\tc  ", 20), ["a b c"])

    def test_long_word_split(self):
        self.assertEqual(wrap("abcdefghij", 4), ["abcd", "efgh", "ij"])

    def test_long_wide_word_moves_char(self):
        self.assertEqual(wrap("가나다라마", 5), ["가나", "다라", "마"])

    def test_long_word_tail_joins_next(self):
        self.assertEqual(wrap("abcdefg hi", 5), ["abcde", "fg hi"])

    def test_newlines(self):
        self.assertEqual(wrap("a\n\nb", 5), ["a", "", "b"])
        self.assertEqual(wrap("a\n   \nb", 5), ["a", "", "b"])
        self.assertEqual(wrap("a\n", 5), ["a", ""])

    def test_empty(self):
        self.assertEqual(wrap("", 5), [])

    def test_bad_width(self):
        for w in [1, 0, -3, 2.5, True, "5"]:
            with self.assertRaises(ValueError, msg=repr(w)):
                wrap("abc", w)

    def test_fullwidth_and_mixed(self):
        self.assertEqual(wrap("ＡＢＣ abc", 6), ["ＡＢＣ", "abc"])

    def test_every_line_within_width(self):
        text = "한국어와 English 가 섞인 문장을 아주아주아주아주 길게 써서 폭을 확인합니다 supercalifragilistic"
        for w in [2, 3, 7, 12]:
            for line in wrap(text, w):
                width = sum(2 if __import__("unicodedata").east_asian_width(c) in ("W", "F") else 1 for c in line)
                self.assertLessEqual(width, w, (w, line))


if __name__ == "__main__":
    unittest.main()
