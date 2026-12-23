"""
Generate character-art portraits (symbols, letters, numbers) for the team section using Pillow.

Two modes per member:
  • No photo  → the member's initial drawn in heavy glyphs on a field of faint marks.
  • With photo → the photo converted to ASCII art (darker areas = heavier glyphs).

Outputs:
  • src/data/memberArt.json — the glyph grid per member. The site's <BinaryPortrait>
    canvas animates this (0s → reveal on scroll, digits move away from the cursor).
  • public/team/<name>.webp — a static 800×1000 render of the same grid (handy for
    previews / social sharing), in the site palette (paper / ink / lime).

Usage (from the project root):
    python scripts/member_art.py
    python scripts/member_art.py --photo hemanth=photos/hemanth.webp
    python scripts/member_art.py --photo praveen=a.jpg --photo navaneeth=b.png
"""

from __future__ import annotations

import argparse
import json
import random
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont, ImageOps

# ── Settings ────────────────────────────────────────────────────────────────
MEMBERS = ["Praveen", "Hemanth", "Navaneeth"]
WIDTH, HEIGHT = 800, 1000  # 4:5, matches .portrait in Team.css
GRID_COLS = 96  # digits per row (more = finer detail, smaller digits)
CELL_ASPECT = 1.6  # cell height / width (monospace digits are ~0.6 wide)
TONES = 16  # shading levels (rows of GLYPH_RAMP)

# Site palette (see src/index.css)
PAPER = (233, 231, 223)  # #E9E7DF
INK = (23, 23, 23)  # #171717
LIME = (214, 255, 63)  # #D6FF3F
MUTED = (119, 119, 111)  # #77776F
LINE = (210, 208, 199)  # #D2D0C7

# Photo framing per member: (centre_x, centre_y, zoom), as fractions of the photo.
# zoom 1.0 = largest 4:5 crop that fits; higher zooms in on head & shoulders.
# Tweak these if a face ends up off-centre or too small.
PHOTO_FRAMING = {
    "praveen": (0.50, 0.33, 2.4),
    "hemanth": (0.53, 0.33, 2.1),
    "navaneeth": (0.45, 0.36, 1.85),
}
DEFAULT_FRAMING = (0.5, 0.4, 1.0)

# Photo tone mapping
PHOTO_SHARPEN = (3, 180, 1)  # UnsharpMask (radius, percent, threshold): keeps eyes/brows crisp at grid size
PHOTO_LOCAL_CONTRAST = (30, 80, 0)  # wide UnsharpMask: separates eyes, nose and mouth from the skin
PHOTO_CONTRAST = (0.05, 0.97)  # brightness range stretched over all tones
PHOTO_GAMMA = 1.8  # >1 darkens mid-tones (heavier glyphs on skin), <1 lightens them

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "public" / "team"
JSON_OUT = ROOT / "src" / "data" / "memberArt.json"

# Fonts: first one found wins (Windows, macOS, Linux)
MONO_FONTS = [
    "C:/Windows/Fonts/consolab.ttf",
    "C:/Windows/Fonts/consola.ttf",
    "/System/Library/Fonts/Menlo.ttc",
    "/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf",
]
DISPLAY_FONTS = [
    "C:/Windows/Fonts/arialbd.ttf",
    "/System/Library/Fonts/Supplemental/Arial Bold.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
]


def load_font(candidates: list[str], size: int) -> ImageFont.FreeTypeFont:
    for path in candidates:
        if Path(path).exists():
            return ImageFont.truetype(path, size)
    print("Warning: no TrueType font found, using Pillow's default font.", file=sys.stderr)
    return ImageFont.load_default(size)


# ── Greyscale maps: dark = heavy glyphs, white = faint field ─────────────────
def initial_mask(letter: str) -> Image.Image:
    """White canvas with the letter drawn large and black, centred."""
    mask = Image.new("L", (WIDTH, HEIGHT), 255)
    draw = ImageDraw.Draw(mask)
    font = load_font(DISPLAY_FONTS, int(HEIGHT * 0.78))
    left, top, right, bottom = draw.textbbox((0, 0), letter, font=font)
    x = (WIDTH - (right - left)) / 2 - left
    y = (HEIGHT - (bottom - top)) / 2 - top
    draw.text((x, y), letter, fill=0, font=font)
    return mask


def frame_photo(img: Image.Image, framing: tuple[float, float, float]) -> Image.Image:
    """Crop a 4:5 window around (cx, cy) with the given zoom, then resize to WIDTH×HEIGHT."""
    cx, cy, zoom = framing
    w, h = img.size
    # Largest 4:5 window that fits, shrunk by the zoom factor
    crop_h = min(h, w * HEIGHT / WIDTH) / zoom
    crop_w = crop_h * WIDTH / HEIGHT
    left = min(max(cx * w - crop_w / 2, 0), w - crop_w)
    top = min(max(cy * h - crop_h / 2, 0), h - crop_h)
    box = tuple(round(v) for v in (left, top, left + crop_w, top + crop_h))
    return img.resize((WIDTH, HEIGHT), Image.Resampling.LANCZOS, box=box)


def fade_background(rgb: Image.Image, grey: Image.Image) -> Image.Image:
    """Fade the background (pixels close to the edge colour, connected to the frame edge) to white."""
    w, h = rgb.size
    border = [rgb.getpixel((x, 0)) for x in range(0, w, 4)]
    border += [rgb.getpixel((0, y)) for y in range(0, h, 4)] + [rgb.getpixel((w - 1, y)) for y in range(0, h, 4)]
    bg = tuple(sorted(c[i] for c in border)[len(border) // 2] for i in range(3))  # median edge colour
    distance = ImageChops.difference(rgb, Image.new("RGB", rgb.size, bg)).convert("L")
    # Pixels close to that colour are background candidates, but only the ones connected to the
    # frame's edges count: bright skin or a white shirt in the middle of the frame is kept.
    near = distance.point(lambda d: 255 if d < 26 else 0)
    for x in range(0, w, 8):
        for y in (0, h - 1):
            if near.getpixel((x, y)) == 255:
                ImageDraw.floodfill(near, (x, y), 128)
    for y in range(0, h, 8):
        for x in (0, w - 1):
            if near.getpixel((x, y)) == 255:
                ImageDraw.floodfill(near, (x, y), 128)
    # Softened so the subject's edges don't look cut out
    keep = near.point(lambda v: 0 if v == 128 else 255).filter(ImageFilter.GaussianBlur(4))
    return Image.composite(grey, Image.new("L", grey.size, 255), keep)


def vignette(grey: Image.Image) -> Image.Image:
    """Soft oval fade to white towards the corners, so the edges dissolve into the faint field."""
    w, h = grey.size
    oval = Image.new("L", (w, h), 0)
    ImageDraw.Draw(oval).ellipse((-w * 0.12, -h * 0.02, w * 1.12, h * 1.25), fill=255)
    oval = oval.filter(ImageFilter.GaussianBlur(min(w, h) * 0.08))
    return Image.composite(grey, Image.new("L", grey.size, 255), oval)


def framed_photo(path: Path, framing: tuple[float, float, float]) -> Image.Image:
    """The photo, upright, flattened onto white and framed to 4:5 at WIDTH×HEIGHT."""
    img = ImageOps.exif_transpose(Image.open(path))
    if img.mode in ("RGBA", "LA", "P"):
        img = img.convert("RGBA")
        flat = Image.new("RGB", img.size, (255, 255, 255))
        flat.paste(img, mask=img.getchannel("A"))
        img = flat
    return frame_photo(img.convert("RGB"), framing)


def photo_mask(rgb: Image.Image) -> Image.Image:
    """Greyscale map from a framed photo: contrast boosted, background faded to white.
    Dark areas (hair, beard, eyes) become heavy glyphs; light areas fade into the field."""
    grey = centre_contrast(rgb.convert("L"))
    grey = fade_background(rgb, grey)
    return fade_torso(vignette(grey))


def fade_torso(grey: Image.Image) -> Image.Image:
    """Fade the lower part of the frame (clothes) towards white so the face stands out."""
    w, h = grey.size
    ramp = Image.linear_gradient("L").resize((w, h))  # 0 at top → 255 at bottom
    keep = ramp.point(lambda v: 255 if v < 160 else round(255 - (v - 160) * 1.6))
    return ImageChops.invert(ImageChops.multiply(ImageChops.invert(grey), keep))


def centre_contrast(grey: Image.Image) -> Image.Image:
    """Stretch contrast using the centre of the frame (where the face is), so a bright sky
    or dark background doesn't push the face to solid black or white."""
    w, h = grey.size
    centre = grey.crop((int(w * 0.25), int(h * 0.12), int(w * 0.75), int(h * 0.62)))
    values = sorted(centre.get_flattened_data() if hasattr(centre, "get_flattened_data") else centre.getdata())
    lo, hi = values[int(len(values) * 0.02)], values[int(len(values) * 0.98)]
    span = max(hi - lo, 1)
    return grey.point(lambda v: max(0, min(255, round((v - lo) * 255 / span))))


# ── Build the grid ──────────────────────────────────────────────────────────
# Each cell is one glyph (shared with the React <BinaryPortrait> canvas). Glyphs come from
# GLYPH_RAMP by tone: heavy glyphs for dark areas, thin marks for light ones, so the ink in
# each character shades the portrait. Every glyph belongs to exactly one tone, so the canvas
# can look its colour up from the glyph alone. Keep the ramp in sync with BinaryPortrait.jsx.
GLYPH_RAMP = [
    "@W",  # 0 darkest (hair, beard)
    "M#",
    "B8&",
    "%Q$",
    "0DN",
    "XKA",
    "96G",
    "Zbd",
    "kh4",
    "aeo",
    "x3?",
    "7c+",
    "=*v",
    "~<>",
    ":;-",
    ".'`",  # 15 lightest (background field)
]
FAINT = (196, 194, 184)


def _mix(a, b, t):
    return tuple(round(x + (y - x) * t) for x, y in zip(a, b))


def tone_color(tone: int) -> tuple[int, int, int]:
    return _mix(INK, FAINT, tone / (TONES - 1))


def glyph_tone(glyph: str) -> int:
    return next(t for t, group in enumerate(GLYPH_RAMP) if glyph in group)


def grid_geometry() -> tuple[ImageFont.FreeTypeFont, float, float, int, int]:
    """Font plus cell width/height and column/row counts for the canvas size."""
    cell_w = WIDTH / GRID_COLS
    cell_h = cell_w * CELL_ASPECT
    rows = int(HEIGHT // cell_h)
    font = load_font(MONO_FONTS, max(6, round(cell_h / 1.2)))
    return font, cell_w, cell_h, GRID_COLS, rows


def build_cells(mask: Image.Image, seed: str, photo_mode: bool, cols: int, rows: int) -> str:
    """Return the grid as one string of glyphs, row by row (length cols*rows)."""
    rng = random.Random(seed)  # same name -> same grid every run
    if photo_mode:
        mask = mask.filter(ImageFilter.UnsharpMask(*PHOTO_LOCAL_CONTRAST)).filter(ImageFilter.UnsharpMask(*PHOTO_SHARPEN))
    small = mask.resize((cols, rows), Image.Resampling.BOX)  # one sample per cell
    codes = []
    for row in range(rows):
        for col in range(cols):
            value = small.getpixel((col, row)) / 255  # 0 = dark, 1 = light
            if photo_mode:
                lo, hi = PHOTO_CONTRAST
                value = min(1.0, max(0.0, (value - lo) / (hi - lo))) ** PHOTO_GAMMA
            else:
                value = 0.0 if value < 0.5 else 1.0
            tone = min(TONES - 1, int(value * TONES))
            codes.append(rng.choice(GLYPH_RAMP[tone]))
    return "".join(codes)


def draw_cells(cells: str, font, cell_w: float, cell_h: float, cols: int, rows: int) -> Image.Image:
    """Static render of a cell grid (used for the .webp files)."""
    off_x = (WIDTH - cols * cell_w) / 2
    off_y = (HEIGHT - rows * cell_h) / 2
    canvas = Image.new("RGB", (WIDTH, HEIGHT), PAPER)
    draw = ImageDraw.Draw(canvas)
    for i, code in enumerate(cells):
        x = off_x + (i % cols) * cell_w
        y = off_y + (i // cols) * cell_h
        draw.text((x + cell_w / 2, y + cell_h / 2), code, fill=tone_color(glyph_tone(code)), font=font, anchor="mm")
    return canvas


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument(
        "--photo",
        action="append",
        default=[],
        metavar="NAME=PATH",
        help="Use a real photo for a member, e.g. --photo hemanth=me.jpg (repeatable)",
    )
    args = parser.parse_args()

    photos: dict[str, Path] = {}
    for item in args.photo:
        name, _, path = item.partition("=")
        if not path:
            parser.error(f"--photo expects NAME=PATH, got {item!r}")
        if not Path(path).is_file():
            parser.error(f"Photo not found: {path}")
        photos[name.strip().lower()] = Path(path)

    unknown = set(photos) - {m.lower() for m in MEMBERS}
    if unknown:
        parser.error(f"Unknown member(s): {', '.join(sorted(unknown))}. Expected one of: {', '.join(MEMBERS)}")

    font, cell_w, cell_h, cols, rows = grid_geometry()
    art: dict[str, str] = {}

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    for name in MEMBERS:
        key = name.lower()
        if key in photos:
            rgb = framed_photo(photos[key], PHOTO_FRAMING.get(key, DEFAULT_FRAMING))
            cells = build_cells(photo_mask(rgb), key, True, cols, rows)
            source = f"photo {photos[key].name}"
            # Web-sized copy of the photo, same framing as the art, for the "View photo" toggle
            photo_out = OUT_DIR / f"{key}-photo.webp"
            rgb.save(photo_out, "WEBP", quality=80, method=6)
            print(f"{'':<10}    {'':<24} -> {photo_out.relative_to(ROOT)} ({photo_out.stat().st_size // 1024} KB)")
        else:
            cells = build_cells(initial_mask(name[0]), key, False, cols, rows)
            source = f"initial '{name[0]}'"
        art[key] = cells

        out = OUT_DIR / f"{key}.webp"
        draw_cells(cells, font, cell_w, cell_h, cols, rows).save(out, "WEBP", quality=88, method=6)
        print(f"{name:<10} <- {source:<24} -> {out.relative_to(ROOT)} ({out.stat().st_size // 1024} KB)")

    JSON_OUT.write_text(json.dumps({"cols": cols, "rows": rows, "tones": TONES, "members": art}), encoding="utf-8")
    print(f"Grid {cols}x{rows} for {len(art)} members -> {JSON_OUT.relative_to(ROOT)} ({JSON_OUT.stat().st_size // 1024} KB)")

if __name__ == "__main__":
    main()
