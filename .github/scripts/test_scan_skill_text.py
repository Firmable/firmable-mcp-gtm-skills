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


if __name__ == "__main__":
    unittest.main()
