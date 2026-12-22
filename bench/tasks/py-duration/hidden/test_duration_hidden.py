import os, sys, unittest
sys.path.insert(0, os.environ.get("TARGET", os.getcwd()))
from app.duration import parse, format  # noqa: E402


class Hidden(unittest.TestCase):
    def test_short(self):
        self.assertEqual(parse("1h30m"), 5400)
        self.assertEqual(parse("90s"), 90)
        self.assertEqual(parse("2h"), 7200)
        self.assertEqual(parse("1h5s"), 3605)

    def test_space_case_trim(self):
        self.assertEqual(parse(" 1H 30M "), 5400)

    def test_iso(self):
        self.assertEqual(parse("PT1H30M"), 5400)
        self.assertEqual(parse("pt45s"), 45)

    def test_decimal(self):
        self.assertEqual(parse("1.5h"), 5400)
        self.assertEqual(parse("0.1h"), 360)
        with self.assertRaises(ValueError):
            parse("0.5s")

    def test_errors(self):
        for bad in ["", "h", "5x", "1h2h", "30m1h", "-5s", "90", "PT", "1h30"]:
            with self.assertRaises(ValueError, msg=bad):
                parse(bad)

    def test_not_string(self):
        with self.assertRaises(ValueError):
            parse(90)

    def test_format(self):
        self.assertEqual(format(5400), "1h30m")
        self.assertEqual(format(45), "45s")
        self.assertEqual(format(3605), "1h5s")
        self.assertEqual(format(0), "0s")
        self.assertEqual(format(86400), "24h")

    def test_format_errors(self):
        for bad in [-1, 1.5, True, "10"]:
            with self.assertRaises(ValueError, msg=repr(bad)):
                format(bad)

    def test_roundtrip(self):
        for n in [0, 1, 59, 60, 61, 3599, 3600, 3661, 90061]:
            self.assertEqual(parse(format(n)), n)


if __name__ == "__main__":
    unittest.main()
