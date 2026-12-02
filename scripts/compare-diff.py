"""Leest .tmp-compare/shots.json en geeft per demo het % verschillende pixels.

    python3 scripts/compare-diff.py [map] [--side]   (--side: maakt <demo>-diff.png naast elkaar)
"""
import json
import sys
from pathlib import Path

from PIL import Image, ImageChops

map_ = Path(next((a for a in sys.argv[1:] if not a.startswith("--")), ".tmp-compare"))
shots = json.loads((map_ / "shots.json").read_text())
uit = []
for s in shots:
    a = Image.open(s["a"]).convert("RGB")
    b = Image.open(s["b"]).convert("RGB")
    w, h = max(a.width, b.width), max(a.height, b.height)
    A = Image.new("RGB", (w, h), "white"); A.paste(a, (0, 0))
    B = Image.new("RGB", (w, h), "white"); B.paste(b, (0, 0))
    diff = ImageChops.difference(A, B).convert("L").point(lambda v: 255 if v > 24 else 0)
    n = sum(diff.histogram()[255:])
    pct = 100 * n / (w * h)
    uit.append((pct, s["k"], a.height, b.height))
    if "--side" in sys.argv and pct > 0.3:
        z = Image.new("RGB", (w * 2 + 10, h), "red")
        z.paste(A, (0, 0)); z.paste(B, (w + 10, 0))
        z.save(map_ / f"{s['k']}-diff.png")
uit.sort(reverse=True)
for pct, k, ha, hb in uit:
    print(f"{pct:6.2f}%  {k}  (hoogte {ha} vs {hb})")
