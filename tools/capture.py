# /// script
# requires-python = ">=3.10"
# dependencies = ["playwright", "pillow"]
# ///
"""Records the pictures and GIFs of the README from the 3D page. Needs Google Chrome and ffmpeg.

    uv run tools/capture.py                 # everything
    uv run tools/capture.py spin steps      # only these
"""
import asyncio
import functools
import http.server
import io
import subprocess
import sys
import tempfile
import threading
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
MEDIA = ROOT / "media"
FULL = ".zoom,.head,.tabs,.pane,.band{display:none!important}#stage{position:fixed!important;inset:0;height:auto!important;margin:0!important;z-index:9;background:var(--stage)}"
TITLE = "html,body{background:var(--stage)!important}#stage{inset:0 0 13vh!important}.hero{background:var(--stage)}#say{position:fixed!important;z-index:10;left:0;right:0;top:86vh;margin:0!important;max-width:none;font-size:0!important;text-align:center}#say b{font-size:30px!important;line-height:1.2}"
ease = lambda x: x * x * (3 - 2 * x)


def serve():
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *_):
            pass

    s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(ROOT / "page")))
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return f"http://127.0.0.1:{s.server_address[1]}/"


async def open_page(browser, url, css, w=800, h=500, scale=1):
    page = await browser.new_page(viewport={"width": w, "height": h}, color_scheme="light", device_scale_factor=scale)
    await page.goto(url)
    await page.wait_for_function("window.__page || window.__error")
    assert not await page.evaluate("window.__error || null")
    await page.add_style_tag(content=css)
    await page.evaluate("document.fonts.ready")
    await page.wait_for_timeout(500)
    return page


async def gif(page, name, frames, fps, colors=96):
    """frames: JavaScript, one piece per frame"""
    with tempfile.TemporaryDirectory() as t:
        for i, js in enumerate(frames):
            await page.evaluate(js)
            await page.evaluate("new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))")
            await page.screenshot(path=f"{t}/{i:04d}.png")
        out = MEDIA / f"{name}.gif"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", str(fps), "-i", f"{t}/%04d.png", "-vf", f"split[a][b];[a]palettegen=max_colors={colors}:stats_mode=full[p];[b][p]paletteuse=dither=none:diff_mode=rectangle", "-loop", "0", str(out)], check=True)
    print(f"{out.name}: {len(frames)} frames, {out.stat().st_size / 1e6:.2f} MB", flush=True)


async def picture(target, name, colors=256, **kw):
    im = Image.open(io.BytesIO(await target.screenshot(**kw))).convert("RGB")
    im.quantize(colors, dither=Image.Dither.NONE).save(MEDIA / f"{name}.png", optimize=True)
    print(f"{name}.png: {im.size}, {(MEDIA / f'{name}.png').stat().st_size / 1e6:.2f} MB", flush=True)


async def spin(b, url):
    """the finished case, once around"""
    page = await open_page(b, url, FULL, 800, 520)
    await page.evaluate("__page.mode('use')")
    n = 80
    await gif(page, "spin", [f"__page.look([{-111 + 360 * i / n}, {40 + 8 * __import__('math').cos(6.28318 * i / n)}, 1.02], [0, 8, 9])" for i in range(n)], 16)


async def inside(b, url):
    """lids off, look in, then the case cut open"""
    page = await open_page(b, url, FULL, 800, 520)
    await page.evaluate("__page.mode('use')")
    A, B, C = [-111, 52, 1.05, -1, 14, 8], [-104, 56, 1.35, 0, 4, 10], [-97, 14, 1.42, -3, 0, 10]
    f = []

    def move(p, q, n, state):
        for i in range(n):
            k = ease((i + 1) / n)
            v = [x + (y - x) * k for x, y in zip(p, q)]
            f.append(f"__page.set({state}); __page.look({v[:3]}, {v[3:]})")

    off, whole, cut = "{open:true,cut:false}", "{open:false,cut:false}", "{open:false,cut:true}"
    move(A, A, 12, whole), move(A, B, 18, off), move(B, B, 22, off), move(B, A, 14, off), move(A, C, 20, cut), move(C, C, 30, cut), move(C, A, 16, cut)
    await gif(page, "inside", f, 14)


async def apart(b, url):
    """all parts, pulled apart and put together again"""
    page = await open_page(b, url, FULL, 1000, 640)
    await page.evaluate("__page.mode('parts')")
    ks = [0] * 8 + [ease(i / 30) for i in range(31)] + [1] * 34 + [ease(1 - i / 24) for i in range(1, 25)]
    await gif(page, "parts", [f"__page.apart({k})" for k in ks], 14)


async def steps(b, url):
    """the ten assembly steps: one GIF and one picture for each step"""
    page = await open_page(b, url, FULL + TITLE, 800, 560)
    await page.evaluate("__page.mode('steps'); __page.hold(true)")
    n, f = await page.evaluate("__page.steps"), []
    for s in range(n):
        for i in range(1, 17):
            f.append(f"__page.seek({s + i / 16}, false); __page.glide({max(0, s - 1)}, {s}, {ease(min(1, i / 9))})")
        f += [f[-1]] * 9
    await gif(page, "assembly", f + [f[-1]] * 10, 12, 80)
    page = await open_page(b, url, FULL, 640, 480, 2)
    await page.evaluate("__page.mode('steps')")
    for s in range(n):
        await page.evaluate(f"__page.seek({s + 1}); __page.draw()")
        await picture(page, f"step{s + 1:02d}", 128)


async def drawings(b, url):
    """the cuts, the fit check and the battery socket, as the page draws them"""
    page = await open_page(b, url, ".cuts,.fit{padding:44px}", 1280, 900, 2)
    for sel, name in ((".cuts", "cuts"), (".fit", "fit"), ("#socket", "socket")):
        el = page.locator(sel)
        await el.scroll_into_view_if_needed()
        await picture(el, name, 128)


async def main():
    from playwright.async_api import async_playwright

    MEDIA.mkdir(exist_ok=True)
    url, all_ = serve(), {"spin": spin, "inside": inside, "parts": apart, "steps": steps, "drawings": drawings}
    async with async_playwright() as p:
        b = await p.chromium.launch(channel="chrome", args=["--use-angle=metal"] if sys.platform == "darwin" else [])
        for name in sys.argv[1:] or all_:
            await all_[name](b, url)
        await b.close()


asyncio.run(main())
