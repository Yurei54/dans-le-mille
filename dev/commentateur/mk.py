import numpy as np,json,subprocess,sys,soundfile as sf
from gen import *
from scipy.signal import butter,sosfilt,fftconvolve,resample_poly
from scipy.ndimage import gaussian_filter1d as G1
SR=44100;rng=np.random.default_rng(5)
def world(a,sr,v):
    x=a.astype(np.float64);f,t=f0(a,sr);sp=pw.cheaptrick(x,f,t,sr);ap=pw.d4c(x,f,t,sr);n=len(f);vo=f>0
    e=np.array([np.abs(x[int(i*sr*.005):int(i*sr*.005)+220]).mean() if int(i*sr*.005)<len(x) else 0 for i in range(n)]);e=G1(e,2)
    runs=[];i=0
    while i<n:
        if vo[i]:
            j=i
            while j<n and vo[j]:j+=1
            if j-i>12:runs.append((i,j))
            i=j
        else:i+=1
    A,B=runs[-1];h=[k for k in range(A,B) if e[k]>.45*e[A:B].max()];A2,B2=(max(A,h[0]),h[-1])
    if B2-A2>34:A2=max(A2,B2-34)
    c0=A2+int((B2-A2)*.25);c1=A2+int((B2-A2)*.7);L=v['len']/.005;sl=np.ones(n);sl[c0:c1]=max(1,L/(c1-c0));sl[:A2]*=v['tempo']
    pos=np.concatenate([[0],np.cumsum(sl)]);N=int(pos[-1]);src=np.interp(np.arange(N),pos[:-1],np.arange(n));k=np.clip(src.round().astype(int),0,n-1)
    med=np.median(f[vo]);lf=np.where(vo,np.log2(np.maximum(f,1)/med),0);tA=int(pos[A2]);u=np.arange(N)
    base=np.interp(u,[0,tA*.6,tA,tA+18,tA+L*.55,N],[np.log2(v['f'][0]),np.log2(v['f'][1]),np.log2(v['f'][2]),np.log2(v['f'][3]),np.log2(v['f'][3]*1.02),np.log2(v['f'][4])]);base=G1(base,5)
    vib=np.where(u>tA+30,np.minimum(1,(u-tA-30)/40)*.028*np.sin(2*np.pi*5.6*u*.005),0);jit=G1(rng.normal(size=N),3)*.012
    nf=np.where(vo[k],2**(base+lf[k]*np.where(u<tA,.9,.25)+vib+jit),0)
    S=np.exp(np.array([np.interp(src,np.arange(n),q) for q in np.log(sp).T]).T);P=ap[k]
    m=S.shape[1];fr=np.arange(m);S=S[:,np.clip((fr/1.03).astype(int),0,m-1)]          # gorge plus serrée
    hz=fr*sr/2/(m-1);g=np.interp(hz,[0,250,900,2200,3800,6500,22050],[-4,-2,1,5,6,4,0]);S=S*10**(g/10)
    y=pw.synthesize(nf,S.copy(order='C'),P.copy(order='C'),sr,5.0);return y
def loud(y,d=.05):
    e=np.sqrt(np.convolve(y**2,np.ones(int(SR*d))/int(SR*d),'same'))+1e-4;return y*(e.max()/e)**.45
def ir():
    n=int(SR*1.5);t=np.arange(n)/SR;h=rng.normal(size=n)*np.exp(-t*4.6);h=sosfilt(butter(2,[250,4200],'band',fs=SR,output='sos'),h);h/=np.sqrt((h**2).sum());h[:int(.02*SR)]=0
    for d,a in((.11,.5),(.235,.28),(.36,.14)):h[int(d*SR)]+=a*.9
    return h
IR=ir()
def ld(p,o=0,d=3):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-ss',str(o),'-t',str(d),'-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).astype(float)
D='/home/claude/dans-le-mille/snd/';crowd=ld(D+'foule.mp3');boum=ld(D+'boum.mp3',0,1)
def mix(y):
    y=sosfilt(butter(2,110,'high',fs=SR,output='sos'),y);y=loud(y);y/=np.abs(y).max();y=np.tanh(y*1.7)/np.tanh(1.7)
    N=len(y)+int(.8*SR);z=np.zeros(N);z[:len(y)]=y;w=fftconvolve(z,IR)[:N];z=z+w*.2
    c=np.resize(crowd,N)[:N];c=c/np.abs(c).max();t=np.arange(N)/SR;ev=np.interp(t,[0,.3,len(y)/SR-.3,len(y)/SR+.15,N/SR],[.03,.06,.1,.24,0]);z=z+c*ev
    b=boum[:N]/np.abs(boum).max();q=np.zeros(N);q[:len(b)]=b;z=np.concatenate([np.zeros(int(.2*SR)),z])[:N]+q*.16
    z=np.tanh(z*1.05);z[-4000:]*=np.linspace(1,0,4000);return z/np.abs(z).max()*.9
V=[dict(f=(165,205,255,285,215),len=.46,tempo=1.12),dict(f=(185,190,235,300,190),len=.52,tempo=1.08),dict(f=(160,215,270,265,235),len=.42,tempo=1.1)]
def best(T,x,k=6):
    c=[]
    for _ in range(k):
        g=T.generate(x,speed=.98);a=trim(np.array(g.samples,np.float32),g.sample_rate);f,_=f0(a,g.sample_rate);v=f[f>0]
        if len(v)>30:c.append((np.percentile(v,95)-np.percentile(v,5)-abs(len(a)/g.sample_rate-1.1)*10,a))
    return c
