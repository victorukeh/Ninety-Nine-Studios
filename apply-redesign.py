#!/usr/bin/env python3
"""Apply the Victor Ukeh homepage redesign starter to a local repository checkout."""
from pathlib import Path

root = Path(__file__).resolve().parent
index = root / "index.html"
css_source = root / "redesign.css"

if not index.exists():
    raise SystemExit("Run this script from a folder containing your website's index.html.")
if not css_source.exists():
    raise SystemExit("redesign.css must be beside this script.")

html = index.read_text(encoding="utf-8")
link = '<link rel="stylesheet" href="redesign.css" />'
if link not in html:
    anchor = '<link rel="stylesheet" href="graphics.css" />'
    if anchor not in html:
        raise SystemExit("Could not find the expected graphics.css stylesheet link.")
    html = html.replace(anchor, anchor + "\n    " + link, 1)

old = '<section class="plate" id="walkthrough" hidden>'
new = '<section class="plate" id="walkthrough">'
if old in html:
    html = html.replace(old, new, 1)

index.write_text(html, encoding="utf-8")
print("Updated index.html and enabled the existing walkthrough section.")
print("redesign.css is already in place. Review the homepage locally before publishing.")
