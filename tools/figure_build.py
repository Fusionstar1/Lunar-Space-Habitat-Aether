"""
Turns the figure picture into the see-through layer the home map uses, and prints where to place it.
Run:  python3 tools/figure_build.py

Source: tools/source/figure-source.png, a robed figure in pale lines on black, made by the team with an image
generator. Its hands are cupped around an empty circle; the page puts the Habitat button in that circle and the
sun emblem over the head.

What this does:
  1. blanks the two corners where the screenshot had app buttons,
  2. turns brightness into transparency (black becomes fully see-through),
  3. puts a soft dark shadow under the figure so the pale hands still show where they cross the bright Moon,
  4. writes public/assets/figure.webp and prints the CSS box that lines the circle up with the Habitat button.
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "tools" / "source" / "figure-source.png"
OUT = ROOT / "public" / "assets" / "figure.webp"

# the empty circle between the hands, in source pixels (measured by eye on the picture)
CIRCLE = {"x": 190, "y": 250, "r": 50}
# where that circle must land on the 1480 x 832 map: the Habitat button and the radius the hands should hug
HABITAT = {"x": 740, "y": 500, "r": 88}
MAP_UNITS_PER_CQW = 14.8
UPSCALE = 4
TINT = (236, 228, 255)
SHADOW = (20, 12, 38)


def main() -> None:
    source = Image.open(SOURCE).convert("L")
    width, height = source.size
    lum = np.asarray(source, dtype=np.float32)
    lum[height - 40 :, :70] = 0  # "Edit" label
    lum[height - 46 :, width - 50 :] = 0  # share icon
    big = Image.fromarray(lum.astype(np.uint8)).resize((width * UPSCALE, height * UPSCALE), Image.LANCZOS)
    lines = np.asarray(big, dtype=np.float32) / 255
    lines = np.clip((lines - 0.05) * 1.55, 0, 1) ** 0.85  # drop the near-black haze, lift the mid tones

    # shadow: a blurred copy of wherever the figure is, strongest low down where the Moon is behind it
    body = Image.fromarray((np.clip(lines * 3, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(UPSCALE * 5))
    shadow = np.asarray(body, dtype=np.float32) / 255
    rows = np.linspace(0, 1, lines.shape[0])[:, None]
    shadow *= np.clip((rows - 0.55) / 0.2, 0, 1) * 0.6

    alpha = lines + shadow * (1 - lines)
    rgb = np.empty(lines.shape + (3,), dtype=np.float32)
    for channel in range(3):
        rgb[..., channel] = (TINT[channel] * lines + SHADOW[channel] * shadow * (1 - lines)) / np.maximum(alpha, 1e-4)
    # fade the cut-off bottom and side edges so no straight edge shows
    cols = np.linspace(0, 1, lines.shape[1])[None, :]
    alpha *= np.clip((1 - rows) / 0.1, 0, 1) * np.clip(cols / 0.06, 0, 1) * np.clip((1 - cols) / 0.06, 0, 1)
    image = Image.fromarray(np.dstack([rgb, alpha * 255]).clip(0, 255).astype(np.uint8), "RGBA")
    image.save(OUT, quality=88, method=6)

    scale = HABITAT["r"] / CIRCLE["r"]  # map units per source pixel
    left = (HABITAT["x"] - CIRCLE["x"] * scale) / MAP_UNITS_PER_CQW
    top = (HABITAT["y"] - CIRCLE["y"] * scale) / MAP_UNITS_PER_CQW
    print(f"wrote {OUT} ({OUT.stat().st_size} bytes, {image.size[0]} x {image.size[1]})")
    print(f".dm-figure {{ left: {left:.3f}cqw; top: {top:.3f}cqw; width: {width * scale / MAP_UNITS_PER_CQW:.3f}cqw; }}")


if __name__ == "__main__":
    main()
