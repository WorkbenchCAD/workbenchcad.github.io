#!/usr/bin/env python3
"""Independent closed-form signed-prism volume and centroid regression checks."""
import json
import math
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def profile(shape):
    kind = shape['kind']
    if kind == 'circle':
        assert shape['r'] > 0
        return math.pi * shape['r'] ** 2, shape['x'], shape['y']
    if kind == 'polygon':
        points = shape['points']
        assert len(points) >= 3
        pairs = list(zip(points, points[1:] + points[:1]))
        cross = [a[0] * b[1] - b[0] * a[1] for a, b in pairs]
        area = sum(cross) / 2
        assert area != 0
        return (abs(area), sum((a[0]+b[0])*c for (a,b),c in zip(pairs,cross))/(6*area),
                sum((a[1]+b[1])*c for (a,b),c in zip(pairs,cross))/(6*area))
    assert kind in ('rect', 'round'), kind
    w, h = shape['w'], shape['h']
    assert w > 0 and h > 0
    radius = shape.get('r', 0)
    assert 0 <= radius <= min(w, h)/2
    area = w*h - (4-math.pi)*radius**2
    return area, shape['x']+w/2, shape['y']+h/2


def calculate(shapes):
    volume = 0
    moments = [0, 0, 0]
    for shape in shapes:
        area, x, y = profile(shape)
        assert shape['t'] > 0 and shape['op'] in ('+', '-')
        v = area * shape['t'] * (1 if shape['op'] == '+' else -1)
        volume += v
        for i, coordinate in enumerate((x, y, shape['z']+shape['t']/2)):
            moments[i] += v*coordinate
    assert volume > 0
    return volume, [m/volume for m in moments]


def main():
    source = (ROOT/'Upload_1/data.js').read_text().strip()
    exercises = json.loads(source.removeprefix('window.EXERCISES = ').removesuffix(';'))
    assert len(exercises) >= 162 and len({e['id'] for e in exercises}) == len(exercises)
    errors = []
    worst = [0, 0, 0]
    for e in exercises:
        volume, center = calculate(e['shapes'])
        assert e['density'] > 0 and e['question'] in ('mass', 'comX'), e['id']
        delta = [abs(volume-e['volume']), abs(volume*e['density']-e['mass']),
                 max(abs(a-b) for a,b in zip(center,e['com']))]
        worst = [max(a,b) for a,b in zip(worst,delta)]
        if any(d > limit for d,limit in zip(delta,(0.001,0.0001,0.0001))):
            errors.append((e['id'], delta))
    print(f'{len(exercises)} targets; maximum absolute delta (mm³, g, mm): {worst}')
    if errors:
        raise SystemExit(f'Geometry regressions: {errors}')

if __name__ == '__main__':
    main()
