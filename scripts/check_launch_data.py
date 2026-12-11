import json, hashlib
from pathlib import Path
from datetime import datetime, timezone
from zoneinfo import ZoneInfo
import numpy as np
from generate_ephemeris import crossings
def read(y,n): return json.loads(Path(f'launch/{y}/{n}.json').read_text())
def dt(s): return datetime.fromisoformat(s.replace('Z','+00:00'))
def voc_start(a,b,hits): return max((t for t in hits if a<=t<b),default=a)
assert voc_start(0,2,[])==0
assert voc_start(0,2,[2])==0
assert voc_start(2,4,[2,4])==2
assert crossings(np.array([0.,1.,2.]),np.array([1.,0.,1.]),lambda x:(x-1)**2,[0])==[]
assert len(crossings(np.array([0.,1.,2.]),np.array([1.,0.,1.]),lambda x:(x-1)**2,[0],True))==1
assert len(crossings(np.array([0.,1.,2.]),np.array([-1.,0.,1.]),lambda x:x-1,[0]))==1
assert datetime(2026,12,31,15,tzinfo=timezone.utc).astimezone(ZoneInfo('Asia/Tokyo')).year==2027
ref=json.loads(Path('validation/results/spice-stations-comparison.json').read_text())['events']
summary={}
for y in [2026,2027]:
    m=read(y,'manifest');p=read(y,'positions');e=read(y,'events')
    for n,h in m['files'].items(): assert hashlib.sha256(Path(f'launch/{y}/{n}').read_bytes()).hexdigest()==h
    assert m['year']==e['year']==y
    assert all(np.asarray(a).shape==(8761,3) and np.isfinite(a).all() for a in p['bodies'].values())
    events=e['events'];voc=e['voc']
    assert all(m['start_utc']<=x['utc']<m['end_utc'] for x in events)
    assert all(x['start_utc']<x['end_utc'] for x in voc)
    assert all(a['end_utc']<=b['start_utc'] for a,b in zip(voc,voc[1:]))
    a=sorted([x for x in events if x['type']=='station'],key=lambda x:x['utc'])
    b=sorted([x for x in ref if x['utc'].startswith(str(y))],key=lambda x:x['utc'])
    assert len(a)==len(b)
    errors=[]
    for x,z in zip(a,b):
        assert x['body']==z['target'].replace(' barycenter','') and x['retrograde']==z['retrograde']
        errors.append(abs((dt(x['utc']).replace(tzinfo=None)-dt(z['spice_utc']).replace(tzinfo=None)).total_seconds()))
    assert max(errors)<=60
    summary[y]=dict(events=len(events),voc=len(voc),station_max_seconds=max(errors))
p,q=read(2026,'positions'),read(2027,'positions')
for n in p['bodies']: assert np.allclose(p['bodies'][n][-1],q['bodies'][n][0],rtol=0,atol=1e-8)
a,b=read(2026,'events')['voc'],read(2027,'events')['voc']
boundary=read(2027,'manifest')['start_utc']
assert [x for x in a if x['start_utc']<boundary<x['end_utc']]==[x for x in b if x['start_utc']<boundary<x['end_utc']]
print(json.dumps(dict(summary=summary,boundary_checks='passed',limitations='VOC synthetic tests exercise policy helper only; 2026 full independent event regression pending'),indent=2))
