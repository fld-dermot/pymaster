#!/usr/bin/env python3
"""抓取 Python 官方中文文档教程章节，清洗正文并按 h2 拆分为小节。"""
import json, re, os, time, urllib.request
from bs4 import BeautifulSoup, NavigableString, Tag

BASE = "https://docs.python.org/zh-cn/3/tutorial/"
PAGES = [
    ("intro", "introduction.html"),
    ("controlflow", "controlflow.html"),
    ("datastructures", "datastructures.html"),
    ("modules", "modules.html"),
    ("io", "inputoutput.html"),
    ("errors", "errors.html"),
    ("classes", "classes.html"),
    ("stdlib", "stdlib.html"),
    ("stdlib2", "stdlib2.html"),
]
HERE = os.path.dirname(os.path.abspath(__file__))
RAW = os.path.join(HERE, "raw")
os.makedirs(RAW, exist_ok=True)


def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (learning-app-builder)"})
    with urllib.request.urlopen(req, timeout=40) as r:
        return r.read().decode("utf-8")


def clean_attr_links(soup, page_url):
    for a in soup.find_all("a", class_="headerlink"):
        a.decompose()
    for img in soup.find_all("img"):
        src = img.get("src", "")
        if src and not src.startswith("http"):
            img["src"] = urllib.parse.urljoin(page_url, src)
    for a in soup.find_all("a", href=True):
        href = a["href"]
        if href.startswith("#") or href.startswith("javascript:"):
            continue
        if not href.startswith("http"):
            a["href"] = urllib.parse.urljoin(page_url, href)


def clean_section(soup_div):
    # remove navigation-ish elements
    for sel in [".sphinxsidebar", ".related", ".headerlink", ".admonition-title + *"]:
        pass
    for tag in soup_div.select(".headerlink"):
        tag.decompose()
    for tag in soup_div.find_all(["script", "style"]):
        tag.decompose()
    # versionadded / versionchanged badges -> small span
    for tag in soup_div.select("span.versionmodified"):
        tag.name = "span"
        tag["class"] = ["version-note"]
    # code blocks: normalize
    for pre in soup_div.find_all("pre"):
        code = pre.find("code")
        text = pre.get_text()
        pre.clear()
        c = soup_div.new_tag("code")
        lang = "python"
        parent_classes = " ".join(pre.get("class", [])) + " " + " ".join((pre.parent.get("class", []) if pre.parent else []))
        if "output" in parent_classes or "screen" in parent_classes:
            lang = "text"
        c["class"] = [f"language-{lang}"]
        c.string = text
        pre.append(c)
    # tables: wrap for responsive scroll
    for table in soup_div.find_all("table"):
        table["class"] = table.get("class", []) + ["doc-table"]
    # images: responsive
    for img in soup_div.find_all("img"):
        img["loading"] = "lazy"
    return soup_div


def split_by_h2(body, page_title):
    """Sphinx 结构：body > section > (h1, 导语, section[h2]...)。按 h2 拆小节。"""
    out = []
    intro = []
    root = body.find("section")
    container = root if root is not None else body
    for child in container.find_all(recursive=False):
        if child.name == "h1":
            page_title = child.get_text().strip().rstrip("¶").strip()
            continue
        if child.name == "section":
            h2 = child.find(["h2", "h3"], recursive=False)
            if h2 is not None and h2.name == "h2":
                title = h2.get_text().strip().rstrip("¶").strip()
                h2.extract()
                out.append((child.get("id", ""), title, child))
                continue
        intro.append(child.extract())
    return page_title, intro, out


def main():
    data = {"generated_at": time.strftime("%Y-%m-%d"), "source": "https://docs.python.org/zh-cn/3/tutorial/", "chapters": []}
    for cid, page in PAGES:
        url = BASE + page
        html = fetch(url)
        open(os.path.join(RAW, page), "w", encoding="utf-8").write(html)
        soup = BeautifulSoup(html, "html.parser")
        body = soup.select_one("div.body[role=main]") or soup.select_one("div.body")
        # get title from h1 before cleaning
        h1 = body.find("h1")
        page_title = h1.get_text().strip().rstrip("¶").strip() if h1 else cid
        clean_attr_links(body, url)
        body = clean_section(body)
        page_title2, intro, sections = split_by_h2(body, page_title)
        secs = []
        for sid, title, sec in sections:
            html_str = "".join(str(x) for x in sec.contents).strip()
            txt_len = len(sec.get_text(strip=True))
            code_blocks = len(sec.find_all("pre"))
            secs.append({"id": f"{cid}:{sid}", "anchor": sid, "title": title, "html": html_str,
                         "text_len": txt_len, "code_blocks": code_blocks})
        intro_html = "".join(str(x) for x in intro).strip()
        data["chapters"].append({
            "id": cid, "title": page_title2, "url": url,
            "intro_html": intro_html,
            "sections": secs,
        })
        print(cid, page_title2, "sections:", len(secs), [f"{s['title']}({s['text_len']},{s['code_blocks']})" for s in secs])
    with open(os.path.join(HERE, "..", "data", "curriculum_raw.json"), "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=1)
    print("total sections", sum(len(c["sections"]) for c in data["chapters"]))


if __name__ == "__main__":
    import urllib.parse
    main()
