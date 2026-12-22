"""Stage the selected self-contained Blue Hole package. Refuse to overwrite an existing site."""
from pathlib import Path
from shutil import copyfile
import argparse
import hashlib
import json
import re

ROOT = Path(__file__).resolve().parent.parent
COMMON = (
    "LICENSE", "assets/divers.webp", "assets/flag.svg",
    "vendor/three.min.js", "vendor/OrbitControls.js", "vendor/three-LICENSE.txt",
)
FILES = COMMON + (
    "explore/atlas.js", "explore/controller.js", "explore/ground.js", "explore/landscape.js",
    "explore/places.js", "src/pixels.js", "explore/wall.js", "explore/wall.bin",
    "explore/joins.js", "explore/joins.bin", "explore/surface.js", "explore/rim.js", "explore/rim.bin",
    "explore/grounds.js", "explore/grounds.bin", "explore/grounds.css",
    "explore/site.css", "explore/site.js", "explore/model.js", "explore/scene.js", "explore/blue-hole.glb",
)
PLANNER = COMMON + (
    "assets/bubbles.webp", "assets/spring.svg", "explore/app.js",
    "explore/atlas.js", "explore/blue-hole.glb", "explore/controller.js",
    "explore/experience.js", "explore/gate.js", "explore/guide.js",
    "explore/ground.js", "explore/landscape.js",
    "explore/model.js", "explore/places.js", "explore/preferences.js", "explore/presenter.js",
    "explore/wall.js", "explore/wall.bin",
    "explore/joins.js", "explore/joins.bin", "explore/surface.js", "explore/rim.js", "explore/rim.bin",
    "explore/grounds.js", "explore/grounds.bin", "explore/grounds.css",
    "explore/replay.js", "explore/ruler.js", "explore/scene.js",
    "explore/spring.css", "explore/spring.js", "explore/story.js", "explore/swim.js",
    "src/buddy.js", "src/budget.js", "src/calculators.js",
    "src/clearance.js", "src/comparison.js", "src/estimates.js",
    "src/gas.js", "src/instrument.js", "src/itinerary.js",
    "src/legs.js", "src/limits.js", "src/nitrogen.js",
    "src/outing.js", "src/pixels.js", "src/planner.js",
    "src/profile.js", "src/review.js", "src/scenario.js",
    "src/session.js", "src/sound.js", "src/team.js",
    "style.css", "vendor/icons.js", "vendor/jsQR-LICENSE.txt",
    "vendor/jsQR.js", "vendor/lucide-LICENSE.txt", "vendor/qrcode-LICENSE.txt",
    "vendor/qrcode.js",
)
STUDIES = COMMON + (
    "explore/view.css", "explore/view.js", "explore/size.js", "explore/terrain.js",
    "explore/exit-rim.json", "explore/entry-rim.json", "explore/steps.json", "explore/land.json",
    "explore/bottom.json", "explore/floor.json", "explore/rising-rock.json", "explore/cross-wall.json",
    "explore/morning-wall.json", "explore/rock-ledges.json", "explore/rock-slope.json",
)


def check_assets(folder):
    """BH-008. Independently enforce the byte pins used by the asset readers."""
    folder = folder / "explore"
    model = (folder / "model.js").read_text(encoding="utf-8")
    wall = (folder / "wall.js").read_text(encoding="utf-8")
    reader = (folder / "rim.js").read_text(encoding="utf-8")
    rim = (folder / "rim.bin").read_bytes()
    geometry = (folder / "blue-hole.glb").read_bytes()
    rim_hash = hashlib.sha256(rim).hexdigest()
    overlay = hashlib.sha256(model.encode("utf-8") + rim).hexdigest()
    if (overlay != "d989ade1ea4b92642f4ab7bca172b70a3abfb2cb8d00d6fe2eee5db2350ccd13" or
            f"size:{len(rim)},digest:'{rim_hash}'" not in reader or
            f"const base='{hashlib.sha256(geometry).hexdigest()}'" not in reader):
        raise ValueError("Incorrect cliff transfer")
    grounds = (folder / "grounds.bin").read_bytes()
    campus = (folder / "grounds.js").read_text(encoding="utf-8")
    if (f"size:{len(grounds)},digest:'{hashlib.sha256(grounds).hexdigest()}'" not in campus or
            f"const rim='{rim_hash}'" not in campus):
        raise ValueError("Incorrect grounds transfer")
    colors = (folder / "wall.bin").read_bytes()
    digest = hashlib.sha256(geometry).hexdigest()
    joins = (folder / "joins.bin").read_bytes()
    join_digest = hashlib.sha256(joins).hexdigest()
    # A new stair profile can move the backing even with an identical GLB.
    pair = hashlib.sha256(model.encode("utf-8") + joins).hexdigest()
    if (pair != "897705d1b4f00dcbd5f3666e34af8956cb6797099483c8d5e944cf51e3b25bff" or
            "const joins = {size:" + str(len(joins)) + ",digest:'" + join_digest + "'};" not in model):
        raise ValueError("Return mesh does not match the guide and reader")
    expected = hashlib.sha256(colors).hexdigest()
    if not (re.search(r"const digest = '" + digest + "';", model) and
            re.search(r"const size = " + str(len(geometry)) + ",", model) and
            "const geometry='" + digest + "';" in wall and
            "const ref={size:" + str(len(colors)) + ",digest:'" + expected + "'};" in wall):
        raise ValueError("Terrain or color file does not match its reader")


def inputs(studies=False, planner=False):
    """Return a single page and its local dependencies, keyed by delivery path."""
    inventory = STUDIES if studies else PLANNER if planner else FILES
    sources = {name: ROOT / name for name in inventory}
    if not studies:
        sources["explore/view.js"] = ROOT / "explore/reload.js"
    if planner:
        sources["explore/view.js"] = ROOT / "explore/upgrade.js"
        sources["explore/site.js"] = ROOT / "explore/upgrade.js"
        sources["index.html"] = ROOT / "blue-hole.html"
    else:
        sources["index.html"] = ROOT / ("tests/qa-browser/blue-hole/studies.html" if studies else "explore.html")
    return sources


def stage(folder, check, studies=False, planner=False, pages=False):
    """Copy an explicit asset set into a new folder, or verify every path and byte."""
    if sum((studies, planner, pages)) > 1:
        raise ValueError("Choose one Blue Hole package")
    sources = inputs(studies, planner or pages)
    markers = {".nojekyll"}
    if pages:
        # Invitations stay at the root. The focused map keeps its own
        # controller and its own recovery path for a cached map document.
        sources.update(("terrain/" + name, path) for name, path in inputs().items())
        sources["review/index.html"] = ROOT / "tools" / "blue-hole-review.html"
        markers.add("terrain/.nojekyll")
    for path in sources.values():
        if not path.is_file() or path.resolve() != path:
            raise ValueError(f"Missing or linked input {path.name}")
    if not check:
        folder.mkdir()
        for name, src in sources.items():
            target = folder / name
            target.parent.mkdir(exist_ok=True)
            copyfile(src, target)
        for name in markers:
            (folder / name).touch()
    files = {p.relative_to(folder).as_posix() for p in folder.rglob("*") if p.is_file()}
    if folder.is_symlink() or any(p.is_symlink() for p in folder.rglob("*")):
        raise ValueError("Unexpected link")
    if files != set(sources) | markers or any((folder / name).stat().st_size for name in markers):
        raise ValueError("Unexpected preview inventory")
    for name, src in sources.items():
        if src.read_bytes() != (folder / name).read_bytes():
            raise ValueError(f"Stale preview asset {name}")
    if not studies:
        check_assets(folder)
    if pages:
        check_assets(folder / "terrain")
    print(json.dumps({n: hashlib.sha256((folder / n).read_bytes()).hexdigest()
                      for n in sorted(files)}, indent=2))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("folder", type=Path)
    parser.add_argument("--check", action="store_true")
    package = parser.add_mutually_exclusive_group()
    package.add_argument("--pages", action="store_true", help="Complete site at root and focused map under terrain/")
    package.add_argument("--planner", action="store_true", help="Blue Hole sister application")
    package.add_argument("--studies", action="store_true", help="Local regression fixture only")
    args = parser.parse_args()
    stage(args.folder, args.check, args.studies, args.planner, args.pages)
