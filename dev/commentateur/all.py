from mk import *;from asr import asr
import re,unicodedata
O=json.load(open('/home/claude/voix/ord.json'));W=[x+' tour' for x in O]+['mort subite']
nz=lambda s:re.sub(r'[^a-z0-9]+',' ',''.join(c for c in unicodedata.normalize('NFD',s.lower()) if not unicodedata.combining(c))).strip()
def ok(t,i):
    t=nz(t)
    if i==40:return t.startswith('mort subite')
    n=i+1;f=[nz(W[i])]+[f'{n}{s} tour' for s in('e','eme','er','ere','')]+[f'{n} {s} tour' for s in('e','eme','er')]
    return any(t==x or t==x+'s' for x in f)
T=[tts('tom-medium',0,n,.9) for n in(.667,.9)];out=[];L=[];rep=[]
for i,w in enumerate(W):
    x=w.capitalize()+' !';c=[]
    for t in T:c+=best(t,x,5)
    c.sort(key=lambda q:-q[0]);res=None;tr=[]
    for att in range(2):
        for sc,a in c:
            v=dict(V[i%3])
            if att:v['len']*=.6;v['tempo']*=1.1
            try:y=mix(world(a,T[0].sample_rate,v))
            except Exception as e:continue
            h=asr(y);tr.append(h)
            if ok(h,i):res=y;break
            if res is None and not att and sc==c[0][0]:fb=y
        if res is not None:break
    rep.append((w,res is not None,att,tr[-1] if res is not None else tr[:12]));print(rep[-1],flush=True)
    y=res if res is not None else fb;np.save(f'o{i}.npy',y.astype(np.float32))
print(sum(r[1] for r in rep),'/',len(rep))
