from __future__ import annotations

import hashlib
import html
import json
from pathlib import Path
from typing import Any

from PIL import Image, ImageDraw, ImageFont

BASE_DIR = Path(__file__).resolve().parent.parent.parent
SEED_FILE = Path(__file__).resolve().parent / "seeds" / "seed_data.json"
PUBLIC_STORAGE_DIR = BASE_DIR / "storage" / "public"

WIDTH = 800
HEIGHT = 600

# Pickwise design tokens (Paper / Ink / Deep Teal / Marigold / Slate)
BG_TOP = (246, 247, 245)
BG_BOTTOM = (234, 238, 235)
CARD_BORDER = (222, 228, 224)
INK = (23, 33, 43)
SLATE = (91, 103, 115)
TEAL = (15, 94, 90)
TEAL_LIGHT = (63, 182, 174)
MARIGOLD = (242, 177, 52)
CHASSIS_DARK = (31, 41, 51)
CHASSIS_MID = (51, 65, 80)
CHASSIS_LIGHT = (212, 219, 224)
SCREEN_DARK = (16, 24, 34)
WHITE = (255, 255, 255)

CATEGORY_ACCENTS: dict[str, tuple[int, int, int]] = {
    "smartphones": (15, 94, 90),
    "laptops": (30, 64, 105),
    "headphones": (122, 73, 24),
    "monitors": (24, 88, 96),
    "keyboards": (55, 65, 81),
    "smartwatches": (36, 107, 65),
}

FONT_CANDIDATES_REGULAR = [
    "C:/Windows/Fonts/segoeui.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
]

FONT_CANDIDATES_BOLD = [
    "C:/Windows/Fonts/segoeuib.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
]


def _load_font(size: int, bold: bool = False) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    candidates = FONT_CANDIDATES_BOLD if bold else FONT_CANDIDATES_REGULAR
    for path in candidates:
        if Path(path).is_file():
            try:
                return ImageFont.truetype(path, size=size)
            except OSError:
                continue
    return ImageFont.load_default(size=size)


def _variant_accent(slug: str, category_slug: str) -> tuple[int, int, int]:
    digest = hashlib.sha256(slug.encode("utf-8")).digest()
    base = CATEGORY_ACCENTS.get(category_slug, TEAL)
    r = max(20, min(220, base[0] + (digest[0] % 35) - 17))
    g = max(20, min(220, base[1] + (digest[1] % 35) - 17))
    b = max(20, min(220, base[2] + (digest[2] % 35) - 17))
    return (r, g, b)


def _draw_background(img: Image.Image) -> None:
    draw = ImageDraw.Draw(img)
    for y in range(HEIGHT):
        ratio = y / max(1, HEIGHT - 1)
        r = int(BG_TOP[0] + (BG_BOTTOM[0] - BG_TOP[0]) * ratio)
        g = int(BG_TOP[1] + (BG_BOTTOM[1] - BG_TOP[1]) * ratio)
        b = int(BG_TOP[2] + (BG_BOTTOM[2] - BG_TOP[2]) * ratio)
        draw.line([(0, y), (WIDTH, y)], fill=(r, g, b))

    # Subtle outer frame and soft radial-like ellipse shadow under device
    draw.rounded_rectangle(
        [18, 18, WIDTH - 18, HEIGHT - 18],
        radius=24,
        outline=CARD_BORDER,
        width=2,
    )
    draw.ellipse([210, 445, 590, 488], fill=(218, 224, 220))


def _draw_pill(
    draw: ImageDraw.ImageDraw,
    xy: tuple[int, int],
    text: str,
    font: ImageFont.FreeTypeFont | ImageFont.ImageFont,
    align_right: bool = False,
) -> None:
    bbox = draw.textbbox((0, 0), text, font=font)
    tw = bbox[2] - bbox[0]
    th = bbox[3] - bbox[1]
    pad_x, pad_y = 14, 7
    w = tw + pad_x * 2
    h = th + pad_y * 2
    x0 = xy[0] - w if align_right else xy[0]
    y0 = xy[1]
    draw.rounded_rectangle(
        [x0, y0, x0 + w, y0 + h],
        radius=h // 2,
        fill=WHITE,
        outline=CARD_BORDER,
        width=1,
    )
    draw.text((x0 + pad_x - bbox[0], y0 + pad_y - bbox[1]), text, fill=SLATE, font=font)


def _draw_smartphone(draw: ImageDraw.ImageDraw, accent: tuple[int, int, int]) -> None:
    # Phone body
    draw.rounded_rectangle(
        [302, 102, 498, 464], radius=32, fill=CHASSIS_DARK, outline=CHASSIS_MID, width=3
    )
    draw.rounded_rectangle([312, 112, 488, 454], radius=24, fill=SCREEN_DARK)
    # Screen gradient accent bar
    draw.rounded_rectangle([326, 146, 474, 326], radius=16, fill=accent)
    draw.ellipse([348, 174, 452, 278], fill=TEAL_LIGHT)
    draw.ellipse([372, 198, 428, 254], fill=MARIGOLD)
    # UI widgets on phone screen
    draw.rounded_rectangle([326, 342, 474, 386], radius=10, fill=(28, 39, 52))
    draw.rounded_rectangle([326, 398, 424, 430], radius=10, fill=(28, 39, 52))
    draw.rounded_rectangle([432, 398, 474, 430], radius=10, fill=MARIGOLD)
    # Dynamic island / camera pill
    draw.rounded_rectangle([374, 122, 426, 134], radius=6, fill=(10, 14, 20))


def _draw_laptop(draw: ImageDraw.ImageDraw, accent: tuple[int, int, int]) -> None:
    # Display lid
    draw.rounded_rectangle(
        [188, 118, 612, 376], radius=16, fill=CHASSIS_DARK, outline=CHASSIS_MID, width=3
    )
    draw.rounded_rectangle([202, 132, 598, 360], radius=8, fill=SCREEN_DARK)
    # Screen abstract wave / accent
    draw.polygon([(202, 360), (202, 260), (380, 220), (598, 285), (598, 360)], fill=accent)
    draw.ellipse([522, 152, 574, 204], fill=MARIGOLD)
    # Webcam dot
    draw.ellipse([396, 122, 404, 130], fill=SLATE)
    # Keyboard deck (trapezoid)
    draw.polygon(
        [(188, 376), (612, 376), (648, 454), (152, 454)], fill=CHASSIS_MID, outline=CHASSIS_DARK
    )
    # Key rows
    for row in range(3):
        y0 = 386 + row * 12
        for col in range(11):
            x0 = 208 + col * 35
            draw.rounded_rectangle([x0, y0, x0 + 28, y0 + 8], radius=2, fill=CHASSIS_DARK)
    # Trackpad
    draw.rounded_rectangle([346, 425, 454, 447], radius=4, fill=(72, 86, 102))


def _draw_headphones(draw: ImageDraw.ImageDraw, accent: tuple[int, int, int]) -> None:
    # Headband arc
    draw.arc([252, 118, 548, 398], start=185, end=355, fill=CHASSIS_DARK, width=22)
    draw.arc([262, 128, 538, 388], start=190, end=350, fill=accent, width=8)
    # Left & right yokes
    draw.rounded_rectangle([252, 250, 274, 326], radius=8, fill=CHASSIS_MID)
    draw.rounded_rectangle([526, 250, 548, 326], radius=8, fill=CHASSIS_MID)
    # Earcups
    draw.rounded_rectangle(
        [224, 288, 294, 434], radius=34, fill=CHASSIS_DARK, outline=CHASSIS_MID, width=3
    )
    draw.rounded_rectangle([268, 298, 304, 424], radius=18, fill=accent)
    draw.rounded_rectangle(
        [506, 288, 576, 434], radius=34, fill=CHASSIS_DARK, outline=CHASSIS_MID, width=3
    )
    draw.rounded_rectangle([496, 298, 532, 424], radius=18, fill=accent)
    # Accent ring
    draw.ellipse([236, 336, 272, 372], outline=MARIGOLD, width=3)
    draw.ellipse([528, 336, 564, 372], outline=MARIGOLD, width=3)


def _draw_monitor(draw: ImageDraw.ImageDraw, accent: tuple[int, int, int]) -> None:
    # Panel
    draw.rounded_rectangle(
        [168, 114, 632, 388], radius=14, fill=CHASSIS_DARK, outline=CHASSIS_MID, width=3
    )
    draw.rounded_rectangle([182, 128, 618, 372], radius=6, fill=SCREEN_DARK)
    # Color calibration / split display graphic
    draw.rounded_rectangle([206, 152, 412, 348], radius=8, fill=accent)
    draw.rounded_rectangle([428, 152, 594, 242], radius=8, fill=(28, 39, 52))
    draw.rounded_rectangle([428, 256, 594, 348], radius=8, fill=(28, 39, 52))
    draw.ellipse([274, 206, 346, 278], fill=MARIGOLD)
    # Stand neck and base
    draw.rectangle([382, 388, 418, 438], fill=CHASSIS_MID)
    draw.rounded_rectangle([310, 434, 490, 452], radius=8, fill=CHASSIS_DARK)


def _draw_keyboard(draw: ImageDraw.ImageDraw, accent: tuple[int, int, int]) -> None:
    # Frame
    draw.rounded_rectangle(
        [156, 178, 644, 392], radius=18, fill=CHASSIS_DARK, outline=CHASSIS_MID, width=3
    )
    draw.rounded_rectangle([170, 192, 630, 378], radius=10, fill=(21, 29, 38))
    # Keys grid
    rows = 5
    cols = 13
    key_w, key_h, gap = 30, 28, 4
    start_x, start_y = 182, 206
    for r in range(rows):
        for c in range(cols):
            if r == 4 and 4 <= c <= 8:
                if c == 4:
                    x0 = start_x + c * (key_w + gap)
                    y0 = start_y + r * (key_h + gap)
                    draw.rounded_rectangle(
                        [x0, y0, x0 + key_w * 5 + gap * 4, y0 + key_h],
                        radius=5,
                        fill=CHASSIS_MID,
                    )
                continue
            x0 = start_x + c * (key_w + gap)
            y0 = start_y + r * (key_h + gap)
            fill = (
                MARIGOLD
                if (r == 0 and c == 0)
                else (accent if (r == 2 and c == 12) else CHASSIS_MID)
            )
            draw.rounded_rectangle([x0, y0, x0 + key_w, y0 + key_h], radius=5, fill=fill)
    # Rotary knob
    draw.ellipse([592, 204, 620, 232], fill=TEAL_LIGHT, outline=WHITE, width=2)


def _draw_smartwatch(draw: ImageDraw.ImageDraw, accent: tuple[int, int, int]) -> None:
    # Straps
    draw.rounded_rectangle([344, 102, 456, 188], radius=16, fill=CHASSIS_MID)
    draw.rounded_rectangle([344, 376, 456, 462], radius=16, fill=CHASSIS_MID)
    # Watch body
    draw.rounded_rectangle(
        [310, 168, 490, 396], radius=44, fill=CHASSIS_DARK, outline=CHASSIS_MID, width=4
    )
    draw.rounded_rectangle([326, 184, 474, 380], radius=34, fill=SCREEN_DARK)
    # Crown
    draw.rounded_rectangle([490, 232, 506, 268], radius=5, fill=MARIGOLD)
    # Activity rings
    draw.arc([350, 222, 450, 322], start=270, end=200, fill=accent, width=10)
    draw.arc([366, 238, 434, 306], start=270, end=140, fill=TEAL_LIGHT, width=9)
    draw.arc([382, 254, 418, 290], start=270, end=90, fill=MARIGOLD, width=8)
    # Metric bar
    draw.rounded_rectangle([354, 338, 446, 356], radius=6, fill=(28, 39, 52))


CATEGORY_PAINTERS = {
    "smartphones": _draw_smartphone,
    "laptops": _draw_laptop,
    "headphones": _draw_headphones,
    "monitors": _draw_monitor,
    "keyboards": _draw_keyboard,
    "smartwatches": _draw_smartwatch,
}


def render_product_image(
    dest: Path,
    *,
    name: str,
    slug: str,
    brand_name: str,
    category_slug: str,
) -> None:
    img = Image.new("RGB", (WIDTH, HEIGHT), BG_TOP)
    _draw_background(img)
    draw = ImageDraw.Draw(img)

    font_pill = _load_font(16, bold=True)
    font_title = _load_font(22, bold=True)

    _draw_pill(draw, (42, 40), brand_name, font_pill, align_right=False)
    _draw_pill(draw, (WIDTH - 42, 40), "Front View", font_pill, align_right=True)

    accent = _variant_accent(slug, category_slug)
    painter = CATEGORY_PAINTERS.get(category_slug, _draw_laptop)
    painter(draw, accent)

    # Bottom product label centered
    display_name = name if len(name) <= 44 else f"{name[:41]}..."
    bbox = draw.textbbox((0, 0), display_name, font=font_title)
    tw = bbox[2] - bbox[0]
    draw.text(((WIDTH - tw) // 2, 522), display_name, fill=INK, font=font_title)

    dest.parent.mkdir(parents=True, exist_ok=True)
    img.save(dest, format="WEBP", quality=88, method=4)


def render_badge_svg(dest: Path, *, title: str, subtitle: str, accent_hex: str = "#0F5E5A") -> None:
    safe_title = html.escape(title)
    safe_sub = html.escape(subtitle)
    initials = html.escape("".join(word[0] for word in title.split()[:2]).upper() or "PW")
    svg = (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 120" fill="none">'
        '<rect width="240" height="120" rx="16" fill="#F6F7F5" stroke="#E2E6E3" stroke-width="2"/>'
        f'<rect x="20" y="34" width="52" height="52" rx="12" fill="{accent_hex}"/>'
        f'<text x="46" y="67" text-anchor="middle" font-family="system-ui,sans-serif" '
        f'font-size="20" font-weight="700" fill="#FFFFFF">{initials}</text>'
        f'<text x="88" y="56" font-family="system-ui,sans-serif" font-size="16" '
        f'font-weight="700" fill="#17212B">{safe_title}</text>'
        f'<text x="88" y="78" font-family="system-ui,sans-serif" font-size="12" '
        f'fill="#5B6773">{safe_sub}</text>'
        "</svg>\n"
    )
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text(svg, encoding="utf-8")


def _svg_device_artwork(category_slug: str, accent_hex: str, *, overview: bool) -> str:
    if category_slug == "smartphones":
        if overview:
            return (
                '<rect x="278" y="108" width="176" height="332" rx="28" '
                'fill="#1F2933" stroke="#334150" stroke-width="3"/>'
                '<rect x="290" y="120" width="152" height="308" rx="20" fill="#101822"/>'
                f'<rect x="304" y="150" width="124" height="156" rx="14" fill="{accent_hex}"/>'
                '<circle cx="366" cy="228" r="34" fill="#3FB6AE"/>'
                '<rect x="380" y="130" width="160" height="316" rx="28" '
                'fill="#2A3642" stroke="#334150" stroke-width="3"/>'
                '<rect x="402" y="154" width="66" height="72" rx="14" fill="#101822"/>'
                '<circle cx="422" cy="176" r="11" fill="#334150"/>'
                '<circle cx="448" cy="176" r="11" fill="#334150"/>'
                '<circle cx="422" cy="204" r="11" fill="#F2B134"/>'
            )
        return (
            '<rect x="302" y="102" width="196" height="362" rx="32" '
            'fill="#1F2933" stroke="#334150" stroke-width="3"/>'
            '<rect x="312" y="112" width="176" height="342" rx="24" fill="#101822"/>'
            f'<rect x="326" y="146" width="148" height="180" rx="16" fill="{accent_hex}"/>'
            '<circle cx="400" cy="226" r="46" fill="#3FB6AE"/>'
            '<circle cx="400" cy="226" r="24" fill="#F2B134"/>'
            '<rect x="326" y="342" width="148" height="44" rx="10" fill="#1C2734"/>'
            '<rect x="326" y="398" width="98" height="32" rx="10" fill="#1C2734"/>'
            '<rect x="432" y="398" width="42" height="32" rx="10" fill="#F2B134"/>'
            '<rect x="374" y="122" width="52" height="12" rx="6" fill="#0A0E14"/>'
        )
    if category_slug == "headphones":
        if overview:
            return (
                '<path d="M235 285 C235 165 565 165 565 285" '
                'stroke="#1F2933" stroke-width="22" stroke-linecap="round"/>'
                f'<path d="M245 280 C245 178 555 178 555 280" '
                f'stroke="{accent_hex}" stroke-width="8" stroke-linecap="round"/>'
                '<rect x="208" y="275" width="76" height="150" rx="36" '
                'fill="#1F2933" stroke="#334150" stroke-width="3"/>'
                '<rect x="516" y="275" width="76" height="150" rx="36" '
                'fill="#1F2933" stroke="#334150" stroke-width="3"/>'
                '<circle cx="246" cy="348" r="22" stroke="#F2B134" stroke-width="3"/>'
                '<circle cx="554" cy="348" r="22" stroke="#F2B134" stroke-width="3"/>'
                '<rect x="334" y="366" width="132" height="72" rx="24" '
                'fill="#334150" stroke="#1F2933" stroke-width="3"/>'
                '<circle cx="400" cy="402" r="10" fill="#3FB6AE"/>'
            )
        return (
            '<path d="M252 290 C252 145 548 145 548 290" '
            'stroke="#1F2933" stroke-width="22" stroke-linecap="round"/>'
            f'<path d="M262 285 C262 160 538 160 538 285" '
            f'stroke="{accent_hex}" stroke-width="8" stroke-linecap="round"/>'
            '<rect x="224" y="288" width="70" height="146" rx="34" '
            'fill="#1F2933" stroke="#334150" stroke-width="3"/>'
            f'<rect x="268" y="298" width="36" height="126" rx="18" fill="{accent_hex}"/>'
            '<rect x="506" y="288" width="70" height="146" rx="34" '
            'fill="#1F2933" stroke="#334150" stroke-width="3"/>'
            f'<rect x="496" y="298" width="36" height="126" rx="18" fill="{accent_hex}"/>'
            '<circle cx="254" cy="354" r="18" stroke="#F2B134" stroke-width="3"/>'
            '<circle cx="546" cy="354" r="18" stroke="#F2B134" stroke-width="3"/>'
        )
    if category_slug == "monitors":
        return (
            '<rect x="168" y="114" width="464" height="274" rx="14" '
            'fill="#1F2933" stroke="#334150" stroke-width="3"/>'
            '<rect x="182" y="128" width="436" height="244" rx="6" fill="#101822"/>'
            f'<rect x="206" y="152" width="206" height="196" rx="8" fill="{accent_hex}"/>'
            '<rect x="428" y="152" width="166" height="90" rx="8" fill="#1C2734"/>'
            '<rect x="428" y="256" width="166" height="92" rx="8" fill="#1C2734"/>'
            '<circle cx="310" cy="242" r="36" fill="#F2B134"/>'
            '<rect x="382" y="388" width="36" height="50" fill="#334150"/>'
            '<rect x="310" y="434" width="180" height="18" rx="8" fill="#1F2933"/>'
        )
    if category_slug == "keyboards":
        return (
            '<rect x="156" y="178" width="488" height="214" rx="18" '
            'fill="#1F2933" stroke="#334150" stroke-width="3"/>'
            '<rect x="170" y="192" width="460" height="186" rx="10" fill="#151D26"/>'
            '<rect x="184" y="206" width="34" height="30" rx="5" fill="#F2B134"/>'
            '<rect x="224" y="206" width="340" height="30" rx="5" fill="#334150"/>'
            f'<rect x="570" y="206" width="44" height="30" rx="5" fill="{accent_hex}"/>'
            '<rect x="184" y="244" width="430" height="30" rx="5" fill="#334150"/>'
            '<rect x="184" y="282" width="380" height="30" rx="5" fill="#334150"/>'
            '<rect x="570" y="282" width="44" height="30" rx="5" fill="#3FB6AE"/>'
            '<rect x="260" y="324" width="240" height="32" rx="6" fill="#334150"/>'
            '<circle cx="606" cy="220" r="14" fill="#3FB6AE" stroke="#FFFFFF" stroke-width="2"/>'
        )
    if category_slug == "smartwatches":
        return (
            '<rect x="344" y="102" width="112" height="86" rx="16" fill="#334150"/>'
            '<rect x="344" y="376" width="112" height="86" rx="16" fill="#334150"/>'
            '<rect x="310" y="168" width="180" height="228" rx="44" '
            'fill="#1F2933" stroke="#334150" stroke-width="4"/>'
            '<rect x="326" y="184" width="148" height="196" rx="34" fill="#101822"/>'
            '<rect x="490" y="232" width="16" height="36" rx="5" fill="#F2B134"/>'
            f'<circle cx="400" cy="272" r="46" stroke="{accent_hex}" stroke-width="10"/>'
            '<circle cx="400" cy="272" r="32" stroke="#3FB6AE" stroke-width="9"/>'
            '<circle cx="400" cy="272" r="18" stroke="#F2B134" stroke-width="8"/>'
            '<rect x="354" y="338" width="92" height="18" rx="6" fill="#1C2734"/>'
        )
    # Default: laptops
    return (
        '<rect x="188" y="118" width="424" height="258" rx="16" '
        'fill="#1F2933" stroke="#334150" stroke-width="3"/>'
        '<rect x="202" y="132" width="396" height="228" rx="8" fill="#101822"/>'
        f'<polygon points="202,360 202,260 380,220 598,285 598,360" fill="{accent_hex}"/>'
        '<circle cx="548" cy="178" r="26" fill="#F2B134"/>'
        '<circle cx="400" cy="126" r="4" fill="#5B6773"/>'
        '<polygon points="188,376 612,376 648,454 152,454" '
        'fill="#334150" stroke="#1F2933" stroke-width="2"/>'
        '<rect x="346" y="425" width="108" height="22" rx="4" fill="#485666"/>'
    )


def render_product_svg(
    dest: Path,
    *,
    name: str,
    slug: str,
    brand_name: str,
    category_slug: str,
    view_label: str = "Front View",
    overview: bool = False,
) -> None:
    accent = _variant_accent(slug, category_slug)
    accent_hex = f"#{accent[0]:02x}{accent[1]:02x}{accent[2]:02x}"
    safe_brand = html.escape(brand_name)
    safe_view = html.escape(view_label)
    display_name = name if len(name) <= 44 else f"{name[:41]}..."
    safe_name = html.escape(display_name)
    artwork = _svg_device_artwork(category_slug, accent_hex, overview=overview)

    svg = (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" fill="none">'
        "<defs>"
        '<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">'
        '<stop offset="0%" stop-color="#F6F7F5"/>'
        '<stop offset="100%" stop-color="#EAEEEC"/>'
        "</linearGradient>"
        "</defs>"
        '<rect width="800" height="600" fill="url(#bg)"/>'
        '<rect x="18" y="18" width="764" height="564" rx="24" stroke="#DEE4E0" stroke-width="2"/>'
        '<ellipse cx="400" cy="466" rx="190" ry="20" fill="#DAE0DC"/>'
        '<rect x="42" y="38" width="128" height="32" rx="16" fill="#FFFFFF" stroke="#DEE4E0"/>'
        '<text x="106" y="59" text-anchor="middle" font-family="system-ui,sans-serif" '
        f'font-size="14" font-weight="700" fill="#5B6773">{safe_brand}</text>'
        '<rect x="630" y="38" width="128" height="32" rx="16" fill="#FFFFFF" stroke="#DEE4E0"/>'
        '<text x="694" y="59" text-anchor="middle" font-family="system-ui,sans-serif" '
        f'font-size="14" font-weight="700" fill="#5B6773">{safe_view}</text>'
        f"{artwork}"
        '<text x="400" y="536" text-anchor="middle" font-family="system-ui,sans-serif" '
        f'font-size="22" font-weight="700" fill="#17212B">{safe_name}</text>'
        "</svg>\n"
    )
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text(svg, encoding="utf-8")


def ensure_media_assets(
    storage_dir: Path = PUBLIC_STORAGE_DIR,
    seed_file: Path = SEED_FILE,
    *,
    overwrite: bool = False,
) -> int:
    """Generate deterministic product, brand, and category assets if missing."""
    if not seed_file.is_file():
        return 0

    with seed_file.open(encoding="utf-8") as f:
        data: dict[str, Any] = json.load(f)

    brands_dir = storage_dir / "brands"
    categories_dir = storage_dir / "categories"
    products_dir = storage_dir / "products"

    brand_names: dict[str, str] = {}
    created = 0

    for b in data.get("brands", []):
        slug = str(b["slug"])
        name = str(b["name"])
        brand_names[slug] = name
        target = brands_dir / f"{slug}.svg"
        if overwrite or not target.is_file():
            render_badge_svg(target, title=name, subtitle="Verified brand", accent_hex="#0F5E5A")
            created += 1

    for c in data.get("categories", []):
        slug = str(c["slug"])
        name = str(c["name"])
        target = categories_dir / f"{slug}.svg"
        if overwrite or not target.is_file():
            render_badge_svg(target, title=name, subtitle="Hardware category", accent_hex="#17212B")
            created += 1

    for cat_slug, cat_catalog in data.get("catalog", {}).items():
        for p in cat_catalog.get("products", []):
            slug = str(p["slug"])
            name = str(p["name"])
            brand_slug = str(p.get("brand_slug", ""))
            brand_name = brand_names.get(brand_slug, brand_slug.replace("-", " ").title())
            webp_target = products_dir / f"{slug}-1.webp"
            if overwrite or not webp_target.is_file():
                render_product_image(
                    webp_target,
                    name=name,
                    slug=slug,
                    brand_name=brand_name,
                    category_slug=cat_slug,
                )
                created += 1

            front_svg_target = products_dir / slug / "front.svg"
            if overwrite or not front_svg_target.is_file():
                render_product_svg(
                    front_svg_target,
                    name=name,
                    slug=slug,
                    brand_name=brand_name,
                    category_slug=cat_slug,
                    view_label="Front View",
                    overview=False,
                )
                created += 1

            overview_svg_target = products_dir / slug / "overview.svg"
            if overwrite or not overview_svg_target.is_file():
                render_product_svg(
                    overview_svg_target,
                    name=name,
                    slug=slug,
                    brand_name=brand_name,
                    category_slug=cat_slug,
                    view_label="Overview",
                    overview=True,
                )
                created += 1

    return created


if __name__ == "__main__":
    count = ensure_media_assets(overwrite=True)
    print(f"Generated {count} media assets in {PUBLIC_STORAGE_DIR}")
