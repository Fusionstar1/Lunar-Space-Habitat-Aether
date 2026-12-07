"""Apply the December 6 floor-1 changes to the version 2 CAD piece files.

  python3 tools/cad_gym_update.py <folder with the original cad_*.json> public/cad public/assets

What it does (plan meters: x from the airlock end, y from the back wall to the open front):
  * gym replaces the wardroom; the wall shared with the cooking area moves from x 4.2 to x 3.0
  * galley and dining: fittings along the walls, the curved island is gone, dining table at the front
  * lab and workshop: the workshop's hall-side wall and the east part of the lab's hall-side wall are removed
It then redraws the top-view plan of floor 1 from the changed pieces.

The gym and kitchen fittings are simple blocks placed by hand. The STEP print pieces,
drawing sheets and furniture list are NOT changed by this script.
"""
import base64, json, sys
import numpy as np
from PIL import Image, ImageDraw

SRC, OUT, ASSETS = sys.argv[1], sys.argv[2], sys.argv[3]
MM = 50.0          # 1 m = 50 mm at 1:20
DEPTH = 9.0
WALL = (246, 241, 231)
WALL_H = 2.7

def load(name):
    d = json.load(open(f"{SRC}/cad_{name}.json"))
    pos = np.frombuffer(base64.b64decode(d["pos"]), dtype="<i2").reshape(-1, 3, 3).astype(np.float64) * d["unit_mm"]
    col = np.frombuffer(base64.b64decode(d["col"]), dtype=np.uint8).reshape(-1, 3).copy()
    return pos, col, d["unit_mm"]

def save(name, pos, col, unit):
    raw = np.round(pos / unit)
    assert raw.min() >= -32768 and raw.max() <= 32767, "coordinate out of int16 range"
    out = {"unit_mm": unit, "triangles": int(len(pos)),
           "pos": base64.b64encode(raw.astype("<i2").tobytes()).decode(),
           "col": base64.b64encode(col.astype(np.uint8).tobytes()).decode()}
    json.dump(out, open(f"{OUT}/{name}.json", "w"), separators=(",", ":"))

def plan(pos):
    """CAD millimeters -> plan meters (x, y) per vertex, plus z in mm."""
    return pos[..., 0] / MM, DEPTH - pos[..., 1] / MM, pos[..., 2]

def inside(pos, x0, x1, y0, y1):
    x, y, _ = plan(pos)
    return ((x >= x0) & (x <= x1) & (y >= y0) & (y <= y1)).all(axis=1)

def box(x0, x1, y0, y1, z0, z1, color):
    """An axis-aligned block in plan meters (z in meters). Returns 12 triangles."""
    X0, X1 = x0 * MM, x1 * MM
    Y0, Y1 = (DEPTH - y1) * MM, (DEPTH - y0) * MM
    Z0, Z1 = z0 * MM, z1 * MM
    v = np.array([[X0, Y0, Z0], [X1, Y0, Z0], [X1, Y1, Z0], [X0, Y1, Z0], [X0, Y0, Z1], [X1, Y0, Z1], [X1, Y1, Z1], [X0, Y1, Z1]])
    faces = [(0, 2, 1), (0, 3, 2), (4, 5, 6), (4, 6, 7), (0, 1, 5), (0, 5, 4), (1, 2, 6), (1, 6, 5), (2, 3, 7), (2, 7, 6), (3, 0, 4), (3, 4, 7)]
    return v[np.array(faces)], np.tile(np.array(color, dtype=np.uint8), (12, 1))

# ---------------------------------------------------------------- remove
def strip(pos, col):
    x, y, z = plan(pos)
    tall = z.max(axis=1) > 1.2                       # anything above the floor finish
    drop = np.zeros(len(pos), dtype=bool)
    # wardroom + galley furniture and the island; the fridge, oven and pantry on the study-side wall stay
    drop |= inside(pos, 0.19, 7.71, 4.45, 8.83) & tall & ~inside(pos, 7.0, 7.9, 4.45, 7.03)
    # the dining rug, which sits flush with the floor finish
    rug = (col[:, None, :] == np.array([(227, 205, 178), (184, 138, 100)], dtype=np.uint8)[None]).all(axis=2).any(axis=1)
    drop |= inside(pos, 0.19, 4.3, 4.45, 8.83) & rug
    drop |= inside(pos, 4.05, 4.35, 4.4, 8.95) & (z.max(axis=1) > 0.05)   # old wall stubs and floor inlay at x 4.2
    drop |= inside(pos, 9.99, 11.86, 3.10, 3.30)                 # workshop hall-side wall
    drop |= inside(pos, 10.1, 11.86, 4.40, 4.60)                 # east part of the lab hall-side wall
    return pos[~drop], col[~drop], int(drop.sum())

# ---------------------------------------------------------------- add
def new_parts():
    parts = []
    add = lambda *a: parts.append(box(*a))
    WOOD, DARK, STEEL, MAT = (184, 141, 95), (48, 50, 56), (150, 156, 164), (92, 142, 160)
    COUNTER, FRONT, CHAIR, RED = (236, 232, 224), (233, 225, 212), (198, 125, 98), (196, 84, 60)
    GALLEY_FLOOR = (231, 207, 174)

    # new wall between gym and galley, x 3.0-3.16
    add(3.0, 3.16, 4.4, 8.84, 0, WALL_H, WALL)
    # galley floor finish over the strip the kitchen gained
    add(3.16, 4.36, 4.4, 8.84, 0.02, 0.034, GALLEY_FLOOR)

    # ---- gym (x 0.18-3.0, y 4.4-8.82)
    GYM_FLOOR = (206, 211, 214)                                         # sport floor, kept clear of the rounded shell corner
    add(0.18, 3.0, 4.46, 8.2, 0.02, 0.034, GYM_FLOOR)
    add(0.8, 3.0, 8.2, 8.84, 0.02, 0.034, GYM_FLOOR)
    add(0.42, 0.8, 8.2, 8.62, 0.02, 0.034, GYM_FLOOR)
    add(0.45, 1.45, 4.85, 6.85, 0.034, 0.07, MAT)                       # exercise mat
    add(1.75, 2.55, 6.75, 8.55, 0.02, 0.2, DARK)                       # treadmill deck
    add(1.83, 2.47, 6.95, 8.4, 0.2, 0.215, (86, 90, 98))               # belt
    add(1.78, 1.84, 8.4, 8.5, 0.2, 1.25, STEEL)                        # uprights
    add(2.46, 2.52, 8.4, 8.5, 0.2, 1.25, STEEL)
    add(1.78, 2.52, 8.36, 8.54, 1.15, 1.4, DARK)                       # console
    add(1.78, 1.84, 7.6, 8.45, 0.9, 0.95, STEEL)                       # hand rails
    add(2.46, 2.52, 7.6, 8.45, 0.9, 0.95, STEEL)
    add(0.5, 0.62, 7.3, 8.35, 0.02, 0.1, DARK)                         # bike base
    add(0.5, 0.62, 7.3, 7.4, 0.02, 0.1, DARK)
    add(0.52, 0.6, 7.95, 8.4, 0.1, 0.62, RED)                          # flywheel housing
    add(0.53, 0.59, 7.55, 7.62, 0.1, 0.92, STEEL)                      # seat post
    add(0.44, 0.68, 7.45, 7.72, 0.92, 0.99, DARK)                      # seat
    add(0.53, 0.59, 8.2, 8.26, 0.6, 1.15, STEEL)                       # handlebar post
    add(0.36, 0.76, 8.18, 8.28, 1.12, 1.18, DARK)                      # handlebar
    add(2.5, 2.56, 4.75, 4.81, 0, 1.15, STEEL)                         # weights rack frame
    add(2.5, 2.56, 6.19, 6.25, 0, 1.15, STEEL)
    add(2.9, 2.96, 4.75, 4.81, 0, 1.15, STEEL)
    add(2.9, 2.96, 6.19, 6.25, 0, 1.15, STEEL)
    for shelf in (0.3, 0.7, 1.1):
        add(2.5, 2.96, 4.75, 6.25, shelf, shelf + 0.04, STEEL)
        for k in range(5):
            y0 = 4.86 + k * 0.27
            add(2.58, 2.88, y0, y0 + 0.16, shelf + 0.04, shelf + 0.18, DARK)   # dumbbells

    # ---- galley and dining (x 3.16-7.8, y 4.4-8.82)
    add(3.16, 3.78, 5.0, 8.3, 0, 0.86, FRONT)                          # base cabinets on the gym-side wall
    add(3.16, 3.8, 5.0, 8.3, 0.86, 0.9, COUNTER)                       # worktop
    add(3.3, 3.68, 5.6, 6.2, 0.9, 0.905, (120, 128, 138))              # sink
    add(3.46, 3.5, 5.86, 5.94, 0.9, 1.12, STEEL)                       # tap
    add(3.28, 3.7, 6.9, 7.5, 0.9, 0.905, (30, 31, 34))                 # cooktop
    add(3.16, 3.5, 5.0, 8.3, 1.5, 2.15, FRONT)                         # wall cabinets
    add(7.18, 7.8, 7.15, 8.3, 0, 0.86, FRONT)                          # short counter on the study-side wall
    add(7.16, 7.8, 7.15, 8.3, 0.86, 0.9, COUNTER)
    add(4.55, 6.75, 7.2, 8.1, 0.71, 0.76, WOOD)                        # dining table
    for lx, ly in ((4.65, 7.3), (6.59, 7.3), (4.65, 7.94), (6.59, 7.94)):
        add(lx, lx + 0.06, ly, ly + 0.06, 0, 0.71, WOOD)
    for k in range(3):                                                  # six chairs
        cx = 4.78 + k * 0.72
        for y0, back in ((6.72, 6.72), (8.16, 8.54)):
            add(cx, cx + 0.42, y0, y0 + 0.42, 0.4, 0.46, CHAIR)
            add(cx, cx + 0.42, back, back + 0.05, 0.46, 0.88, CHAIR)
            for lx, ly in ((cx, y0), (cx + 0.37, y0), (cx, y0 + 0.37), (cx + 0.37, y0 + 0.37)):
                add(lx, lx + 0.05, ly, ly + 0.05, 0, 0.4, DARK)
    pos = np.concatenate([p for p, _ in parts])
    col = np.concatenate([c for _, c in parts])
    return pos, col

# ---------------------------------------------------------------- plan render
def draw_plan(pieces, path, px_per_m=100, ss=3):
    pos = np.concatenate([p for p, _ in pieces])
    col = np.concatenate([c for _, c in pieces])
    order = np.argsort(pos[..., 2].max(axis=1), kind="stable")          # painter's: low first
    x, y, z = plan(pos)
    s = px_per_m * ss
    img = Image.new("RGB", (int(12 * s), int(9 * s)), (0, 0, 0))
    d = ImageDraw.Draw(img)
    for i in order:
        if z[i].min() < -0.5 and z[i].max() < 0.01:                      # underside of the slab
            continue
        d.polygon([(x[i][k] * s, y[i][k] * s) for k in range(3)], fill=tuple(int(v) for v in col[i]))
    img.resize((12 * px_per_m, 9 * px_per_m), Image.LANCZOS).save(path, quality=88)

# ---------------------------------------------------------------- run
floor1 = {}
removed = 0
for name in ("core", "back_slab", "back_content", "front_slab", "front_content"):
    pos, col, unit = load(name)
    pos, col, n = strip(pos, col)
    removed += n
    floor1[name] = [pos, col, unit]
add_pos, add_col = new_parts()
floor1["core"][0] = np.concatenate([floor1["core"][0], add_pos])
floor1["core"][1] = np.concatenate([floor1["core"][1], add_col])
for name, (pos, col, unit) in floor1.items():
    save(name, pos, col, unit)
draw_plan([(p, c) for p, c, _ in floor1.values()], f"{ASSETS}/floor1_plan.jpg")
print(f"removed {removed} triangles, added {len(add_pos)}; floor 1 now {sum(len(p) for p, _, _ in floor1.values())} triangles")
