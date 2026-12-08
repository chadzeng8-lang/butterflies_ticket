"""Crop Drive cast photos to consistent 3:4 head-and-shoulders portraits."""
from __future__ import annotations

import os
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

ROOT = Path(r"d:\Chad Zeng\Vibe Coding\卖票")
SRC = ROOT / "photo" / "cast-drive"
OUT_FULL = ROOT / "public" / "images" / "characters" / "full"
OUT_THUMB = ROOT / "public" / "images" / "characters" / "thumbs"
PREVIEW = ROOT / "photo" / "cast-drive" / "_preview"

# actor file -> (slug, face_pick)
# face_pick: largest | rightmost | second_right | leftmost
JOBS = [
    ("徐泽韬.jpg", "liang-shanbo", "largest"),
    ("潘岑远.jpg", "zhu-yingtai", "largest"),
    ("李嘉雯.jpg", "langhua", "largest"),
    ("黄宇峰.jpg", "laodie", "largest"),
    # 合照三人：最左虚焦略过，取清晰左一（红衣）；勿用 largest（会裁到右一银发）
    ("韩文华.jpg", "lao-zuigui", "second_left"),
    ("沈怡和.jpg", "xiao-nvhai", "largest"),
    ("陈柯言.jpg", "juewang", "largest"),
    ("李春天.jpg", "laolu", "largest"),
    ("刘谚熹.jpg", "shibai", "largest"),
    ("徐喆.jpg", "cusu", "largest"),
    ("杨佳宜.jpg", "da-ben", "second_right"),
    ("曾城.jpg", "jimo", "largest"),
    ("丁想.jpg", "ding-xiang", "rightmost"),
    ("伍舒琪.jpg", "wu-shuqi", "leftmost"),
    ("刘睿元.jpg", "xiao-hui", "largest"),
    ("李晓晶.jpg", "li-xiaojing", "rightmost"),
]

FULL_W, FULL_H = 900, 1200
THUMB_W, THUMB_H = 450, 600
# Face height as fraction of crop height (consistent across portraits)
FACE_FRAC = 0.30
# Face center vertical position in crop (0=top, 1=bottom) — lower = more headroom feel; higher = face sits lower
FACE_Y = 0.42

# Per-slug tweaks: face_frac, face_y, x_bias (positive = crop shifts right / subject left in frame)
OVERRIDES: dict[str, dict[str, float]] = {
    "da-ben": {"face_frac": 0.34, "face_y": 0.40, "x_bias": 0.15},
    "zhu-yingtai": {"face_frac": 0.34, "face_y": 0.42, "x_bias": 0.18},
    "jimo": {"face_frac": 0.34, "face_y": 0.42, "x_bias": -0.10},
    "juewang": {"face_frac": 0.32, "face_y": 0.40},
    "laodie": {"face_frac": 0.32, "face_y": 0.46},
    "lao-zuigui": {"face_frac": 0.30, "face_y": 0.42},
    "xiao-nvhai": {"face_frac": 0.34, "face_y": 0.42},
    "wu-shuqi": {"face_frac": 0.32, "face_y": 0.42},
    "xiao-hui": {"face_frac": 0.30, "face_y": 0.42},
    "laolu": {"face_frac": 0.34, "face_y": 0.36},
    "li-xiaojing": {"face_frac": 0.34, "face_y": 0.40, "x_bias": 0.05},
}
MODEL = ROOT / "scripts" / "models" / "face_detection_yunet_2023mar.onnx"


def detect_faces(bgr: np.ndarray) -> list[tuple[int, int, int, int]]:
    h, w = bgr.shape[:2]
    # Downscale large images for speed / YuNet limits
    max_side = 1280
    scale = 1.0
    if max(h, w) > max_side:
        scale = max_side / max(h, w)
        small = cv2.resize(bgr, (int(w * scale), int(h * scale)))
    else:
        small = bgr
    sh, sw = small.shape[:2]
    detector = cv2.FaceDetectorYN_create(str(MODEL), "", (sw, sh), 0.6, 0.3, 5000)
    detector.setInputSize((sw, sh))
    _, faces = detector.detect(small)
    boxes: list[tuple[int, int, int, int]] = []
    if faces is None:
        return boxes
    for row in faces:
        x, y, fw, fh = row[:4]
        boxes.append(
            (
                int(x / scale),
                int(y / scale),
                int(fw / scale),
                int(fh / scale),
            )
        )
    boxes.sort(key=lambda b: b[2] * b[3], reverse=True)
    return boxes


def pick_face(
    faces: list[tuple[int, int, int, int]], mode: str, img_w: int
) -> tuple[int, int, int, int] | None:
    if not faces:
        return None
    if mode == "largest":
        return max(faces, key=lambda b: b[2] * b[3])
    ordered = sorted(faces, key=lambda b: b[0] + b[2] / 2)  # left -> right
    if mode == "leftmost":
        return ordered[0]
    if mode == "second_left":
        return ordered[1] if len(ordered) >= 2 else ordered[0]
    if mode == "rightmost":
        return ordered[-1]
    if mode == "second_right":
        return ordered[-2] if len(ordered) >= 2 else ordered[-1]
    return ordered[-1]


def crop_around_face(
    img: Image.Image,
    face: tuple[int, int, int, int],
    *,
    face_frac: float = FACE_FRAC,
    face_y: float = FACE_Y,
    x_bias: float = 0.0,
) -> Image.Image:
    W, H = img.size
    x, y, w, h = face
    fx = x + w / 2 + x_bias * w
    fy = y + h / 2
    # Desired crop size so face height ~ face_frac of crop
    crop_h = h / face_frac
    crop_w = crop_h * (3 / 4)
    # Position face
    left = fx - crop_w / 2
    top = fy - face_y * crop_h
    # Clamp / expand if needed
    if crop_w > W or crop_h > H:
        scale = min(W / crop_w, H / crop_h)
        crop_w *= scale
        crop_h *= scale
        left = fx - crop_w / 2
        top = fy - face_y * crop_h
    if left < 0:
        left = 0
    if top < 0:
        top = 0
    if left + crop_w > W:
        left = W - crop_w
    if top + crop_h > H:
        top = H - crop_h
    left = max(0, left)
    top = max(0, top)
    right = min(W, left + crop_w)
    bottom = min(H, top + crop_h)
    # Re-enforce exact 3:4 with integer pixels (never stretch later)
    return _exact_ratio_crop(img, left, top, right, bottom)


def _exact_ratio_crop(
    img: Image.Image, left: float, top: float, right: float, bottom: float
) -> Image.Image:
    """Crop to the largest exact 3:4 box inside [left,top,right,bottom]."""
    W, H = img.size
    left = max(0.0, left)
    top = max(0.0, top)
    right = min(float(W), right)
    bottom = min(float(H), bottom)
    box_w = right - left
    box_h = bottom - top
    target_ratio = 3 / 4
    if box_w <= 0 or box_h <= 0:
        return center_fallback(img)
    if box_w / box_h > target_ratio:
        new_w = box_h * target_ratio
        pad = (box_w - new_w) / 2
        left += pad
        right = left + new_w
    else:
        new_h = box_w / target_ratio
        pad = (box_h - new_h) / 2
        top += pad
        bottom = top + new_h
    # Integer size must keep ratio exactly 3:4
    i_left = int(round(left))
    i_top = int(round(top))
    i_w = int(round(right - left))
    i_h = int(round(i_w * 4 / 3))
    if i_left + i_w > W:
        i_left = max(0, W - i_w)
    if i_top + i_h > H:
        i_top = max(0, H - i_h)
        i_h = min(i_h, H - i_top)
        i_w = int(round(i_h * 3 / 4))
    return img.crop((i_left, i_top, i_left + i_w, i_top + i_h))


def center_fallback(img: Image.Image) -> Image.Image:
    W, H = img.size
    target_ratio = 3 / 4
    if W / H > target_ratio:
        new_w = H * target_ratio
        left = (W - new_w) / 2
        return _exact_ratio_crop(img, left, 0, left + new_w, H)
    new_h = W / target_ratio
    top = H * 0.08
    if top + new_h > H:
        top = H - new_h
    return _exact_ratio_crop(img, 0, top, W, top + new_h)


def save_outputs(cropped: Image.Image, slug: str) -> None:
    rgb = cropped.convert("RGB")
    # Guarantee exact 3:4 before resize so LANCZOS never stretches
    rgb = _exact_ratio_crop(rgb, 0, 0, rgb.size[0], rgb.size[1])
    assert abs(rgb.size[0] / rgb.size[1] - 0.75) < 0.01, rgb.size
    full = rgb.resize((FULL_W, FULL_H), Image.Resampling.LANCZOS)
    thumb = rgb.resize((THUMB_W, THUMB_H), Image.Resampling.LANCZOS)
    full_path = OUT_FULL / f"{slug}.jpg"
    thumb_path = OUT_THUMB / f"{slug}.jpg"
    full.save(full_path, "JPEG", quality=90, optimize=True)
    thumb.save(thumb_path, "JPEG", quality=85, optimize=True)
    preview = rgb.resize((300, 400), Image.Resampling.LANCZOS)
    preview.save(PREVIEW / f"{slug}.jpg", "JPEG", quality=80)
    print(f"OK {slug}: {cropped.size} -> full/thumb")


def main() -> None:
    PREVIEW.mkdir(parents=True, exist_ok=True)
    OUT_FULL.mkdir(parents=True, exist_ok=True)
    OUT_THUMB.mkdir(parents=True, exist_ok=True)

    for filename, slug, mode in JOBS:
        path = SRC / filename
        if not path.exists():
            print(f"MISSING {filename}")
            continue
        # Load with EXIF orientation
        pil = Image.open(path)
        try:
            from PIL import ImageOps

            pil = ImageOps.exif_transpose(pil)
        except Exception:
            pass
        pil = pil.convert("RGB")
        bgr = cv2.cvtColor(np.array(pil), cv2.COLOR_RGB2BGR)
        faces = detect_faces(bgr)
        print(f"{filename}: {len(faces)} faces, pick={mode}")
        face = pick_face(faces, mode, pil.size[0])
        if face is None:
            print(f"  no face, center fallback")
            cropped = center_fallback(pil)
        else:
            opts = OVERRIDES.get(slug, {})
            print(f"  face box {face} opts={opts}")
            cropped = crop_around_face(
                pil,
                face,
                face_frac=opts.get("face_frac", FACE_FRAC),
                face_y=opts.get("face_y", FACE_Y),
                x_bias=opts.get("x_bias", 0.0),
            )
        save_outputs(cropped, slug)


if __name__ == "__main__":
    main()
