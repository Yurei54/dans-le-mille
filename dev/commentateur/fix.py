import builtins
src=open('all.py').read().split("T=[tts(")[0];exec(src)
T=[tts('tom-medium',0,n,.8) for n in(.5,.8)]
for i,xs in((10,['Onzième tour !','Onzième tour.','onziaime tour !','Onzi-ème, tour !','Et onzième tour !']),(20,['Vingt-et-unième tour !','Vingt, et unième tour !','vainté unième tour !','Vingt et unième tour.'])):
    d=0
    for x in xs:
        for t in T:
            for _,a in best(t,x,7):
                for l,tp in((1,1),(.6,1.15)):
                    v=dict(V[i%3]);v['len']*=l;v['tempo']*=tp
                    try:y=mix(world(a,t.sample_rate,v))
                    except Exception:continue
                    h=asr(y)
                    if ok(h,i):np.save(f'o{i}.npy',y.astype(np.float32));print('OK',i,x,h,flush=True);d=1;break
                if d:break
            if d:break
        if d:break
    if not d:print('rate',i,h)
