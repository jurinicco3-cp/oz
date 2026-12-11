import json, hashlib
from pathlib import Path
from datetime import datetime
import numpy as np
import spiceypy as sp
import erfa
from scipy.optimize import brentq
from astropy.time import Time
from importlib.metadata import version

source=json.loads(Path('validation/results/skyfield-stations-2026-2028.json').read_text())
kernel=Path('de440s.bsp')
assert hashlib.sha256(kernel.read_bytes()).hexdigest()==source['kernel_sha256']
sp.furnsh(str(kernel))
ids=dict(zip(['mercury','venus','mars barycenter','jupiter barycenter','saturn barycenter','uranus barycenter','neptune barycenter','pluto barycenter'],[199,299,4,5,6,7,8,9]))
def lon(jd,target):
    t=Time(jd,format='jd',scale='tt')
    et=((t.tdb.jd1-2451545)+t.tdb.jd2)*86400
    # Independent light-time and stellar aberration via SPICE.
    # Solar gravitational deflection is not included in CN+S.
    p,_=sp.spkpos(str(ids[target]),et,'J2000','CN+S','399')
    # IAU 2006/2000A true equator and equinox, then true obliquity.
    m=erfa.pnm06a(t.tt.jd1,t.tt.jd2)
    _,deps=erfa.nut06a(t.tt.jd1,t.tt.jd2)
    eps=erfa.obl06(t.tt.jd1,t.tt.jd2)+deps
    x,y,z=m@p
    return np.degrees(np.arctan2(y*np.cos(eps)+z*np.sin(eps),x))%360
def rate(jd,target,h):
    a=np.array([lon(jd+k*h,target) for k in [-2,-1,0,1,2]])
    d=(a-a[2]+180)%360-180
    return (d[0]-8*d[1]+8*d[3]-d[4])/(12*h)
rows=[]
for e in source['events']:
    jd=Time(datetime.fromisoformat(e['utc'].replace('Z','+00:00'))).tt.jd
    target=e['target']
    def solve(h):
        f=lambda x:rate(jd+x,target,h)
        root=brentq(f,-.25,.25,xtol=1e-9)
        assert bool(f(root+.01)<0)==e['retrograde']
        assert bool(f(root-.01)<0)!=e['retrograde']
        return root
    a,b=solve(.01),solve(.005)
    rows.append(dict(**e,spice_utc=Time(jd+a,format='jd',scale='tt').utc.isot,skyfield_minus_spice_seconds=-a*86400,step_sensitivity_seconds_spice=abs(a-b)*86400))
out=dict(status='independent_implementation_partial_convention_match',limitations=['CN+S omits gravitational deflection','ERFA IAU2006/2000A may differ from Skyfield precession/nutation','candidate-neighborhood search does not prove event completeness'],versions={p:version(p) for p in ['spiceypy','pyerfa','astropy','scipy']},count=len(rows),within_60=sum(abs(e['skyfield_minus_spice_seconds'])<=60 for e in rows),max_abs_seconds=max(abs(e['skyfield_minus_spice_seconds']) for e in rows),events=rows)
Path('spice-stations.json').write_text(json.dumps(out,indent=2))
print(json.dumps(out,indent=2))
