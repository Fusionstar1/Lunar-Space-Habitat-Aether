"""
Writes content/tourViews.ts, the list of stops for the full-screen habitat tour, from tools/realistic_views.json
(the same 23 rendered 360-degree views the Realistic view uses). Run:  python3 tools/tour_views.py
Only what the tour needs is copied: name, section, where the camera starts looking, how far it pans, and the note.
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
views = json.loads((ROOT / "tools" / "realistic_views.json").read_text())
OUTDOOR = {"Surface", "Greenhouse"}  # views where the sky is in sight, so the tour paints the sunset there

rows = []
for view in views:
    rows.append(
        "  { "
        + ", ".join(
            [
                f"id: {int(view['id'])}",
                f"name: {json.dumps(view['name'])}",
                f"section: {json.dumps(view['section'])}",
                f"image: {json.dumps('/realistic/' + view['pano'])}",
                f"yaw: {float(view['yaw']):.4f}",
                f"pitch: {float(view['pitch']):.4f}",
                f"pan: {float(view['pan']):.3f}",
                f"zoom: {float(view['zoom']):.3f}",
                f"outdoor: {'true' if view['section'] in OUTDOOR else 'false'}",
                f"text: {json.dumps(view.get('text', ''), ensure_ascii=False)}",
            ]
        )
        + " },"
    )
body = "\n".join(rows)
(ROOT / "content" / "tourViews.ts").write_text(
    f"""// Made by tools/tour_views.py from tools/realistic_views.json. Do not edit by hand.
import type {{ TourView }} from "@/lib/tour";

export const TOUR_VIEWS: readonly TourView[] = [
{body}
];
"""
)
print(f"wrote content/tourViews.ts ({len(rows)} views)")
