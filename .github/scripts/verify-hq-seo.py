from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit
from xml.etree import ElementTree

ORIGIN = "https://tgpu.my"
PUBLIC = Path("dist/site")
HUB = "/academy/learning-hub/"
PAGE_NS = "{http://www.sitemaps.org/schemas/sitemap/0.9}"
XHTML_NS = "{http://www.w3.org/1999/xhtml}"

class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.canonicals = []
        self.alternates = {}
        self.indexable = True

    def handle_starttag(self, tag, attributes):
        a = dict(attributes)
        if tag == "link" and a.get("rel") == "canonical":
            self.canonicals.append(a.get("href"))
        if tag == "link" and a.get("rel") == "alternate" and a.get("hreflang"):
            assert a["hreflang"] not in self.alternates, a
            self.alternates[a["hreflang"]] = a["href"]
        if tag == "meta" and a.get("name", "").lower() in {"robots", "googlebot"}:
            self.indexable &= not ({"noindex", "none"} & set(a.get("content", "").lower().replace(",", " ").split()))
        if tag == "meta" and a.get("http-equiv", "").lower() == "refresh":
            self.indexable = False

pages = {}
maps = {}
for name in ("sitemap.xml", "sitemap-community.xml"):
    for row in ElementTree.parse(PUBLIC / name).getroot():
        url = row.findtext(PAGE_NS + "loc")
        location = urlsplit(url)
        assert location.scheme == "https" and location.netloc == "tgpu.my", url
        assert not location.query and not location.fragment and not location.path.endswith(".html"), url
        assert url not in pages and not location.path.startswith("/access"), url
        path = location.path.lstrip("/")
        page_path = PUBLIC / (path + ("index.html" if location.path.endswith("/") else ".html"))
        page = Page()
        page.feed(page_path.read_text())
        assert page.indexable and page.canonicals == [url], url
        pages[url] = page
        maps[url] = {alt.attrib["hreflang"]: alt.attrib["href"] for alt in row.findall(XHTML_NS + "link")}

for paths in [
    ("/", "/ms", "/ar", "/"),
    ("/privacy", "/privacy-ms", "/privacy-ar", "/privacy"),
    ("/learn-en", "/learn", "/learn-ar", "/learn"),
    *((HUB + n + "-en", HUB + n, HUB + n + "-ar", HUB + n + default)
      for n, default in [("school-scholarship-planner", ""), ("malaysia-cafes-popular-places", ""),
                         ("interactive-islamic-education-europe", "-en"), ("interactive-nasyid", ""),
                         ("live-haramain-gulf-info", "")]),
]:
    expected = dict(zip(("en", "ms-MY", "ar", "x-default"), (ORIGIN + slug for slug in paths)))
    for url in expected.values():
        assert pages[url].alternates == expected and maps[url] == expected, url

assert ORIGIN + "/b2b/" in pages
assert not (PUBLIC / "access").exists()
redirects = {}
for line in (PUBLIC / "_redirects").read_text().splitlines():
    if line and not line.startswith("#"):
        source, target, status = line.split()
        assert source not in redirects and status == "301" and not source.startswith("/access")
        redirects[source] = target
assert redirects["/b2b"] == "/b2b/"
for suffix, locale in ((".html.html", ""), (".html-en.html", "-en"), (".html-ar.html", "-ar")):
    source = HUB + "school-scholarship-planner" + suffix
    expected = HUB + "school-scholarship-planner" + locale
    assert redirects[source] == expected and expected not in redirects and ORIGIN + expected in pages
for suffix in ("", "-en", "-ar"):
    expected = HUB + "malaysia-cafes-popular-places" + suffix
    assert redirects[expected + ".html"] == expected and expected not in redirects and ORIGIN + expected in pages
print(f"Verified {len(pages)} unique indexable sitemap entries, seven reciprocal hreflang sets, B2B, seven exact aliases and excluded access.")
