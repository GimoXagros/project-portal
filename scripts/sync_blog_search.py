"""Read the public Tistory post list without loading scripts, ads or private pages."""
import json
import re
import time
from datetime import date
from html import unescape
from pathlib import Path
from urllib.error import URLError
from urllib.parse import urlsplit
from urllib.request import urlopen

BLOG = "https://gimoxagros.tistory.com"
OUTPUT = Path(__file__).resolve().parents[1] / "src/data/blogPosts.json"


def fetch(page):
    url = BLOG + "/category?page=" + str(page)
    for attempt in range(3):
        try:
            with urlopen(url, timeout=20) as response:
                if response.status != 200 or not response.url.startswith(BLOG + "/category"):
                    raise ValueError("Unexpected archive response")
                return response.read().decode("utf-8")
        except (URLError, TimeoutError):
            if attempt == 2:
                raise
            time.sleep(2 ** attempt)


def text(raw):
    return " ".join(unescape(re.sub(r"<[^>]+>", " ", raw)).split())


def parse_page(markup):
    # The skin renders a list and a second copy with tags. Never index the
    # surrounding scripts, comments, protected form or administrator controls.
    count = re.search(r'<div class="list-heading">.*?<p>([\d,]+)개의 글</p>', markup, re.S)
    cards = re.findall(r'<article class="post-summary">(.*?)</article>', markup, re.S)
    if not count or not cards or "</html>" not in markup:
        raise ValueError("Incomplete public archive page")
    rows = {}
    for card in cards:
        link = re.search(r'<h2><a href="([^"]+)">(.*?)</a>', card, re.S)
        meta = re.search(r'<span class="eyebrow">(.*?) · (\d{4})\.\s*(\d{1,2})\.\s*(\d{1,2})\.?</span>', card)
        summary = re.search(r'<p>(.*?)</p>', card, re.S)
        if not (link and meta and summary):
            raise ValueError("Unexpected Tistory post card")
        url = urlsplit(unescape(link[1]))
        if (url.netloc and url.netloc != urlsplit(BLOG).netloc) or url.scheme not in ("", "https"):
            raise ValueError("Unexpected post origin")
        if not re.fullmatch(r"/(?:[1-9]\d*|entry/[^/]+)", url.path):
            raise ValueError("Unexpected post path")
        key = url.path[1:]
        title = text(link[2])
        if not title:
            raise ValueError("Missing post title")
        excerpt = text(summary[1])
        if "보호되어 있는 글" in excerpt or "보호된 글입니다" in excerpt:
            rows[key] = None
            continue
        tags = [text(tag) for tag in re.findall(r'<a href="/tag/[^"]+"[^>]*>(.*?)</a>', card)]
        translated = any(re.fullmatch(r"en-of-[1-9]\d*", tag) for tag in tags)
        korean = re.search("[가-힣]", title) or len(re.findall("[가-힣]", excerpt)) >= 8
        lang = "en" if key == "53" or translated or not korean else "ko"
        record = dict(id=key, title=title, date=date(*map(int, meta.groups()[1:])).isoformat(),
                      lang=lang, category=text(meta[1]), tags=sorted({t for t in tags if not t.startswith("en-of-")}))
        if key in rows and rows[key] is not None:
            if rows[key]["title"] != title:
                raise ValueError("Post title changed during collection")
            if not tags:
                continue
        if key not in rows or rows[key] is not None:
            rows[key] = record
    return int(count[1].replace(",", "")), rows


def collect(get=fetch):
    total, rows = parse_page(get(1))
    size = len(rows)
    for page in range(2, (total + size - 1) // size + 1):
        count, current = parse_page(get(page))
        if count != total or rows.keys() & current.keys():
            raise ValueError("Archive changed during collection")
        rows.update(current)
    if len(rows) != total:
        raise ValueError(f"Incomplete archive ({len(rows)} of {total})")
    # Keep only public metadata. Descriptions are used for language detection only.
    return [row for row in rows.values() if row]


if __name__ == "__main__":
    posts = collect()
    content = "[\n" + ",\n".join("  " + json.dumps(p, ensure_ascii=False) for p in posts) + "\n]\n"
    OUTPUT.write_text(content, encoding="utf-8")
    print(f"Indexed {len(posts)} public posts ({sum(p['lang'] == 'en' for p in posts)} English)")
