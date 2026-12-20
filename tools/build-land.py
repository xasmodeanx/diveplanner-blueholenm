"""Rebuild the 2016 USGS ground study. See docs/BLUE-HOLE-TERRAIN.md for inputs."""
from datetime import datetime, timedelta
from pathlib import Path
import argparse
import hashlib
import json

import laspy
import numpy as np
from scipy.spatial import Delaunay

SHA = '86b848a10902c70f57f41de910d8e6bb13c56914d88174692e115d5b99f2a047'
# Integer centimetres. NAD83(2011) / UTM 13N, NAVD88, grid origin for this crop only.
ORIGIN = np.array([52983600, 386649100, 140000])


def read_crop(source):
    """Select unflagged ground near the pool. Exclude low, potentially wet returns."""
    if hashlib.sha256(source.read_bytes()).hexdigest() != SHA:
        raise ValueError('Expected USGS 13SEU295655')
    rows = []
    with laspy.open(source) as tile:
        h = tile.header
        crs = h.parse_crs().sub_crs_list
        if ([c.to_epsg() for c in crs] != [6342, 5703] or
                not np.all(h.scales == .01) or np.any(h.offsets) or
                h.global_encoding.gps_time_type != 1):
            raise ValueError('Survey frame changed')
        for block in tile.chunk_iterator(500000):
            x, y, z = block.X - ORIGIN[0], block.Y - ORIGIN[1], block.Z - ORIGIN[2]
            keep = ((abs(x) <= 2900) & (abs(y) <= 2900) & (z >= 170) &
                    (block.classification == 2) & (block.withheld == 0))
            a = np.column_stack((x[keep], y[keep], z[keep]))
            times = block.gps_time[keep]
            if times.size:
                # Adjusted GPS time. Only the calendar date is needed here.
                for t in (times.min(), times.max()):
                    day = datetime(1980, 1, 6) + timedelta(seconds=1e9 + float(t))
                    if day.date().isoformat() != '2016-10-05':
                        raise ValueError('Unexpected acquisition day')
                rows.append(a)
    return np.concatenate(rows)


def surface(points):
    """Local TIN with short edges only. Large gaps and the pool stay open."""
    points = points.astype(np.int64)
    points = points[(points[:, :2] ** 2).sum(axis=1) <= 2900 ** 2]
    xy, ids = np.unique(points[:, :2], axis=0, return_index=True)
    tri = Delaunay(xy).simplices
    a = points[ids[tri]]
    delta = a - np.roll(a, 1, axis=1)
    close = ((delta[:, :, :2] ** 2).sum(axis=2) <= 220 ** 2)
    tri = tri[(close & (abs(delta[:, :, 2]) <= 140)).all(axis=1)]
    used, faces = np.unique(tri.ravel(), return_inverse=True)
    east, north, height = points[ids[used]].T
    xyz = np.column_stack((east, height, -north)) / 100
    # Illustrative hypsometric tints. No vertical exaggeration.
    stops = [170, 220, 350, 550, 800, 1200]
    ramp = [[49, 145, 138], [201, 173, 124], [228, 150, 92],
            [192, 100, 65], [243, 180, 105], [255, 227, 171]]
    rgb = np.column_stack([np.interp(height, stops, channel) for channel in zip(*ramp)])
    return dict(positions=xyz.ravel().tolist(), indices=faces.ravel().tolist(),
                colors=rgb.round().astype(int).ravel().tolist())


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('tile', type=Path)
    parser.add_argument('output', type=Path)
    args = parser.parse_args()
    result = surface(read_crop(args.tile))
    with args.output.open('x') as stream:
        json.dump(result, stream, separators=(',', ':'))
        stream.write('\n')
    print(len(result['positions']) // 3, 'vertices', len(result['indices']) // 3, 'triangles')
