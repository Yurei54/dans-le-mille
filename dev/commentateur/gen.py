import sherpa_onnx as so,numpy as np,pyworld as pw,sys
def tts(d,n,ns,nw):
    D=f'vits-piper-fr_FR-{d}/';return so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(vits=so.OfflineTtsVitsModelConfig(model=D+f'fr_FR-{d}.onnx',tokens=D+'tokens.txt',data_dir=D+'espeak-ng-data',noise_scale=ns,noise_scale_w=nw),num_threads=2)))
def trim(a,sr):
    e=np.sqrt(np.convolve(a**2,np.ones(sr//100)/(sr//100),'same'));o=np.where(e>e.max()*.03)[0];return a[max(0,o[0]-sr//60):o[-1]+sr//25]
def f0(a,sr):
    a=a.astype(np.float64);f,t=pw.harvest(a,sr,70,420);return pw.stonemask(a,f,t,sr),t
if __name__=='__main__':
    for d in('gilles-low','tom-medium','upmc-medium'):
        for ns in(.667,1.0):
            T=tts(d,0,ns,.9)
            for sid in((0,1) if 'upmc' in d else (0,)):
                for x in('Deuxième tour !','Allez, deuxième tour !'):
                    r=[]
                    for k in range(4):
                        g=T.generate(x,sid=sid,speed=.95)
                        if not len(g.samples):r.append(0);continue
                        a=trim(np.array(g.samples,np.float32),g.sample_rate);f,_=f0(a,g.sample_rate);v=f[f>0];r.append((round(len(a)/g.sample_rate,2),int(np.median(v)),int(np.percentile(v,95)-np.percentile(v,5))))
                    print(d,sid,ns,x,r)
