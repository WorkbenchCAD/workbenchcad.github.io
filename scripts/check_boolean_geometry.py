#!/usr/bin/env python3
"""Independent x-interval Boolean cross-sections integrated over y and z."""
import json
import math
from validate_geometry import ROOT


def y_extent(s):
    if s['kind'] == 'polygon':
        return min(p[1] for p in s['points']), max(p[1] for p in s['points'])
    if s['kind'] == 'circle':
        return s['y']-s['r'], s['y']+s['r']
    return s['y'], s['y']+s['h']


def cross_section(s, y):
    kind = s['kind']
    if kind == 'polygon':
        p = s['points']
        crossings = []
        for (x1,y1),(x2,y2) in zip(p,p[1:]+p[:1]):
            if (y1 > y) != (y2 > y):
                crossings.append(x1+(y-y1)*(x2-x1)/(y2-y1))
        crossings.sort()
        return list(zip(crossings[::2], crossings[1::2]))
    lo, hi = y_extent(s)
    if not lo < y < hi:
        return []
    if kind == 'circle':
        half = math.sqrt(max(0,s['r']**2-(y-s['y'])**2))
        return [(s['x']-half,s['x']+half)]
    inset = 0
    if kind == 'round':
        r = s['r']
        dy = max(lo+r-y,y-(hi-r),0)
        inset = r-math.sqrt(max(0,r*r-dy*dy))
    return [(s['x']+inset,s['x']+s['w']-inset)]


def add(intervals, new):
    result = []
    for lo, hi in sorted(intervals+new):
        if result and lo <= result[-1][1]:
            result[-1] = (result[-1][0],max(hi,result[-1][1]))
        else:
            result.append((lo,hi))
    return result


def cut(intervals, new):
    for left,right in new:
        result = []
        for lo,hi in intervals:
            if right <= lo or left >= hi:
                result.append((lo,hi))
            else:
                if lo < left:
                    result.append((lo,left))
                if hi > right:
                    result.append((right,hi))
        intervals = result
    return intervals


def integrate(shapes, samples=1024):
    z_edges = sorted({z for s in shapes for z in (s['z'],s['z']+s['t'])})
    volume = 0
    moments = [0,0,0]
    for z0,z1 in zip(z_edges,z_edges[1:]):
        z = (z0+z1)/2
        active = [s for s in shapes if s['z'] < z < s['z']+s['t']]
        if not active:
            continue
        y_edges = sorted({y for s in active for y in y_extent(s)} | {p[1] for s in active if s['kind']=='polygon' for p in s['points']})
        height = y_edges[-1]-y_edges[0]
        for y0,y1 in zip(y_edges,y_edges[1:]):
            count = max(16, math.ceil(samples*(y1-y0)/height))
            dy = (y1-y0)/count
            for i in range(count):
                y = y0+(i+.5)*dy
                intervals = []
                for s in active:
                    section = cross_section(s,y)
                    intervals = (add if s['op']=='+' else cut)(intervals,section)
                for lo,hi in intervals:
                    v = (hi-lo)*dy*(z1-z0)
                    volume += v
                    for j,coordinate in enumerate(((lo+hi)/2,y,z)):
                        moments[j] += coordinate*v
    return volume, [m/volume for m in moments]


def main():
    source = (ROOT/'Upload_1/data.js').read_text().strip()
    models = json.loads(source.removeprefix('window.EXERCISES = ').removesuffix(';'))
    worst_volume = worst_center = 0
    failures=[]
    for e in models:
        volume, center = integrate(e['shapes'])
        error = abs(volume-e['volume'])/e['volume']*100
        centroid = max(abs(a-b) for a,b in zip(center,e['com']))
        worst_volume = max(worst_volume,error)
        worst_center = max(worst_center,centroid)
        if error > .05 or centroid > .02:
            failures.append((e['id'],error,centroid))
    print(f'{len(models)} Boolean cross-sections: max volume error {worst_volume:.6f}%; max centroid error {worst_center:.6f} mm')
    if failures:
        raise SystemExit(f'Boolean geometry discrepancies: {failures}')

if __name__ == '__main__':
    main()
