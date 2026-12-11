import json
from pathlib import Path
import numpy as np
from scipy.optimize import brentq, minimize_scalar
from skyfield.api import load,load_file
from skyfield.framelib import ecliptic_frame
ts=load.timescale()
eph=load_file('de440s.bsp')
names=['sun','moon','mercury','venus','mars barycenter','jupiter barycenter','saturn barycenter','uranus barycenter','neptune barycenter','pluto barycenter']
start=ts.utc(2027,1,1).tt
end=ts.utc(2028,1,1).tt
grid=np.arange(start-1,end+1.01,1/96)
def wrap(x): return (x+180)%360-180
def lon(j,i): return eph['earth'].at(ts.tt_jd(j)).observe(eph[names[i]]).apparent().frame_latlon(ecliptic_frame)[1].degrees
c=[np.concatenate([np.atleast_1d(lon(g,i)) for g in np.array_split(grid,20)]) for i in range(10)]
def audit(values,fn,angles):
    u=np.degrees(np.unwrap(np.radians(values)))
    d=np.diff(u)
    ix=np.where(d[:-1]*d[1:]<=0)[0]+1
    extra=[]; extrema=[]
    for k in ix:
        a,b=grid[k-1],grid[k+1]
        base=u[k]
        f=lambda x:base+float(wrap(fn(a+x)-base))
        sign=1 if d[k-1]<0 else -1
        res=minimize_scalar(lambda x:sign*f(x),bounds=(0,b-a),method='bounded',options={'xatol':1e-9})
        assert res.success
        t=a+res.x
        if not start<=t<end: continue
        v=f(res.x)
        near=min(abs(float(wrap(v-angle))) for angle in angles)
        extrema.append(dict(utc=ts.tt_jd(t).utc_iso(places=3),distance_arcsec=near*3600))
        for angle in angles:
            level=v-float(wrap(v-angle))
            for lo,hi in [(a,t),(t,b)]:
                fl=f(lo-a)-level;fh=f(hi-a)-level
                if fl*fh<0:
                    root=lo+brentq(lambda x:f(lo-a+x)-level,0,hi-lo,xtol=1e-9)
                    q=int(np.searchsorted(grid,root)-1)
                    if (u[q]-level)*(u[q+1]-level)>0:
                        extra.append(dict(utc=ts.tt_jd(root).utc_iso(places=3),angle=angle))
    return dict(extrema_count=len(extrema),nearest=min(extrema,key=lambda x:x['distance_arcsec']) if extrema else None,near_contacts=[e for e in extrema if e['distance_arcsec']<=.001],missed_crossings=extra)
out={'ingresses':{},'aspects':{}}
for i,n in enumerate(names): out['ingresses'][n]=audit(c[i],lambda j:lon(j,i),range(0,360,30))
for i in range(10):
    for k in range(i+1,10): out['aspects'][names[i]+' / '+names[k]]=audit(c[i]-c[k],lambda j:lon(j,i)-lon(j,k),[0,60,90,120,180,240,270,300])
# Synthetic tests: crossing, two crossings hidden between endpoints, tangent.
assert brentq(lambda x:x-.5,0,1)==.5
f=lambda x:(x-.5)**2-.01
assert f(0)>0 and f(1)>0 and f(.5)<0
assert abs(brentq(f,0,.5)-.4)<1e-9 and abs(brentq(f,.5,1)-.6)<1e-9
assert (0-.5)**2>0 and (.5-.5)**2==0 and (1-.5)**2>0
out['synthetic_tests']='passed'
out['limitations']=['extrema candidates inferred from 15-minute samples; not a mathematical completeness proof','near contact threshold 0.001 arcsec is diagnostic, not an event tolerance','synthetic tests check mathematical cases, not production detector']
Path('extrema.json').write_text(json.dumps(out,indent=2))
print(json.dumps(out,indent=2))
