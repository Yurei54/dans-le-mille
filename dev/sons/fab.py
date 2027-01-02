"""Sons d'impact : part des fichiers d'origine (dev/sons/*.mp3), met tout au meme niveau et coupe le souffle -> snd/. Nouveau son = nouveau nom."""
import subprocess,sys,os,numpy as np
H=os.path.dirname(os.path.abspath(__file__));R=48000
def lit(f,af='anull'):return np.frombuffer(subprocess.run(['ffmpeg','-nostdin','-v','error','-i',f,'-af',af,'-ac','1','-ar',str(R),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).astype(float)
def ecoute(a):  # ponderation A
    F=np.fft.rfft(a);f=np.fft.rfftfreq(len(a),1/R)+1e-9;w=1.26*12194**2*f**4/((f*f+20.6**2)*np.sqrt((f*f+107.7**2)*(f*f+737.9**2))*(f*f+12194**2));return np.fft.irfft(F*w,len(a))
def force(a,n=2400):b=ecoute(a);return 10*np.log10(max((b[i:i+n]**2).mean() for i in range(0,max(1,len(b)-n),240))+1e-12)
def fab(src,dst,cible,net=.09,chute=.10):
    a=lit(f'{H}/{src}','highpass=f=45');a/=abs(a).max();t=np.arange(len(a))/R
    a*=np.exp(-np.maximum(0,t-net)/chute)*np.clip(t/.0006,0,1)*np.clip((t[-1]-t)/.04,0,1);g=1
    for _ in range(12):b=np.tanh(a*g)*.8;g*=10**((cible-force(b))/20)
    b=np.tanh(a*min(g,9))*.8
    subprocess.run(['ffmpeg','-nostdin','-y','-v','error','-f','f32le','-ar',str(R),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','128k','-map_metadata','-1',f'{H}/../../snd/{dst}'],input=b.astype(np.float32).tobytes(),check=True);print(dst,'gain %.1f force %.1f crete %.2f'%(g,force(b),abs(b).max()))
for i in range(1,5):fab(f'simple-{i}.mp3',f'acier-{i}.mp3',-19)
