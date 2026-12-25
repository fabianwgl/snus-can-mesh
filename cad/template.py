# /// script
# requires-python = ">=3.10"
# dependencies = ["playwright", "pillow"]
# ///
"""Cutting template in true size: page/template.png, A5 landscape at 300 dpi, drawn from page/dims.js.

    uv run cad/template.py        # needs Google Chrome
"""
import asyncio
import json
import math
from io import BytesIO
from pathlib import Path

HERE = Path(__file__).resolve().parent
text = (HERE.parent / "page" / "dims.js").read_text()
D = json.loads(text[text.index("const D = ") + 10 : text.rindex(";")])
C, W = D["can"], D["window"]
f = lambda v: f"{v:.3f}".rstrip("0").rstrip(".")


def box(x, y, w, h, c="cut", r=0.0):
    return f'<rect class="{c}" x="{f(x)}" y="{f(y)}" width="{f(w)}" height="{f(h)}" rx="{r}"/>'


def ring(x, y, r, c="cut"):
    return f'<circle class="{c}" cx="{f(x)}" cy="{f(y)}" r="{f(r)}"/>'


def line(x1, y1, x2, y2, c="thin"):
    return f'<path class="{c}" d="M{f(x1)} {f(y1)}L{f(x2)} {f(y2)}"/>'


def word(s, x, y, a="middle", c=""):
    return f'<text x="{f(x)}" y="{f(y)}" text-anchor="{a}" class="{c}">{s}</text>'


def gap(x, y, r):
    """27 mm that leave the thin ring under a lid: a dotted arc with a short line at each end"""
    h = D["trim"]["w"] / 2
    a = math.sqrt(r * r - h * h)
    return [f'<path class="below" d="M{f(x - a)} {f(y - h)}A{r} {r} 0 0 0 {f(x - a)} {f(y + h)}"/>', line(x - a - 1.6, y - h, x - a + 1.6, y - h, "cut"), line(x - a - 1.6, y + h, x - a + 1.6, y + h, "cut")]


def small_lid(x, y):
    g = [ring(x, y, C["topR"], "edge"), line(x - 34, y, x - 29.6, y), line(x + 29.6, y, x + 34, y), line(x, y - 34, x, y - 29.6), line(x, y + 29.6, x, y + 34), box(x + W["x"] - W["l"] / 2, y - W["y"] - W["w"] / 2, W["l"], W["w"], "cut hole", 1), line(x - 2.5, y, x + 2.5, y), line(x, y - 2.5, x, y + 2.5)]
    g += [*gap(x, y, 28.5), word("Small lid", x, y + 14.5, c="b"), word("window 26 × 15 mm", x, y + 18.8), word("dotted: take 27 mm out of the", x, y + 23.3), word("thin ring underneath", x, y + 27.3), word("← USB", x - 26.6, y + 1.1, "start", "b")]
    return g


def main_lid(x, y):
    return [ring(x, y, C["RO"], "edge"), ring(x, y, C["trayRI"]), *gap(x, y, 29.6), line(x - 2.5, y, x + 2.5, y), line(x, y - 2.5, x, y + 2.5), word("Main lid", x, y - 9, c="b"), word("cut out the middle, Ø 58 mm", x, y - 4.6), word("dotted: from below, take 27 mm", x + 1, y + 7), word("out of the thin ring; the flat", x + 1, y + 11), word("top and the wall stay", x + 1, y + 15), word("← USB", x - 27, y + 1.1, "start", "b")]


def wall(x, base):
    q, n, h = math.pi * C["RO"] / 2, D["notch"], D["hole"]
    xh, fl, H = x + 13, C["floor"], C["H"]
    xn, seam = xh + q, H - C["skirt"]
    hy = base - h["z"] - fl
    return [box(x, base - H, 90, H, "edge"), line(x, base - seam, x + 90, base - seam, "edge"), ring(xh, hy, h["d"] / 2), line(xh - 5, hy, xh + 5, hy), line(xh, hy - 5, xh, hy + 5), box(xn - n["w"] / 2, base - n["z1"] - fl, n["w"], n["z1"] - n["z0"]),
            word("Side wall", x + 40.5, base - 11.6, c="b"), word("wrap round the closed can,", x + 40.5, base - 7.6), word("lower edge on the table", x + 40.5, base - 3.9), word("lid", x + 88.6, base - H + 3.8, "end"), word("USB notch", xn, base - 4.6), word("antenna", xh, base - 1.2)]


def piece(x, y, w, h, name, note):
    return [box(x, y, w, h, "cut", 0.8), word(name, x + w / 2, y + h / 2 - 0.4, c="b"), word(note, x + w / 2, y + h / 2 + 3.7)]


def sheet():
    s, p, a, t, b = D["shield"], D["pane"], D["pad"], D["tape"], D["block"]
    g = [word("Snus can case for the Heltec V3: cutting template, true size", 8, 9.5, "start", "h")]
    g += small_lid(48, 50) + main_lid(118.5, 50) + wall(8, 122.5)
    x = 163
    g += piece(x, 15, s["l"], s["w"], "Clear sheet", "over the battery") + piece(x, 43, p["l"], p["w"], "Clear pane", "under the window") + piece(x, 68, a["l"], a["w"], "Foam pad", "soft, 2 mm")
    g += piece(110, 98.5, t["w"], t["l"], "Tape", "1 mm") + piece(125, 98.5, t["w"], t["l"], "Tape", "1 mm") + piece(140, 98.5, 12, 13, "Cork", "12 deep")
    q = D["stop"]
    g += [box(159, 98.5, q["l"], q["w"], "cut", 0.4), box(164.5, 98.5, q["l"], q["w"], "cut", 0.4), word("Stop strips", 170, 103.5, "start", "b"), word("1 mm tape, paper left on", 170, 107.6, "start")]
    g += [f'<path class="scale" d="M8 134v4M58 134v4M8 136h50' + "".join(f"M{8 + i} {135 if i % 5 else 134.4}v{1 if i % 5 else 1.6}" for i in range(50)) + '"/>', word("This line must measure 50 mm. Print at 100 %, not “fit to page”.", 62, 137.1, "start"), word("Solid line: cut here. Dotted line: cut from below. Dashed line: edge of the part, to line it up. For a can 22 mm high and a battery 8 mm thick.", 8, 143.4, "start")]
    return "".join(g)


HTML = f"""<!DOCTYPE html><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100..125,400..900&display=block">
<style>*{{margin:0}}body{{background:#fff}}svg{{display:block;width:210mm;height:148mm;font:2.85px Archivo,Arial,sans-serif;background:#fff}}
.cut{{fill:none;stroke:#000;stroke-width:.28}}.below{{fill:none;stroke:#000;stroke-width:.5;stroke-dasharray:.05 1.1;stroke-linecap:round}}.hole{{fill:#fff}}.edge{{fill:none;stroke:#555;stroke-width:.2;stroke-dasharray:1.4 1}}.thin{{stroke:#777;stroke-width:.14}}.scale{{stroke:#000;stroke-width:.2;fill:none}}.b{{font-weight:750;font-size:3.2px}}.h{{font-weight:800;font-size:4.6px;font-stretch:112%}}</style>
<svg viewBox="0 0 210 148">{sheet()}</svg>"""


async def main():
    from PIL import Image
    from playwright.async_api import async_playwright

    async with async_playwright() as p:
        b = await p.chromium.launch(channel="chrome")
        page = await b.new_page(viewport={"width": 794, "height": 560}, device_scale_factor=4)
        await page.set_content(HTML)
        await page.evaluate("document.fonts.ready")
        await page.wait_for_timeout(400)
        shot = await page.locator("svg").screenshot()
        await b.close()
    im = Image.open(BytesIO(shot)).convert("L").resize((2480, 1748), Image.LANCZOS)
    # check: the 50 mm line, measured in the finished picture
    row = [x for x in range(round(60 / 25.4 * 300)) if im.getpixel((x, round(136 * 1748 / 148))) < 110]
    long = (row[-1] - row[0]) / 300 * 25.4 if row else 0
    print(f"50 mm line in the picture: {long:.2f} mm")
    out = HERE.parent / "page" / "template.png"
    im.quantize(16).save(out, dpi=(300, 300), optimize=True)
    print(out.name, im.size, out.stat().st_size, "bytes")


asyncio.run(main())
