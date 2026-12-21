"""Stage only the standalone Blue Hole preview. Refuse to overwrite an existing site."""
from pathlib import Path
from shutil import copyfile
import argparse
import hashlib
import json

ROOT = Path(__file__).resolve().parent.parent
COMMON = (
    "LICENSE", "assets/divers.webp", "assets/flag.svg",
    "vendor/three.min.js", "vendor/OrbitControls.js", "vendor/three-LICENSE.txt",
)
FILES = COMMON + (
    "explore/atlas.js", "explore/controller.js", "explore/ground.js", "explore/landscape.js",
    "explore/places.js", "src/pixels.js", "explore/wall.js", "explore/wall.bin",
    "explore/site.css", "explore/site.js", "explore/model.js", "explore/scene.js", "explore/blue-hole.glb",
)
STUDIES = COMMON + (
    "explore/view.css", "explore/view.js", "explore/size.js", "explore/terrain.js",
    "explore/exit-rim.json", "explore/entry-rim.json", "explore/steps.json", "explore/land.json",
    "explore/bottom.json", "explore/floor.json", "explore/rising-rock.json", "explore/cross-wall.json",
    "explore/morning-wall.json", "explore/rock-ledges.json", "explore/rock-slope.json",
)


def stage(folder, check, studies=False):
    """Copy an explicit asset set into a new folder, or verify every path and byte."""
    inventory = STUDIES if studies else FILES
    sources = {name: ROOT / name for name in inventory}
    if not studies:
        sources["explore/view.js"] = ROOT / "explore/reload.js"
    sources["index.html"] = ROOT / ("tests/qa-browser/blue-hole/studies.html" if studies else "explore.html")
    for path in sources.values():
        if not path.is_file() or path.resolve() != path:
            raise ValueError(f"Missing or linked input {path.name}")
    if not check:
        folder.mkdir()
        for name, src in sources.items():
            target = folder / name
            target.parent.mkdir(exist_ok=True)
            copyfile(src, target)
        (folder / ".nojekyll").touch()
    files = {p.relative_to(folder).as_posix() for p in folder.rglob("*") if p.is_file()}
    if folder.is_symlink() or any(p.is_symlink() for p in folder.rglob("*")):
        raise ValueError("Unexpected link")
    if files != set(sources) | {".nojekyll"} or (folder / ".nojekyll").stat().st_size:
        raise ValueError("Unexpected preview inventory")
    for name, src in sources.items():
        if src.read_bytes() != (folder / name).read_bytes():
            raise ValueError(f"Stale preview asset {name}")
    print(json.dumps({n: hashlib.sha256((folder / n).read_bytes()).hexdigest()
                      for n in sorted(files)}, indent=2))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("folder", type=Path)
    parser.add_argument("--check", action="store_true")
    parser.add_argument("--studies", action="store_true", help="Local regression fixture only")
    args = parser.parse_args()
    stage(args.folder, args.check, args.studies)
