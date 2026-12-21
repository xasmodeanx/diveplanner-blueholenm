"""BH-008. Assemble one offline Blue Hole HTML from the checked sister site."""
import argparse
from base64 import b64encode
from contextlib import redirect_stdout
from hashlib import sha256
from html import escape
from io import StringIO
from os import link
from os.path import abspath
from pathlib import Path
import re
import runpy
from tempfile import TemporaryDirectory

HERE = Path(__file__).resolve().parent
stage = runpy.run_path(str(HERE / 'stage-explore.py'))['stage']


def b64(data):
    return b64encode(data).decode('ascii')


def build(folder):
    """Inline only this fresh, local inventory. Fail on drift or HTML sentinels."""
    files = {p.relative_to(folder).as_posix(): p.read_bytes()
             for p in folder.rglob('*') if p.is_file()}
    for name in ('.nojekyll', 'explore/view.js', 'explore/site.js'):
        files.pop(name)  # Compatibility helpers for old HTTP bookmarks only.
    page = files.pop('index.html').decode()
    images = {}
    for name in list(files):
        if name.startswith('assets/'):
            mime = {'.webp': 'image/webp', '.svg': 'image/svg+xml'}[Path(name).suffix]
            images[name] = 'data:' + mime + ';base64,' + b64(files.pop(name))
    images['assets/field.svg'] = images['assets/spring.svg']
    used = set()

    def replace_art(source):
        def image(match):
            used.add(match[1])
            return images[match[1]]
        return re.sub(r'(assets/[-a-zA-Z0-9_.]+)(?:\?[-a-zA-Z0-9_=&]+)?', image, source)

    def asset(name):
        text = files.pop(name).decode().replace('\r\n', '\n')
        if re.search(r'</(?:style|script)|<!--|\r|\0', text, re.I):
            raise ValueError('Unsafe inline content in ' + name)
        return replace_art(text) if not name.startswith('vendor/') else text

    def styles(match):
        return '<style>' + asset(match[1]) + '</style>'

    hashes = []

    def script(name):
        js = asset(name)
        hashes.append("'sha256-" + b64(sha256(js.encode()).digest()) + "'")
        return '<script>' + js + '</script>'

    def scripts(match):
        return script(match[1])

    notices = []
    for name in sorted(files):
        if name == 'LICENSE' or name.endswith('-LICENSE.txt'):
            notices.append(name + '\n' + files.pop(name).decode())
    page = replace_art(page)
    page = page.replace('<html ', '<html data-portable="true" ', 1)
    page = re.sub(r'<link rel="stylesheet" href="([^"?]+)\?edition=[-\w]+">', styles, page)
    data = b64(files.pop('explore/blue-hole.glb'))
    wall = b64(files.pop('explore/wall.bin'))
    joins = b64(files.pop('explore/joins.bin'))
    rim = b64(files.pop('explore/rim.bin'))
    grounds = b64(files.pop('explore/grounds.bin'))
    local = ('<script id="basin-bytes" type="application/octet-stream">' + data + '</script>\n'
             + '<script id="join-bytes" type="application/octet-stream">' + joins + '</script>\n'
             + '<script id="grounds-bytes" type="application/octet-stream">' + grounds + '</script>\n'
             + '<script id="rim-bytes" type="application/octet-stream">' + rim + '</script>\n'
             + '<script id="wall-bytes" type="application/octet-stream">' + wall + '</script>\n'
             + script('vendor/three.min.js') + '\n' + script('vendor/OrbitControls.js') + '\n')
    first = page.index('<script src=')
    page = page[:first] + local + re.sub(
        r'<script(?: async| defer)? src="([^"?]+)\?edition=[-\w]+"></script>', scripts, page[first:])
    if files or set(images) - used - {'assets/field.svg'}:
        raise ValueError('Unaccounted staged inputs ' + str(sorted(files)))
    policy = ("default-src 'none'; img-src data: blob:; style-src 'unsafe-inline'; "
              "base-uri 'none'; object-src 'none'; form-action 'none'; connect-src 'none'; "
              "script-src " + ' '.join(hashes))
    page, count = re.subn(r'(<meta http-equiv="Content-Security-Policy" content=")[^"]+">',
                          lambda m: m[1] + policy + '">', page)
    if count != 1 or '<script src=' in page or '<link rel="stylesheet"' in page:
        raise ValueError('Unexpected page format')
    licenses = '<pre hidden id="bundled-licenses">' + escape('\n\n'.join(notices)) + '</pre>\n'
    return page.replace('</body>', licenses + '</body>').encode()


def portable():
    """Rebuild from source with no current user state, invitation or media."""
    with TemporaryDirectory() as temp, redirect_stdout(StringIO()):
        folder = Path(temp) / 'site'
        stage(folder, False, planner=True)
        stage(folder, True, planner=True)
        return build(folder)


def publish_copy(dest, payload):
    """Expose a complete, verified file only once. Never clobber another copy."""
    with TemporaryDirectory(dir=dest.parent, prefix='.blue-hole-') as folder:
        candidate = Path(folder) / 'site.html'
        candidate.write_bytes(payload)
        if candidate.read_bytes() != payload:
            raise ValueError('Incomplete offline copy')
        link(candidate, dest)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('destination', type=Path)
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    dest = args.destination
    if dest.suffix.lower() != '.html' or dest.is_symlink() or dest.resolve() != Path(abspath(dest)):
        raise ValueError('Use a regular HTML path')
    payload = portable()
    if not args.check:
        publish_copy(dest, payload)
    if not dest.is_file() or dest.read_bytes() != payload:
        raise ValueError('Stale or incomplete offline copy')
    print(sha256(payload).hexdigest(), len(payload))
