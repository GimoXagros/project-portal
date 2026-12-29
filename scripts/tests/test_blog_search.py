import unittest
from scripts.sync_blog_search import collect


def card(id, title="가이드 &amp; 소식", summary="공개 글입니다", tag=""):
    return (f'<article class="post-summary"><span class="eyebrow">개발 기록 · 2026. 9. 3.</span>'
            f'<h2><a href="/{id}">{title}</a></h2><p>{summary}</p>'
            f'<span hidden class="index-tags"><a href="/tag/{tag}">{tag}</a></span></article>')


def page(count, *cards):
    return f'<div class="list-heading"><p>{count}개의 글</p></div>' + "".join(cards) + "</html>"


class BlogSearchTest(unittest.TestCase):
    def test_public_cards_and_hidden_tags_are_one_post(self):
        first = page(3, card(5), card(4), card(5, tag="en-of-4"), card(4, tag="GBA"))
        rows = collect({1: first, 2: page(3, card(2, "Hello", "Read this"))}.__getitem__)
        self.assertEqual([p["id"] for p in rows], ["5", "4", "2"])
        self.assertEqual([p["lang"] for p in rows], ["en", "ko", "en"])
        self.assertEqual(rows[0]["title"], "가이드 & 소식")
        self.assertEqual(rows[0]["date"], "2026-09-03")
        self.assertEqual(rows[0]["tags"], [])
        self.assertEqual(rows[1]["tags"], ["GBA"])
        self.assertNotIn("summary", rows[1])

    def test_publish_rename_and_unpublish(self):
        before = collect(lambda _: page(2, card(10), card(9)))
        after = collect(lambda _: page(3, card(11), card(10, "새 제목"), card(8, summary="보호되어 있는 글입니다.")))
        self.assertEqual([p["id"] for p in before], ["10", "9"])
        self.assertEqual([p["id"] for p in after], ["11", "10"])
        self.assertEqual(after[1]["title"], "새 제목")

    def test_partial_or_unsafe_archive_is_rejected(self):
        for broken in [page(1, card("/invalid.example/x")), page(1, card("manage")),
                       page(2, card(1)), page(1, card(2), card(3)), page(1, card(4))[:-7]]:
            with self.subTest(broken=broken), self.assertRaises(ValueError):
                collect(lambda _: broken)
        with self.assertRaises(ValueError):
            collect(lambda n: page(2 if n == 1 else 3, card(n)))
