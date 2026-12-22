import os, sys, unittest
sys.path.insert(0, os.environ.get("TARGET", os.getcwd()))
from app.inventory import Inventory, InsufficientStock  # noqa: E402


def inv(qty=10):
    i = Inventory()
    i.add_stock("A", qty)
    return i


class Hidden(unittest.TestCase):
    def test_unknown_sku_zero(self):
        i = Inventory()
        self.assertEqual(i.on_hand("X"), 0)
        self.assertEqual(i.available("X"), 0)

    def test_reserve_reduces_available(self):
        i = inv()
        self.assertTrue(i.reserve("A", 3, "r1"))
        self.assertEqual(i.available("A"), 7)
        self.assertEqual(i.on_hand("A"), 10)

    def test_insufficient(self):
        i = inv(2)
        with self.assertRaises(InsufficientStock):
            i.reserve("A", 3, "r1")
        self.assertTrue(issubclass(InsufficientStock, Exception))

    def test_idempotent_retry(self):
        i = inv()
        i.reserve("A", 4, "r1")
        self.assertTrue(i.reserve("A", 4, "r1"))
        self.assertEqual(i.available("A"), 6)

    def test_retry_with_other_args(self):
        i = inv()
        i.reserve("A", 4, "r1")
        with self.assertRaises(ValueError):
            i.reserve("A", 5, "r1")
        i.add_stock("B", 5)
        with self.assertRaises(ValueError):
            i.reserve("B", 4, "r1")

    def test_release(self):
        i = inv()
        i.reserve("A", 4, "r1")
        i.release("r1")
        self.assertEqual(i.available("A"), 10)
        i.release("r1")
        self.assertEqual(i.available("A"), 10)

    def test_commit(self):
        i = inv()
        i.reserve("A", 4, "r1")
        i.commit("r1")
        self.assertEqual(i.on_hand("A"), 6)
        self.assertEqual(i.available("A"), 6)
        i.commit("r1")
        self.assertEqual(i.on_hand("A"), 6)

    def test_state_conflicts(self):
        i = inv()
        i.reserve("A", 1, "r1")
        i.commit("r1")
        with self.assertRaises(ValueError):
            i.release("r1")
        i.reserve("A", 1, "r2")
        i.release("r2")
        with self.assertRaises(ValueError):
            i.commit("r2")

    def test_reuse_after_release_or_commit(self):
        i = inv()
        i.reserve("A", 1, "r1")
        i.release("r1")
        with self.assertRaises(ValueError):
            i.reserve("A", 1, "r1")
        i.reserve("A", 1, "r2")
        i.commit("r2")
        with self.assertRaises(ValueError):
            i.reserve("A", 1, "r2")

    def test_unknown_id(self):
        i = inv()
        with self.assertRaises(KeyError):
            i.release("nope")
        with self.assertRaises(KeyError):
            i.commit("nope")

    def test_bad_qty(self):
        i = inv()
        for q in [0, -1, 1.5, True]:
            with self.assertRaises(ValueError, msg=repr(q)):
                i.add_stock("A", q)
            with self.assertRaises(ValueError, msg=repr(q)):
                i.reserve("A", q, f"x{q}")

    def test_failed_reserve_does_not_record_id(self):
        i = inv(1)
        with self.assertRaises(InsufficientStock):
            i.reserve("A", 2, "r1")
        i.add_stock("A", 5)
        self.assertTrue(i.reserve("A", 2, "r1"))
        self.assertEqual(i.available("A"), 4)


if __name__ == "__main__":
    unittest.main()
