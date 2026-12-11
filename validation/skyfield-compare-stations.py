import json
from pathlib import Path
from datetime import datetime, timezone
from importlib.metadata import version
import swisseph as swe
from scipy.optimize import brentq

source=json.loads(Path('validation/results/skyfield-stations-2026-2028.json').read_text())
ids=dict(zip(['mercury','venus','mars barycenter','jupiter barycenter','saturn barycenter','uranus barycenter','neptune barycenter','pluto barycenter'],[swe.MERCURY,swe.VENUS,swe.MARS,swe.JUPITER,swe.SATURN,swe.URANUS,swe.NEPTUNE,swe.PLUTO]))
flags=swe.FLG_MOSEPH|swe.FLG_SPEED
def speed(jd,body):
    x,f=swe.calc_ut(jd,body,flags)
    assert f & swe.FLG_MOSEPH and f & swe.FLG_SPEED
    return x[3]
rows=[]
for e in source['events']:
    t=datetime.fromisoformat(e['utc'].replace('Z','+00:00'))
    jd=t.timestamp()/86400+2440587.5
    body=ids[e['target']]
    root=brentq(lambda x:speed(jd+x,body),-1,1,xtol=1e-10)
    assert (speed(jd+root+0.01,body)<0)==e['retrograde']
    rows.append(dict(**e,moshier_utc=datetime.fromtimestamp((jd+root-2440587.5)*86400,timezone.utc).isoformat(),skyfield_minus_moshier_seconds=-root*86400))
out=dict(reference='Swiss Ephemeris Moshier; apparent geocentric tropical longitude; planet centers may differ from Skyfield barycenters; not definitive accuracy certification',version=version('pyswisseph'),events=rows,count=len(rows),within_60=sum(abs(x['skyfield_minus_moshier_seconds'])<=60 for x in rows),max_abs_seconds=max(abs(x['skyfield_minus_moshier_seconds']) for x in rows))
Path('station-comparison.json').write_text(json.dumps(out,indent=2))
print(json.dumps(out,indent=2))
