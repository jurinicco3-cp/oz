import os
YEAR=int(os.environ.get('EPHEMERIS_YEAR','2027'))
import json, hashlib
from pathlib import Path
from datetime import datetime
import numpy as np
from skyfield.api import load,load_file
from skyfield.framelib import ecliptic_frame
p=Path('candidate')
m=json.loads((p/'manifest.json').read_text())
for n,h in m['files'].items(): assert hashlib.sha256((p/n).read_bytes()).hexdigest()==h
e=json.loads((p/'events.json').read_text());pos=json.loads((p/'positions.json').read_text())
assert m['year']==YEAR
start,end=m['start_utc'],m['end_utc']
events=e['events'];voc=e['voc']
assert all(start<=x['utc']<end for x in events)
assert events==sorted(events,key=lambda x:(x['utc'],x['type'],str(x.get('body',x.get('bodies')))))
assert len({json.dumps(x,sort_keys=True) for x in events})==len(events)
counts={k:sum(x['type']==k for x in events) for k in ['ingress','aspect','station']}
assert counts['ingress']=={2026:209,2027:212}[YEAR] and counts['aspect']==1119
if YEAR==2027: assert sum(start<=x['start_utc']<end for x in voc)==161
if YEAR==2027: assert sum(start<=x['end_utc']<end for x in voc)==160
assert all(x['start_utc']<x['end_utc'] for x in voc)
assert all(x['end_utc']<=y['start_utc'] for x,y in zip(voc,voc[1:]))
def dt(s): return datetime.fromisoformat(s.replace('Z','+00:00'))
def wrap(x): return (x+180)%360-180
ts=load.timescale(builtin=True);eph=load_file('de440s.bsp')
def coords(t,n):
    lat,lon,_=eph['earth'].at(t).observe(eph[m['targets'][n]]).apparent().frame_latlon(ecliptic_frame)
    return lon.degrees,lat.degrees
t0=ts.from_datetime(dt(pos['start_utc'])).tt
errors={}
for n,rows in pos['bodies'].items():
    a=np.asarray(rows)
    assert a.shape==(8761,3) and np.isfinite(a).all()
    assert ((a[:,0]>=0)&(a[:,0]<360)).all()
    ix=np.arange(8760)
    mx=0;ml=0
    for f in [.25,.5,.75]:
        for k in np.array_split(ix,12):
            lo,la=coords(ts.tt_jd(t0+(k+f)/24),n)
            pred=a[k,0]+f*wrap(a[k+1,0]-a[k,0])
            mx=max(mx,float(np.max(abs(wrap(pred-lo)))*3600))
            ml=max(ml,float(np.max(abs(a[k,1]+f*(a[k+1,1]-a[k,1])-la))*3600))
    errors[n]={'longitude_arcsec':mx,'latitude_arcsec':ml}
    assert max(mx,ml)<=60
# Match candidate stations to archived validated Skyfield roots by body and direction.
ref=json.loads(Path('validation/results/skyfield-stations-2026-2028.json').read_text())
rr=[x for x in ref['events'] if x['utc'].startswith(f'{YEAR}-')]
ss=[x for x in events if x['type']=='station']
assert len(rr)==len(ss)
station_max=0
for x,y in zip(sorted(rr,key=lambda x:x['utc']),ss):
    assert x['target'].replace(' barycenter','')==y['body'] and x['retrograde']==y['retrograde']
    station_max=max(station_max,abs((dt(x['utc'])-dt(y['utc'])).total_seconds()))
assert station_max<=60
print(json.dumps(dict(counts=counts,voc_intervals=len(voc),position_samples=87610,interpolation=errors,station_max_seconds=station_max),indent=2))
