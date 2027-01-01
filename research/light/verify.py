"""Run from the repository root with one or more compiled site directories."""
from pathlib import Path
from urllib.parse import urlsplit
from xml.etree import ElementTree
from html.parser import HTMLParser
from zipfile import ZipFile
import sys


class Head(HTMLParser):
    def __init__(self):
        super().__init__()
        self.tags = {}

    def handle_starttag(self, name, attrs):
        attr = dict(attrs)
        if name == "meta":
            self.tags[attr.get("name") or attr.get("property")] = attr.get("content")
        if name == "link" and attr.get("rel") == "canonical":
            self.tags["canonical"] = attr["href"]


def check(condition, label):
    if not condition:
        raise ValueError(label)


def verify(root):
    origin = "https://www.pamelajterrell.com"
    urls = [n.text for n in ElementTree.parse(root / "sitemap.xml").iterfind(".//{*}loc")]
    check(len(urls) == len(set(urls)) == 31, "Review the expected 31 public routes")
    check(origin + "/sitemap.xml" in (root / "robots.txt").read_text(), "robots")
    for url in urls:
        check(url.startswith(origin + "/"), url)
        route = urlsplit(url).path.lstrip("/") or "index"
        page = Head()
        page.feed((root / (route + ".html")).read_text())
        for key in ("canonical", "og:url"):
            check(page.tags.get(key) == url, (url, key))
        if route.startswith("experiments/"):
            check(page.tags.get("robots") == "index,follow", url)
            for key in ("og:image", "twitter:image"):
                image = page.tags[key]
                check(image.startswith(origin + "/") and (root / image[len(origin)+1:]).stat().st_size, image)
    for name in ("baseline.json", "trials.json", "release/methods.zip"):
        source = Path("research/life") / name
        asset, = (root / "assets").glob(source.stem + "-*" + source.suffix)
        check(asset.read_bytes() == source.read_bytes(), asset)
    print(root, "passed route, metadata, image and research checks")


if __name__ == "__main__":
    with ZipFile("research/life/release/methods.zip") as archive:
        for name in archive.namelist():
            check(archive.read(name) == Path(name).read_bytes(), name)
        print(len(archive.namelist()), "archive entries match source")
    for directory in sys.argv[1:] or ["dist"]:
        verify(Path(directory))
