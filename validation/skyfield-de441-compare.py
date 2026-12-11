import hashlib, json
from pathlib import Path
from datetime import datetime
from importlib.metadata import version
from skyfield.api import load, load_file
from skyfield.framelib import ecliptic_frame
from scipy.optimize import brentq
import numpy as np

ts=load.timescale()
path=Path('de441_part-2.bsp')
eph=load_file(str(path))
base=load('de440s.bsp')
source=json.loads(Path('validation/results/skyfield-stations-2026-2028.json').read_text())
def digest(p):
    h=hashlib.sha256()
    with open(p,'rb') as f:
        for chunk in iter(lambda:f.read(8*1024*1024),b''): h.update(chunk)
    return h.hexdigest()
assert digest('de440s.bsp')==source['kernel_sha256']
def lon(kernel,t,target):
    return kernel['earth'].at(t).observe(kernel[target]).apparent().frame_latlon(ecliptic_frame)[1].degrees
def rate(kernel,jd,target,h):
    t=ts.tt_jd(jd+np.array([-2,-1,0,1,2])*h)
    a=lon(kernel,t,target)
    d=(a-a[2]+180)%360-180
    return (d[0]-8*d[1]+8*d[3]-d[4])/(12*h)
rows=[]
for e in source['events']:
    jd=ts.from_datetime(datetime.fromisoformat(e['utc'].replace('Z','+00:00'))).tt
    target=e['target']
    def solve(kernel,h):
        f=lambda x:rate(kernel,jd+x,target,h)
        root=brentq(f,-0.25,0.25,xtol=1e-9)
        assert bool(f(root+0.01)<0)==e['retrograde']
        assert bool(f(root-0.01)<0)!=e['retrograde']
        return root
    a=solve(base,.01)
    b=solve(eph,.01)
    c=solve(eph,.005)
    rows.append(dict(**e,de441_utc=ts.tt_jd(jd+b).utc_iso(places=3),de440s_recomputed_utc=ts.tt_jd(jd+a).utc_iso(places=3),de440s_minus_de441_seconds=(a-b)*86400,original_minus_de441_seconds=-b*86400,de441_step_sensitivity_seconds=abs(b-c)*86400))
out=dict(status='same_implementation_kernel_comparison_not_independent_implementation',skyfield=version('skyfield'),de441_sha256=digest(path),de440s_sha256=source['kernel_sha256'],segments=str(eph),frame=source['frame'],count=len(rows),within_60=sum(abs(x['original_minus_de441_seconds'])<=60 for x in rows),max_abs_seconds=max(abs(x['original_minus_de441_seconds']) for x in rows),events=rows)
Path('de441-comparison.json').write_text(json.dumps(out,indent=2))
print(json.dumps(out,indent=2))
