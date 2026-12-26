"""BH-024, BH-026. Fit one continuous illustrated basin to the displayed rock.

Offline only. Supply a new output path. Reproduce with the versions named
in BLUE-HOLE-TERRAIN.md. The browser loads the result without these tools.
"""

import argparse
import hashlib
import json
from pathlib import Path
import subprocess
import tempfile

import numpy as np
from scipy.ndimage import gaussian_filter, map_coordinates
from scipy.spatial import cKDTree, Delaunay


# Face numbers belong to exactly this survey and display mask. Preserve
# entire triangles around named points, color checks and former loose edges.
CONTACTS = [
    # Wall and slab, strata on both sides, contrasting patches and bed.
    368452, 366205, 371989, 372047, 372186, 372371, 372603, 372654, 372735,
    372990, 108377, 108380, 289453, 289521, 315927,
    # Both faces of the V, the far wall, the tip, rock contact and low point.
    177430, 178084, 364682, 298992, 195363, 195395, 195426, 195685,
    187392, 188732, 268646,
    # The two lower wall patches and the ledge obscuring them from above.
    164836, 369023, 369060,
    # Immediate neighbors of the signed color pair.
    108378, 108708, 108206, 108578, 109662,
    # The original 29 edges in blue-hole-joins.test.cjs.
    195447, 169779, 195442, 177478, 176117, 380015, 380016, 380017, 176115,
    372896, 298033, 265531, 125062, 349271, 372002, 216467, 375088, 375741,
    380227, 380825, 381873, 382875, *range(380139, 380146)
]


def check(condition, reason):
    if not condition:
        raise ValueError(reason)


def sha(data):
    return hashlib.sha256(data).hexdigest()


def fit_guide(points):
    """Apply only the three coordinate fits from terrain-exchange df5d762."""
    check(sha(points.astype('<f4')) == '2ea5db0b617f222a15eba3c2bc77ff19a7fa093f50242f81039df41d9710a417',
          'Unexpected construction guide')
    tree = cKDTree(points)
    matched = set()
    for name, axis, count in [('crown', 2, 475), ('landing', 0, 2458), ('reverse', 2, 218)]:
        file = Path(__file__).with_name('terrain') / f'wet-{name}-v1.bin'
        rows = np.fromfile(file, '<f4').reshape(count, 4)
        distance, ids = tree.query(rows[:, :3], k=2)
        check(np.all(distance[:, 0] == 0) and np.all(distance[:, 1] > 0),
              f'Unmatched or ambiguous {name} control')
        matched.update(ids[:, 0])
        points[ids[:, 0], axis] = rows[:, 3]
    check(len(matched) == 3151 and
          sha(points.astype('<f4')) == '6bd7d6d6f079d80d6126dcd8b73ba5f0b014a025da434a8fda063ed29aec6a69',
          'Changed or conflicting guide controls')


def length(v):
    return np.linalg.norm(v, axis=-1)


def unit(v):
    return v / length(v)[..., None]


def normals(triangles):
    a, b, c = triangles.transpose(1, 0, 2)
    return np.cross(b - a, c - a)


def edges(faces):
    return faces[:, [0, 1, 1, 2, 2, 0]].reshape(-1, 2)


def keys(pairs, n):
    return pairs.min(1) * np.int64(n) + pairs.max(1)


def boundary(faces):
    pairs = edges(faces)
    _, first, count = np.unique(keys(pairs, faces.max()+1), return_index=True, return_counts=True)
    return pairs[first[count == 1]]


def perimeter(faces):
    """Keep the oriented wet boundary, including the two sides of the stair."""
    side = dict(boundary(faces))
    order = [0]
    while side:
        order.append(side.pop(order[-1]))
    check(len(order) == 209 and order[-1] == 0, 'Changed wet boundary')
    return np.array(order[:-1])


def cross(a, b, c):
    v, w = b - a, c - a
    return v[..., 0]*w[..., 1] - v[..., 1]*w[..., 0]


def area(triangles):
    return cross(*triangles.transpose(1, 0, 2))


def within(points, polygon):
    x, y = points.T
    inside = np.zeros(len(points), bool)
    for a, b in zip(polygon, np.roll(polygon, -1, 0)):
        i = np.flatnonzero((a[1] > y) != (b[1] > y))
        inside[i] ^= x[i] < (b[0]-a[0]) * (y[i]-a[1]) / (b[1]-a[1]) + a[0]
    return inside


def fade(x, a, b):
    t = np.clip((x-a)/(b-a), 0, 1)
    return t*t*(3-2*t)


class Basin:
    """Use one disk so there is no seam at the last compass bearing.

    Above the -9 m reference, map height and azimuth to concentric rings.
    This gives the lip of the V and its underside separate locations. Below
    that level continue by inclination down to one floor point. A scalar
    range along each ray gives the third coordinate. Distances on this disk
    are sampling parameters, never site measurements.
    """

    def __init__(self, folder):
        def triples(name, dtype):
            return np.fromfile(folder / name, dtype).reshape(-1, 3)

        self.controls = {k: np.array(v) for k, v in
                         json.loads((folder / 'controls.json').read_text()).items()}
        self.origin = self.controls['center']
        self.rock = triples('positions', '<f4').astype(float)
        self.source = triples('faces', '<u4').astype(np.int64)
        mask = np.fromfile(folder / 'observed', 'u1').astype(bool)
        guide_faces = triples('triangles', '<u4').astype(np.int64)
        check(sha(self.source.astype('<u4')) == '9895681fadf691d788ac5c62db8deed1e7c2b8183b9f8cb0419104db1d5b87a8'
              and sha(guide_faces.astype('<u4')) == 'ca862fc87a85be25c3bc1a70dc2c94f90deeaaf29c00f3596aaa28b7d62aadf2',
              'Recheck the survey, contacts and construction guide indices')
        rows = self.source
        self.visible = np.flatnonzero(mask[rows].all(1) & (rows[:, 0] != rows[:, 1]))
        self.faces = rows[self.visible]
        self.active = np.unique(self.faces)
        self.uv = self.chart(self.rock)
        self.fixed = self.ledge_patches()
        self.pins = np.unique(rows[self.fixed])
        self.ranges = self.radius(self.rock)
        self.tree = cKDTree(self.uv[self.active])

        guide = triples('guide', '<f4').astype(float)
        fit_guide(guide)
        self.guide = guide[np.unique(guide_faces)]
        self.rim = guide[perimeter(guide_faces)]
        self.loop = self.chart(self.rim)
        self.contacts = self.uv[rows[self.fixed]]
        check(np.isin(self.fixed, self.visible).all() and (area(self.contacts) < 0).all(),
              'Changed observation mask or contact orientation')

    def ledge_patches(self):
        """Retain two continuous patches on the V for inspection and the
        ruler. The scan overlaps here. Grow across shared original edges
        on each side of the lip, stopping at gaps and turned-back faces.
        """
        centers = self.rock[self.source].mean(1)
        fixed = set(CONTACTS)
        for seed in (179294, 173654):
            near = np.flatnonzero(length(centers-centers[seed]) < .30)
            near = near[area(self.uv[self.source[near]]) < -.00025]
            tags = keys(edges(self.source[near]), len(self.rock)).reshape(-1, 3)
            patch = near == seed
            while True:
                joined = np.isin(tags, tags[patch]).any(1)
                if np.array_equal(joined, patch):
                    break
                patch = joined
            fixed.update(near[patch])
        return CONTACTS + sorted(fixed.difference(CONTACTS))

    def chart(self, points):
        d = points - self.origin
        r = np.hypot(d[..., 0], d[..., 2])
        y = d[..., 1]
        reach = 14*(np.pi/2 + np.arctan2(np.minimum(y, 0), r)) + np.maximum(y, 0)
        return d[..., [0, 2]] * (reach/np.maximum(r, 1e-8))[..., None]

    def radius(self, xyz):
        d = xyz - self.origin
        return np.sqrt((d[:, [0, 2]]**2).sum(1) + np.minimum(d[:, 1], 0)**2)

    def locate(self, uv, r):
        reach = length(uv)
        angle = np.minimum(reach/14, np.pi/2)
        direction = uv / np.maximum(reach[:, None], 1e-12)
        return self.origin + np.column_stack([
            direction[:, 0]*np.sin(angle)*r,
            np.maximum(0, reach-7*np.pi) - r*np.cos(angle),
            direction[:, 1]*np.sin(angle)*r
        ])

    def equipment(self, uv):
        def distance(name):
            return length(uv - self.chart(self.controls[name]))

        return np.maximum.reduce([fade(distance('lid'), .55, .27),
                                  fade(distance('foot'), .41, .22),
                                  fade(distance('marker'), 1.24, .72)])

    def field(self):
        """Interpolate from broad to fine, correcting for sampling density."""
        step = .059
        size = int(64/step) + 2

        def blur(values, scale):
            return gaussian_filter(values, scale/step, mode='nearest', truncate=3)

        def lookup(grid, uv):
            return map_coordinates(grid, (uv.T+32)/step, order=1)

        def accumulate(uv, r, scale, floor):
            cell = np.rint((uv+32)/step).astype(int)
            ids = cell[:, 0]*size + cell[:, 1]

            def deposit(values):
                return np.bincount(ids, values, minlength=size*size).reshape(size, size)

            counts = blur(deposit(np.ones(len(ids))), scale)
            weights = 1/np.maximum(floor, counts.ravel()[ids])

            def samples(confidence=1):
                return deposit(r*(weights*confidence)), deposit(weights*confidence)
            return samples

        def fit(data, scale, start, stop):
            total, weight = data
            density = blur(weight, scale)
            return blur(total, scale)/np.maximum(density, 1e-8), fade(density, start, stop)

        guide = accumulate(self.chart(self.guide), self.radius(self.guide), .32, .07)()
        base, _ = fit(guide, 1.26, 0, .1)
        for scale in (.54, .256, .115):
            value, support = fit(guide, scale, .055, .8)
            base += support*(value-base)

        uv, r = self.uv[self.active], self.ranges[self.active]
        samples = accumulate(uv, r, .153, .14)
        data = samples()
        drawing = base.copy()
        for scale in (.55, .29, .137, .13):
            if scale == .13:
                # Different survey sheets sometimes project onto one cell.
                # Downweight the outlying ranges in the final local fit.
                delta = r - lookup(drawing, uv)
                data = samples(1/(1+(delta/.235)**2))
                value, support = fit(data, scale, .08, .61)
            else:
                value, support = fit(data, scale, .033, .63)
            drawing += np.minimum(1, support*1.28)*(value-drawing)

        def sample(uv):
            r = lookup(drawing, uv)
            return r + (lookup(base, uv)-r)*self.equipment(uv)
        return sample

    def clear_contacts(self, uv, extent, clearance):
        """Do not insert a new vertex in a protected source triangle."""
        tree = cKDTree(uv)
        keep = np.ones(len(uv), bool)
        for tri in self.contacts:
            center = tri.mean(0)
            nearby = np.array(tree.query_ball_point(center, max(length(tri-center))+extent), int)
            distance = np.max([cross(a, b, uv[nearby])/length(a-b)
                               for a, b in zip(tri, np.roll(tri, -1, 0))], 0)
            keep[nearby[distance < clearance]] = False
        return keep

    def select(self, sample):
        """Favor broad coherent patches and retain finer detail at the V."""
        pts = self.uv[self.active]
        use = np.zeros(len(self.rock), bool)
        use[self.active] = ((abs(sample(pts)-self.ranges[self.active]) < .112) &
                            (self.equipment(pts) < .1))
        size = length(normals(self.rock[self.faces]))*.5
        x, y, z = self.rock[self.faces].mean(1).T
        ledge = (x < 5.8) & (y > -6.7) & (abs(z+1) < 3)
        good = ((size > .00325) | (ledge & (size > .00038)))
        # The later wall and rubble strips have much smaller, closely
        # spaced samples. Keep their contiguous patches at native spacing.
        fine = (self.faces[:, 0] >= 197451) & (size > .00009)
        good |= fine
        good &= (area(self.uv[self.faces]) < np.where(fine, -.00011, -.00065)) & use[self.faces].all(1)
        ids = np.unique(np.r_[self.faces[good].ravel(), self.pins])
        fixed = np.isin(ids, self.pins)
        keep = self.clear_contacts(self.uv[ids], .033, .018)
        a, b = cKDTree(self.uv[ids]).query_pairs(.097, output_type='ndarray').T
        span = length(self.uv[ids[a]] - self.uv[ids[b]])
        spacing = np.where(ids[a] >= 197451, .009, .019)
        clash = (span < spacing) | (abs(self.ranges[ids[a]]-self.ranges[ids[b]]) > 1.62*span+.025)
        keep[np.where(fixed[b[clash]], a[clash], b[clash])] = False
        return ids[keep | fixed]

    def sample(self, lookup, ids):
        """Staggered samples in gaps. Place the closest-spaced ones first."""
        blocks = [np.vstack([self.loop, self.uv[ids]])]

        def patch(step, x0=-31, x1=31, y0=-31, y1=31, reach=None):
            x, y = np.mgrid[x0:x1:step, y0:y1:step*.8660254]
            x[:, ::2] += step*.5
            points = np.column_stack((x.ravel(), y.ravel()))
            points = points[length(points) < 30.89]
            if reach is not None:
                points = points[self.tree.query(points)[0] < reach]
            d = cKDTree(np.vstack(blocks)).query(points)[0]
            blocks.append(points[d > step*.68])

        patch(.045, -5.75, -4.98, 8.18, 8.84)  # rock by the grate
        patch(.092, -26.3, -25, -10.51, -9.3)  # short opposite shelf
        patch(.04, -23.6, -23.15, 16.35, 16.9)  # below the landing
        patch(.017, -4.43, -4.28, 9.52, 9.69)  # end of the bent strip
        patch(.065, -1.5, 1.3, -3.4, .3)      # lower bend
        patch(.049, -5.32, -4.02, 8.84, 10.33)  # grate
        patch(.092, -6.2, -3.55, 8.15, 10.87)
        patch(.072, 3.1, 5.3, -1.2, 1.4)      # round lid
        patch(.078, -26.7, -24.2, 3, 8.4)     # V, landing, stair shoulders
        patch(.11, -28, -22.5, 2, 9)
        patch(.188, -28, -20, -2, 15)
        patch(.255, reach=.11)
        patch(.35, reach=.84)
        patch(.566)

        q = np.vstack(blocks[1:])
        # No extra knots on the straight reveal either side of the treads.
        q = q[within(q, self.loop) & ~within(q, self.loop[57:65]) & ~within(q, self.loop[137:145])]
        q = q[self.clear_contacts(q, .024, .012)]
        r = lookup(q)
        d, i = cKDTree(self.loop).query(q, k=3)
        weights = 1/np.maximum(.001, d)**2
        rim = self.radius(self.rim)
        border = (rim[i]*weights).sum(1)/weights.sum(1)
        r += fade(d[:, 0], .86, 0)*(border-r)
        return np.vstack([blocks[0], q]), np.r_[rim, self.ranges[ids], r]

    def triangulate(self, uv, ids):
        """Constrain the concave rim, stair and protected survey triangles.

        Start with the planar Delaunay mesh. A directed edge identifies
        its incident triangle. Flip only internal diagonals of convex quads.
        """
        faces = Delaunay(uv).simplices.copy()
        side = [{} for _ in uv]

        def register(i, a, b, c):
            side[a][b] = side[b][c] = side[c][a] = i

        for i, (a, b, c) in enumerate(faces.tolist()):
            register(i, a, b, c)

        def opposite(a, b):
            return int(faces[side[a][b]].sum()) - a - b

        def flip(a, b):
            i, j = side[a][b], side[b][a]
            c, d = opposite(a, b), opposite(b, a)
            if cross(uv[c], uv[d], uv[b]) < 1e-10 or cross(uv[d], uv[c], uv[a]) < 1e-10:
                return False
            del side[a][b], side[b][a]
            faces[i], faces[j] = (c, d, b), (d, c, a)
            register(i, c, d, b)
            register(j, d, c, a)
            return True

        def crossings(a, b):
            start, end = uv[[a, b]]
            for x in side[a]:
                y = opposite(a, x)
                if (cross(start, end, uv[x]) < 0 < cross(start, end, uv[y])
                        and cross(uv[x], uv[y], end) < 0):
                    break
            else:
                raise ValueError(f'Cannot trace constraint {a}–{b}')
            path = []
            while True:
                path.append((x, y))
                v = opposite(y, x)
                if v == b:
                    return path
                check(len(path) < len(faces), 'Constraint did not terminate')
                if cross(start, end, uv[v]) < 0:
                    x = v
                else:
                    y = v

        def enforce(a, b):
            # Prefer a flip that reduces the number of crossings. Recompute
            # the path after each edit because the adjacent faces changed.
            for _ in range(1000):
                if b in side[a] or a in side[b]:
                    return
                path = crossings(a, b)
                for x, y in path:
                    u = cross(uv[a], uv[b], uv[opposite(x, y)])
                    v = cross(uv[a], uv[b], uv[opposite(y, x)])
                    if u*v >= 0 and flip(x, y):
                        break
                else:
                    check(any(flip(x, y) for x, y in path), 'Cannot recover edge')
            raise ValueError(f'Could not fit edge {a}–{b}')

        rim = len(self.loop)
        for i in range(rim):
            enforce(i, (i+1) % rim)
        local = np.full(len(self.rock), -1)
        local[ids] = rim + np.arange(len(ids))
        for a, b in edges(local[self.source[self.fixed]]).tolist():
            enforce(a, b)

        # Prefer an original diagonal where it recovers a recorded triangle
        # and cannot break an existing one.
        lookup = local[self.faces]
        wanted = {tuple(sorted(row)) for row in lookup[(lookup >= 0).all(1)].tolist()}
        for i, (a, b, c) in enumerate(faces.tolist()):
            if min(a, b, c) < rim or tuple(sorted((a, b, c))) in wanted:
                continue
            if not np.array_equal(faces[i], [a, b, c]):
                continue
            for _ in range(3):
                a, b, c = b, c, a
                if a not in side[b]:
                    continue
                d = opposite(b, a)
                if d < rim or tuple(sorted((a, b, d))) in wanted:
                    continue
                if tuple(sorted((a, c, d))) in wanted or tuple(sorted((b, c, d))) in wanted:
                    if flip(a, b):
                        break

        faces = faces[within(uv[faces].mean(1), self.loop)].astype(np.int64)
        check((area(uv[faces]) > 0).all(), 'Reversed projection')
        check(set(map(tuple, boundary(faces))) == {(i, (i+1) % rim) for i in range(rim)},
              'Unexpected hole or changed shoreline')
        return faces

    def refine(self, lookup, ids):
        """Smooth interpolated ranges. Release conflicting samples at folds.

        Keep every contact and every rim vertex fixed. A released sample
        becomes ordinary fill and can no longer supply a measurement.
        """
        uv, target = self.sample(lookup, ids)
        faces = self.triangulate(uv, ids)
        rim = len(self.rim)
        n = rim + len(ids)
        a, b = edges(faces).T
        distance = length(uv[a] - uv[b])
        d, i = self.tree.query(uv[n:])
        offset = abs(target[n:] - self.ranges[self.active[i]])
        support = fade(d, .85, .08)*fade(offset, .75, .18)
        r = target.copy()
        weights = 1/np.maximum(.03, distance)**1.5
        total = np.bincount(a, weights)
        fit = .41*support + .052
        for _ in range(12):
            mean = np.bincount(a, weights*r[b])/total
            r[n:] = .33*r[n:] + (.67-fit)*mean[n:] + fit*target[n:]

        x = self.locate(uv, r)
        x[:rim], x[rim:n] = self.rim, self.rock[ids]
        first, second, _ = adjacent(faces, len(x))
        fold = alignment(x, faces, first, second) < .40
        free = np.arange(len(x)) >= n
        free[faces[first[fold]]] = True
        free[faces[second[fold]]] = True
        free[:rim] = False
        free[rim:n] &= ~np.isin(ids, self.pins)

        weights = 1/np.maximum(.041, distance)**1.8
        total = np.bincount(a, weights)
        fit = np.full(len(uv), .022)
        fit[n:] = .085 + .24*support
        for _ in range(12):
            mean = np.bincount(a, weights*r[b])/total
            r += free*((.68-fit)*(mean-r) + fit*(target-r))

        # Order the points as rim, unchanged source, then drawn samples.
        order = np.r_[np.flatnonzero(~free), np.flatnonzero(free)]
        local = np.empty(len(x), int)
        local[order] = np.arange(len(x))
        x[free] = self.locate(uv[free], r[free])
        return x[order], local[faces], uv[order], ids[~free[rim:n]]

    def seat(self, x, n):
        """Meet the opaque backing and the lid flank. Leave the short bend
        just above the illustrated bed. Do not infer an attachment or route.
        """
        v = unit(x-self.origin)
        r = length(x-self.origin)
        result = r.copy()

        def plane(point, normal):
            scale = ((point-self.origin) @ normal)/np.minimum(-.001, v @ normal)
            return scale, self.origin + v*scale[:, None] - point

        def blend(scale, amount):
            amount[:n] = 0
            result[:] += amount*(scale-result)

        # Local axes and half extents match the existing grate drawing.
        center, normal = self.controls['grate'], self.controls['normal']
        floor, _ = plane(center-self.controls['back']*normal, normal)
        distance = self.outside_plate(self.origin + v*floor[:, None] - center)
        blend(floor, fade(distance, .74, .155))

        # Hold the illustrated return behind the filmed apron. Keep
        # the original contacts on the bent strip side of the drawing.
        apron = np.arange(166577, 166999)
        window = length(self.chart(x)-[-5.46, 8.48]) < .8
        near, support = cKDTree(self.uv[apron]).query(self.chart(x[window]), k=8)
        back = self.ranges[apron[support]] + .105
        shift = np.max((back-result[window, None])*fade(near, .26, .106), axis=1)
        result[window] += np.maximum(0, shift)*(np.arange(len(x))[window] >= n)

        axis = self.controls['axis']
        cover, offset = plane(self.controls['lid']-self.controls['lidDepth']*axis, axis)
        blend(cover, fade(length(offset), .68, .265))
        tip = self.controls['tip']
        bed, _ = plane(tip-[0, .009, 0], np.array([0, 1, 0]))
        blend(bed, fade(length(self.origin + v*bed[:, None] - tip), .26, .064))
        adjusted = result != r
        x[adjusted] = self.origin + v[adjusted]*result[adjusted, None]

    def outside_plate(self, offset):
        frame = np.array([self.controls['across'], self.controls['along']])
        return length(np.maximum(0, abs(offset @ frame.T)-self.controls['half']))

    def finish_contacts(self, points):
        """Only the inferred positions may change after smoothing."""
        # Ease the bank out around the end of the landing. The toe and
        # the rest of the concrete boundary remain exactly in place.
        dz = points[:, 2]-4.09
        side = fade(points[:, 1], -2.08, -1.84)*fade(points[:, 0], 2.38, 1.88)*fade(dz, -.44, -.16)
        points[:, 2] += np.maximum(0, .043-dz)*side

        # At the bend in the metalwork, keep the backing seated even
        # where smoothing lowered the bed. Let the apron rise beside it.
        normal = self.controls['normal']
        offset = points-self.controls['grate']
        depth = -(offset @ normal)
        support = fade(self.outside_plate(offset), .33, .133)*fade(abs(depth), .35, .15)
        lift = np.maximum(0, depth-self.controls['back']-.005)*support
        points += lift[:, None]*normal

    def fair(self, x, faces, uv, n):
        """At sharp reversals, ease adjacent radii toward one plane in
        the local chart. The signed areas are its four affine coefficients.
        """
        first, second, shared = adjacent(faces, len(x))
        r = self.radius(x)
        for _ in range(24):
            sharp = alignment(x, faces, first, second) < .21
            if not sharp.any():
                break
            a, b = shared[sharp].T
            c = faces[first[sharp]].sum(1) - a - b
            d = faces[second[sharp]].sum(1) - a - b
            corners = np.column_stack([a, b, c, d])
            q = uv[corners]
            coeff = np.column_stack([area(q[:, [1, 2, 3]]), -area(q[:, [0, 2, 3]]),
                                     area(q[:, [0, 1, 3]]), -area(q[:, [0, 1, 2]])])
            error = (coeff*r[corners]).sum(1)
            coeff[corners < n] = 0
            denom = (coeff*coeff).sum(1)
            change = np.clip(-error[:, None]*coeff/np.maximum(denom[:, None], 1e-12), -.16, .16)
            total = np.bincount(corners.ravel(), change.ravel(), minlength=len(x))
            count = np.bincount(corners.ravel(), minlength=len(x))
            r += .58*total/np.maximum(count, 1)
            x[n:] = self.locate(uv[n:], r[n:])

    def build(self):
        lookup = self.field()
        # After the first fit, resample across the rejected patches. This
        # removes redundant vertices from noisy areas before the final fit.
        ids = self.select(lookup)
        for _ in range(2):
            x, faces, uv, ids = self.refine(lookup, ids)
        n = len(self.rim)+len(ids)
        self.seat(x, n)
        self.fair(x, faces, uv, n)
        self.finish_contacts(x[n:])
        x = x.astype('<f4').astype(float)
        profile = section(x, faces, self.origin[0])
        return self.encode(x, faces, ids, profile)

    def encode(self, x, faces, ids, profile):
        """BHJ2 little endian. The reader fetches exact coordinates, color
        and original triangle identity straight from the unchanged GLB.
        """
        rim = len(self.rim)
        source_id = np.full(len(x), -1)
        source_id[rim:rim+len(ids)] = ids
        table = {tuple(sorted(self.source[i])): i for i in self.visible}
        source = np.array([table.get(tuple(sorted(row)), -1) for row in source_id[faces].tolist()])
        measured = source[source >= 0]
        check(np.isin(self.fixed, measured).all(), 'Lost measured contact')
        old = normals(self.rock[self.source[measured]])
        new = normals(x[faces[source >= 0]])
        check(((new*old).sum(1) < 0).all(), 'Wrong orientation for retained rock')
        check(np.isfinite(x).all(), 'Invalid vertex table')
        check(len(np.unique(faces)) == len(x) and len(faces) == 2*len(x)-rim-2,
              'Unexpected surface topology')
        check((length(normals(x[faces])) > 1e-9).all(), 'Collapsed triangle')

        # The disk can exceed 65k vertices. Put the estimated vertices,
        # then the recorded edges, before the interiors of solid patches.
        # Every fill index still fits in two bytes.
        roots = np.arange(rim, rim+len(ids))
        used = np.isin(roots, faces[source < 0])
        anchors = np.r_[roots[used], roots[~used]]
        order = np.r_[np.arange(rim), np.arange(rim+len(ids), len(x)), anchors]
        local = np.empty(len(x), int)
        local[order] = np.arange(len(x))
        fill = local[faces[source < 0]]
        check(fill.max() < 65535, 'Too many vertices in the infill')
        header = np.array([0x324a4842, len(x), len(ids), len(measured), len(fill), len(profile)])
        print(len(x), 'vertices,', len(measured), 'recorded faces,', len(fill), 'estimated faces')
        parts = [(header, '<u4'), (source_id[anchors], '<u4'), (x[order[:-len(ids)]], '<f4'),
                 (measured, '<u4'), (profile, '<f4'), (fill, '<u2')]
        return b''.join(part.astype(fmt).tobytes() for part, fmt in parts)


def adjacent(faces, n):
    pairs = edges(faces)
    key = keys(pairs, n)
    order = np.argsort(key)
    left = np.flatnonzero(key[order][1:] == key[order][:-1])
    return order[left]//3, order[left+1]//3, pairs[order[left]]


def alignment(x, faces, first, second):
    directions = unit(normals(x[faces]))
    return np.sum(directions[first]*directions[second], 1)


def section(x, faces, cx):
    """Follow shared edges across the actual cut, including undercuts."""
    delta = x[:, 0]-cx
    delta[abs(delta) < 1e-6] = 0  # waterline after float32 rounding
    band = faces[(delta[faces].min(1) <= 0) & (delta[faces].max(1) >= 0)]
    graph, points = {}, {}
    for row in band:
        ends = []
        for i, j in zip(row, np.roll(row, -1)):
            if delta[i] == 0:
                key = (i, i)
                points[key] = x[i, 1:]
            elif delta[i]*delta[j] < 0:
                key = tuple(sorted((i, j)))
                points[key] = x[i, 1:] + (x[j, 1:]-x[i, 1:])*delta[i]/(delta[i]-delta[j])
            else:
                continue
            ends.append(key)
        if len(ends) == 2:
            a, b = ends
            graph.setdefault(a, set()).add(b)
            graph.setdefault(b, set()).add(a)
    tips = [k for k, links in graph.items() if len(links) == 1]
    check(len(tips) == 2 and all(len(links) <= 2 for links in graph.values()), 'Broken cut')
    previous = None
    current = max(tips, key=lambda k: points[k][1])
    path = []
    while current is not None:
        path.append(points[current])
        previous, current = current, next(iter(graph[current]-{previous}), None)
    check(len(graph) == len(path) and path[0][0] == path[-1][0] == 0, 'Incomplete section')
    return np.array(path)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output', type=Path)
    args = parser.parse_args()
    with tempfile.TemporaryDirectory() as temporary:
        script = Path(__file__).with_name('joins-ranges.cjs')
        subprocess.run(['node', str(script), temporary], check=True)
        data = Basin(Path(temporary)).build()
    with args.output.open('xb') as out:
        out.write(data)
    print(len(data), 'bytes', sha(data))


if __name__ == '__main__':
    main()
