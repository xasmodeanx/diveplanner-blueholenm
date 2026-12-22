"""BH-018. Only the reviewed, pinned rock colors can enter the optional wall texture."""
import hashlib
from io import BytesIO
from pathlib import Path
import sys

from PIL import Image

ROCK = (
    'a5806470ddf6ac58b8d0ac4478492f9f8c1aa10bdbc5e877396b4187e3be0c9f',
    '73e588c0f3167eb0df496bfc21168c80f31fdc17a3a53e951eb0c5e01efe44da',
)
FILL = (
    '2f3335a88ed1abfe82ce89f097e741319b615dbf96d88c17078eb53eba285bb7',
    'c5c4d7fe14b14c4afa42d8356e24d46e87887873d661df505a5090656a53896f',
)
SOURCES = {'rock': ('v2', ROCK), 'estimate': ('v2', FILL)}


def read(folder, name, digest):
    ref = folder / name
    if ref.is_symlink() or not ref.is_file() or ref.stat().st_size > 4_000_000:
        raise ValueError(name)
    raw = ref.read_bytes()
    if hashlib.sha256(raw).hexdigest() != digest:
        raise ValueError('Unrecognized transfer ' + name)
    with Image.open(BytesIO(raw), formats=['PNG']) as image:
        if image.mode != 'RGBA' or image.size != (4096, 1400) or image.info:
            raise ValueError('Expected stripped RGBA8 ' + name)
        return image.tobytes()


def contrast(folder):
    # Only the repeatable light-dark variation from fixed surfaces.
    rgba = read(folder, 'wrap-detail-v3.png', 'a0ed6589d7b2feab43e5580ffb092c6f3a1c25f4e2cc0e8ce7475a04199777c3')
    visible = rgba[3::4]
    if set(visible) != {0, 255} or visible.count(255) != 19_490:
        raise ValueError('Unexpected contrast mask')
    out = bytearray(len(rgba) * 2)
    for i, active in enumerate(visible):
        r, g, b = rgba[4*i:4*i+3]
        if active:
            if not 500 <= (256*r + g) <= 25000 or abs(b-128) > 23:
                raise ValueError('Invalid contrast sample')
            out[8*i:8*i+6] = bytes((b, 128, 128, 1, r, g))
        elif r or g or b:
            raise ValueError('Nonzero values outside the contrast mask')
    return out


def samples(folder, group):
    if group == 'contrast':
        return contrast(folder)
    version, digests = SOURCES[group]
    color, support = [read(folder, f'wrap-{group}-{kind}-{version}.png', digest)
                      for kind, digest in zip(('color', 'support'), digests)]
    visible = color[3::4]
    if visible != support[3::4] or set(visible) != {0, 255}:
        raise ValueError('Unexpected validity mask')
    # RGB and repeat rank followed by radius in mm, high byte first.
    out = bytearray(len(color) * 2)
    for i, channel in enumerate((color[0::4], color[1::4], color[2::4],
                                 support[2::4], support[0::4], support[1::4])):
        if any(c and not v for c, v in zip(channel, visible)):
            raise ValueError('Nonzero samples outside the approved mask')
        out[i::8] = channel
    if any(v and a < 2 for v, a in zip(visible, support[2::4])):
        raise ValueError('Missing agreement rank')
    return out


if __name__ == '__main__':
    sys.stdout.buffer.write(samples(Path(sys.argv[1]), sys.argv[2]))
