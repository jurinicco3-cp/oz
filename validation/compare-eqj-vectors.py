#!/usr/bin/env python3
"""Compare AE EQJ apparent vectors with Swiss DE441-derived and Moshier vectors."""
import json,os,subprocess,math
from pathlib import Path
import swisseph as swe
swe.set_ephe_path(os.environ["SWEPH_PATH"])
ae=json.loads(subprocess.check_output(["node","validation/ae-eqj-vector-samples.js"],text=True))
def jd(s):
 from datetime import datetime
 d=datetime.fromisoformat(s.replace("Z","+00:00"))
 return swe.utc_to_jd(d.year,d.month,d.day,d.hour,d.minute,d.second+d.microsecond/1e6,swe.GREG_CAL)[0]
def unit_sph(ra,dec,r):
 a=math.radians(ra);d=math.radians(dec)
 return [r*math.cos(d)*math.cos(a),r*math.cos(d)*math.sin(a),r*math.sin(d)]
def vel_sph(ra,dec,r,ra_d,dec_d,r_d):
 a=math.radians(ra);d=math.radians(dec);ad=math.radians(ra_d);dd=math.radians(dec_d)
 return [
  r_d*math.cos(d)*math.cos(a)-r*math.sin(d)*dd*math.cos(a)-r*math.cos(d)*math.sin(a)*ad,
  r_d*math.cos(d)*math.sin(a)-r*math.sin(d)*dd*math.sin(a)+r*math.cos(d)*math.cos(a)*ad,
  r_d*math.sin(d)+r*math.cos(d)*math.cos(a)*dd
 ]
def swiss_position(j,extra,ephe_flag=swe.FLG_SWIEPH):
 flags=ephe_flag|swe.FLG_SPEED|swe.FLG_EQUATORIAL|swe.FLG_J2000|swe.FLG_NOGDEFL|extra
 x,ret=swe.calc(j,swe.NEPTUNE,flags)
 if (ret&7)!=ephe_flag: raise RuntimeError(f"ephemeris fallback flags {ret}, expected {ephe_flag}")
 return unit_sph(x[0],x[1],x[2]),x,ret
def swiss(j,extra,ephe_flag=swe.FLG_SWIEPH):
 p,x,ret=swiss_position(j,extra,ephe_flag)
 v_analytic=vel_sph(*x)
 fd_rows=[]
 for minutes in (1,2,5,10,15,30,60):
  h=minutes/1440
  pm2=swiss_position(j-2*h,extra,ephe_flag)[0]
  pm1=swiss_position(j-h,extra,ephe_flag)[0]
  pp1=swiss_position(j+h,extra,ephe_flag)[0]
  pp2=swiss_position(j+2*h,extra,ephe_flag)[0]
  v_fd=[(pm2[i]-8*pm1[i]+8*pp1[i]-pp2[i])/(12*h) for i in range(3)]
  delta=[v_analytic[i]-v_fd[i] for i in range(3)]
  fd_rows.append({
   "step_minutes":minutes,
   "velocity_fd_au_per_day":v_fd,
   "analytic_minus_fd_au_per_day":delta,
   "analytic_minus_fd_tangent_arcsec_per_hour":project_tangent_delta(p,delta)/24
  })
 return {"position_au":p,"velocity_au_per_day":v_analytic,
  "finite_difference_convergence":fd_rows,
  "returned_flags":ret,"ra_deg":x[0],"dec_deg":x[1],"distance_au":x[2]}
def dot(a,b):return sum(x*y for x,y in zip(a,b))
def norm(a):return math.sqrt(dot(a,a))
def angle_arcsec(a,b):
 c=max(-1,min(1,dot(a,b)/(norm(a)*norm(b))))
 return math.degrees(math.acos(c))*3600
def project_tangent_delta(base,delta):
 u=[x/norm(base) for x in base]
 radial=dot(delta,u)
 tang=[delta[i]-radial*u[i] for i in range(3)]
 return norm(tang)/norm(base)*206264.806
out={"purpose":"Same-time apparent EQJ vector comparison among AE, Swiss SWIEPH DE441-derived file, and Swiss Moshier, in equatorial J2000 with gravitational deflection disabled. Compare matching aberration-on/off branches. AE GeoVector always includes light-time backdating.","frame_caveat":"Swiss J2000 equatorial output is a practical frame comparison, but exact EQJ/ICRS frame-bias conventions still need confirmation. Values are diagnostics, not yet a station-time validation.","events":[]}
for ev in ae["events"]:
 rows=[]
 for s in ev["samples"]:
  j=jd(s["utc"])
  for label,extra,key in [("AE_aberration_true",0,"aberration_true"),("AE_aberration_false",swe.FLG_NOABERR,"aberration_false")]:
   ae_state=s[key]
   # Match the AE aberration setting, and also compare Swiss noaberr for false branch.
   swiss_state=swiss(j,extra,swe.FLG_SWIEPH)
   moshier_state=swiss(j,extra,swe.FLG_MOSEPH)
   dp=[ae_state[k]-swiss_state["position_au"][i] for i,k in enumerate(("x","y","z"))]
   dpm=[ae_state[k]-moshier_state["position_au"][i] for i,k in enumerate(("x","y","z"))]
   dsw=[swiss_state["position_au"][i]-moshier_state["position_au"][i] for i in range(3)]
   fd15=next(row["velocity_fd_au_per_day"] for row in swiss_state["finite_difference_convergence"] if row["step_minutes"]==15)
   dv=[ae_state["velocity_au_per_day"][i]-swiss_state["velocity_au_per_day"][i] for i in range(3)]
   moshier_fd15=next(row["velocity_fd_au_per_day"] for row in moshier_state["finite_difference_convergence"] if row["step_minutes"]==15)
   rows.append({"utc":s["utc"],"branch":label,"ae_position_au":[ae_state[k] for k in ("x","y","z")],"ae_velocity_au_per_day":ae_state["velocity_au_per_day"],"swiss":swiss_state,"moshier":moshier_state,
    "ae_minus_moshier_position_angle_arcsec":angle_arcsec([ae_state[k] for k in ("x","y","z")],moshier_state["position_au"]),
    "ae_minus_moshier_tangent_position_arcsec":project_tangent_delta(moshier_state["position_au"],dpm),
    "swieph_minus_moshier_position_angle_arcsec":angle_arcsec(swiss_state["position_au"],moshier_state["position_au"]),
    "swieph_minus_moshier_tangent_position_arcsec":project_tangent_delta(moshier_state["position_au"],dsw),
    "ae_minus_moshier_tangent_velocity_vs_moshier_fd_arcsec_per_hour":project_tangent_delta(moshier_state["position_au"],[ae_state["velocity_au_per_day"][i]-moshier_fd15[i] for i in range(3)])/24,
    "position_angle_difference_arcsec":angle_arcsec([ae_state[k] for k in ("x","y","z")],swiss_state["position_au"]),
    "tangent_position_difference_arcsec":project_tangent_delta(swiss_state["position_au"],dp),
    "velocity_difference_au_per_day":dv,
    "velocity_difference_vs_swiss_FD_au_per_day":[ae_state["velocity_au_per_day"][i]-fd15[i] for i in range(3)],
    "swiss_finite_difference_convergence":swiss_state["finite_difference_convergence"],
    "tangent_velocity_difference_arcsec_per_hour":project_tangent_delta(swiss_state["position_au"],dv)/24,
    "tangent_velocity_difference_vs_swiss_FD_arcsec_per_hour":project_tangent_delta(swiss_state["position_au"],[ae_state["velocity_au_per_day"][i]-fd15[i] for i in range(3)])/24})
 out["events"].append({"name":ev["name"],"samples":rows})
print(json.dumps(out,indent=2))
swe.close()
