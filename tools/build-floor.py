"""Decode the reviewed, headerless 2026 terrain exchange into a viewer mesh."""
import argparse
import base64
import hashlib
import json
from pathlib import Path
import struct
import zlib

# Pinned compressed SHA-256, number of vertices and number of faces.
LAYERS = {
    'floor': ('8939f196a1f70883bbd44dedd443e77e212f3b13527bc341e10c7ec550b092a0', 24595, 42963),
    'wall': ('d20d378ac132f9edf3a9364a44ca469b0db8b5e48e3ba1f9ffeac24816c5b3ea', 48038, 73520),
    'cross': ('875c20f3eebe972118a7b885efa98da7bc2abce444173b3a2179409a3efee945', 12477, 19195),
    'upper': ('3fc648fc9fd307f310a48508e6fcd34a111551b2830ce6565795f2c77e6083c7', 8555, 14404),
}
ENCODED_SIZE = {'floor': 461340, 'wall': 807776, 'cross': 210820, 'upper': 148732}


def decode(blob, layer='floor'):
    """Verify a fixed packet and preserve its original coordinates and face order."""
    digest, vertices, faces = LAYERS[layer]
    xyz_end = vertices * 6
    index_end = xyz_end + faces * 6
    length = index_end + vertices * 2
    if len(blob) != ENCODED_SIZE[layer]:
        raise ValueError('Unexpected packet size')
    compressed = base64.b64decode(blob, validate=True)
    if hashlib.sha256(compressed).hexdigest() != digest:
        raise ValueError('Unexpected exchange file')
    stream = zlib.decompressobj()
    data = stream.decompress(compressed, length + 1)
    if not stream.eof or stream.unused_data or len(data) != length:
        raise ValueError('Bad payload length')
    xyz = [v / 1000 for v, in struct.iter_unpack('<h', data[:xyz_end])]
    indices = [v for v, in struct.iter_unpack('<H', data[xyz_end:index_end])]
    rgb = []
    for color, in struct.iter_unpack('<H', data[index_end:]):
        rgb.extend([round((color >> 11) * 255 / 31),
                    round(((color >> 5) & 63) * 255 / 63),
                    round((color & 31) * 255 / 31)])
    if set(indices) != set(range(vertices)) or len(xyz) != len(rgb):
        raise ValueError('Triangle inventory')
    return dict(positions=xyz, indices=indices, colors=rgb)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('input', type=Path)
    parser.add_argument('output', type=Path)
    parser.add_argument('--layer', choices=LAYERS, default='floor')
    args = parser.parse_args()
    with args.input.open('rb') as source:
        result = decode(source.read(ENCODED_SIZE[args.layer] + 1), args.layer)
    with args.output.open('x', encoding='ascii', newline='\n') as target:
        json.dump(result, target, separators=(',', ':'))
        target.write('\n')
