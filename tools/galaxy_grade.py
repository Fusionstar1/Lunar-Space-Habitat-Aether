"""Grade a raw render for the galaxy look: python3 galaxy_grade.py raw.png out.jpg
Violet shadows, a little bloom from the bright parts, a vignette and fine grain."""
import sys
import numpy as np
from PIL import Image, ImageFilter

src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert("RGB").resize((1600, 1000), Image.LANCZOS)
a = np.asarray(im).astype(np.float32) / 255.0
lum = a @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)
# pull the sunlit regolith toward a cool lilac-gray and let shadows fall to deep violet
tone = np.stack([lum * 0.96 + 0.012, lum * 0.9 + 0.004, lum * 1.06 + 0.03], axis=-1)
sat = np.clip((a.max(-1) - a.min(-1)) * 4, 0, 1)[..., None]  # keep the colored sky as it is
a = a * sat + (a * 0.72 + tone * 0.28) * (1 - sat)  # only a light violet cast, so the regolith stays a believable gray
bright = Image.fromarray((np.clip(a - 0.55, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(22))
a = np.clip(a + np.asarray(bright).astype(np.float32) / 255.0 * 0.38, 0, 1)
h, w = lum.shape
yy, xx = np.mgrid[0:h, 0:w]
vig = 1 - 0.34 * np.clip((((xx - w / 2) / (w / 2)) ** 2 + ((yy - h / 2) / (h / 2)) ** 2) - 0.35, 0, 1)
a = a * vig[..., None] + np.random.default_rng(5).normal(0, 0.011, (h, w))[..., None]
Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).save(out, quality=86, optimize=True, progressive=True)
