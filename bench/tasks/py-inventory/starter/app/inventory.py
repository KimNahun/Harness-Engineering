class InsufficientStock(Exception):
    pass


class Inventory:
    def add_stock(self, sku, qty):
        raise NotImplementedError

    def on_hand(self, sku):
        raise NotImplementedError

    def available(self, sku):
        raise NotImplementedError

    def reserve(self, sku, qty, request_id):
        raise NotImplementedError

    def release(self, request_id):
        raise NotImplementedError

    def commit(self, request_id):
        raise NotImplementedError
