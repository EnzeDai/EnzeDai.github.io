#!/usr/bin/env python3
"""Check a generated bilingual site offline. Usage: python3 check.py [dist]"""

import argparse
import re
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit


def css_urls(css):
    """Extract quoted or unquoted url() values and quoted @import paths."""
    css = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
    pattern = r"""url\(\s*(?:"([^"]*)"|'([^']*)'|([^)]*?))\s*\)|@import\s+["']([^"']+)["']"""
    for match in re.finditer(pattern, css, re.I):
        yield next(value for value in match.groups() if value is not None)


class Page(HTMLParser):
    def __init__(self, html):
        super().__init__()
        self.ids = set()
        self.urls = []
        self.errors = []
        self.titles = []
        self.in_style = self.in_title = False
        self.svg_depth = 0
        self.feed(html)
        self.close()
        if len(self.titles) != 1 or not self.titles[0].strip():
            self.errors.append("expected exactly one nonempty <title>")

    def handle_starttag(self, tag, attrs):
        fields = dict(attrs)
        if "id" in fields:
            key = fields["id"]
            if key in self.ids:
                self.errors.append(f"duplicate id {key!r}")
            self.ids.add(key)
        if tag == "img" and "alt" not in fields:
            self.errors.append(f"missing alt on image {fields.get('src', '')!r}")
        if tag == "svg":
            self.svg_depth += 1
        if tag == "title" and not self.svg_depth:
            self.titles.append("")
            self.in_title = True
        if tag == "style":
            self.in_style = True
        for key in ("href", "src", "poster", "xlink:href"):
            if fields.get(key) is not None:
                self.urls.append(fields[key])
        if fields.get("style"):
            self.urls.extend(css_urls(fields["style"]))

    def handle_endtag(self, tag):
        if tag == "svg":
            self.svg_depth -= 1
        if tag == "title":
            self.in_title = False
        if tag == "style":
            self.in_style = False

    def handle_data(self, text):
        if self.in_title:
            self.titles[-1] += text
        if self.in_style:
            self.urls.extend(css_urls(text))


def check_url(root, source, url, pages):
    try:
        parts = urlsplit(url.strip())
    except ValueError:
        return f"invalid URL {url!r}"
    if parts.scheme or parts.netloc:
        return
    path = unquote(parts.path)
    if not path:
        target = source
    elif path.startswith("/"):
        target = root / path.lstrip("/")
    else:
        target = source.parent / path
    target = target.resolve()
    if not target.is_relative_to(root):
        return f"link outside site {url!r}"
    if target.is_dir():
        target = target / "index.html"
    if not target.is_file():
        return f"missing target {url!r}"
    fragment = unquote(parts.fragment).split(":~:text=", 1)[0]
    if fragment and target in pages and fragment not in pages[target].ids:
        return f"missing fragment in {url!r}"


def check(root):
    pages, links, titles = {}, {}, {}
    errors = []
    if not (root / "index.html").is_file():
        errors.append("missing index.html at site root")
    for path in sorted(root.rglob("*")):
        rel = path.relative_to(root)
        if rel.parts[0] == "_source" or any(part.startswith(".") for part in rel.parts[:-1]):
            continue
        if path.is_symlink() or not path.is_file():
            continue
        if path.stat().st_size == 0 and path.name != ".nojekyll":
            errors.append(f"{rel}: empty file")
        if path.suffix == ".css":
            links[path] = list(css_urls(path.read_text(encoding="utf-8")))
        if path.suffix != ".html":
            continue
        page = Page(path.read_text(encoding="utf-8"))
        pages[path] = page
        links[path] = page.urls
        errors.extend(f"{rel}: {message}" for message in page.errors)
        if page.titles:
            title = " ".join(page.titles[0].split())
            if title in titles:
                errors.append(f"{rel}: same title as {titles[title]} ({title!r})")
            titles[title] = rel

    for path in pages:
        rel = path.relative_to(root)
        peer = rel.relative_to("zh") if rel.parts[0] == "zh" else Path("zh") / rel
        if path.name != "404.html" and root / peer not in pages:
            errors.append(f"{rel}: missing translation {peer}")
    for source, urls in links.items():
        for url in sorted(set(urls)):
            problem = check_url(root, source, url, pages)
            if problem:
                errors.append(f"{source.relative_to(root)}: {problem}")
    for error in errors:
        print(error)
    print(f"Checked {len(pages)} pages, {sum(map(len, links.values()))} references, "
          f"{len(errors)} errors.")
    return int(bool(errors))


if __name__ == "__main__":
    home = Path(__file__).resolve().parent
    default = home.parent if home.name == "_source" else home / "dist"
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("root", nargs="?", type=Path, default=default)
    raise SystemExit(check(parser.parse_args().root.resolve()))
