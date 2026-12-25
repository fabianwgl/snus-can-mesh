# /// script
# requires-python = ">=3.10,<3.13"
# dependencies = ["cadquery==2.8.0"]
# ///
"""The Loop can and its cuts as CAD solids, written as meshes for the 3D page.

    uv run cad/can.py            # reads page/dims.js, writes page/can.js, prints the checks

Shapes come from five photos of the can. Plastic thickness is an estimate.
Frame: x right, y back, z up from the inside floor. USB port at -x, antenna hole at +y.
"""
import base64
import json
import math
import struct
from pathlib import Path

import cadquery as cq
from OCP.BRep import BRep_Tool
from OCP.BRepMesh import BRepMesh_IncrementalMesh
from OCP.TopAbs import TopAbs_REVERSED
from OCP.TopLoc import TopLoc_Location

HERE = Path(__file__).resolve().parent
text = (HERE.parent / "page" / "dims.js").read_text()
D = json.loads(text[text.index("const D = ") + 10 : text.rindex(";")])
C = D["can"]
LT = C["H"] - C["floor"]  # top of the lid
RIM = C["bodyH"] - C["floor"]  # rim of the body
SK = LT - C["skirt"]  # lower edge of the lid's skirt
UNDER = LT - C["cover"]  # underside of the small lid
TB = LT - C["tray"]  # underside of the middle layer
PB = LT - C["plugH"]  # lower edge of the small lid's ring
LEDGE = UNDER - C["ledge"]


def turn(points):
    """Solid of revolution from [(radius, z), ...]. A rounded edge repeats the point before it, so repeats are dropped."""
    points = [q for i, q in enumerate(points) if i == 0 or math.dist(q, points[i - 1]) > 1e-6]
    return cq.Workplane("XZ").polyline(points).close().revolve(360, (0, 0, 0), (0, 1, 0))


def arc(cx, cz, r, a0, a1, n=4):
    """Points of a rounded edge, angles in degrees."""
    return [(cx + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)), cz + r * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]


def box(x0, x1, y0, y1, z0, z1):
    return cq.Workplane("XY").box(x1 - x0, y1 - y0, z1 - z0, centered=False).translate((x0, y0, z0))


def letters(s, size, h, x, y, z, turned=0, down=False):
    """Raised moulded letters. down = on an underside, readable from below."""
    t = cq.Workplane("XY").text(s, size, h, font="Arial", halign="center", valign="center").rotate((0, 0, 0), (0, 0, 1), turned)
    if down:
        t = t.rotate((0, 0, 0), (1, 0, 0), 180)
    return t.translate((x, y, z))


def body():
    ro, ri, bi, f = C["RO"], C["RI"], C["BI"], C["floor"]
    # outside: foot, wall, shoulder where the lid's skirt ends, rim with a snap bead; inside: rim, the step at the shoulder, wall, floor
    p = [(0, -f), (33.9, -f), *arc(33.9, -f + 0.8, 0.8, -90, 0), (ro, 0.6), (ro, SK - 0.15), (ro - 0.15, SK), (33.5, SK), (33.5, 16.9), (33.72, 17.3), (33.72, 17.5), (33.5, 17.9),
         (33.5, RIM - 0.35), *arc(33.15, RIM - 0.35, 0.35, 0, 90), *arc(ri + 0.35, RIM - 0.35, 0.35, 90, 180), (ri, 14.6), (bi, 13.6), (bi, 1.5), (bi - 0.25, 0.9), (ri + 0.1, 0.45), (ri - 0.6, 0), (0, 0)]
    b = turn(p)
    h, r = C["bumpH"], C["bumpR"]
    big = (r * r + h * h) / (2 * h)
    dome = cq.Workplane("XY").sphere(big).translate((0, 0, h - big)).intersect(box(-6, 6, -6, 6, -0.4, 3))
    b = b.union(dome)
    b = b.union(letters("AN A11", 4.2, 0.35, 17.5, 0, -0.15, 90))
    # recycling mark: three bent arrows, drawn as an open triangle
    tri = cq.Workplane("XY").polyline([(4.6 * math.cos(math.radians(90 + 120 * i)), 4.6 * math.sin(math.radians(90 + 120 * i))) for i in range(3)]).close().extrude(0.35)
    tri = tri.cut(cq.Workplane("XY").polyline([(3.3 * math.cos(math.radians(90 + 120 * i)), 3.3 * math.sin(math.radians(90 + 120 * i))) for i in range(3)]).close().extrude(0.35))
    for i in range(3):
        a = 90 + 120 * i + 24
        tri = tri.cut(cq.Workplane("XY").box(0.9, 1.6, 2).translate((3.1, 0, 0)).rotate((0, 0, 0), (0, 0, 1), a))
    mark = tri.translate((0, 0, -0.15)).union(letters("5", 2.6, 0.35, 0, 0, -0.15)).translate((-17, -1, 0))
    return b.union(mark)


def lid():
    ro, ti, to = C["RO"], C["trayRI"], C["trayRO"]
    p = [(0, TB), (to - 0.9, TB), *arc(to - 0.8, TB + 0.8, 0.8, -90, 0), (to, LEDGE), (33.85, LEDGE), (33.85, 16.9), (33.66, 16.6), (33.66, 16.2), (33.85, 15.8), (33.95, SK), (ro - 0.12, SK), (ro, SK + 0.12),
         (ro, LT - 0.6), *arc(ro - 0.6, LT - 0.6, 0.6, 0, 90), (32.6, LT), (32.35, LT - 0.25), (32.35, UNDER), (ti + 0.25, UNDER), (ti, UNDER - 0.25), (ti, TB + 1.2 + 0.4), (ti - 0.4, TB + 1.2), (0, TB + 1.2)]
    l = turn(p)
    rib = box(to - 0.2, 32.3, -0.35, 0.35, 16.2, LEDGE + 0.1)
    for i in range(C["ribs"]):
        l = l.union(rib.rotate((0, 0, 0), (0, 0, 1), 360 / C["ribs"] * (i + 0.5)))
    # thumb gap in the rim, on the side away from the USB port
    w = C["thumb"] / 2
    l = l.cut(box(20, 40, -w, w, UNDER - 0.25, LT + 1).cut(cq.Workplane("XY").circle(32.35).extrude(40)))
    l = l.union(letters("AN A6A", 4, 0.35, 0, -14, TB + 0.2, 0, True))
    return l


def top():
    r, a, b = C["topR"], C["plugR0"], C["plugR1"]
    p = [(0, UNDER), (a, UNDER), (a, PB + 0.2), (a + 0.2, PB), (b - 0.25, PB), (b, PB + 0.25), (b, PB + 1.1), (b + 0.14, PB + 1.5), (b, PB + 1.9), (b, UNDER - 0.2), (b + 0.2, UNDER), (r - 0.2, UNDER), (r, UNDER + 0.2),
         (r, LT - 0.35), *arc(r - 0.35, LT - 0.35, 0.35, 0, 90), (C["stickerR"] + 0.35, LT), (C["stickerR"] + 0.2, LT - 0.12), (0, LT - 0.12)]
    t = turn(p)
    return t.union(letters("AN A6B", 3.6, 0.35, 0, -17, UNDER + 0.15, 0, True))


# ---- the cuts: tools, then what stays and what falls out
n, h, w, k = D["notch"], D["hole"], D["window"], D["trim"]
NOTCH = box(-45, -27, -n["w"] / 2, n["w"] / 2, n["z0"], RIM + 1)  # the body is open up to its rim, as a knife cuts it
HOLE = cq.Workplane("XZ").circle(h["d"] / 2).extrude(-45).translate((0, 0, h["z"]))
DISC = cq.Workplane("XY").circle(C["trayRI"]).extrude(1.62).translate((0, 0, TB - 0.21))
TRIM = box(-45, 0, -k["w"] / 2, k["w"] / 2, TB - 1, LEDGE).intersect(cq.Workplane("XY").circle(32.6).circle(C["trayRI"] - 0.05).extrude(40))
SKIRT = box(-45, -27, -n["w"] / 2, n["w"] / 2, n["z0"], n["z1"]).cut(cq.Workplane("XY").circle(33.0).extrude(40))
WINDOW = cq.Workplane("XY").rect(w["l"], w["w"]).extrude(6).edges("|Z").fillet(1).translate((w["x"], w["y"], UNDER - 2))
RINGGAP = box(-45, 0, -k["w"] / 2, k["w"] / 2, PB - 1, UNDER)  # PRG and RST stand right below this ring
FRONT = box(-60, 60, -60, 0, -20, 60)


def pieces(whole, tools):
    """(what stays, [what falls out, one per tool])"""
    rest, out = whole, []
    for t in tools:
        out.append(rest.intersect(t))
        rest = rest.cut(t)
    return rest, out


def mesh(w, tol=0.02, ang=0.13):
    """Corners are not shared between CAD faces, so the page can compute smooth normals per face. Faces on the cut plane y = 0 go into 'cap'."""
    s = w.val().wrapped if hasattr(w, "val") else w.wrapped
    BRepMesh_IncrementalMesh(s, tol, False, ang, True)
    v, t, cap = [], [], []
    shape = w.val() if hasattr(w, "val") else w
    for f in shape.Faces():
        loc = TopLoc_Location()
        m = BRep_Tool.Triangulation_s(f.wrapped, loc)
        if m is None:
            continue
        tr, base = loc.Transformation(), len(v) // 3
        flat = True
        for i in range(1, m.NbNodes() + 1):
            p = m.Node(i).Transformed(tr)
            q = [round(p.X() * 100), round(p.Y() * 100), round(p.Z() * 100)]
            flat &= q[1] == 0
            v += q
        tri = []
        for i in range(1, m.NbTriangles() + 1):
            a, b, c = m.Triangle(i).Get()
            tri += [a - 1 + base, (c if f.wrapped.Orientation() == TopAbs_REVERSED else b) - 1 + base, (b if f.wrapped.Orientation() == TopAbs_REVERSED else c) - 1 + base]
        (cap if flat else t).extend(tri)
    return v, t, cap


def pack(name, w, out, cut_face=False):
    """cut_face: keep only the triangles on the plane y = 0; the page clips the rest away by itself"""
    v, t, cap = mesh(w)
    if cut_face:
        new = {old: k for k, old in enumerate(sorted(set(cap)))}
        v, t, cap = [q for old in new for q in v[old * 3 : old * 3 + 3]], [new[i] for i in cap], []
    assert len(v) // 3 < 65536, name
    b64 = lambda fmt, a: base64.b64encode(struct.pack(f"<{len(a)}{fmt}", *a)).decode()
    out[name] = [b64("h", v), b64("H", t + cap)]
    return len(t + cap) // 3


def main():
    out, tri, vol = {}, 0, lambda w: w.val().Volume()
    whole = {"body": body(), "lid": lid(), "top": top()}
    cuts = {"body": [NOTCH, HOLE], "lid": [DISC, TRIM, SKIRT], "top": [WINDOW, RINGGAP]}
    names = {"body": ["bitNotch", "bitHole"], "lid": ["bitDisc", "bitTrim", "bitSkirt"], "top": ["bitWindow", "bitRing"]}
    for k_, w_ in whole.items():
        rest, bits = pieces(w_, cuts[k_])
        lost = abs(vol(w_) - vol(rest) - sum(vol(b) for b in bits))
        b = rest.val().BoundingBox()
        print(f"{k_:5} {b.xlen:.2f} x {b.ylen:.2f} x {b.zlen:.2f}, valid {rest.val().isValid()}, solids {len(rest.solids().vals())}, volume whole {vol(w_):.0f} = rest {vol(rest):.0f} + pieces {[round(vol(x)) for x in bits]}, lost {lost:.2f} mm3")
        # the page builds the uncut can from what stays plus the pieces
        tri += pack(k_, rest, out) + pack(k_ + "Cut", rest.cut(FRONT), out, True)
        for q, x in zip(names[k_], bits):
            tri += pack(q, x, out)
    # do the three parts of the can really go together?
    c = {k_: pieces(w_, cuts[k_])[0] for k_, w_ in whole.items()}
    for a, b in (("body", "lid"), ("lid", "top"), ("body", "top")):
        i = c[a].intersect(c[b])
        print(f"{a} and {b} share {sum(s.Volume() for s in i.solids().vals()):.3f} mm3")
    plug = box(-60, -30.56, -D["plug"]["w"] / 2, D["plug"]["w"] / 2, 0, D["plug"]["h"]).translate((0, 0, sum(D[q]["t"] for q in ("tape", "cell", "shield", "pad")) + D["board"]["t"] + D["board"]["usbMid"] - D["plug"]["h"] / 2))
    for k_, w_ in c.items():
        print(f"USB plug body and {k_} share {sum(s.Volume() for s in w_.intersect(plug).solids().vals()):.3f} mm3")
    # the two buttons, 5.3 mm square and 2 mm high, in the lowest can that the page allows (21.3 mm): 0.7 mm closer to the lids
    under = sum(D[q]["t"] for q in ("tape", "cell", "shield", "pad")) + D["board"]["t"]
    for v in (7.5, -7.5):
        b = box(-27.5 - 2.65, -27.5 + 2.65, v - 2.65, v + 2.65, under, under + 2.0 + 0.7)
        print(f"button at y {v}: shares {sum(s.Volume() for w_ in c.values() for s in w_.intersect(b).solids().vals()):.3f} mm3 with the closed can")
    f = HERE.parent / "page" / "can.js"
    f.write_text("// Written by cad/can.py, do not edit. name: [corners x, y, z in 1/100 mm as int16, triangles as uint16], base64; a name with Cut is the flat face you see when the can is cut open along y = 0\nconst CAN = " + json.dumps(out, separators=(",", ":")) + ";\n")
    print(f"{f.name}: {len(out)} meshes, {tri:,} triangles, {f.stat().st_size / 1000:.0f} KB")


main()
