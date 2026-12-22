import re
from decimal import Decimal

_NUM = r"(\d+(?:\.\d+)?)"
_SHORT = re.compile(rf"^(?:{_NUM}h)?\s*(?:{_NUM}m)?\s*(?:{_NUM}s)?$", re.I)
_ISO = re.compile(rf"^PT(?:{_NUM}H)?(?:{_NUM}M)?(?:{_NUM}S)?$", re.I)


def parse(text):
    if not isinstance(text, str):
        raise ValueError("not a string")
    t = text.strip()
    m = _ISO.match(t) if t[:2].upper() == "PT" else _SHORT.match(t)
    if not t or not m or not any(m.groups()):
        raise ValueError(f"bad duration: {text!r}")
    total = sum(Decimal(g) * k for g, k in zip(m.groups(), (3600, 60, 1)) if g)
    if total != int(total):
        raise ValueError("not whole seconds")
    return int(total)


def format(seconds):
    if isinstance(seconds, bool) or not isinstance(seconds, int) or seconds < 0:
        raise ValueError("bad seconds")
    if seconds == 0:
        return "0s"
    h, rest = divmod(seconds, 3600)
    m, s = divmod(rest, 60)
    return "".join(f"{v}{u}" for v, u in ((h, "h"), (m, "m"), (s, "s")) if v)
