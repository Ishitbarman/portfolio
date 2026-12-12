# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = [
#   "opencv-python-headless>=4.10,<5",
#   "numpy>=1.26,<3",
#   "pillow>=11.3",
#   "rembg[cpu]>=2.0.60",
# ]
# ///
"""
Process raw photos from ./me (gitignored) into optimized assets in public/images.

Run:  uv run --python 3.12 scripts/process-images.py [--preview-dir DIR]

Steps
  1. Inpaint the small sparkle watermark (bottom-right) out of the 4 side portraits.
  2. Remove backgrounds (rembg, birefnet-portrait) for the hub portrait and both hacker images.
  3. Align the masked hacker image to the unmasked one by eye position (similarity transform),
     crop both to their shared area, and composite them onto the cyber background.
  4. Feather the edges of the web and AI portraits into transparency, so they blend into the theme bg.
  5. Export AVIF + WebP (+ JPEG headshot for OG images) and write src/data/images.json with
     width/height and tiny blur placeholders.
"""

from __future__ import annotations

import argparse
import base64
import io
import json
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "me"
OUT = ROOT / "public" / "images"
MANIFEST = ROOT / "src" / "data" / "images.json"

SIDE_PORTRAITS = {
    "web": "Web Dev.png",
    "ai": "AI_portfolio.png",
    "cyber": "Hacker_final.png",
    "cyber-masked": "Hacker_initial.png",
}
HUB = "potrait.png"
HEADSHOT = "ishit-portrait-1-headshot-window-light.jpg"

# Watermark region in the 895x1120 side portraits (sparkle centred near 775,1000).
WM_ROI = (725, 950, 825, 1050)  # x0, y0, x1, y1

# Fallback eye centres (left, right) measured by hand, used if detection fails.
MANUAL_EYES = {
    "cyber-masked": ((383.0, 370.0), (512.0, 370.0)),
    "cyber": ((392.0, 331.0), (507.0, 331.0)),
}

CYBER_BG = (5, 5, 5)          # #050505
CYBER_GLOW = (229, 55, 43)    # #E5372B (ember red)


# ---------------------------------------------------------------- helpers
def load_rgb(path: Path) -> np.ndarray:
    img = Image.open(path).convert("RGB")
    return np.array(img)


def to_pil(arr: np.ndarray) -> Image.Image:
    mode = "RGBA" if arr.shape[2] == 4 else "RGB"
    return Image.fromarray(arr.astype(np.uint8), mode)


def blur_placeholder(img: Image.Image) -> str:
    w = 16
    h = max(1, round(img.height * w / img.width))
    small = img.resize((w, h), Image.LANCZOS)
    buf = io.BytesIO()
    small.save(buf, "WEBP", quality=40)
    return "data:image/webp;base64," + base64.b64encode(buf.getvalue()).decode()


def export(name: str, img: Image.Image, manifest: dict, max_w: int | None = None, alt: str = "") -> None:
    if max_w and img.width > max_w:
        img = img.resize((max_w, round(img.height * max_w / img.width)), Image.LANCZOS)
    OUT.mkdir(parents=True, exist_ok=True)
    img.save(OUT / f"{name}.avif", "AVIF", quality=62, speed=4)
    img.save(OUT / f"{name}.webp", "WEBP", quality=80, method=6)
    manifest[name] = {
        "avif": f"/images/{name}.avif",
        "webp": f"/images/{name}.webp",
        "width": img.width,
        "height": img.height,
        "blurDataURL": blur_placeholder(img),
        "alt": alt,
    }
    print(f"  exported {name}: {img.width}x{img.height}")


# ---------------------------------------------------------------- 1. watermark
def remove_watermark(rgb: np.ndarray, name: str, preview: Path | None) -> np.ndarray:
    x0, y0, x1, y1 = WM_ROI
    roi = rgb[y0:y1, x0:x1]
    gray = cv2.cvtColor(roi, cv2.COLOR_RGB2GRAY).astype(np.int16)
    # The sparkle is a flat light-grey star on dark clothing: far brighter than the
    # ROI's typical (median) fabric value.
    base = int(np.median(gray))
    mask_roi = ((gray - base) > 35).astype(np.uint8) * 255
    # Keep only the largest blob (the star), ignore stray highlights.
    n, labels, stats, _ = cv2.connectedComponentsWithStats(mask_roi)
    if n > 1:
        biggest = 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))
        mask_roi = (labels == biggest).astype(np.uint8) * 255
    mask_roi = cv2.dilate(mask_roi, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (13, 13)))
    area = int((mask_roi > 0).sum())
    mask = np.zeros(rgb.shape[:2], np.uint8)
    mask[y0:y1, x0:x1] = mask_roi
    bgr = cv2.cvtColor(rgb, cv2.COLOR_RGB2BGR)
    # Low frequencies (colour, shading) from Telea inpainting ...
    fixed = cv2.inpaint(bgr, mask, 9, cv2.INPAINT_TELEA).astype(np.float32)
    # ... plus high-frequency fabric texture borrowed from a clean patch to the left,
    # so the filled area has real weave instead of a smooth smudge.
    # Pick the donor offset whose texture around the hole best matches the original ring.
    src_f = bgr.astype(np.float32)
    hf = src_f - cv2.GaussianBlur(src_f, (0, 0), 3)
    ring = (cv2.dilate(mask, np.ones((25, 25), np.uint8)) > 0) & (mask == 0)
    best_shift, best_err = (0, 70), 1e9
    for dy in (-80, -55, 0, 55, 80):
        for dx in (-90, -65, 0, 65, 90):
            if dx == 0 and dy == 0:
                continue
            shifted = np.roll(hf, (dy, dx), axis=(0, 1))
            # the donor area itself must be clean (no star) and similar in texture energy
            if (np.roll(mask, (dy, dx), axis=(0, 1)) & mask).any():
                continue
            err = float(np.abs(np.abs(shifted[ring]) - np.abs(hf[ring])).mean())
            err += 0.5 * abs(float(np.abs(shifted[mask > 0]).mean()) - float(np.abs(hf[ring]).mean()))
            if err < best_err:
                best_shift, best_err = (dy, dx), err
    detail = np.roll(hf, best_shift, axis=(0, 1)) * 0.8
    soft = cv2.GaussianBlur(mask.astype(np.float32) / 255.0, (0, 0), 3.5)[..., None]
    fixed = fixed + detail * soft
    # Feather the boundary between the original and the filled area.
    blended = bgr.astype(np.float32) * (1 - soft) + fixed * soft
    out = cv2.cvtColor(np.clip(blended, 0, 255).astype(np.uint8), cv2.COLOR_BGR2RGB)
    print(f"  watermark mask for {name}: {area}px, texture donor offset {best_shift}")
    if preview:
        pad = 40
        crop = (slice(y0 - pad, y1 + pad), slice(x0 - pad, x1 + pad))
        before = rgb[crop]
        after = out[crop]
        pair = np.concatenate([before, np.full((before.shape[0], 8, 3), 255, np.uint8), after], axis=1)
        pair = cv2.resize(pair, None, fx=3, fy=3, interpolation=cv2.INTER_NEAREST)
        Image.fromarray(pair).save(preview / f"watermark-{name}.png")
    return out


# ---------------------------------------------------------------- 2. background removal
_session = None


def cutout(rgb: np.ndarray) -> np.ndarray:
    global _session
    from rembg import new_session, remove

    if _session is None:
        _session = new_session("birefnet-portrait")
    result = remove(Image.fromarray(rgb), session=_session, post_process_mask=True)
    return np.array(result.convert("RGBA"))


def clean_edges(rgba: np.ndarray, erode_px: int = 2) -> np.ndarray:
    """Remove the background-coloured fringe ("halo") around a cutout.

    1. Erode the alpha a couple of pixels and re-soften it slightly, so the
       matte sits inside the subject instead of on the old background.
    2. Colour decontamination: every pixel in the semi-transparent edge band
       gets its RGB rebuilt from nearby fully opaque interior pixels
       (OpenCV inpaint), so no background light bleeds through.
    """
    alpha = rgba[..., 3]
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * erode_px + 1, 2 * erode_px + 1))
    eroded = cv2.erode(alpha, k)
    soft = cv2.GaussianBlur(eroded, (0, 0), 0.8)
    new_alpha = np.where(eroded > 0, soft, 0).astype(np.uint8)

    rgb = cv2.cvtColor(rgba[..., :3], cv2.COLOR_RGB2BGR)
    solid = (alpha >= 250).astype(np.uint8)
    # band = anything visible that isn't solid interior, widened inward by a pixel
    band = ((new_alpha > 0) & (cv2.erode(solid, np.ones((3, 3), np.uint8)) == 0)).astype(np.uint8) * 255
    fixed = cv2.inpaint(rgb, band, 4, cv2.INPAINT_TELEA)
    out = np.dstack([cv2.cvtColor(fixed, cv2.COLOR_BGR2RGB), new_alpha])
    return out


# ---------------------------------------------------------------- 3. eye alignment
def detect_eyes(rgb: np.ndarray, key: str) -> tuple[tuple[float, float], tuple[float, float]]:
    gray = cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY)
    gray = cv2.equalizeHist(gray)
    h, w = gray.shape
    # Eyes are in the upper-middle band of these portraits.
    band = gray[int(h * 0.22): int(h * 0.45), int(w * 0.25): int(w * 0.75)]
    oy, ox = int(h * 0.22), int(w * 0.25)
    manual = MANUAL_EYES[key]
    if not hasattr(cv2, "CascadeClassifier"):
        print(f"  eyes[{key}] no Haar cascades in this OpenCV build, using manual {manual}")
        return manual
    for cascade_name in ("haarcascade_eye_tree_eyeglasses.xml", "haarcascade_eye.xml"):
        cascade = cv2.CascadeClassifier(cv2.data.haarcascades + cascade_name)
        eyes = cascade.detectMultiScale(band, scaleFactor=1.05, minNeighbors=6, minSize=(30, 30))
        if len(eyes) < 2:
            continue
        centres = sorted(
            [(ox + x + ew / 2, oy + y + eh / 2) for x, y, ew, eh in eyes], key=lambda c: c[0]
        )
        # pick the pair that best matches the expected geometry
        best, best_err = None, 1e9
        for i in range(len(centres)):
            for j in range(i + 1, len(centres)):
                a, b = centres[i], centres[j]
                err = np.hypot(a[0] - manual[0][0], a[1] - manual[0][1]) + np.hypot(
                    b[0] - manual[1][0], b[1] - manual[1][1]
                )
                if err < best_err:
                    best, best_err = (a, b), err
        if best and best_err < 60:
            print(f"  eyes[{key}] detected via {cascade_name}: {best} (vs manual, err {best_err:.1f}px)")
            return best
    print(f"  eyes[{key}] detection failed, using manual {manual}")
    return manual


def similarity(src_eyes, dst_eyes) -> np.ndarray:
    (sx1, sy1), (sx2, sy2) = src_eyes
    (dx1, dy1), (dx2, dy2) = dst_eyes
    sv = np.array([sx2 - sx1, sy2 - sy1])
    dv = np.array([dx2 - dx1, dy2 - dy1])
    scale = np.linalg.norm(dv) / np.linalg.norm(sv)
    angle = np.arctan2(dv[1], dv[0]) - np.arctan2(sv[1], sv[0])
    c, s = scale * np.cos(angle), scale * np.sin(angle)
    R = np.array([[c, -s], [s, c]])
    t = np.array([dx1, dy1]) - R @ np.array([sx1, sy1])
    return np.hstack([R, t[:, None]])


def cyber_background(w: int, h: int) -> np.ndarray:
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    bg = np.empty((h, w, 3), np.float32)
    bg[:] = CYBER_BG
    # smoky ember glow behind the head/shoulders + a fainter low glow
    for cx, cy, r, strength in ((0.5, 0.38, 0.55, 0.30), (0.18, 0.85, 0.45, 0.10), (0.85, 0.7, 0.4, 0.08)):
        d = np.sqrt(((xx / w - cx) / r) ** 2 + ((yy / h - cy) / (r * 1.2)) ** 2)
        g = np.clip(1 - d, 0, 1) ** 2.2 * strength
        bg += g[..., None] * (np.array(CYBER_GLOW, np.float32) - bg)
    rng = np.random.default_rng(3)
    smoke = cv2.GaussianBlur(rng.random((h // 8, w // 8)).astype(np.float32), (0, 0), 3)
    smoke = cv2.resize(smoke, (w, h), interpolation=cv2.INTER_CUBIC)
    bg += ((smoke - smoke.mean()) * 18)[..., None] * np.array([1.0, 0.35, 0.3])
    return np.clip(bg, 0, 255)


def composite(rgba: np.ndarray, bg: np.ndarray) -> np.ndarray:
    a = rgba[..., 3:4].astype(np.float32) / 255.0
    return (rgba[..., :3].astype(np.float32) * a + bg * (1 - a)).astype(np.uint8)


# ---------------------------------------------------------------- 4. edge feather
def feather(rgb: np.ndarray) -> np.ndarray:
    h, w = rgb.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    nx = np.minimum(xx, w - 1 - xx) / (w * 0.16)
    top = yy / (h * 0.10)
    bottom = (h - 1 - yy) / (h * 0.22)
    a = np.clip(np.minimum(np.minimum(nx, top), bottom), 0, 1)
    a = a * a * (3 - 2 * a)  # smoothstep
    return np.dstack([rgb, (a * 255).astype(np.uint8)])


# ---------------------------------------------------------------- main
def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--preview-dir", type=Path, default=None)
    args = ap.parse_args()
    preview: Path | None = args.preview_dir
    if preview:
        preview.mkdir(parents=True, exist_ok=True)

    missing = [f for f in [*SIDE_PORTRAITS.values(), HUB, HEADSHOT] if not (SRC / f).exists()]
    if missing:
        print("Missing source photos in ./me:", missing, file=sys.stderr)
        return 1

    manifest: dict = {}

    print("1. watermark removal")
    clean = {k: remove_watermark(load_rgb(SRC / f), k, preview) for k, f in SIDE_PORTRAITS.items()}

    print("2. web + ai portraits (feathered edges)")
    export("web", to_pil(feather(clean["web"])), manifest, 895,
           "Ishit Barman in a dark jacket, smiling in front of a glass board of wireframe sketches")
    export("ai", to_pil(feather(clean["ai"])), manifest, 895,
           "Ishit Barman smiling in front of a night city window with glowing code reflections")

    print("3. hacker pair: cutout, align, composite")
    final_rgba = cutout(clean["cyber"])
    masked_rgba = cutout(clean["cyber-masked"])
    eyes_final = detect_eyes(clean["cyber"], "cyber")
    eyes_masked = detect_eyes(clean["cyber-masked"], "cyber-masked")
    M = similarity(eyes_masked, eyes_final)
    h, w = final_rgba.shape[:2]
    warped = cv2.warpAffine(masked_rgba, M, (w, h), flags=cv2.INTER_CUBIC,
                            borderMode=cv2.BORDER_CONSTANT, borderValue=(0, 0, 0, 0))
    # coverage mask of the warped source frame -> crop both to the shared area
    cover = cv2.warpAffine(np.full((h, w), 255, np.uint8), M, (w, h), flags=cv2.INTER_NEAREST)
    ys, xs = np.where(cover > 0)
    x0, y0, x1, y1 = xs.min() + 2, ys.min() + 2, xs.max() - 2, ys.max() - 2
    # keep a 4:5 frame
    cw = x1 - x0
    ch = min(y1 - y0, round(cw * 1.25))
    cw = round(ch / 1.25)
    cx = (x0 + x1) // 2
    x0, x1 = cx - cw // 2, cx - cw // 2 + cw
    y1 = y0 + ch
    print(f"  scale {np.hypot(*M[:, 0]):.3f}, shared crop x{x0}-{x1} y{y0}-{y1} ({cw}x{ch})")
    bg = cyber_background(cw, ch)
    final_c = composite(final_rgba[y0:y1, x0:x1], bg)
    masked_c = composite(warped[y0:y1, x0:x1], bg)
    export("cyber", to_pil(final_c), manifest, 895,
           "Ishit Barman in a black hoodie and clear glasses against a dark red background")
    export("cyber-masked", to_pil(masked_c), manifest, 895,
           "Ishit Barman in a black hood with a face mask, only the eyes visible")
    # Transparent, aligned cut-outs for layering in front of the 3D monolith.
    final_cut = clean_edges(np.ascontiguousarray(final_rgba[y0:y1, x0:x1]), erode_px=1)
    masked_cut = clean_edges(np.ascontiguousarray(warped[y0:y1, x0:x1]), erode_px=1)
    export("cyber-cut", to_pil(final_cut), manifest, 895,
           "Ishit Barman in a black hoodie and clear glasses")
    export("cyber-masked-cut", to_pil(masked_cut), manifest, 895,
           "Ishit Barman in a black hood with a face mask, only the eyes visible")
    if preview:
        Image.fromarray(np.concatenate([masked_c, final_c], axis=1)).save(preview / "cyber-pair.png")
        overlay = cv2.addWeighted(masked_c, 0.5, final_c, 0.5, 0)
        for (ex, ey) in eyes_final:
            cv2.circle(overlay, (int(ex - x0), int(ey - y0)), 6, (0, 255, 0), 2)
        Image.fromarray(overlay).save(preview / "cyber-align-overlay.png")
        Image.fromarray(final_rgba).save(preview / "cutout-cyber.png")
        Image.fromarray(masked_rgba).save(preview / "cutout-cyber-masked.png")

    print("4. hub portrait cutout")
    hub_rgba = clean_edges(cutout(load_rgb(SRC / HUB)), erode_px=2)
    # trim transparent margins, keep a little air
    ys, xs = np.where(hub_rgba[..., 3] > 8)
    pad = 12
    hy0, hy1 = max(0, ys.min() - pad), min(hub_rgba.shape[0], ys.max() + pad)
    hx0, hx1 = max(0, xs.min() - pad), min(hub_rgba.shape[1], xs.max() + pad)
    hub_trim = hub_rgba[hy0:hy1, hx0:hx1]
    export("hub", to_pil(hub_trim), manifest, 900, "Ishit Barman standing in a navy suit, hands in pockets, smiling")
    if preview:
        # Preview on the dark hub background, where a light halo would show up.
        dark = np.full(hub_trim.shape[:2] + (3,), 8, np.float32)
        Image.fromarray(composite(hub_trim, dark)).save(preview / "cutout-hub-dark.png")
        hy, hx = 40, hub_trim.shape[1] // 2 - 110  # head/shoulder edge close-up
        crop = composite(hub_trim, dark)[hy:hy + 220, hx:hx + 220]
        Image.fromarray(cv2.resize(crop, None, fx=3, fy=3, interpolation=cv2.INTER_NEAREST)).save(
            preview / "cutout-hub-edge.png")

    print("5. headshot")
    head = Image.open(SRC / HEADSHOT).convert("RGB")
    export("headshot", head, manifest, None, "Headshot of Ishit Barman in a navy blazer, smiling")
    head.save(OUT / "headshot.jpg", "JPEG", quality=85, optimize=True, progressive=True)

    MANIFEST.parent.mkdir(parents=True, exist_ok=True)
    MANIFEST.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    print(f"wrote {MANIFEST.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
