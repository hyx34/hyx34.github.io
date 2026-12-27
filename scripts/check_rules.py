"""Read public organiser notices. Never modify the site or download rule documents to disk."""
import argparse
from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
from html.parser import HTMLParser
import json
import os
from pathlib import Path
import re
import sys
from urllib.parse import urljoin, urlsplit
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
SITE = "https://robocon.org.cn"
FEEDS = [
    "/h-col-104.html", "/sys-nr/?g=3", "/sys-nr/?g=3&m3page=2",
    "/sys-nr/?g=1", "/sys-nr/?m3page=3",
]
HOSTS = {"robocon.org.cn", "www.robocon.org.cn"}
ALBUM = "https://m.alltuu.com/album/73a32108739142c368e1fa39230fa9c4"
# Topic and edition, never the publication year (September is usually the next season).
SEASONS = {2027: ("女娲补天", "二十六"), 2026: ("武林探秘", "二十五")}
EXPECTED = {2027: (4,), 2026: (6,)}
APPROVED = {2027: 142}
FILE = "https://download.s21i.faiusr.com/30049936/0/1/"
V4 = FILE + "ABUIABA9GAAg4uuc2QYorIuL5QQ.pdf"
DIGEST = "71100b8f1ecfca9637c5eac65405ede236e296569f75af03004a546f08ba6247"


def classify(title):
    text = re.sub(r"\s+", "", title)
    if not re.search(r"竞技赛(?:主题与)?规则", text):
        return None
    if re.search("技能|专项|足式|图册|排球|挑战赛|训练赛|征求意见|草案|草稿|解读|答疑|测试赛", text):
        return None
    for year, (topic, number) in SEASONS.items():
        if topic not in text:
            continue
        edition = re.search(r"第([0-9一二三四五六七八九十]+)届", text)
        if edition and edition[1] not in [number, str(year-2001)]:
            return None
        version = re.search(r"规则(?:版本)?[VvＶｖ]\.?(\d+(?:\.\d+)*)", text)
        return year, tuple(map(int, version[1].split("."))) if version else ()
    return None


class Index(HTMLParser):
    def __init__(self):
        super().__init__()
        self.entries = {}
        self.albums = set()
        self.href = None
        self.text = []
        self.pdf = set()

    def record(self, address, title, attachments=()):
        url = urlsplit(urljoin(SITE, address))
        if url.scheme != "https":
            return
        if url.netloc == "m.alltuu.com" and "图片直播" in title and re.fullmatch(r"/album/[a-zA-Z0-9]+(?:/\d+)?/?", url.path):
            self.albums.add("https://m.alltuu.com/album/" + url.path.split("/")[2])
        if url.netloc == "download.s21i.faiusr.com" and re.fullmatch(r"/30049936/0/1/[\w-]+\.pdf", url.path):
            self.pdf.add("https://" + url.netloc + url.path)
        if url.netloc not in HOSTS:
            return
        article = re.fullmatch(r"/sys-nd/(\d+)\.html", url.path)
        item = classify(title)
        if not article or not item:
            return
        entry = (*item, int(article[1]))
        self.entries.setdefault(entry, set()).update(
            FILE + code + ".pdf" for code in attachments
            if isinstance(code, str) and re.fullmatch(r"ABUIABA9[\w-]{4,72}", code)
        )

    def handle_starttag(self, tag, attrs):
        if tag == "a":
            info = dict(attrs)
            self.href = info.get("href") or ""
            self.text = [info.get("title") or ""]

    def handle_data(self, data):
        if self.href is not None:
            self.text.append(data)

    def handle_endtag(self, tag):
        if tag == "a" and self.href:
            self.record(self.href, "".join(self.text))
        if tag == "a":
            self.href = None

    def parse(self, html):
        self.feed(html)
        self.close()
        # The organiser's catalogue may also include its public article metadata.
        for m in re.finditer(r'\{"aid":30049936,"id":\d+,"title":', html):
            try:
                meta = json.JSONDecoder().raw_decode(html[m.start():])[0]
                files = meta.get("attachIds") or []
                if isinstance(files, str):
                    files = json.loads(files)
                self.record("/sys-nd/%s.html" % meta["id"], meta["title"], files or [])
                if isinstance(meta.get("link"), str):
                    self.record(meta["link"], meta["title"])
            except (KeyError, TypeError, ValueError):
                continue
        return self


def fetch(url, pdf=False):
    headers = {"User-Agent":"PathFinder-Wiki/1.0 (+https://hyx34.github.io/)", "Accept-Language":"zh-CN"}
    with urlopen(Request(url, headers=headers), timeout=14) as response:
        final = urlsplit(response.url)
        if final.scheme != "https" or final.netloc not in ({"download.s21i.faiusr.com"} if pdf else HOSTS):
            raise ValueError("unexpected redirect")
        limit = 32_000_000 if pdf else 3_000_000
        data = response.read(limit + 1)
        if len(data) > limit:
            raise ValueError("response too large")
        if pdf:
            if not data.startswith(b"%PDF-") or b"%%EOF" not in data[-1024:]:
                raise ValueError("invalid document")
            return sha256(data).hexdigest()
        return data.decode("utf-8", "replace")


def page(path):
    for host in [SITE, "https://www.robocon.org.cn"]:
        try:
            index = Index().parse(fetch(host + path))
            if index.entries or index.albums or index.pdf:
                return index
        except (OSError, ValueError):
            continue
    return Index()


def verdict(entries):
    current = max(EXPECTED)
    found = {number for year, number, _ in entries if year == current}
    if not found or max(found) < EXPECTED[current]:
        return "incomplete"
    if any(not v or v > EXPECTED[y] or (y in APPROVED and v == EXPECTED[y] and i != APPROVED[y])
           for y,v,i in entries):
        return "review"
    return "current"


def main():
    cli = argparse.ArgumentParser(description="核对 ROBOCON 国内主赛规则，输出待审结果，不写入网站。")
    cli.add_argument("--html", type=Path, nargs="+", help="用已保存的组委会公告列表离线检查")
    args = cli.parse_args()
    private = not os.environ.get("GITHUB_ACTIONS")
    entries, albums = {}, set()
    if args.html:
        pages = [Index().parse(p.read_text(encoding="utf-8-sig")) for p in args.html]
    else:
        with ThreadPoolExecutor(3) as pool:
            pages = list(pool.map(page, FEEDS))
    for result in pages:
        for key, values in result.entries.items():
            entries.setdefault(key,set()).update(values)
        albums.update(result.albums)
    state = verdict(entries)
    for year in sorted(EXPECTED,reverse=True):
        matches = sorted((v,i) for y,v,i in entries if y==year)
        for version, article in matches:
            if version < EXPECTED[year] and version:
                continue
            if private or version == EXPECTED[year]:
                print(year, "V"+".".join(map(str,version)) if version else "版本待核",
                      SITE+"/sys-nd/%s.html" % article)
                if year == 2026 and version==(6,):
                    for url in sorted(entries[(year,version,article)]):
                        print("2026 V6 PDF",url)
    if albums - {ALBUM}:
        state = "review" if state == "current" else state
        if private:
            print("新增相册待核", *sorted(albums-{ALBUM}))
    if not args.html:
        try:
            digest = fetch(V4, True)
            if digest != DIGEST:
                print("已收录 PDF 内容有变化，保留原记录并复核。")
                state = "review" if state == "current" else state
            else:
                print("已收录 2027 V4 PDF 与核验时相同。")
        except (OSError, ValueError):
            print("已收录附件未能读取。")
            state = "incomplete"
        if not pages[0].entries and not pages[1].entries:
            state = "incomplete"
        if not any(p.albums for p in pages):
            print("本次未在公告中识别到图片直播入口，请单独复核。")
    print({"current":"已读列表中未发现高于收录版本的规则。",
           "incomplete":"未能完整核验，不能判定已是最新。保留原版。",
           "review":"发现变化，需核对原文并经站主审核。旧版未改动。"}[state])
    print("官网", SITE + "/sys-nr/?g=3")
    return {"current":0, "review":2, "incomplete":3}[state]


if __name__ == "__main__":
    sys.exit(main())
