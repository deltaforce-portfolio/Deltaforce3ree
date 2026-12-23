"""
Generate the PNG and ICO versions of public/favicon.svg. Run from the project root:
python scripts/favicons.py

Outputs in public/: favicon.ico (16/32/48), apple-touch-icon.png (180), icon-192.png,
icon-512.png and icon-maskable-512.png (extra padding for Android's round/squircle masks).
"""

from pathlib import Path

from PIL import Image, ImageDraw

# A dark triangle with its three coloured shadows, on a 64-unit grid. Where two shadows overlap they
# show the light that still gets through. Keep in sync with public/favicon.svg.
SHAPES = [
    ("#6ce8ff", [(32, 5.2), (58.7, 51.4), (5.3, 51.4)]),
    ("#ffec84", [(36.3, 12.7), (63, 58.9), (9.7, 58.9)]),
    ("#ff7ce2", [(27.7, 12.7), (54.3, 58.9), (1, 58.9)]),
    ("#32ac60", [(36.3, 12.7), (58.7, 51.4), (14, 51.4)]),
    ("#3a3cbe", [(27.7, 12.7), (50, 51.4), (5.3, 51.4)]),
    ("#f04024", [(32, 20.2), (54.3, 58.9), (9.7, 58.9)]),
    ("#0c0c16", [(32, 20.2), (50, 51.4), (14, 51.4)]),
]
PUBLIC = Path(__file__).resolve().parent.parent / "public"
SCALE = 4  # draw large, then downsample for smooth edges


def mark(size: int, inset: float = 0.0) -> Image.Image:
    """The mark on white. `inset` shrinks it towards the centre (as a fraction of the size), for
    icons whose corners get cropped."""
    big = size * SCALE
    img = Image.new("RGB", (big, big), "white")
    draw = ImageDraw.Draw(img)
    k = (1 - 2 * inset) * big / 64
    off = inset * big
    for color, points in SHAPES:
        draw.polygon([(off + x * k, off + y * k) for x, y in points], fill=color)
    return img.resize((size, size), Image.Resampling.LANCZOS)


def main() -> None:
    mark(48).save(PUBLIC / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])
    mark(180, inset=0.12).save(PUBLIC / "apple-touch-icon.png", optimize=True)
    mark(192, inset=0.04).save(PUBLIC / "icon-192.png", optimize=True)
    mark(512, inset=0.04).save(PUBLIC / "icon-512.png", optimize=True)
    mark(512, inset=0.19).save(PUBLIC / "icon-maskable-512.png", optimize=True)
    for f in ["favicon.ico", "apple-touch-icon.png", "icon-192.png", "icon-512.png", "icon-maskable-512.png"]:
        print(f"public/{f} ({(PUBLIC / f).stat().st_size} bytes)")


if __name__ == "__main__":
    main()
