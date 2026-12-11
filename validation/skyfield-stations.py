"""Candidate-only station scan; no production data. UTC output, TT search."""
import json, hashlib
from pathlib import Path
from importlib.metadata import version
from skyfield.api import load
from skyfield.framelib import ecliptic_frame
from skyfield.searchlib import find_discrete
import numpy as np

ts = load.timescale()
eph = load('de440s.bsp')
earth = eph['earth']
targets = ['mercury','venus','mars barycenter','jupiter barycenter','saturn barycenter','uranus barycenter','neptune barycenter','pluto barycenter']
def longitude(t, target):
    return earth.at(t).observe(eph[target]).apparent().frame_latlon(ecliptic_frame)[1].degrees
def rate(t, target, h=0.01):
    def delta(offset):
        return (longitude(ts.tt_jd(t.tt+offset),target)-longitude(t,target)+180)%360-180
    return (8*(delta(h)-delta(-h))-(delta(2*h)-delta(-2*h)))/(12*h)
def scan(target, h):
    def retro(t): return rate(t,target,h)<0
    retro.step_days=0.25
    times, states=find_discrete(ts.utc(2026,1,1),ts.utc(2029,1,1),retro,epsilon=0.5/86400)
    return [(float(t.tt),t.utc_iso(places=3),bool(s)) for t,s in zip(times,states)]
results=[]
for target in targets:
    a,b=scan(target,0.01),scan(target,0.005)
    assert len(a)==len(b) and all(x[2]==y[2] for x,y in zip(a,b)), target
    for x,y in zip(a,b):
        results.append(dict(target=target,utc=x[1],retrograde=x[2],step_sensitivity_seconds=abs(x[0]-y[0])*86400))
out=dict(status='candidate_only_not_independently_validated',skyfield=version('skyfield'),kernel_sha256=hashlib.sha256(Path('de440s.bsp').read_bytes()).hexdigest(),frame='Skyfield apparent geocentric true ecliptic of date; outer planet barycenters',events=results)
Path('skyfield-stations.json').write_text(json.dumps(out,indent=2))
print(json.dumps(out,indent=2))
