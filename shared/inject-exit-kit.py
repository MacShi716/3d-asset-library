#!/usr/bin/env python3
"""Insert the shared exit kit into every HTML page. Idempotent."""
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MARKER = "shared/exit-kit.js"


def rel_prefix(html: Path) -> str:
    rel = Path(os_relpath(ROOT, html.parent))
    if str(rel) == ".":
        return "./"
    return str(rel).replace("\\", "/") + "/"


def os_relpath(target: Path, start: Path) -> str:
    return str(Path(target).resolve().relative_to(start.resolve())) if start.resolve() == target.resolve() else __import__("os").path.relpath(target, start)


def snippet(prefix: str) -> str:
    return (
        f'<link rel="stylesheet" href="{prefix}shared/exit-kit.css">\n'
        f'<script src="{prefix}shared/exit-kit.js" defer></script>\n'
    )


def inject(html: Path) -> bool:
    text = html.read_text(encoding="utf-8")
    if MARKER in text:
        return False
    lower = text.lower()
    idx = lower.rfind("</head>")
    if idx < 0:
        raise SystemExit(f"no </head> in {html}")
    prefix = rel_prefix(html)
    html.write_text(text[:idx] + snippet(prefix) + text[idx:], encoding="utf-8")
    return True


def main() -> None:
    changed = 0
    files = [p for p in ROOT.rglob("*.html") if "vendor" not in p.parts]
    for p in files:
        if inject(p):
            changed += 1
    print(f"injected {changed} / {len(files)} html files")


if __name__ == "__main__":
    main()
