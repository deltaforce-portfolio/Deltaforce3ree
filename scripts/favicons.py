"""
Generate favicon fallbacks from the logo mark (ink square + lime triangle), matching
public/favicon.svg. Run from the project root:  python scripts/favicons.py

Outputs in public/: favicon.ico (16/32/48), apple-touch-icon.png (180), icon-192.png,
icon-512.png and icon-maskable-512.png (extra padding for Android's round/squircle masks).
"""

from pathlib import Path

from PIL import Image, ImageDraw

INK = (23, 23, 23)
LIME = (214, 255, 63)
PUBLIC = Path(__file__).resolve().parent.parent / "public"
SCALE = 4  # draw large, then downsample for smooth edges


def mark(size: int, inset: float = 0.0) -> Image.Image:
    """Ink square with the lime triangle. `inset` shrinks the triangle towards the centre
    (as a fraction of the size) for maskable icons, whose edges may be cropped."""
    big = size * SCALE
    img = Image.new("RGB", (big, big), INK)
    # Same geometry as favicon.svg (64-unit grid): M32 14 51 48H13Z
    k = (1 - 2 * inset) * big / 64
    off = inset * big
    pts = [(off + 32 * k, off + 14 * k), (off + 51 * k, off + 48 * k), (off + 13 * k, off + 48 * k)]
    ImageDraw.Draw(img).polygon(pts, fill=LIME)
    return img.resize((size, size), Image.Resampling.LANCZOS)


def main() -> None:
    mark(48).save(PUBLIC / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])
    mark(180).save(PUBLIC / "apple-touch-icon.png", optimize=True)
    mark(192).save(PUBLIC / "icon-192.png", optimize=True)
    mark(512).save(PUBLIC / "icon-512.png", optimize=True)
    mark(512, inset=0.12).save(PUBLIC / "icon-maskable-512.png", optimize=True)
    for f in ["favicon.ico", "apple-touch-icon.png", "icon-192.png", "icon-512.png", "icon-maskable-512.png"]:
        print(f"public/{f} ({(PUBLIC / f).stat().st_size} bytes)")


if __name__ == "__main__":
    main()
