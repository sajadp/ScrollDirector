"""Package an exported story as a self-contained WordPress shortcode plugin."""
import argparse
import json
import re
from pathlib import Path
from zipfile import ZipFile, ZIP_STORED

def package(root, destination):
    plugins = list(root.glob("*.php"))
    if len(plugins) != 1 or not re.fullmatch("[a-z][a-z0-9-]{0,50}", plugins[0].stem):
        raise ValueError("Build with --wp <slug> first")
    slug = plugins[0].stem
    files = [plugins[0], root / "story.html", root / "story.js"]
    media = json.loads((root / "media.json").read_text(encoding="utf-8"))
    for key, info in media.items():
        if key not in {"wide", "small"}:
            raise ValueError("Unexpected media key")
        files.extend([root / (key + ".mp4"), root / (key + ".jpg")])
        for field, suffix in (("strip","-strip.webp"),("lite","-lite.mp4"),("cover","-cover.jpg")):
            if info.get(field):
                files.append(root / (key + suffix))
        if info.get("preview"):
            files.append(root / (key + "-preview.jpg"))
        files.extend(root / key / f"{n:05d}.webp" for n in range(info["count"]))
    for file in files:
        if not file.resolve().is_relative_to(root.resolve()) or not file.is_file():
            raise ValueError(f"Missing or invalid asset {file}")
    with ZipFile(destination, "x", ZIP_STORED) as archive:
        for file in files:
            archive.write(file, slug + "/" + file.relative_to(root).as_posix())
    print(destination, "[sd_" + slug.replace("-", "_") + "]")

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("folder", type=Path)
    parser.add_argument("zip", type=Path)
    args = parser.parse_args()
    package(args.folder, args.zip)
