"""BH-024 · Draw returns from open rock edges to the estimated wall.

Optional offline tool. Nothing it produces is an observation. Run this with a
new output path after changing the terrain, display exclusions or guide.
"""
import argparse
import hashlib
import json
from pathlib import Path
import struct
import subprocess
import tempfile

import numpy as np
from scipy.spatial import ConvexHull


def length(v):
    return np.sqrt((v * v).sum(axis=-1))


def edges(faces):
    return faces[:, [0, 1, 1, 2, 2, 0]].reshape(-1, 2)


def key(pairs, n):
    return pairs.min(1) * n + pairs.max(1)


def close_gaps(faces, p, unit, depth, front, safe):
    """Connect *short* adjacent sides of gaps in the view from open water."""
    sample = np.flatnonzero(front)
    triangles = sample[ConvexHull(unit[sample]).simplices]
    keys, first, count = np.unique(key(edges(faces), len(p)),
                                   return_index=True, return_counts=True)
    pairs = edges(triangles)
    ids = key(pairs, len(p))
    find = np.minimum(len(keys)-1, np.searchsorted(keys, ids))
    present = keys[find] == ids
    boundary = present & (count[find] == 1)
    reject = present & ~boundary

    # Work on the sphere to avoid a seam at zero azimuth. At a shared
    # edge the new face must be on the opposite side to the old one.
    a, b = pairs[boundary].T
    old = faces[first[find[boundary]] // 3].sum(1) - a - b
    new = np.repeat(triangles.sum(1), 3)[boundary] - a - b
    plane = np.cross(unit[a], unit[b])
    reject[boundary] = ((unit[old] * plane).sum(1) *
                        (unit[new] * plane).sum(1)) >= 0
    links = boundary.reshape(-1, 3).sum(1)
    keep = (links >= 1) & ~reject.reshape(-1, 3).any(1)

    # Short chords only. Require two open sides above 27 cm. Avoid
    # spanning the face of a step, the underside of a ledge or equipment.
    points = p[triangles]
    rays = unit[triangles]
    r = depth[triangles]
    span = length(points - np.roll(points, 1, 1)).max(1)
    lateral = length(rays - np.roll(rays, 1, 1)) * r
    change = np.abs(r - np.roll(r, 1, 1))
    keep &= (span < .5) & (change.max(1) < .32)
    keep &= (change - 1.16 * lateral).max(1) < .067
    keep &= (span < .27) | (links >= 2)
    bridges = triangles[keep]
    bridges = bridges[safe(p[bridges])]

    # Normalize winding and ordering for the distributed numeric asset.
    a, b, c = p[bridges].transpose(1, 0, 2)
    reverse = (unit[bridges[:, 0]] * np.cross(b - a, c - a)).sum(1) >= 0
    bridges[reverse] = bridges[reverse, ::-1]
    k = (bridges.argmin(1)[:, None] + np.arange(3)) % 3
    bridges = np.take_along_axis(bridges, k, axis=1)
    return bridges[np.lexsort(bridges.T[::-1])]


def open_edges(faces, n):
    pairs = edges(faces)
    _, first, count = np.unique(key(pairs, n), return_index=True, return_counts=True)
    index = first[count == 1]
    return pairs[index], index // 3


def tangent(edge, owner, faces, unit, p, depth):
    # The direction away from the observed surface in its tangent plane.
    a, b = edge.T
    third = faces[owner].sum(1) - a - b
    side = np.cross(unit[a], unit[b])
    side[(side * unit[third]).sum(1) > 0] *= -1
    side /= np.maximum(length(side), 1e-6)[:, None]
    side[length(unit[a]-unit[b])*depth[a] < .21*length(p[a]-p[b])] *= .3
    outward = np.zeros_like(p)
    for i in (a, b):
        np.add.at(outward, i, side * .5)

    # Soften abrupt changes along a rim. Taper at branches.
    junction = np.bincount(edge.ravel(), minlength=len(p)) > 2
    outward[junction] = 0
    for _ in range(2):
        neighbours = np.zeros_like(outward)
        np.add.at(neighbours, a, outward[b])
        np.add.at(neighbours, b, outward[a])
        outward = .64*outward + .18*neighbours
        outward[junction] *= .1
    return outward / np.maximum(.42, length(outward))[:, None]


def clear(points, meta):
    """Broad exclusions around hardware, including rounding allowance."""
    mid = points.mean(1)
    radius = length(points - mid[:, None]).max(1)
    keep = np.ones(len(mid), bool)
    # Grate, backing and raised overlap, in the same frame as the drawing.
    frame = np.array([[.169, .15277, -.97370], [-.96737, -.16349, -.19355],
                      [-.1888, .97461, .12040]])
    origin = [3.45914, -27.37828, 12.17081]
    near = np.flatnonzero(length(mid-origin) < 2.2+radius)
    corners = (points[near] - origin) @ frame.T
    lo, hi = corners.min(1), corners.max(1)
    for left, right in [([-1, -.66, -.112], [1, .66, .026]),
                        ([-.4, -.31, -.1], [.27, .48, .85])]:
        keep[near] &= ((hi < left) | (lo > right)).any(1)

    # The main line and its tail. No bridges across the cord or the bars.
    line = meta['line']
    def avoid(a, b, clearance):
        delta = np.asarray(b) - a
        t = np.clip(((mid - a) @ delta) / (delta @ delta), 0, 1)
        return length(mid - a - t[:, None]*delta) > radius + clearance
    keep &= avoid(line['top'], line['foot'], .045)
    for bar in line['bars']:
        keep &= length(mid-bar['center']) > radius+.84
    for a, b in line['tail']:
        keep &= avoid(a, b, .025)

    lid = meta['fixture']
    normal = np.array(lid['up'])
    v = mid - lid['top']
    height = v @ normal
    keep &= ((length(v - height[:, None]*normal) > lid['radius']+.004+radius) |
             (height > radius+.02) | (height < -radius-lid['height']-.002))
    keep &= length(mid-[14.993, -21.76, -3.69]) > .351+radius
    for a, b in zip(lid['strand'][2:], lid['strand'][3:]):
        keep &= avoid(a, b, .05)
    return keep


def returns(p, edge, direction, unit, guide_ray, next_rock, nearest, active, side):
    delta = nearest - p
    gap = length(delta)
    use = active & (guide_ray > .002) & (gap < 2.25) & (gap > .001)
    # Stop early if a second mapped layer lies behind this one.
    behind = next_rock < .92*gap
    distance = np.where(behind, next_rock, gap)
    axis = np.where(behind[:, None], unit, delta / np.maximum(1e-6, gap)[:, None])
    # At overhangs the centre ray can stop in front of the photographed
    # rim. Nearby open-water views may see the rim and its support on
    # one ray. End at the first visible support, including another rock.
    local = ~use & (side[:, 0] > 0) & active
    use |= local
    distance[local] = side[local, 0]
    axis[local] = side[local, 1:4]
    behind[local] = side[local, 4] > 0
    d = np.where(use, distance, 0)[:, None]
    width = .35 * (1 - np.exp(-d / (.35*.83)))
    width[behind] *= .36
    width[local] *= .38
    # Bend the near side outward. Terminate the far side just inside its
    # backing to absorb round-off and local slope. Quantize before screening.
    near = axis*(.18*d) + direction*width
    far = axis*(d + np.where(d > 0, np.where(local[:, None], .010, .026), 0))
    offsets = np.rint(np.hstack([near, far])*4000).astype('<i2')
    return edge[use[edge].any(1)], offsets, use


def strips(p, edge, offsets, use, safe):
    """Encode pairs of short sloping strips. Suppress a wide far fan."""
    n = len(p)
    v = np.vstack([p, p+offsets[:, :3]/4000, p+offsets[:, 3:]/4000])
    a, b = edge.T
    mask = np.zeros(len(edge), dtype=int)
    for level in (0, 1):
        i, j = a+n*level*use[a], b+n*level*use[b]
        u, w = i+n*use[a], j+n*use[b]
        for k, tri in enumerate((np.stack([j, i, u], 1), np.stack([j, u, w], 1))):
            q = v[tri]
            area = .5*length(np.cross(q[:, 1]-q[:, 0], q[:, 2]-q[:, 0]))
            valid = (area > 1e-9) & (area <= .25) & safe(q)
            if level and k:
                # Two close vertices can project to opposite sides of a
                # recess. Avoid a sheet across it, even on a long return.
                span = length(p[a]-p[b])
                valid &= ~use[a] | (length(v[u]-v[w]) < np.maximum(.42, .18+2*span))
            mask |= valid.astype(int) << (level*2+k)

    # A far triangle is allowed only with an edge-connected path to an
    # original side. When one endpoint is fixed the two fans are triangles.
    inner = use[a].astype(int) + 2*use[b]
    mask[(mask & inner) != inner] = 0
    mask[use[a] & ((mask & 4) == 0)] &= 3
    paired = mask > 0
    return edge[paired], mask[paired]


def build(folder):
    meta = json.loads((folder / 'meta.json').read_text())
    p = np.fromfile(folder / 'rock.f32', '<f4').reshape(-1, 3).astype(float)
    f = np.fromfile(folder / 'tri.u32', '<u4').reshape(-1, 3).astype(np.int64)
    active = np.fromfile(folder / 'observed.u8', 'u1').astype(bool)
    rays = np.fromfile(folder / 'ranges.f32', '<f4').reshape(-1, 7)
    side = np.fromfile(folder / 'side.f32', '<f4').reshape(-1, 5)
    guide, rock, _, behind = rays[:, :4].T
    obs = f[active[f].all(1) & (f[:, 0] != f[:, 1])]
    front = active & (rock >= -.02) & (guide >= -.04) & (guide <= 4.3)
    delta = p - meta['center']
    depth = length(delta)
    unit = delta / depth[:, None]

    def safe(points):
        return clear(points, meta)
    bridges = close_gaps(obs, p, unit, depth, front, safe)
    combined = np.vstack([obs, bridges])
    edge, owner = open_edges(combined, len(p))
    direction = tangent(edge, owner, combined, unit, p, depth)
    exposed, offsets, use = returns(p, edge, direction, unit, guide, behind,
                                    rays[:, 4:].astype(float), active, side)
    pairs, mask = strips(p, exposed, offsets, use, safe)
    anchors = np.unique(pairs[use[pairs]])
    count = len(bridges) + sum(int(x).bit_count() for x in mask)
    # Fixed records. Each displacement in signed quarter millimetres is
    # relative to a displayed sample, never to a previously rounded vertex.
    packed = np.zeros((len(anchors), 4), dtype='<u4')
    packed[:, 0] = anchors
    packed.view('<i2')[:, 2:] = offsets[anchors]
    coded = np.column_stack((pairs[:, 0], 16*pairs[:, 1] + mask))
    header = struct.pack('<4s4I', b'BHJ1', len(anchors), len(bridges), len(pairs), count)
    data = (header + packed.tobytes() + bridges.astype('<u4').tobytes() +
            coded.astype('<u4').tobytes())
    print('Model', meta['digest'])
    print('Bridges', len(bridges), 'returns', len(pairs), 'faces', count)

    initial, _ = open_edges(obs, len(p))
    reachable = (guide[initial].max(1) > .004) & (rock[initial].max(1) > -.04)
    sample = initial[reachable]
    covered = np.isin(key(sample, len(p)), key(np.vstack([pairs, edges(bridges)]), len(p)))
    print('Candidate edges connected from center', covered.sum(), 'of', len(sample))
    return data


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output', type=Path)
    args = parser.parse_args()
    with tempfile.TemporaryDirectory() as temporary:
        script = Path(__file__).with_name('joins-ranges.cjs')
        subprocess.run(['node', str(script), temporary], check=True)
        data = build(Path(temporary))
    with args.output.open('xb') as out:
        out.write(data)
    print(len(data), 'bytes', hashlib.sha256(data).hexdigest())


if __name__ == '__main__':
    main()
