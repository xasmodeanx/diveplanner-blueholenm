"""Sample the surrounding 2016 land for a small contextual illustration, in display metres."""
from pathlib import Path
import argparse
import hashlib

import laspy
import numpy as np
from scipy.spatial import cKDTree

SHA = "86b848a10902c70f57f41de910d8e6bb13c56914d88174692e115d5b99f2a047"


def build(source):
    if hashlib.sha256(source.read_bytes()).hexdigest() != SHA:
        raise ValueError("Expected USGS 13SEU295655")
    groups = []
    with laspy.open(source) as tile:
        if not np.all(tile.header.scales == .01) or np.any(tile.header.offsets):
            raise ValueError("Unexpected USGS units")
        for block in tile.chunk_iterator(500000):
            east, north = block.X - 52983633, block.Y - 386648201
            keep = ((abs(east) < 12200) & (abs(north) < 12200)
                    & (block.classification == 2) & (block.withheld == 0))
            if np.any(keep):
                a, b = .98811789, .15369789
                e, n = east[keep]/100, north[keep]/100
                groups.append(np.column_stack((b*e+a*n, a*e-b*n, block.Z[keep]/100-1401.564)))
    points = np.concatenate(groups)
    # This drawing starts at 19.5 m outside the center. Stay clear of the wet returns.
    center = np.array([11.17482076592508, -3.6635826265091853])
    points = points[np.linalg.norm(points[:, :2] - center, axis=1) > 16]
    z, x = np.mgrid[-80:81:2, -80:81:2]
    targets = np.column_stack((x.ravel(), z.ravel()))
    distance, near = cKDTree(points[:, :2]).query(targets+center, k=9)
    # Median of the nearest ground group in decimetres. Keep unsampled areas blank.
    values = np.rint(10*np.median(points[near, 2], axis=1)).astype(int)
    used = (np.linalg.norm(targets, axis=1) >= 16) & (distance[:, -1] <= 9)
    values = values.reshape(x.shape)
    valid = used.reshape(x.shape)
    print(len(points), 'ground returns;', used.sum(), 'sample cells;',
          int(values[valid].min()), 'to', int(values[valid].max()), 'dm')
    print('Gap cells in outer disc', int(((np.hypot(z,x)>=18)&(np.hypot(z,x)<=80)&~valid).sum()))
    lines = ['// BH-014. Illustrated surroundings. Rebuild with tools/build-context.py.',
             '// Row Z, column X at 2 m spacing from (-80,-80) relative to the pool center.',
             '// Heights are decimetres above the 2016 reference. Null cells supply no height.',
             'globalThis.SpringGround = [']
    for row, mask in zip(values, valid):
        lines.append('  ['+','.join(str(v) if flag else 'null' for v,flag in zip(row,mask))+'],')
    return '\n'.join(lines+ ['];', ''])


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path)
    parser.add_argument('output', type=Path)
    args = parser.parse_args()
    with args.output.open('x', encoding='ascii', newline='\n') as writer:
        writer.write(build(args.source))
