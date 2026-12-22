#!/usr/bin/env python3
"""Verify every public static model feature schedule against the runtime dataset."""
import html
import json
import math
import re
from validate_geometry import ROOT


def numbers(value):
    return [float(n) for n in re.findall(r'-?\d+(?:\.\d+)?', html.unescape(value))]


def check():
    source = (ROOT/'Upload_1/data.js').read_text().strip()
    models = json.loads(source.removeprefix('window.EXERCISES = ').removesuffix(';'))
    library = [e for e in models if re.match(r'^[BIA]\d',e['id'])]
    assert len(library) >= 102
    for model in library:
        model_id = model['id']
        pages = list(ROOT.glob(f'Upload_*/models/{model_id.lower()}/index.html'))
        assert len(pages) == 1, model_id
        page = pages[0].read_text()
        assert f'#exercise:{model_id}' in page, model_id
        density = re.search(r'density ([\d.]+) g/mm³', page)
        assert density and math.isclose(float(density[1]),model['density']), model_id
        table = re.search(r'<tbody>(.*?)</tbody>', page, re.S)[1]
        rows = re.findall(r'<tr><td>(.*?)</td><td>(.*?)</td><td>(.*?)</td></tr>',table,re.S)
        assert len(rows) == len(model['shapes']), model_id
        for row,shape in zip(rows,model['shapes']):
            assert row[0] == ('Add' if shape['op']=='+' else 'Cut'), (model_id,row)
            kind = shape['kind']
            if kind == 'circle':
                expected = [shape['x'],shape['y'],2*shape['r']]
                assert 'diameter' in row[1], (model_id,row)
            elif kind == 'polygon':
                expected = [v for point in shape['points'] for v in point]
            else:
                expected = [shape[k] for k in ('x','y','w','h')]
                if kind == 'round':
                    expected.append(shape['r'])
            for text, values in ((row[1],expected),(row[2],[shape['z'],shape['z']+shape['t']])):
                actual = numbers(text)
                assert len(actual)==len(values) and all(math.isclose(a,b,abs_tol=.00011) for a,b in zip(actual,values)), (model_id,text,values)
    print(f'{len(library)} public model pages match runtime feature operations, dimensions, depths and density')

if __name__ == '__main__':
    check()
