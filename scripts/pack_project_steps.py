#!/usr/bin/env python3
"""Pack original, verified reference solids into deterministic text for source control."""
import base64,gzip,hashlib,json,re
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT.parent/'_project_step_reference'
names={f'p{i:02}.step' for i in range(1,10)}|{'p10-assembly.step','p10-link.step','p10-pin.step','p10-washer.step'}
def main():
    assert {p.name for p in OUT.glob('*.step')}==names
    data={}
    for name in sorted(names):
        b=(OUT/name).read_bytes()
        assert b.startswith(b'ISO-10303-21;') and len(b)<500000
        data[name]={'sha256':hashlib.sha256(b).hexdigest(),'gzip':base64.b64encode(gzip.compress(b,mtime=0)).decode()}
    groups=[['p01.step','p02.step','p03.step','p04.step','p05.step','p06.step'],['p07.step'],['p08.step'],['p09.step','p10-assembly.step','p10-link.step','p10-pin.step','p10-washer.step']]
    for i,group in enumerate(groups,1):
        (ROOT/'scripts'/f'project-step-data-{i}.json').write_text(json.dumps({k:data[k] for k in group},separators=(',',':'))+'\n')
if __name__=='__main__':main()
