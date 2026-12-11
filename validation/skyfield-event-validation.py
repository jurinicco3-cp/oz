import os
YEAR=int(os.environ.get('EPHEMERIS_YEAR','2027'))
import json, hashlib
from pathlib import Path
from importlib.metadata import version
import numpy as np
import spiceypy as sp
import erfa
from astropy.time import Time
from skyfield.api import load_file, load
from skyfield.framelib import ecliptic_frame
from scipy.optimize import brentq

ts=load.timescale()
p=Path('de440s.bsp')
assert hashlib.sha256(p.read_bytes()).hexdigest()==json.loads(Path('validation/results/skyfield-stations-2026-2028.json').read_text())['kernel_sha256']
eph=load_file(str(p))
sp.furnsh(str(p))
names=['sun','moon','mercury','venus','mars barycenter','jupiter barycenter','saturn barycenter','uranus barycenter','neptune barycenter','pluto barycenter']
ids=[10,301,199,299,4,5,6,7,8,9]
start=ts.utc(YEAR,1,1).tt
end=ts.utc(YEAR+1,1,1).tt
grid=np.arange(start-3,end+3.125,.125)
def sf(j,i):
    lat,lon,_=eph['earth'].at(ts.tt_jd(j)).observe(eph[names[i]]).apparent().frame_latlon(ecliptic_frame)
    return np.asarray(lon.degrees),np.asarray(lat.degrees)
def ref(j,i):
    t=Time(j,format='jd',scale='tt')
    et=((t.tdb.jd1-2451545)+t.tdb.jd2)*86400
    pos,_=sp.spkpos(str(ids[i]),et,'J2000','CN+S','399')
    m=erfa.pnm06a(t.tt.jd1,t.tt.jd2)
    _,deps=erfa.nut06a(t.tt.jd1,t.tt.jd2)
    eps=erfa.obl06(t.tt.jd1,t.tt.jd2)+deps
    v=np.einsum('...ij,...j->...i',m,pos)
    x,y,z=np.moveaxis(v,-1,0)
    yy=y*np.cos(eps)+z*np.sin(eps)
    zz=-y*np.sin(eps)+z*np.cos(eps)
    return np.degrees(np.arctan2(yy,x))%360,np.degrees(np.arctan2(zz,np.hypot(x,yy)))
def wrap(x): return (x+180)%360-180
def roots(values,fn,angles):
    out=[]
    for angle in angles:
        d=wrap(values-angle)
        ix=np.where((d[:-1]*d[1:]<=0)&(np.abs(d[1:]-d[:-1])<180))[0]
        for k in ix:
            a,b=grid[k:k+2]
            root=a+brentq(lambda x:float(wrap(fn(a+x)-angle)),0,b-a,xtol=1e-9)
            out.append((root,angle,int(d[k+1]>d[k])))
    return sorted(out)
def calculate(fn):
    coords=[fn(grid,i) for i in range(10)]
    ing=[roots(coords[i][0],lambda j:fn(j,i)[0],range(0,360,30)) for i in range(10)]
    aspects={}
    for i in range(10):
        for k in range(i+1,10):
            aspects[i,k]=roots(coords[i][0]-coords[k][0],lambda j:fn(j,i)[0]-fn(j,k)[0],[0,60,90,120,180,240,270,300])
    lunar=sorted(t for pair,events in aspects.items() if 1 in pair for t,_,_ in events)
    voc=[]
    for a,b in zip(ing[1],ing[1][1:]):
        hits=[t for t in lunar if a[0]<=t<b[0]]
        voc.append((max(hits) if hits else a[0],b[0]))
    return coords,ing,aspects,voc
a,b=calculate(sf),calculate(ref)
def compare(x,y):
    x=[v for v in x if start<=v[0]<end];y=[v for v in y if start<=v[0]<end]
    rows=[]
    for u,v in zip(x,y):
        rows.append(dict(skyfield_utc=ts.tt_jd(u[0]).utc_iso(places=3),reference_utc=ts.tt_jd(v[0]).utc_iso(places=3),seconds=(u[0]-v[0])*86400,labels_match=u[1:]==v[1:]))
    return dict(candidate_count=len(x),reference_count=len(y),matched_count=sum(z['labels_match'] and abs(z['seconds'])<=60 for z in rows),max_abs_seconds=max((abs(z['seconds']) for z in rows),default=0),events=rows)
out=dict(status='partial_convention_match',period=f'{YEAR} UTC',grid_hours=3,limitations=['SPICE CN+S omits gravitational deflection','three-hour scan may miss paired crossings near stations; grid convergence pending','VOC uses all ten bodies and major aspects; no-aspect sign interval starts VOC at ingress; specification confirmation pending'],versions={n:version(n) for n in ['skyfield','spiceypy','pyerfa','astropy','scipy']},positions={},ingresses={},aspects={})
for i,n in enumerate(names):
    out['positions'][n]=dict(samples=len(grid),max_lon_arcsec=float(np.max(np.abs(wrap(a[0][i][0]-b[0][i][0])))*3600),max_lat_arcsec=float(np.max(np.abs(a[0][i][1]-b[0][i][1]))*3600))
    out['ingresses'][n]=compare(a[1][i],b[1][i])
for i,k in a[2]: out['aspects'][names[i]+' / '+names[k]]=compare(a[2][i,k],b[2][i,k])
out['voc_start']=compare([(s,) for s,e in a[3]],[(s,) for s,e in b[3]])
out['voc_end']=compare([(e,) for s,e in a[3]],[(e,) for s,e in b[3]])
def json_default(v):
    if isinstance(v,np.generic): return v.item()
    raise TypeError(type(v).__name__)
Path('event-validation.json').write_text(json.dumps(out,indent=2,default=json_default))
print(json.dumps({k:({n:{q:v for q,v in z.items() if q!='events'} for n,z in val.items()} if k in ['ingresses','aspects'] else {q:v for q,v in val.items() if q!='events'} if k.startswith('voc_') else val) for k,val in out.items()},indent=2,default=json_default))
