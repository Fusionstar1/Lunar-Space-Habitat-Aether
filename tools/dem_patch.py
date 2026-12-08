"""Cut the lunar south-pole region out of NASA's LOLA elevation map (CGI Moon Kit, ldem_64_uint) into a local grid,
and look for a flat site with a big mountain in view."""
import json
import numpy as np
from PIL import Image

Image.MAX_IMAGE_PIXELS = None
KM_PER_DEG = 1737.4 * np.pi / 180
N, STEP_KM = 1536, 0.2  # 307 km square around the pole, 200 m per cell
src = np.asarray(Image.open('/home/claude/dl/nasa/ldem_64_uint.png'))
H, W = src.shape
band = src[H - 64 * 7:, :].astype(np.float32) * 0.5  # the southernmost 7 degrees, in meters (file is in half-meters)
del src
half = N * STEP_KM / 2
ax = (np.arange(N) + 0.5) * STEP_KM - half
X, Y = np.meshgrid(ax, ax)
r = np.hypot(X, Y)
lat = -90 + r / KM_PER_DEG
lon = np.degrees(np.arctan2(X, Y))
col = ((lon + 180) / 360 * W - 0.5) % W
row = (90 - lat) / 180 * H - 0.5 - (H - 64 * 7)
row = np.clip(row, 0, band.shape[0] - 1.001)
c0 = np.floor(col).astype(int); r0 = np.floor(row).astype(int); fc = col - c0; fr = row - r0
c1 = (c0 + 1) % W; r1 = r0 + 1
z = (band[r0, c0] * (1 - fc) + band[r0, c1] * fc) * (1 - fr) + (band[r1, c0] * (1 - fc) + band[r1, c1] * fc) * fr
print('height range m', float(z.min()), float(z.max()))
z.astype('<f4').tofile('data/southpole_1536_200m.f32')

# ---- site search on a 600 m grid
g = z[::3, ::3]; n = g.shape[0]; s = STEP_KM * 3
gy, gx = np.gradient(g, s * 1000)
slope = np.degrees(np.arctan(np.hypot(gx, gy)))
best = []
for i in range(60, n - 60, 5):
    for j in range(60, n - 60, 5):
        if slope[i - 2:i + 3, j - 2:j + 3].max() > 5: continue
        if g[i, j] < np.median(g[i - 8:i + 9, j - 8:j + 9]) - 60: continue
        ang = np.zeros(72)
        for a in range(72):
            t = np.radians(a * 5); d = np.arange(8, 70)
            ii = np.clip((i + np.cos(t) * d).round().astype(int), 0, n - 1); jj = np.clip((j + np.sin(t) * d).round().astype(int), 0, n - 1)
            dist = d * s * 1000
            ang[a] = np.degrees(np.arctan((g[ii, jj] - g[i, j] - dist ** 2 / (2 * 1737400)) / dist)).max()
        w = np.convolve(np.r_[ang[-3:], ang, ang[:3]], np.ones(7) / 7, 'valid')
        a = int(w.argmax()); best.append((float(w[a]), i, j, a * 5, float(g[i, j])))
best.sort(reverse=True)
out = []
for sc, i, j, az, h in best[:8]:
    x = (j * 3 + 1.5) * STEP_KM - half; y = (i * 3 + 1.5) * STEP_KM - half
    out.append(dict(score_deg=round(sc, 2), x_km=round(x, 1), y_km=round(y, 1), az_deg=az, h_m=round(h), lat=round(-90 + np.hypot(x, y) / KM_PER_DEG, 2), lon=round(float(np.degrees(np.arctan2(x, y))), 1)))
    print(out[-1])
json.dump(dict(n=N, step_km=STEP_KM, sites=out), open('data/southpole_meta.json', 'w'))
# a quick shaded picture to look at
sh = np.clip(0.5 + (np.gradient(z, 200)[1] * 3), 0, 1)
Image.fromarray((sh * 255).astype(np.uint8)).resize((768, 768)).save('data/shade.jpg')
