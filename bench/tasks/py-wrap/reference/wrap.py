import unicodedata


def _w(ch):
    return 2 if unicodedata.east_asian_width(ch) in ("W", "F") else 1


def _width(s):
    return sum(_w(c) for c in s)


def wrap(text, width):
    if isinstance(width, bool) or not isinstance(width, int) or width < 2:
        raise ValueError("width must be an int >= 2")
    if text == "":
        return []
    out = []
    for para in text.split("\n"):
        words = para.replace("\t", " ").split()
        if not words:
            out.append("")
            continue
        line = ""
        for word in words:
            sep = " " if line else ""
            if _width(line) + len(sep) + _width(word) <= width:
                line += sep + word
                continue
            if _width(word) <= width:
                out.append(line)
                line = word
                continue
            # 긴 단어: 지금 줄을 끝내고 글자 단위로 자른다
            if line:
                out.append(line)
            line = ""
            for ch in word:
                if _width(line) + _w(ch) > width:
                    out.append(line)
                    line = ""
                line += ch
        out.append(line)
    return out
