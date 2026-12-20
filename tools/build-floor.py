"""Decode the reviewed, headerless 2026 terrain exchange into a viewer mesh."""
import argparse
import base64
import hashlib
import json
from pathlib import Path
import struct
import zlib

SHA = '8939f196a1f70883bbd44dedd443e77e212f3b13527bc341e10c7ec550b092a0'


def decode(blob):
    """Verify the fixed inventory before expanding XYZ, triangle indices and RGB565."""
    if len(blob) != 461340:
        raise ValueError('Unexpected packet size')
    compressed = base64.b64decode(blob, validate=True)
    if hashlib.sha256(compressed).hexdigest() != SHA:
        raise ValueError('Unexpected exchange file')
    stream = zlib.decompressobj()
    data = stream.decompress(compressed, 454539)
    if not stream.eof or stream.unused_data or len(data) != 454538:
        raise ValueError('Bad payload length')
    xyz = [v / 1000 for v, in struct.iter_unpack('<h', data[:147570])]
    indices = [v for v, in struct.iter_unpack('<H', data[147570:405348])]
    rgb = []
    for color, in struct.iter_unpack('<H', data[405348:]):
        rgb.extend([round((color >> 11) * 255 / 31),
                    round(((color >> 5) & 63) * 255 / 63),
                    round((color & 31) * 255 / 31)])
    if set(indices) != set(range(24595)) or len(xyz) != len(rgb):
        raise ValueError('Triangle inventory')
    return dict(positions=xyz, indices=indices, colors=rgb)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('input', type=Path)
    parser.add_argument('output', type=Path)
    args = parser.parse_args()
    with args.input.open('rb') as source:
        result = decode(source.read(461341))
    with args.output.open('x', encoding='ascii', newline='\n') as target:
        json.dump(result, target, separators=(',', ':'))
        target.write('\n')
