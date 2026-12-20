"""Join the reviewed Blue Hole GLBs without rescaling or welding any surface."""
import argparse
import hashlib
import json
from pathlib import Path
import struct

# Exports in the provisional metric site frame. See docs/BLUE-HOLE-TERRAIN.md.
SOURCES = (
    ('unified-v1', '9f83a81a1c858446afac65eec8403d097b432c8b51f42d32574ef8f412ab58f9', 100422, 162175),
    ('high-rock-v1', '675d94a5359a4d25a0d2979d046b10ec0d09ffad753e0701ff209764672644da', 4792, 7553),
    ('ledge-v1', 'e6f673d33269330f31c70480aa035f55179799977c1c1d88dbe85cc3260b084d', 18867, 30540),
    ('patches-v1', '87235290ee7c3fec4cd80c46ff4fb77661925bf101e52893f1eac8a8282c6777', 6513, 10322),
)


def chunks(source, stamp, count, faces):
    """Read one exact, inspected GLB 2.0 revision with three contiguous attributes."""
    raw = source.read_bytes()
    if hashlib.sha256(raw).hexdigest() != stamp:
        raise ValueError('Wrong source revision')
    magic, version, length, size, tag = struct.unpack_from('<4sIII4s', raw)
    if (magic, version, length, tag) != (b'glTF', 2, len(raw), b'JSON'):
        raise ValueError('Wrong container')
    spec = json.loads(raw[20:20+size])
    if (spec['nodes'] != [{'name': 'geometry_0', 'mesh': 0}] or
            len(spec['meshes']) != 1 or len(spec['meshes'][0]['primitives']) != 1 or
            spec['meshes'][0]['primitives'][0] != {
                'attributes': {'POSITION': 1, 'COLOR_0': 2}, 'indices': 0, 'mode': 4, 'material': 0}):
        raise ValueError('Unexpected mesh or transform')
    binary = raw[size+28:]
    if struct.unpack_from('<I4s', raw, 20+size) != (len(binary), b'BIN\0'):
        raise ValueError('Wrong binary chunk')
    lengths = [12 * faces, 12 * count, 4 * count]
    if len(binary) != sum(lengths) or spec['buffers'] != [{'byteLength': len(binary)}]:
        raise ValueError('Wrong length')
    out, offset = [], 0
    for i, length in enumerate(lengths):
        if spec['bufferViews'][i] != {'buffer': 0, 'byteOffset': offset, 'byteLength': length}:
            raise ValueError('Wrong attribute layout')
        out.append(binary[offset:offset+length])
        offset += length
    idx, xyz, colors = out
    if (set(i for i, in struct.iter_unpack('<I', idx)) != set(range(count)) or
            not all(-40 < v < 40 for v, in struct.iter_unpack('<f', xyz)) or
            colors[3::4] != b'\xff' * count):
        raise ValueError('Missing vertices, invalid positions or non-opaque color')
    return out


def combine(folder):
    """Emit one primitive with uint32 indices, float32 positions and normalized RGBA."""
    data = [bytearray() for _ in range(3)]
    base = faces = 0
    for name, stamp, count, nf in SOURCES:
        idx, xyz, colors = chunks(folder / (name + '.glb'), stamp, count, nf)
        for i, in struct.iter_unpack('<I', idx):
            data[0].extend(struct.pack('<I', base + i))
        data[1].extend(xyz)
        data[2].extend(colors)
        base += count
        faces += nf
    bounds = list(zip(*struct.iter_unpack('<fff', data[1])))
    material = {'doubleSided': True, 'pbrMetallicRoughness': {'metallicFactor': 0, 'roughnessFactor': .95}}
    part = {'attributes': {'POSITION': 1, 'COLOR_0': 2}, 'indices': 0, 'mode': 4, 'material': 0}
    buf = b''.join(data)
    views = [{'buffer': 0, 'byteOffset': sum(map(len, data[:i])), 'byteLength': len(row)}
             for i, row in enumerate(data)]
    attrs = [
        {'componentType': 5125, 'type': 'SCALAR', 'bufferView': 0, 'count': faces * 3},
        {'componentType': 5126, 'type': 'VEC3', 'bufferView': 1, 'count': base,
         'min': list(map(min, bounds)), 'max': list(map(max, bounds))},
        {'componentType': 5121, 'normalized': True, 'type': 'VEC4', 'bufferView': 2, 'count': base}]
    spec = {'asset': {'version': '2.0'}, 'scene': 0, 'scenes': [{'nodes': [0]}],
            'nodes': [{'mesh': 0}], 'meshes': [{'primitives': [part]}], 'materials': [material],
            'accessors': attrs, 'buffers': [{'byteLength': len(buf)}], 'bufferViews': views}
    header = json.dumps(spec, separators=(',', ':'), allow_nan=False).encode('ascii')
    header += b' ' * (-len(header) % 4)
    return (struct.pack('<4sIII4s', b'glTF', 2, 28+len(header)+len(buf), len(header), b'JSON')
            + header + struct.pack('<I4s', len(buf), b'BIN\0') + buf)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('folder', type=Path, help='Directory containing the four source exports')
    parser.add_argument('output', type=Path, help='New GLB in a disposable directory')
    args = parser.parse_args()
    payload = combine(args.folder)
    with args.output.open('xb') as stream:
        stream.write(payload)
    print(len(payload), hashlib.sha256(payload).hexdigest())
