#!/usr/bin/env python3
"""
Stage 2 Public Asset Pipeline (`scripts/prepare_public_assets.py`).

Strictly READ-ONLY on all original design folders (D:\\ and E:\\) and `_cleanup/`.
Never copies `_references/` or raw `.psd` files into `public/`.

Outputs:
  - `public/profile.webp` (optimized studio portrait preserving vibrant sRGB lighting)
  - `public/portfolio/thumb_<slug>.webp` (max 720px, WebP q80)
  - `public/portfolio/full_<slug>.webp`  (max 1920px, WebP q86)
  - `src/data/projects.json` (structured portfolio projects + computed real stats)
"""

from __future__ import annotations

import io
import json
import sys
import time
import warnings
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
if hasattr(sys.stderr, "reconfigure"):
    sys.stderr.reconfigure(encoding="utf-8", errors="replace")

from PIL import Image, ImageCms, ImageOps

Image.MAX_IMAGE_PIXELS = 300_000_000
warnings.simplefilter("ignore", Image.DecompressionBombWarning)

# ---------------------------------------------------------------------------
# Paths & Constants
# ---------------------------------------------------------------------------

SCRIPT_DIR = Path(__file__).resolve().parent
WORKSPACE_DIR = SCRIPT_DIR.parent
CLEANUP_DIR = WORKSPACE_DIR / "_cleanup"
MANIFEST_JSON = CLEANUP_DIR / "portfolio_manifest.json"
SELECTED_JSON_FALLBACK = CLEANUP_DIR / "selected.json"

PUBLIC_DIR = WORKSPACE_DIR / "public"
PUBLIC_PORTFOLIO_DIR = PUBLIC_DIR / "portfolio"
DATA_DIR = WORKSPACE_DIR / "src" / "data"
PROJECTS_JSON = DATA_DIR / "projects.json"

THUMB_MAX_DIM = 720
THUMB_QUALITY = 80
FULL_MAX_DIM = 1920
FULL_QUALITY = 86
PROFILE_MAX_DIM = 1200
PROFILE_QUALITY = 92

CATEGORY_LABELS_AR = {
    "book-covers": "أغلفة كتب وملازم",
    "social-media": "إعلانات وسوشيال ميديا",
    "thumbnails": "ثومب نيلز يوتيوب",
    "social-branding": "كفرات وبروفايل فيسبوك",
}

CATEGORY_ORDER = ("book-covers", "social-media", "thumbnails", "social-branding")

_SRGB_PROFILE = ImageCms.createProfile("sRGB")


# ---------------------------------------------------------------------------
# Image Optimization Utilities
# ---------------------------------------------------------------------------


def load_srgb_image(path: Path) -> Image.Image:
    """Open image via pathlib, apply EXIF transpose, and convert CMYK -> sRGB accurately."""
    with Image.open(path) as opened:
        opened.load()
        try:
            img = ImageOps.exif_transpose(opened)
        except Exception:
            img = opened.copy()

        mode = img.mode
        if mode == "CMYK":
            icc_bytes = img.info.get("icc_profile")
            if icc_bytes:
                try:
                    src_prof = ImageCms.ImageCmsProfile(io.BytesIO(icc_bytes))
                    converted = ImageCms.profileToProfile(
                        img, src_prof, _SRGB_PROFILE, outputMode="RGB"
                    )
                    if converted is not None:
                        return converted
                except Exception:
                    pass
            return img.convert("RGB")

        if mode in ("RGBA", "LA", "PA"):
            return img.convert("RGBA")
        if mode == "P":
            return img.convert("RGBA") if "transparency" in img.info else img.convert("RGB")
        if mode == "RGB":
            return img.copy()
        return img.convert("RGB")


def export_webp_pair(src_path: Path, slug: str) -> dict[str, Any]:
    """Export both thumb (720px, q80) and full (1920px, q86) WebP into public/portfolio/."""
    img = load_srgb_image(src_path)
    orig_w, orig_h = img.size

    thumb_name = f"thumb_{slug}.webp"
    full_name = f"full_{slug}.webp"
    thumb_path = PUBLIC_PORTFOLIO_DIR / thumb_name
    full_path = PUBLIC_PORTFOLIO_DIR / full_name

    # Full size (max 1920px)
    full_im = img.copy()
    full_im.thumbnail((FULL_MAX_DIM, FULL_MAX_DIM), Image.Resampling.LANCZOS)
    full_w, full_h = full_im.size
    full_im.save(full_path, format="WEBP", quality=FULL_QUALITY, method=5)
    full_im.close()

    # Grid thumbnail (max 720px)
    thumb_im = img.copy()
    thumb_im.thumbnail((THUMB_MAX_DIM, THUMB_MAX_DIM), Image.Resampling.LANCZOS)
    thumb_w, thumb_h = thumb_im.size
    thumb_im.save(thumb_path, format="WEBP", quality=THUMB_QUALITY, method=5)
    thumb_im.close()

    img.close()

    return {
        "thumb": f"/portfolio/{thumb_name}",
        "full": f"/portfolio/{full_name}",
        "width": orig_w,
        "height": orig_h,
        "thumbWidth": thumb_w,
        "thumbHeight": thumb_h,
        "fullWidth": full_w,
        "fullHeight": full_h,
        "aspectRatio": round(orig_w / max(orig_h, 1), 4),
    }


def optimize_profile_picture() -> dict[str, Any]:
    """Detect `Profile Picture.png` (or fallbacks) and optimize to `public/profile.webp`."""
    candidates = [
        WORKSPACE_DIR / "Profile Picture.png",
        WORKSPACE_DIR / "profile.png",
        WORKSPACE_DIR / "profile.jpg",
        WORKSPACE_DIR / "profile.jpeg",
    ]
    src = next((p for p in candidates if p.exists() and p.is_file()), None)
    out_path = PUBLIC_DIR / "profile.webp"

    if src is None:
        print("[WARN] No profile picture found in workspace root.")
        return {"exists": False, "path": "/profile.webp"}

    img = load_srgb_image(src)
    if img.mode == "RGBA":
        # Check if fully opaque; RGB WebP encodes cleaner & preserves sRGB saturation
        alpha = img.getchannel("A")
        if alpha.getextrema()[0] == 255:
            img = img.convert("RGB")
    img.thumbnail((PROFILE_MAX_DIM, PROFILE_MAX_DIM), Image.Resampling.LANCZOS)
    w, h = img.size
    img.save(out_path, format="WEBP", quality=PROFILE_QUALITY, method=6)
    img.close()
    kb = round(out_path.stat().st_size / 1024, 1)
    print(f"Optimized profile portrait: {src.name} -> public/profile.webp ({w}x{h}, {kb} KB)")
    return {"exists": True, "path": "/profile.webp", "width": w, "height": h}


# ---------------------------------------------------------------------------
# Smart Category, Subtype & Fallback Arabic Title Mapping
# ---------------------------------------------------------------------------


def classify_project(
    layout_type: str,
    raw_category: str,
    filename: str,
    source_path: str,
    title: str,
    notes: str,
    width: int,
    height: int,
) -> tuple[str, str]:
    """
    Map every project cleanly into one of the 4 portfolio groups + subtype:
      - `book-covers`     + `standard`
      - `social-media`    + `standard`
      - `thumbnails`      + `yt-thumbnail`
      - `social-branding` + `fb-cover` | `fb-profile`
    """
    aspect = width / max(height, 1)
    blob = " ".join([filename, source_path, title, notes]).casefold()

    # 1. Explicit Front/Back pairs & book cover spreads -> always book-covers
    if layout_type in ("front_back_pair", "spread"):
        return "book-covers", "standard"

    # 2. Facebook Page Branding (ultra-wide covers >= 2.1 ratio, or FB cover/profile keywords)
    is_fb_profile = any(k in blob for k in ("بروفايل", "profile")) and 0.85 <= aspect <= 1.15
    is_fb_cover = (
        aspect >= 2.1
        or any(k in blob for k in ("facebook cover", "غلاف فيسبوك", "كفر فيسبوك", "كفر"))
    )
    if is_fb_profile:
        return "social-branding", "fb-profile"
    if is_fb_cover:
        return "social-branding", "fb-cover"

    # 3. YouTube Thumbnails (~16:9 ratio or YouTube/thumb keywords)
    is_yt_kw = any(k in blob for k in ("youtube", "يوتيوب", "thumb", "ثومب"))
    is_16_9 = 1.65 <= aspect <= 1.90
    if is_yt_kw or (is_16_9 and width >= 1200):
        return "thumbnails", "yt-thumbnail"

    # 4. Book Covers & Print Handout Covers (A4/B5 print resolution or book-covers category)
    is_print_cover_size = (
        (width >= 2200 and height >= 3000)  # A4 / B5 portrait 300 DPI print covers
        or (width >= 3200 and height >= 2200)  # Landscape print covers
    )
    is_book_kw = any(k in blob for k in ("غلاف", "فاصل", "book", "مذكرة", "ملزمة", "كتاب"))
    if raw_category == "book-covers" or is_print_cover_size or is_book_kw:
        return "book-covers", "standard"

    # 5. Default: Social Media Designs & Ads (merges `ads`, `social-media`, `uncategorized`, `other`)
    return "social-media", "standard"


def make_fallback_title(category: str, subtype: str, layout_type: str, seq_num: int) -> str:
    idx_str = f"#{seq_num:02d}"
    if category == "book-covers":
        if layout_type == "front_back_pair":
            return f"غلاف كتاب ومذكرة تعليمية (وش وضهر) {idx_str}"
        if layout_type == "spread":
            return f"غلاف كتاب مفرود كامل للطباعة {idx_str}"
        return f"غلاف ملزمة ومذكرة تعليمية {idx_str}"
    if category == "thumbnails":
        return f"ثومب نيل يوتيوب تعليمي {idx_str}"
    if category == "social-branding":
        if subtype == "fb-profile":
            return f"تصميم بروفايل صفحة فيسبوك {idx_str}"
        return f"تصميم كفر صفحة فيسبوك {idx_str}"
    return f"تصميم إعلان وسوشيال ميديا {idx_str}"


def classify_orientation(w: int, h: int) -> str:
    if w <= 0 or h <= 0:
        return "square"
    if abs(w - h) / max(w, h) <= 0.05:
        return "square"
    return "landscape" if w > h else "portrait"


# ---------------------------------------------------------------------------
# Main Pipeline
# ---------------------------------------------------------------------------


def load_source_projects() -> list[dict[str, Any]]:
    if MANIFEST_JSON.exists():
        mf = json.loads(MANIFEST_JSON.read_text(encoding="utf-8"))
        return mf.get("projects") or []

    if SELECTED_JSON_FALLBACK.exists():
        sel = json.loads(SELECTED_JSON_FALLBACK.read_text(encoding="utf-8"))
        fallback_projects = []
        for item in sel.get("selected_items") or []:
            fallback_projects.append(
                {
                    "project_id": item["id"],
                    "type": "single",
                    "category": item.get("category") or "uncategorized",
                    "featured": bool(item.get("featured")),
                    "title": item.get("title") or "",
                    "notes": item.get("notes") or "",
                    "asset": {
                        "item_id": item["id"],
                        "filename": item["filename"],
                        "source_path": item["source_path"],
                        "abs_cleaned_path": item["source_path"],
                        "width": item.get("width", 0),
                        "height": item.get("height", 0),
                        "orientation": item.get("orientation", "square"),
                    },
                }
            )
        return fallback_projects

    raise FileNotFoundError(
        "Neither `_cleanup/portfolio_manifest.json` nor `_cleanup/selected.json` was found."
    )


def main() -> int:
    t0 = time.perf_counter()
    PUBLIC_PORTFOLIO_DIR.mkdir(parents=True, exist_ok=True)
    DATA_DIR.mkdir(parents=True, exist_ok=True)

    # Clean stale portfolio webp files in public/portfolio/ so removed projects don't linger
    for old in PUBLIC_PORTFOLIO_DIR.glob("*.webp"):
        try:
            old.unlink()
        except OSError:
            pass

    print("=== Stage 2 Public Asset Pipeline ===")
    profile_info = optimize_profile_picture()
    source_projects = load_source_projects()
    print(f"Processing {len(source_projects)} projects from manifest...", flush=True)

    built_projects: list[dict[str, Any]] = []
    title_counters: dict[str, int] = {}
    total_exported_views = 0

    for proj in source_projects:
        pid = proj["project_id"]
        layout_type = proj["type"]  # 'single' | 'spread' | 'front_back_pair'
        raw_cat = proj.get("category") or "uncategorized"
        custom_title = (proj.get("title") or "").strip()
        notes = (proj.get("notes") or "").strip()
        featured = bool(proj.get("featured"))

        views: dict[str, Any] = {}

        if layout_type == "front_back_pair":
            front_src = Path(proj["front"]["abs_cleaned_path"])
            back_src = Path(proj["back"]["abs_cleaned_path"])
            front_view = export_webp_pair(front_src, f"{pid}_front")
            back_view = export_webp_pair(back_src, f"{pid}_back")
            total_exported_views += 2

            views["main"] = front_view
            views["front"] = front_view
            views["back"] = back_view

            primary_filename = proj["front"]["filename"]
            primary_source = proj["front"]["source_path"]
            w, h = front_view["width"], front_view["height"]

        elif layout_type == "spread":
            spread_src = Path(proj["spread_asset"]["abs_cleaned_path"])
            spread_view = export_webp_pair(spread_src, f"{pid}_spread")
            total_exported_views += 1
            views["spread"] = spread_view

            if proj.get("front_asset") and proj.get("back_asset"):
                front_view = export_webp_pair(Path(proj["front_asset"]["abs_cleaned_path"]), f"{pid}_front")
                back_view = export_webp_pair(Path(proj["back_asset"]["abs_cleaned_path"]), f"{pid}_back")
                total_exported_views += 2
                views["front"] = front_view
                views["back"] = back_view
                views["main"] = front_view
            else:
                views["main"] = spread_view

            primary_filename = proj["spread_asset"]["filename"]
            primary_source = proj["spread_asset"]["source_path"]
            w, h = views["main"]["width"], views["main"]["height"]

        else:
            asset_src = Path(proj["asset"]["abs_cleaned_path"])
            main_view = export_webp_pair(asset_src, pid)
            total_exported_views += 1
            views["main"] = main_view

            primary_filename = proj["asset"]["filename"]
            primary_source = proj["asset"]["source_path"]
            w, h = main_view["width"], main_view["height"]

        category, subtype = classify_project(
            layout_type=layout_type,
            raw_category=raw_cat,
            filename=primary_filename,
            source_path=primary_source,
            title=custom_title,
            notes=notes,
            width=w,
            height=h,
        )

        # Clean sequential Arabic title per category/subtype
        counter_key = subtype if category == "social-branding" else category
        title_counters[counter_key] = title_counters.get(counter_key, 0) + 1
        final_title = custom_title or make_fallback_title(
            category, subtype, layout_type, title_counters[counter_key]
        )

        orientation = classify_orientation(w, h)
        is_print = category == "book-covers"

        built_projects.append(
            {
                "id": pid,
                "title": final_title,
                "category": category,
                "categoryLabelAr": CATEGORY_LABELS_AR[category],
                "subtype": subtype,
                "featured": featured,
                "layoutType": layout_type,
                "isPrint": is_print,
                "aspectRatio": round(w / max(h, 1), 4),
                "width": w,
                "height": h,
                "orientation": orientation,
                "viewCount": sum(1 for k in ("front", "back", "spread") if k in views) or 1,
                "views": views,
                "notes": notes,
                "year": 2026,
            }
        )

    # Sort projects neatly: book-covers (pairs -> spread -> single), social-media, thumbnails, social-branding
    cat_rank = {c: i for i, c in enumerate(CATEGORY_ORDER)}
    built_projects.sort(key=lambda p: (cat_rank.get(p["category"], 9), p["id"]))

    # If user hasn't explicitly starred any featured projects yet, pick 6 diverse showcase highlights
    if not any(p["featured"] for p in built_projects):
        picked_ids: list[str] = []
        # Pick up to 3 standout book covers (pairs/spreads), 2 social ads, 1 YouTube thumbnail
        quotas = [("book-covers", 3), ("social-media", 2), ("thumbnails", 1)]
        for cat_key, quota in quotas:
            candidates = [p for p in built_projects if p["category"] == cat_key]
            # Prefer front_back_pair / spread first in book-covers
            candidates.sort(
                key=lambda p: (
                    0 if p["layoutType"] == "front_back_pair" else (1 if p["layoutType"] == "spread" else 2),
                    p["id"],
                )
            )
            for p in candidates[:quota]:
                p["featured"] = True
                picked_ids.append(p["id"])
        print(f"Auto-highlighted {len(picked_ids)} diverse featured showcase projects: {picked_ids}")

    # Compute real portfolio statistics for live animated counters & Recharts visualizations
    by_category = []
    for cat_key in CATEGORY_ORDER:
        cnt = sum(1 for p in built_projects if p["category"] == cat_key)
        if cnt > 0:
            by_category.append(
                {
                    "key": cat_key,
                    "labelAr": CATEGORY_LABELS_AR[cat_key],
                    "count": cnt,
                }
            )

    print_count = sum(1 for p in built_projects if p["isPrint"])
    digital_count = len(built_projects) - print_count
    orient_counts = {
        "portrait": sum(1 for p in built_projects if p["orientation"] == "portrait"),
        "landscape": sum(1 for p in built_projects if p["orientation"] == "landscape"),
        "square": sum(1 for p in built_projects if p["orientation"] == "square"),
    }
    subtype_counts = {
        "printCovers": sum(1 for p in built_projects if p["category"] == "book-covers"),
        "socialPosts": sum(1 for p in built_projects if p["category"] == "social-media"),
        "ytThumbnails": sum(1 for p in built_projects if p["subtype"] == "yt-thumbnail"),
        "fbCovers": sum(1 for p in built_projects if p["subtype"] == "fb-cover"),
        "fbProfiles": sum(1 for p in built_projects if p["subtype"] == "fb-profile"),
    }

    output_payload = {
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "profile": profile_info,
        "stats": {
            "totalProjects": len(built_projects),
            "totalViews": total_exported_views,
            "featuredCount": sum(1 for p in built_projects if p["featured"]),
            "bookCoversCount": subtype_counts["printCovers"],
            "socialAndYoutubeCount": (
                subtype_counts["socialPosts"]
                + subtype_counts["ytThumbnails"]
                + subtype_counts["fbCovers"]
                + subtype_counts["fbProfiles"]
            ),
            "printCount": print_count,
            "digitalCount": digital_count,
            "byCategory": by_category,
            "byOrientation": orient_counts,
            "byFormat": subtype_counts,
        },
        "projects": built_projects,
    }

    PROJECTS_JSON.write_text(
        json.dumps(output_payload, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )

    total_kb = sum(p.stat().st_size for p in PUBLIC_PORTFOLIO_DIR.glob("*.webp")) / 1024.0
    print("\n=== Public Asset Pipeline Complete ===")
    print(f"Projects written    : {len(built_projects)} ({total_exported_views} exported views)")
    print(f"Category breakdown  : {[(c['key'], c['count']) for c in by_category]}")
    print(f"Print vs Digital    : print={print_count}, digital={digital_count}")
    print(f"Orientations        : {orient_counts}")
    print(f"public/portfolio/   : {total_kb / 1024:.2f} MB total WebP assets")
    print(f"Manifest JSON       : {PROJECTS_JSON}")
    print(f"Elapsed             : {time.perf_counter() - t0:.1f}s")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
