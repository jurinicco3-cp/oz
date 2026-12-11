from generate_ephemeris import build_voc
ing=[(0,0,1),(2,30,1),(4,60,1)]
def run(hits,start=0,end=4):
    return build_voc(ing,[(t,{'utc':t}) for t in hits],start,end,lambda t:t)
assert run([])==[dict(start_utc=0,end_utc=2,last_aspect=None),dict(start_utc=2,end_utc=4,last_aspect=None)]
assert run([1,2,4])==[dict(start_utc=1,end_utc=2,last_aspect={'utc':1}),dict(start_utc=2,end_utc=4,last_aspect={'utc':2})]
assert run([.5,1.5])[0]['start_utc']==1.5
assert run([1],1.5,2.5)==run([1])
assert run([1],2,4)==run([1])[1:]
print('Production VOC builder boundary tests passed')
