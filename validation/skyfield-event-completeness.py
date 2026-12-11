import json
from pathlib import Path
import numpy as np
from skyfield.api import load,load_file
from skyfield.framelib import ecliptic_frame
from scipy.optimize import brentq
from datetime import datetime, timezone
from zoneinfo import ZoneInfo
ts=load.timescale()
eph=load_file('de440s.bsp')
names=['sun','moon','mercury','venus','mars barycenter','jupiter barycenter','saturn barycenter','uranus barycenter','neptune barycenter','pluto barycenter']
start=ts.utc(2027,1,1).tt
end=ts.utc(2028,1,1).tt
def wrap(x): return (x+180)%360-180
def lon(j,i): return eph['earth'].at(ts.tt_jd(j)).observe(eph[names[i]]).apparent().frame_latlon(ecliptic_frame)[1].degrees
def roots(grid,values,fn,angles):
    out=[]
    for angle in angles:
        d=wrap(values-angle)
        for k in np.where((d[:-1]*d[1:]<=0)&(abs(d[1:]-d[:-1])<180))[0]:
            a,b=grid[k:k+2]
            t=a+brentq(lambda x:float(wrap(fn(a+x)-angle)),0,b-a,xtol=1e-9)
            item=(float(t),int(angle),int(d[k+1]>d[k]))
            if not out or item!=out[-1]: out.append(item)
    return sorted(out)
def calc(step):
    grid=np.arange(start-3,end+3+step,step)
    c=[np.concatenate([np.atleast_1d(lon(g,i)) for g in np.array_split(grid,max(1,int(np.ceil(len(grid)/2048))))]) for i in range(10)]
    ing=[roots(grid,c[i],lambda j:lon(j,i),range(0,360,30)) for i in range(10)]
    asp={(i,k):roots(grid,c[i]-c[k],lambda j:lon(j,i)-lon(j,k),[0,60,90,120,180,240,270,300]) for i in range(10) for k in range(i+1,10)}
    lunar=sorted(t for pair,events in asp.items() if 1 in pair for t,_,_ in events)
    voc=[];empty=0
    for a,b in zip(ing[1],ing[1][1:]):
        hits=[t for t in lunar if a[0]<=t<b[0]]
        empty+=not hits
        s=max(hits) if hits else a[0]
        assert a[0]<=s<b[0]
        voc.append((s,b[0]))
    assert all(a[1]<=b[0] for a,b in zip(voc,voc[1:]))
    return ing,asp,voc,empty
a,b=calc(.125),calc(1/96)
def cmp(x,y):
    x=[v for v in x if start<=v[0]<end];y=[v for v in y if start<=v[0]<end]
    return dict(coarse=len(x),fine=len(y),labels_match=len(x)==len(y) and all(u[1:]==v[1:] for u,v in zip(x,y)),max_seconds=max((abs(u[0]-v[0])*86400 for u,v in zip(x,y)),default=0))
out=dict(ingresses={n:cmp(a[0][i],b[0][i]) for i,n in enumerate(names)},aspects={str(k):cmp(a[1][k],b[1][k]) for k in a[1]},voc_start=cmp([(s,) for s,e in a[2]],[(s,) for s,e in b[2]]),voc_end=cmp([(e,) for s,e in a[2]],[(e,) for s,e in b[2]]),no_aspect_intervals_padded=b[3],limitations=['same implementation grid convergence, not proof of completeness','tangent contacts and crossings shorter than 15 minutes require separate extrema checks','VOC no-aspect policy provisional'])
assert wrap(359-0)==-1 and wrap(0-359)==1
assert datetime(2027,12,31,15,tzinfo=timezone.utc).astimezone(ZoneInfo('Asia/Tokyo')).isoformat()=='2028-01-01T00:00:00+09:00'
out['boundary_smoke_tests']='passed'
Path('event-completeness.json').write_text(json.dumps(out,indent=2))
print(json.dumps(out,indent=2))
