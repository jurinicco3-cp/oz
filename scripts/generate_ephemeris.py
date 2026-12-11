"""Generate versioned annual astronomy data; no astrology interpretation."""
import argparse, hashlib, json
from pathlib import Path
from itertools import combinations
from importlib.metadata import version
import numpy as np
from scipy.optimize import brentq, minimize_scalar
from skyfield.api import load, load_file
from skyfield.framelib import ecliptic_frame

NAMES=['sun','moon','mercury','venus','mars','jupiter','saturn','uranus','neptune','pluto']
TARGETS=['sun','moon','mercury','venus']+[n+' barycenter' for n in NAMES[4:]]
HASH='c1c7feeab882263fc493a9d5a5b2ddd71b54826cdf65d8d17a76126b260a49f2'
def wrap(x): return (x+180)%360-180
def crossings(grid,values,fn,angles,tangent=False):
    u=np.degrees(np.unwrap(np.radians(values)))
    d=np.diff(u)
    extrema=[]
    for k in np.where(d[:-1]*d[1:]<0)[0]+1:
        a,b=grid[k-1],grid[k+1]
        f=lambda x: u[k]+float(wrap(fn(a+x)-u[k]))
        sign=1 if d[k-1]<0 else -1
        opt=minimize_scalar(lambda x:sign*f(x),bounds=(0,b-a),method='bounded',options={'xatol':1e-9})
        if not opt.success: raise RuntimeError('extremum search failed')
        t=a+opt.x
        if abs(t-grid[k])<=1e-8: continue
        extrema.append((t,f(opt.x)))
    g=np.concatenate([grid,np.array([t for t,v in extrema])])
    v=np.concatenate([u,np.array([v for t,v in extrema])])
    order=np.argsort(g);g=g[order];v=v[order]
    out=[]
    for angle in angles:
        delta=wrap(v-angle)
        for k in np.where((delta[:-1]*delta[1:]<0)&(abs(delta[1:]-delta[:-1])<180))[0]:
            a,b=g[k:k+2]
            t=a+brentq(lambda x:float(wrap(fn(a+x)-angle)),0,b-a,xtol=1e-9)
            out.append((float(t),int(angle),1 if delta[k+1]>delta[k] else -1))
        zeros=np.flatnonzero(delta==0)
        for run in np.split(zeros,np.where(np.diff(zeros)>1)[0]+1):
            if not len(run): continue
            first,last=int(run[0]),int(run[-1])
            if first>0 and last<len(g)-1:
                left,right=delta[first-1],delta[last+1]
                t=float(g[first+(last-first)//2])
                if left*right<0: out.append((t,int(angle),1 if right>left else -1))
                elif tangent and left*right>0: out.append((t,int(angle),0))
    return sorted(set(out))

def build_voc(ingresses,lunar,start,end,utc):
    voc=[]
    for a,b in zip(ingresses,ingresses[1:]):
        hits=[(t,row) for t,row in lunar if a[0]<=t<b[0]]
        s,row=max(hits,key=lambda x:x[0]) if hits else (a[0],None)
        if s<end and b[0]>start:
            voc.append(dict(start_utc=utc(s),end_utc=utc(b[0]),last_aspect=row))
    return voc

def generate(year,kernel,output):
    if hashlib.sha256(kernel.read_bytes()).hexdigest()!=HASH: raise ValueError('unexpected kernel hash')
    ts=load.timescale(builtin=True);eph=load_file(str(kernel))
    start,end=ts.utc(year,1,1).tt,ts.utc(year+1,1,1).tt
    grid=np.arange(start-4,end+4+1/96,1/96)
    def pos(j,i):
        lat,lon,_=eph['earth'].at(ts.tt_jd(j)).observe(eph[TARGETS[i]]).apparent().frame_latlon(ecliptic_frame)
        return np.asarray(lon.degrees),np.asarray(lat.degrees)
    def lon(j,i): return pos(j,i)[0]
    def rate(j,i,h=.005):
        a=[lon(j+k*h,i) for k in [-2,-1,0,1,2]]
        d=[wrap(x-a[2]) for x in a]
        return (d[0]-8*d[1]+8*d[3]-d[4])/(12*h)
    def utc(t): return ts.tt_jd(t).utc_iso(places=6)
    def inside(t): return start<=t<end
    def batch(g,i): return np.concatenate([np.atleast_1d(lon(x,i)) for x in np.array_split(g,max(1,int(np.ceil(len(g)/2048))))])
    c=[batch(grid,i) for i in range(10)]
    ing=[crossings(grid,c[i],lambda j:lon(j,i),range(0,360,30)) for i in range(10)]
    asp={(i,k):crossings(grid,c[i]-c[k],lambda j:lon(j,i)-lon(j,k),[0,60,90,120,180,240,270,300],True) for i,k in combinations(range(10),2)}
    events=[]
    for i,rows in enumerate(ing):
        for t,a,d in rows:
            if inside(t): events.append(dict(type='ingress',utc=utc(t),body=NAMES[i],from_sign=(a//30-(d>0))%12,to_sign=(a//30-(d<0))%12,direction=d))
    lunar=[]
    for (i,k),rows in asp.items():
        for t,a,d in rows:
            row=dict(type='aspect',utc=utc(t),bodies=[NAMES[i],NAMES[k]],angle=min(a,360-a),oriented_angle=a,direction=d)
            if inside(t): events.append(row)
            if 1 in (i,k): lunar.append((t,row))
    for i in range(2,10):
        g=np.arange(start-.25,end+.5,.25)
        v=np.concatenate([np.atleast_1d(rate(x,i)) for x in np.array_split(g,max(1,int(np.ceil(len(g)/512))))])
        for k in np.where(v[:-1]*v[1:]<0)[0]:
            a,b=g[k:k+2]
            t=a+brentq(lambda x:float(rate(a+x,i)),0,b-a,xtol=1e-9)
            if inside(t): events.append(dict(type='station',utc=utc(t),body=NAMES[i],retrograde=bool(v[k+1]<0)))
    voc=build_voc(ing[1],lunar,start,end,utc)
    assert all(x['start_utc']<x['end_utc'] for x in voc)
    assert all(x['end_utc']<=y['start_utc'] for x,y in zip(voc,voc[1:]))
    events.sort(key=lambda x:(x['utc'],x['type'],str(x.get('body',x.get('bodies')))))
    assert len({json.dumps(x,sort_keys=True) for x in events})==len(events)
    output.mkdir(parents=True,exist_ok=True)
    def write(name,data):
        p=output/name
        tmp=p.with_suffix('.tmp')
        tmp.write_text(json.dumps(data,separators=(',',':'),allow_nan=False)+'\n')
        tmp.replace(p)
    # Hourly UTC samples, including next year boundary for interpolation.
    from datetime import datetime,timedelta,timezone
    first=datetime(year,1,1,tzinfo=timezone.utc)
    last=datetime(year+1,1,1,tzinfo=timezone.utc)
    hours=int((last-first).total_seconds()/3600)
    times=ts.from_datetimes([first+timedelta(hours=i) for i in range(hours+1)])
    samples=[]
    for i in range(10):
        parts=[]
        for g in np.array_split(times.tt,max(1,int(np.ceil(len(times.tt)/512)))):
            lo,la=pos(g,i);speed=rate(g,i)
            parts.extend(np.column_stack([lo,la,speed]).tolist())
        samples.append(parts)
    write('positions.json',dict(schema_version=1,start_utc=first.isoformat(),step_seconds=3600,columns=['longitude_deg','latitude_deg','longitude_rate_deg_day'],bodies=dict(zip(NAMES,samples))))
    write('events.json',dict(schema_version=1,year=year,events=events,voc=voc))
    write('manifest.json',dict(schema_version=1,year=year,start_utc=utc(start),end_utc=utc(end),kernel_sha256=HASH,versions={p:version(p) for p in ['skyfield','numpy','scipy','jplephem','sgp4']},targets=dict(zip(NAMES,TARGETS)),frame='tropical geocentric apparent true ecliptic of date',time_search='TT',time_storage='UTC',timescale='Skyfield builtin',position_step_seconds=3600,files={n:hashlib.sha256((output/n).read_bytes()).hexdigest() for n in ['positions.json','events.json']},status='candidate_not_released',edge_policy='provisional: no-aspect VOC from ingress; exact tangent aspect only; no tangent ingress'))
    print(json.dumps(dict(year=year,counts={k:sum(e['type']==k for e in events) for k in ['ingress','aspect','station']},voc_intervals=len(voc),position_samples_per_body=hours+1)))
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--year',type=int,required=True);p.add_argument('--kernel',type=Path,required=True);p.add_argument('--output',type=Path,required=True)
    a=p.parse_args();generate(a.year,a.kernel,a.output)
