"""Check repository links and asset copies without starting application services."""
from filecmp import cmp
from pathlib import Path
import re
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "frontend/public"


def main():
    errors = []
    documents = [
        *ROOT.glob("*.md"),
        *ROOT.glob("*/README.md"),
        *(ROOT / "docs").rglob("*.md"),
        *(ROOT / ".github").rglob("*.md"),
    ]
    for doc in sorted(set(documents)):
        text = doc.read_text(encoding="utf-8")
        links = re.findall(r"\]\(([^)\n]+)\)", text)
        links += re.findall(r'<img\b[^>]*\bsrc="([^"]+)"', text)
        for link in links:
            url = urlsplit(link)
            if url.scheme or url.netloc or not url.path:
                continue
            target = doc.parent / unquote(url.path)
            if not target.exists():
                errors.append(f"{doc.relative_to(ROOT)} links to missing {link}")

    copies = [
        (ROOT / "assets/photos", PUBLIC),
        (ROOT / "assets/team", PUBLIC / "team"),
        (ROOT / "assets/events/sih-2026", PUBLIC / "events/sih-2026"),
        (ROOT / "backend/assets/brand", PUBLIC),
    ]
    for source, destination in copies:
        if not source.is_dir():
            errors.append(f"Missing source directory {source.relative_to(ROOT)}")
        for original in source.rglob("*"):
            if original.is_file():
                served = destination / original.relative_to(source)
                if not served.is_file() or not cmp(original, served, shallow=False):
                    errors.append(f"Check public copy of {original.relative_to(ROOT)}")

    for name in ("backend/data/sih-2026/problem-statements.xlsx",
                 "infrastructure/nginx/chakravyuha_nginx.conf",
                 "backend/assets/brand/club_logo.jpg"):
        if not (ROOT / name).is_file():
            errors.append(f"Missing {name}")
    if errors:
        raise SystemExit("\n".join(errors))
    print("Documentation paths, asset copies and runtime files verified.")


if __name__ == "__main__":
    main()
