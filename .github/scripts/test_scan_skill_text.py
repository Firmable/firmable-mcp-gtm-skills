import unittest

import scan_skill_text as s


class UrlHostTest(unittest.TestCase):
    def hosts(self, text):
        return s.URL.findall(text)

    def test_userinfo_does_not_hide_real_host(self):
        self.assertEqual(self.hosts("see https://firmable.com@evil.example/x"), ["evil.example"])
        self.assertEqual(self.hosts("https://user:pw@evil.example:8443/x"), ["evil.example"])

    def test_host_is_after_the_last_at_sign(self):
        self.assertEqual(self.hosts("https://firmable.com@firmable.com@evil.example/"), ["evil.example"])
        self.assertEqual(self.hosts("https://a@b@evil.example/x"), ["evil.example"])

    def test_ordinary_urls_unchanged(self):
        self.assertEqual(self.hosts("https://evil.example/@firmable.com"), ["evil.example"])
        self.assertEqual(self.hosts("https://firmable.com#@evil.example"), ["firmable.com"])
        self.assertEqual(self.hosts("https://github.com/Firmable/x"), ["github.com"])
        self.assertEqual(self.hosts("https://docs.firmable.com/developer/credits.md"), ["docs.firmable.com"])
        self.assertEqual(self.hosts("https://firmable.com:443/a?b=c@d"), ["firmable.com"])
        self.assertEqual(self.hosts("https://firmable.com/a@evil.example"), ["firmable.com"])

    def test_scheme_case_does_not_matter(self):
        self.assertEqual(self.hosts("Http://firmable.com@evil.example"), ["evil.example"])
        self.assertEqual(self.hosts("HTTPS://evil.example/x"), ["evil.example"])


class BackslashBeforePathTest(unittest.TestCase):
    # Browsers and Node read "\\" in the authority as "/", Python's urlsplit does not,
    # so the host is ambiguous: the scan fails on it instead of picking one reading.
    def test_backslash_before_the_path_is_reported(self):
        self.assertTrue(s.BACKSLASH_AUTHORITY.search(r"see https://evil.example\@firmable.com/x"))
        self.assertTrue(s.BACKSLASH_AUTHORITY.search(r"http://firmable.com\evil.example"))
        self.assertTrue(s.BACKSLASH_AUTHORITY.search(r"HTTPS://evil.example\@firmable.com/x"))

    def test_backslash_after_the_path_is_not_reported(self):
        self.assertIsNone(s.BACKSLASH_AUTHORITY.search(r"https://firmable.com/a\b"))
        self.assertIsNone(s.BACKSLASH_AUTHORITY.search(r"https://firmable.com?q=a\b"))
        self.assertIsNone(s.BACKSLASH_AUTHORITY.search(r"https://firmable.com#a\b"))
        self.assertIsNone(s.BACKSLASH_AUTHORITY.search("https://github.com/Firmable/x"))

    def test_code_span_directly_before_a_backslash_is_not_reported(self):
        self.assertIsNone(s.BACKSLASH_AUTHORITY.search(r"see `https://docs.firmable.com`\ for more"))
        # The backtick only ends the URL right before the backslash, it does not hide one.
        self.assertTrue(s.BACKSLASH_AUTHORITY.search(r"https://u`@evil.example\@firmable.com/x"))
        self.assertTrue(s.BACKSLASH_AUTHORITY.search(r"`https://evil.example\@firmable.com/x`"))


if __name__ == "__main__":
    unittest.main()
