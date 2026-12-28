"""Read public organiser notices. Never modify the site or download rule documents to disk."""
import argparse
from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
from html.parser import HTMLParser
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile
import unicodedata
from urllib.parse import urljoin, urlsplit
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
SITE = "https://robocon.org.cn"
CURRENT_FEEDS = ["/h-col-104.html", "/sys-nr/?g=3", "/"]
FEEDS = CURRENT_FEEDS + [
    "/sys-nr/?g=3&m3page=2",
    "/sys-nr/?g=1", "/sys-nr/?m3page=3",
]
HOSTS = {"robocon.org.cn", "www.robocon.org.cn"}
ALBUM = "https://m.alltuu.com/album/73a32108739142c368e1fa39230fa9c4"
# Topic and edition, never the publication year (September is usually the next season).
SEASONS = {2027: ("女娲补天", "二十六"), 2026: ("武林探秘", "二十五")}
EXPECTED = {2027: (4,), 2026: (6,)}
APPROVED = {2027: 142, 2026: 86}
FILE = "https://download.s21i.faiusr.com/30049936/0/1/"
V4 = FILE + "ABUIABA9GAAg4uuc2QYorIuL5QQ.pdf"
PREVIEW = V4.replace("download.s21i.faiusr.com/30049936/0/", "30049936.s21i.faiusr.com/61/")
DIGEST = "71100b8f1ecfca9637c5eac65405ede236e296569f75af03004a546f08ba6247"


def classify(title):
    title = unicodedata.normalize("NFKC", title)
    # The news feed places the publication date directly after the version.
    text = re.sub(r"\s+", "", re.sub(r"20\d\d[-./年]\d{1,2}[-./月]\d{1,2}", "日期", title))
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
        version = re.search(r"规则(?:版本)?[:(【（]?[Vv]\.?(\d+(?:\.\d+)*)", text)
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
        self.lines = []
        self.ignore = False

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
        if tag in ("script", "style"):
            self.ignore = True
        if tag == "a":
            info = dict(attrs)
            self.href = info.get("href") or ""
            self.text = [info.get("title") or ""]

    def handle_data(self, data):
        if self.href is not None:
            self.text.append(data)
        elif not self.ignore:
            self.lines.extend(data.splitlines())

    def handle_endtag(self, tag):
        if tag in ("script", "style"):
            self.ignore = False
        if tag == "a" and self.href:
            self.record(self.href, "".join(self.text))
        if tag == "a":
            self.href = None

    def parse_lines(self, lines):
        # A copied bulletin can have a title and date but no clickable article ID.
        # Never invent an article URL. A bare title cannot validate the attachment.
        for line in lines:
            if not 5 <= len(line) <= 500:
                continue
            item = classify(line)
            if item and not any(k[:2] == item for k in self.entries):
                self.entries[(*item, 0)] = set()
        return self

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
        return self.parse_lines(self.lines)


def fetch(url, pdf=False):
    headers = {"User-Agent":"PathFinder-Wiki/1.0 (+https://hyx34.github.io/)", "Accept-Language":"zh-CN"}
    with urlopen(Request(url, headers=headers), timeout=14) as response:
        final = urlsplit(response.url)
        if final.scheme != "https" or final.netloc not in ({"download.s21i.faiusr.com", "30049936.s21i.faiusr.com"} if pdf else HOSTS):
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
            content = fetch(host + path)
            index = Index().parse(content)
            if index.entries or index.albums:
                return index
            reason = "无可识别公告，页面长度 %d" % len(content)
            if "正在查询中" in content or "站点当前访问人数过多" in content:
                reason = "官网暂未返回列表"
        except (OSError, ValueError) as exc:
            reason = getattr(exc, "code", None) or type(getattr(exc, "reason", exc)).__name__
    print("官网列表未读取", path, reason)
    return Index()


def browser_index():
    """In CI only, retry the two public landing pages in a clean, sandboxed browser."""
    chrome = shutil.which("google-chrome") or shutil.which("chromium")
    if not chrome:
        print("官网动态页未检查，缺少浏览器。")
        return Index()
    for url in [SITE + "/", "https://www.robocon.org.cn/sys-nr/?g=3"]:
        with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as profile:
            cmd = [chrome, "--headless", "--disable-gpu", "--no-first-run",
                   "--user-data-dir=" + profile, "--lang=zh-CN", "--virtual-time-budget=8000",
                   "--dump-dom", url]
            try:
                proc = subprocess.run(cmd, timeout=35, capture_output=True, check=True)
                html = proc.stdout.decode("utf-8", "replace")
            except (OSError, subprocess.SubprocessError) as exc:
                print("官网动态页未读取", type(exc).__name__)
                continue
            result = Index().parse(html)
            if any(y == max(SEASONS) for y, _, _ in result.entries):
                print("浏览器已识别官网当前赛季列表。")
                return result
            reason = next((s for s in ["站点当前访问人数过多", "正在查询中", "访问验证", "访问受限",
                                       "暂时无法访问", "ERR_CONNECTION", "ERR_CERT"] if s in html), "未识别到公告")
            print("官网动态页", url, reason, len(html))
    return Index()


def verdict(entries):
    current = max(EXPECTED)
    found = {number for year, number, _ in entries if year == current}
    if any(not v or v > EXPECTED[y] or (i and y in APPROVED and v == EXPECTED[y] and i != APPROVED[y])
           for y,v,i in entries):
        return "review"
    if not found or max(found) < EXPECTED[current]:
        return "incomplete"
    return "current"


def check_baseline():
    # Do not silently keep checking yesterday's reference after a new site release.
    rows = json.loads((ROOT / "web/library.json").read_text(encoding="utf-8"))
    rules = {r["id"]: r for r in rows if r["directory"] == "rules"}
    if max(int(k.split("-")[-1]) for k in rules) != max(SEASONS):
        raise ValueError("新增赛季后请同步更新核对基准")
    for year, version in EXPECTED.items():
        rule = rules[f"item-rc-{year}"]
        latest = rule["edition"]["versions"][-1]
        if SEASONS[year][0] not in rule["title"] or latest[0] != "V" + ".".join(map(str, version)):
            raise ValueError("站内版本与核对基准不符")
        if year == 2027 and (latest[3].get("download", "").split("?")[0] != V4 or
                             latest[3].get("preview") != PREVIEW):
            raise ValueError("请同步核对 2027 规则的下载地址、预览地址与附件摘要")
        page_url = urlsplit(latest[2])
        if (page_url.scheme != "https" or page_url.netloc not in HOSTS or
                page_url.path != f"/sys-nd/{APPROVED[year]}.html" or rule["shortcut"][1] != latest[2]):
            raise ValueError("请同步核对公告编号、原始页面与版本")
    return rules["item-rc-2027"]["edition"]["versions"][-1][3]["download"]


def main():
    cli = argparse.ArgumentParser(description="核对 ROBOCON 国内主赛规则，输出待审结果，不写入网站。")
    source = cli.add_mutually_exclusive_group()
    source.add_argument("--html", type=Path, nargs="+", help="用已保存的组委会公告列表离线检查")
    source.add_argument("--text", type=Path, nargs="+", help="离线检查公告文本，每条标题一行，UTF-8")
    args = cli.parse_args()
    download_url = check_baseline()
    private = not os.environ.get("GITHUB_ACTIONS")
    entries, albums = {}, set()
    if args.text:
        pages = [Index().parse_lines(p.read_text(encoding="utf-8-sig").splitlines()) for p in args.text]
    elif args.html:
        pages = [Index().parse(p.read_text(encoding="utf-8-sig")) for p in args.html]
    else:
        with ThreadPoolExecutor(3) as pool:
            pages = list(pool.map(page, FEEDS))
        # Do not assume an empty response, interstitial or a stale page means no update.
        if not private and not any(y == max(SEASONS) for p in pages[:len(CURRENT_FEEDS)] for y, _, _ in p.entries):
            pages.insert(0, browser_index())
    for result in pages:
        for key, values in result.entries.items():
            entries.setdefault(key,set()).update(values)
        albums.update(result.albums)
    state = verdict(entries)
    if args.html or args.text:
        print("仅核对输入快照中的版本，未在线检查公告与附件。")
    if any(V4 not in files and files for (y,v,_), files in entries.items()
           if y == 2027 and v == EXPECTED[2027]):
        print("同版本公告附件出现变化，请人工核验。")
        state = "review"
    for year in sorted(EXPECTED,reverse=True):
        matches = sorted((v,i) for y,v,i in entries if y==year)
        for version, article in matches:
            if version < EXPECTED[year] and version:
                continue
            if private or (version == EXPECTED[year] and APPROVED.get(year) == article):
                print(year, "V"+".".join(map(str,version)) if version else "版本待核",
                      SITE+"/sys-nd/%s.html" % article if article else "仅题名")
    if albums - {ALBUM}:
        state = "review"
        if private:
            print("新增相册待核", *sorted(albums-{ALBUM}))
    if not (args.html or args.text):
        for kind, link in (("下载", download_url), ("预览", PREVIEW)):
            try:
                digest = fetch(link, True)
            except (OSError, ValueError):
                print(f"2027 V4 的{kind}入口未能读取 PDF。")
                if state != "review":
                    state = "incomplete"
                continue
            if digest != DIGEST:
                print(f"2027 V4 的{kind}文件有变化，需复核。")
                state = "review"
            else:
                print(f"2027 V4 {kind}文件校验一致。")
        if not any(y == max(SEASONS) for p in pages[:len(CURRENT_FEEDS)] for y, _, _ in p.entries):
            print("官网最新列表未能核验。")
            if state != "review":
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
