import os
YEAR=int(os.environ.get('EPHEMERIS_YEAR','2027'))
import json, runpy
from pathlib import Path
from datetime import datetime
v=runpy.run_path('validation/skyfield-event-validation.py')
ts=v['ts']; start=v['start']; end=v['end']
_,ing,asp,voc=v['b']
names=[n.replace(' barycenter','') for n in v['names']]
assert all(max(z['max_lon_arcsec'],z['max_lat_arcsec'])<=60 for z in v['out']['positions'].values())
data=json.loads(Path('candidate/events.json').read_text())
def utc(t): return ts.tt_jd(t).utc_iso(places=6)
def dt(s): return datetime.fromisoformat(s.replace('Z','+00:00')).replace(tzinfo=None)
def compare(actual,expected):
    actual=sorted(actual,key=lambda x:(x[0],x[1]))
    expected=sorted(expected,key=lambda x:(x[0],x[1]))
    assert len(actual)==len(expected),(len(actual),len(expected))
    rows=[]
    for (a,label),(b,ref) in zip(actual,expected):
        assert label==ref,(label,ref,a,b)
        delta=abs((dt(a)-dt(b)).total_seconds())
        assert delta<=60,(label,a,b,delta)
        rows.append(dict(candidate_utc=a,reference_utc=b,label=label,abs_seconds=delta))
    return dict(count=len(rows),max_seconds=max((x['abs_seconds'] for x in rows),default=0),events=rows)
events=data['events']
expected=[(utc(t),(names[i],(a//30-int(d))%12,(a//30-int(not d))%12,1 if d else -1)) for i,rs in enumerate(ing) for t,a,d in rs if start<=t<end]
actual=[(x['utc'],(x['body'],x['from_sign'],x['to_sign'],x['direction'])) for x in events if x['type']=='ingress']
report={'ingress':compare(actual,expected)}
expected=[(utc(t),(names[i],names[k],min(a,360-a),a,1 if d else -1)) for (i,k),rs in asp.items() for t,a,d in rs if start<=t<end]
actual=[(x['utc'],(*x['bodies'],x['angle'],x['oriented_angle'],x['direction'])) for x in events if x['type']=='aspect']
report['aspect']=compare(actual,expected)
for key,ix in [('start_utc',0),('end_utc',1)]:
    report['voc_'+key]=compare([(x[key],()) for x in data['voc'] if utc(start)<=x[key]<utc(end)],[(utc(x[ix]),()) for x in voc if start<=x[ix]<end])
ref=json.loads(Path('validation/results/spice-stations-comparison.json').read_text())
report['station']=compare([(x['utc'],(x['body'],x['retrograde'])) for x in events if x['type']=='station'],[(x['spice_utc'],(x['target'].replace(' barycenter',''),x['retrograde'])) for x in ref['events'] if x['utc'].startswith(f'{YEAR}-')])
# Check VOC provenance against serialized lunar aspects where covered.
for x in data['voc']:
    a=x['last_aspect']
    if a is not None:
        assert a['utc']==x['start_utc'] and 'moon' in a['bodies']
        if utc(start)<=a['utc']<utc(end): assert a in events
    assert not any(y['type']=='aspect' and 'moon' in y['bodies'] and x['start_utc']<y['utc']<x['end_utc'] for y in events)
Path('candidate-event-comparison.json').write_text(json.dumps(report,indent=2,default=v['json_default']))
print(json.dumps({k:{a:b for a,b in z.items() if a!='events'} for k,z in report.items()},indent=2))
