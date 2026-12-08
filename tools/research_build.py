"""Turns the team's research documents into pictures the website can show, page by page.

Run from the project folder:  python3 tools/research_build.py /path/to/Hunch
Needs: pdftoppm (poppler), LibreOffice (soffice) for the Word and Excel files, and Pillow.

For every document listed in DOCS it writes
  public/research/<id>/p-01.webp ...   one picture per page (1400 px wide)
  public/research/<id>/thumb.webp      small first page, for the card
  public/research/files/<id>.<ext>     the file a visitor can download
and it writes content/researchPages.json with the page count and page shape of each document.
The ids here must match the ids in content/research.ts (lib/research.test.ts checks that).
"""
import json, shutil, subprocess, sys, tempfile
from pathlib import Path
from PIL import Image, ImageDraw

PAGE_WIDTH, THUMB_WIDTH, QUALITY = 1400, 520, 74

# id -> file inside the source folder
DOCS = {
    "gantt": "Element 0/Final Aether EDD HUNCH Gantt 2026-27.xlsx - Gantt Chart.pdf",
    "logo": "Element 0/Team Name + Logo.pdf",
    "norms": "Element 0/Team Norms.pdf",
    "problems-50-sanjit": "Element A/Sanjit - 50 Problems.pdf",
    "problems-50-yasho": "Element A/Yasho_Brainstoriming_50_Questions_Submission-1.pdf",
    "top-10-sanjit": "Element A/Sanjit - Top 10 Brainstorming Decision Matrix (26).pdf",
    "top-10-yasho": "Element A/Yasho_Top 10 Brainstorming Decision Matrix (26) (1).pdf",
    "flyers-sanjit": "Element A/Sanjit - Top 2 Flyers.pdf",
    "flyers-yasho": "Element A/Yasho_Top_2_Flyers.pdf",
    "problem-statement": "Element A/Yasho Chopperla and Sanjit Akula_ Preliminary Problem Statement.pdf",
    "articles-sanjit": "Element A/Scholarly Articles ( HUNCH EED, Sanjit Akula ).pdf",
    "articles-yasho": "Element A/Yasho_Chopperla_Scholarly_Articles.pdf",
    "mentors": "Element A/Yasho and Sanjit - Mentors.pdf",
    "push-to-pdr": "Element A/Yasho and Sanjit - HUNCH-Push to PDR_In-place-of-marketplace-research.pdf",
    "patents-sanjit": "Element B/Sanjit_Patents.pdf",
    "patents-yasho": "Element B/Yasho_Patent_Research (3).pdf",
    "solutions-sanjit": "Element B/Sanjit - Previous Solution Template.pdf",
    "solutions-yasho": "Element B/Yasho_Previous Solution Template.pdf",
    "constraints": "Element C/Yasho and Sanjit - Constraints.pdf",
    "cad-breakdown": "Element D/Yasho and Sanjit - NASA Hunch Project CAD Breakdown (1).pdf",
    "pdr-presentation": "Element F/Yasho and Sanjit - LSAH PDR Presentation (1).pdf",
    "cad-specs": "Plans and Iterations/CAD Quick Specifications.docx",
    "code-flowchart": "Plans and Iterations/Code Flowchart.drawio.pdf",
    "code-iterations": "Plans and Iterations/Code Iterations.xlsx",
    "materials-plan": "Plans and Iterations/Copy of Element G - Prototype Materials Planning.docx",
    "testing-plan": "Plans and Iterations/Testing Plan.docx",
}

# Personal contact details are covered before anything is published. Boxes are fractions of the page:
# (page number, left, top, right, bottom).
COVER = {"mentors": [(1, 0.10, 0.585, 0.62, 0.625), (2, 0.12, 0.565, 0.62, 0.63)]}
# The logo file is a browser print of a Drive page; keep only the picture, not the date stamp and Drive link.
CROP_TO_PICTURE = {"logo"}


def to_pdf(source: Path, work: Path) -> Path:
    if source.suffix.lower() == ".pdf":
        return source
    subprocess.run(["soffice", "--headless", "--convert-to", "pdf", "--outdir", str(work), str(source)], check=True, capture_output=True, timeout=180)
    return work / (source.stem + ".pdf")


def picture_box(image: Image.Image) -> tuple[int, int, int, int]:
    """The area that is not white, ignoring the header and footer lines of a browser print."""
    width, height = image.size
    middle = image.crop((0, int(height * 0.04), width, int(height * 0.9))).convert("L").point(lambda v: 255 if v < 245 else 0)
    left, top, right, bottom = middle.getbbox() or (0, 0, width, int(height * 0.86))
    return left, top + int(height * 0.04), right, bottom + int(height * 0.04)


def build(source_root: Path, site: Path) -> None:
    out, files = site / "public" / "research", site / "public" / "research" / "files"
    if out.exists():
        shutil.rmtree(out)
    files.mkdir(parents=True)
    manifest = {}
    for doc_id, relative in DOCS.items():
        source = source_root / relative
        if not source.is_file():
            raise SystemExit(f"Missing source document: {source}")
        with tempfile.TemporaryDirectory() as temp:
            work = Path(temp)
            pdf = to_pdf(source, work)
            subprocess.run(["pdftoppm", "-r", "170", "-png", str(pdf), str(work / "p")], check=True, capture_output=True, timeout=300)
            pages = sorted(work.glob("p-*.png"))
            if not pages:
                raise SystemExit(f"No pages came out of {source}")
            target = out / doc_id
            target.mkdir()
            shapes, cleaned = [], []
            for number, page in enumerate(pages, start=1):
                image = Image.open(page).convert("RGB")
                if doc_id in CROP_TO_PICTURE:
                    image = image.crop(picture_box(image))
                for page_number, left, top, right, bottom in COVER.get(doc_id, []):
                    if page_number == number:
                        ImageDraw.Draw(image).rectangle((left * image.width, top * image.height, right * image.width, bottom * image.height), fill=(246, 246, 246))
                image = image.resize((PAGE_WIDTH, round(image.height * PAGE_WIDTH / image.width)), Image.LANCZOS)
                image.save(target / f"p-{number:02d}.webp", "WEBP", quality=QUALITY, method=6)
                shapes.append([image.width, image.height])
                cleaned.append(image)
            thumb = cleaned[0].resize((THUMB_WIDTH, round(cleaned[0].height * THUMB_WIDTH / cleaned[0].width)), Image.LANCZOS)
            thumb.save(target / "thumb.webp", "WEBP", quality=70, method=6)
            # the download: the original file, unless pages were changed above; then a PDF made from the cleaned pages
            if doc_id in COVER or doc_id in CROP_TO_PICTURE:
                download = f"{doc_id}.pdf"
                cleaned[0].save(files / download, "PDF", save_all=True, append_images=cleaned[1:], resolution=120)
            else:
                download = f"{doc_id}{source.suffix.lower()}"
                shutil.copyfile(source, files / download)
            manifest[doc_id] = {"pages": shapes, "download": download}
            print(f"{doc_id}: {len(shapes)} pages, download {download}")
    (site / "content" / "researchPages.json").write_text(json.dumps(manifest, indent=1) + "\n")
    total = sum(f.stat().st_size for f in out.rglob("*") if f.is_file())
    print(f"{len(manifest)} documents, {sum(len(v['pages']) for v in manifest.values())} pages, {total / 1e6:.1f} MB")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    build(Path(sys.argv[1]).expanduser(), Path(__file__).resolve().parent.parent)
