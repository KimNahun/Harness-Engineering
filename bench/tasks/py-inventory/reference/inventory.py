class InsufficientStock(Exception):
    pass


def _qty(q):
    if isinstance(q, bool) or not isinstance(q, int) or q <= 0:
        raise ValueError("qty must be a positive int")
    return q


class Inventory:
    def __init__(self):
        self._hand, self._res, self._req = {}, {}, {}

    def add_stock(self, sku, qty):
        self._hand[sku] = self._hand.get(sku, 0) + _qty(qty)

    def on_hand(self, sku):
        return self._hand.get(sku, 0)

    def available(self, sku):
        return self.on_hand(sku) - self._res.get(sku, 0)

    def reserve(self, sku, qty, request_id):
        _qty(qty)
        if request_id in self._req:
            s, q, st = self._req[request_id]
            if (s, q) != (sku, qty) or st != "reserved":
                raise ValueError("request id reused")
            return True
        if self.available(sku) < qty:
            raise InsufficientStock(sku)
        self._res[sku] = self._res.get(sku, 0) + qty
        self._req[request_id] = [sku, qty, "reserved"]
        return True

    def release(self, request_id):
        r = self._req[request_id]
        if r[2] == "released":
            return
        if r[2] == "committed":
            raise ValueError("already committed")
        self._res[r[0]] -= r[1]
        r[2] = "released"

    def commit(self, request_id):
        r = self._req[request_id]
        if r[2] == "committed":
            return
        if r[2] == "released":
            raise ValueError("already released")
        self._res[r[0]] -= r[1]
        self._hand[r[0]] -= r[1]
        r[2] = "committed"
