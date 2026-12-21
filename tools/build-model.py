"""Keep registered terrain, training equipment and the closed grate in one metric mesh."""
import argparse
import hashlib
import json
import math
from pathlib import Path
import struct

# Exports in the provisional metric site frame. See docs/BLUE-HOLE-TERRAIN.md.
PARALLAX = '7f1a46864e2d31e9945acecd13c2eb4d357d784b866d72017458a9159606eb22'
CROSSLIGHT = 'd4cac1c9f129c6d77f39855de8e30b6bacacbac700987aadf69cbd8ad1c877cf'
REVERSE = '019f85c56791dc154cfe55dc79f531513d2812fb2cea83e786d017e573878d75'
LINE_ROCK = 'd634c82db48d998460ef2f4cd977a6edfa4a1a5c0b54f5d89005b4d1e2659769'
SWEEP = 'ad5f599a3fc2b4d7ea1474063d61a7252379efe6deb7f9549c87e3b66d31e6fb'
MORNING = 'e585a5bec763ad979b683316cb88115f5a5a0ea07e998f7b67920b02ab394029'
SCREE = '3c4de27c473465ca63c82a1eacf2948c24508d37f1508b32f5bc66d035758e14'
BED_MOTION = 'd1d2e4e877d0651deeecfd7b82576bc3cfe661618669aabbcb1a0d9cafeefbac'
WALL_MOTION = '240bd42969de99e8f57c657c399935677883b3d4fe49aaa061afabd8d7b35ce9'
WALL_STRATA = '136b500c55671cc622fd64c98c6179acfca2848b8ae04c2836065b46ea38e22d'
WALL_CROWN = 'cc84fca0361027fdeb061384aa8f04723371d95910be80382ddacbe1529b126a'
ENTRY_ROCK = '546aef209ef0a330c9025c1d5a321737e5ebe01034ad244c35a2b81090f1d53d'
ENTRY_LIP = '8e0039e93cad941fb52e0a5dc3dff9ac62fd03f9e29a4c79e081380e6ad9dc0f'
SOURCES = (
    ('unified-v1', '9f83a81a1c858446afac65eec8403d097b432c8b51f42d32574ef8f412ab58f9', 100422, 162175),
    ('high-rock-v1', '675d94a5359a4d25a0d2979d046b10ec0d09ffad753e0701ff209764672644da', 4792, 7553),
    ('ledge-v1', 'e6f673d33269330f31c70480aa035f55179799977c1c1d88dbe85cc3260b084d', 18867, 30540),
    ('patches-v1', '87235290ee7c3fec4cd80c46ff4fb77661925bf101e52893f1eac8a8282c6777', 6513, 10322),
    ('walls-v1', 'da8e554bc792781a8abeb066b3688f50d6d80246fd9f22e030d5ee64a48e4524', 3570, 5237),
    ('walls-v2', 'a0c211ceeeab1407a75421cb7ad6f3e6175abf0762b6c9a38a808ce076edce10', 1710, 2418),
    ('walls-v3', '8eabb2c57e89fb87bc01878e3ea369a42425340b446ea515f7d03534102699a0', 2424, 3302),
    ('walls-v4', 'cb909a5686e51ddc6230c0159c5753d2c83ef867028d9b3b42023bda9a0ce143', 10825, 15961),
    ('walls-v5', 'ee5729f175000bffa9da857ccca227112d1ff8c69d2c9ea8a862085565c815fc', 2565, 3607),
    ('returns-v1', '9e850f619ce8aa6922ae9788a51fcbc91cf1f9b4021264d62a7e3bfd9fb6bff2', 3723, 5837),
    ('walls-v6', 'd7516affb4b3dcfc2440ad69d0501a7130eefb6d7c56fefd49828f8df62f3fb9', 11078, 18325),
    ('walls-v7', 'd1f84faeaf347f3171c51fbafc648a0aca83177f880015c5ba89e504df52cdeb', 88, 112),
    ('grate-apron-v1', 'b67ca8b9e9ebf77b8e1bc1807ac3f8a5c8cff3c8b1b49f511984c32f5963ec57', 422, 472),
    ('floor-rubble-v1', '545ab1c3243c6feb0134b101e901492b51c4d060f1de3c421da2fe9b41490398', 10798, 16062),
    ('wall-entry-v1', 'a6064c281dd39e7ca974e0d6e7211534cd42d4936e6ab8b39a554f900dde7e65', 1005, 1357),
    ('wall-overhang-v1', '292af07e0743d6fcda7465726afb621b7523be2128cc4c14eff1cd2f8f6346ee', 905, 1298),
    ('wall-stratum-v1', '9e81e8b0b9e005a35d326b7c19acd65864ad34d2743f2c18975e67fde50a5c77', 54, 67),
    ('wall-parallax-v1', PARALLAX, 12568, 22415),
    ('wall-crosslight-v1', CROSSLIGHT, 1768, 2895),
    ('wall-reverse-v1', REVERSE, 3354, 5195),
    ('rope-rock-v1', LINE_ROCK, 3055, 4335),
    ('wall-sweep-v1', SWEEP, 8408, 13864),
    ('wall-morning-v1', MORNING, 5311, 9357),
    ('rope-scree-v1', SCREE, 11963, 21122),
    ('bed-motion-v1', BED_MOTION, 2889, 4496),
    ('wall-motion-v1', WALL_MOTION, 2286, 3647),
    ('wall-strata-v1', WALL_STRATA, 759, 1167),
    ('wall-crown-v1', WALL_CROWN, 442, 672),
    ('entry-rock-v1', ENTRY_ROCK, 3991, 6665),
    ('entry-lip-v1', ENTRY_LIP, 1539, 2401),
)


GRATE = 'ec0dc4173acaea07229a5c53609297941c3051f7dd43ab51e306a7b933109fd5'


def read_meshes(source, stamp, inventory):
    """Validate a pinned export and return its untransformed triangle, XYZ and RGBA bytes."""
    raw = source.read_bytes()
    if hashlib.sha256(raw).hexdigest() != stamp:
        raise ValueError('Wrong source revision')
    magic, version, length, size, tag = struct.unpack_from('<4sIII4s', raw)
    if (magic, version, length, tag) != (b'glTF', 2, len(raw), b'JSON'):
        raise ValueError('Wrong container')
    spec = json.loads(raw[20:20+size])
    # The screened wall and line exports use an unnamed node and explicit GL
    # buffer targets. Only these pinned exports have this exact layout.
    targeted = stamp in (PARALLAX, CROSSLIGHT, REVERSE, LINE_ROCK, SWEEP, MORNING, SCREE, BED_MOTION, WALL_MOTION, WALL_STRATA, WALL_CROWN, ENTRY_ROCK, ENTRY_LIP)
    nodes = [{'mesh': 0}] if targeted else [
        {'name': name, 'mesh': i} for i, (name, _, _) in enumerate(inventory)]
    if (spec['nodes'] != nodes or len(spec['meshes']) != len(nodes) or
            spec['scenes'] != [{'nodes': list(range(len(nodes)))}] or spec['scene'] != 0):
        raise ValueError('Unexpected mesh or transform')
    binary = raw[size+28:]
    if struct.unpack_from('<I4s', raw, 20+size) != (len(binary), b'BIN\0'):
        raise ValueError('Wrong binary chunk')
    if (spec['buffers'] != [{'byteLength': len(binary)}] or
            len(spec['bufferViews']) != 3 * len(nodes) or len(spec['accessors']) != 3 * len(nodes)):
        raise ValueError('Wrong buffer inventory')
    meshes, offset = [], 0
    for j, (_, count, faces) in enumerate(inventory):
        k = 3 * j
        if spec['meshes'][j]['primitives'] != [{
                'attributes': {'POSITION': k+1, 'COLOR_0': k+2},
                'indices': k, 'mode': 4, 'material': 0}]:
            raise ValueError('Unexpected primitive')
        out = []
        for i, (length, kind, code, n) in enumerate((
                (12 * faces, 'SCALAR', 5125, 3 * faces),
                (12 * count, 'VEC3', 5126, count),
                (4 * count, 'VEC4', 5121, count)), k):
            accessor = spec['accessors'][i]
            layout = {'buffer': 0, 'byteOffset': offset, 'byteLength': length}
            if targeted:
                layout['target'] = 34963 if i == k else 34962
            if (spec['bufferViews'][i] != layout or
                    (accessor['bufferView'], accessor['componentType'], accessor['type'], accessor['count']) !=
                    (i, code, kind, n) or accessor.get('byteOffset', 0) or 'sparse' in accessor):
                raise ValueError('Wrong attribute layout')
            out.append(binary[offset:offset+length])
            offset += length
        idx, xyz, colors = out
        if (set(i for i, in struct.iter_unpack('<I', idx)) != set(range(count)) or
                not all(-40 < v < 40 for v, in struct.iter_unpack('<f', xyz)) or
                colors[3::4] != b'\xff' * count):
            raise ValueError('Missing vertices, invalid positions or non-opaque color')
        meshes.append(out)
    if offset != len(binary):
        raise ValueError('Wrong length')
    return meshes


def chunks(source, stamp, count, faces):
    """Each terrain export has one mesh and no transform."""
    return read_meshes(source, stamp, [('geometry_0', count, faces)])[0]


# BH-009. Dated estimates, kept out of the rock interpolation and section marks.
# X,Y,Z at the center, angle of one side from +Z toward +X, RGB of the float group.
# Two nominal freshwater depths since 2025. Use the frame centerline as
# the drawing reference. The tube profile is illustrative.
FOOT = 0.3048
FRAMES = (
    (-1.19, -20 * FOOT, 11.05, 42, (250, 47, 39)),
    (5.68, -25 * FOOT, 18.71, 18, (251, 250, 236)),
)


def training_frames():
    """Illustrate two open square rims and their surface floats in the same site frame."""
    points, colors, triangles = [], bytearray(), []
    n, levels = 12, 8

    def point(x, y, z, color):
        colors.extend((*color, 255))
        points.append((x, y, z))
        return len(points) - 1

    def join(a, b):
        for i in range(n):
            j = (i + 1) % n
            triangles.extend(((a+i, b+i, b+j), (a+i, b+j, a+j)))

    def buoy(x, z, color):
        radius, center = .21, .035
        low = point(x, center-radius, z, color)
        for j in range(1, levels):
            lat = math.pi * (j / levels - .5)
            r = radius * math.cos(lat)
            ring = len(points)
            for i in range(n):
                a = math.tau * i / n
                point(x + r*math.cos(a), center + radius*math.sin(lat), z + r*math.sin(a), color)
            if j > 1:
                join(ring-n, ring)
        high = point(x, center+radius, z, color)
        for i in range(n):
            j = (i + 1) % n
            triangles.append((low, low+1+i, low+1+j))
            triangles.append((high, high-n+j, high-n+i))

    for x, y, z, angle, color in FRAMES:
        # Each sign is one metre from the center along that local axis.
        a = math.radians(angle)
        c, s = math.cos(a), math.sin(a)
        corners = [(u*c+v*s, v*c-u*s) for u,v in ((-1,-1), (-1,1), (1,1), (1,-1))]
        base = len(points)
        for dx, dz in corners:
            # Mitred tube. The profile and float sizes are visual approximations.
            for i in range(n):
                b = math.tau * i / n
                r = 1 + .04*math.cos(b)
                point(x+dx*r, y+.04*math.sin(b), z+dz*r, (138, 233, 245))
        for i in range(4):
            join(base + i*n, base + ((i+1) % 4)*n)
        for dx, dz in corners:
            buoy(x+dx, z+dz, color)
    return (b''.join(struct.pack('<III', *f) for f in triangles),
            b''.join(struct.pack('<fff', *p) for p in points), bytes(colors))


def place_shelf(name, raw):
    """BH-005. Reconcile the older shelf solve in site XYZ, before the view rotation."""
    shifted = name in ('ledge-v1', 'walls-v3')
    if not shifted and name != 'returns-v1':
        return raw
    placed = bytearray(raw)
    for i, (x, y, z) in enumerate(struct.iter_unpack('<fff', raw)):
        if shifted:
            # The comparison was fitted in the previous float32 site frame.
            x, y, z = struct.unpack('<fff', struct.pack('<fff', x-1.90, y-.40, z+1.65))
        elif i >= 1302:
            # Only 1,134 shelf and 168 shoulder samples share this solution.
            # The face and slab belong to a separate camera group.
            break
        struct.pack_into('<fff', placed, 12*i,
                         .940090*x + .008931*y - .128555*z + 2.229182,
                         -.010052*x + .948798*y - .007588*z - .003281,
                         .128473*x + .008879*y + .940102*z - .929940)
    return bytes(placed)


def combine(folder):
    """Emit one primitive with uint32 indices, float32 positions and normalized RGBA."""
    data = [bytearray() for _ in range(3)]
    base = faces = 0
    def parts():
        apron = None
        for name, stamp, count, nf in SOURCES:
            path = folder / (name + '.glb')
            if name == 'returns-v1':
                path = Path(__file__).with_name('terrain') / path.name
            idx, xyz, colors = chunks(path, stamp, count, nf)
            xyz = place_shelf(name, xyz)
            if name == 'grate-apron-v1':
                apron = [idx, xyz, colors]
            yield idx, xyz, colors
        yield training_frames()
        # BH-022. The last part of the hardware export repeats the apron
        # patch for registration. Verify it but never duplicate it as equipment.
        bars, backing, cover, duplicate = read_meshes(folder / 'grate-v1.glb', GRATE, [
            ('Observed grate spans with estimated section', 80, 120),
            ('Illustrative opaque closure', 8, 12),
            ('Estimated slab silhouette', 11, 18),
            ('Observed surrounding rock', 422, 472),
        ])
        if duplicate != apron:
            raise ValueError('Mismatched rock at the closed grate')
        yield bars
        yield backing
        yield cover

    for idx, xyz, colors in parts():
        for i, in struct.iter_unpack('<I', idx):
            data[0].extend(struct.pack('<I', base + i))
        data[1].extend(xyz)
        data[2].extend(colors)
        base += len(xyz) // 12
        faces += len(idx) // 12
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
    info = {'units': 'metres', 'use': 'Provisional visual reconstruction. Unsuitable for diving decisions.',
            'terrainVertices': sum(count for _, _, count, _ in SOURCES),
            'terrainTriangles': sum(nf for _, _, _, nf in SOURCES),
            'equipment': 'Estimated frames and floats. Nominal 20 ft and 25 ft of fresh water.',
            'boundary': 'Cave closed to entry. Exterior grate with illustrative backing and estimated cover.'}
    spec = {'asset': {'version': '2.0', 'extras': info}, 'scene': 0, 'scenes': [{'nodes': [0]}],
            'nodes': [{'mesh': 0}], 'meshes': [{'primitives': [part]}], 'materials': [material],
            'accessors': attrs, 'buffers': [{'byteLength': len(buf)}], 'bufferViews': views}
    header = json.dumps(spec, separators=(',', ':'), allow_nan=False).encode('ascii')
    header += b' ' * (-len(header) % 4)
    return (struct.pack('<4sIII4s', b'glTF', 2, 28+len(header)+len(buf), len(header), b'JSON')
            + header + struct.pack('<I4s', len(buf), b'BIN\0') + buf)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('folder', type=Path, help='Directory containing the pinned source exports')
    parser.add_argument('output', type=Path, help='New GLB in a disposable directory')
    args = parser.parse_args()
    payload = combine(args.folder)
    with args.output.open('xb') as stream:
        stream.write(payload)
    print(len(payload), hashlib.sha256(payload).hexdigest())
