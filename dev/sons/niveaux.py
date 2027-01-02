"""Mesure la force de chaque son de snd/ a l'oreille (ponderation A) et affiche les tables GA (animations) et GI (impacts) a recopier dans dev/jeu.html."""
import os,subprocess,numpy as np
H=os.path.dirname(os.path.abspath(__file__))+'/../../snd/';R=48000
def lit(f):return np.frombuffer(subprocess.run(['ffmpeg','-nostdin','-v','error','-i',H+f,'-ac','1','-ar',str(R),'-f','f32le','-'],capture_output=True).stdout,np.float32).astype(float)
def force(a,n):
    F=np.fft.rfft(a);f=np.fft.rfftfreq(len(a),1/R)+1e-9;w=1.26*12194**2*f**4/((f*f+20.6**2)*np.sqrt((f*f+107.7**2)*(f*f+737.9**2))*(f*f+12194**2));b=np.fft.irfft(F*w,len(a))
    return 10*np.log10(max((b[i:i+n]**2).mean() for i in range(0,max(1,len(b)-n),240))+1e-12)
GA,GI=[],[]
for f in sorted(os.listdir(H)):
    if f.startswith(('arbitre','voix2')):continue
    a=lit(f);p=20*np.log10(abs(a).max());k=f[:-4]
    GA.append('%s:%g'%(k,round(10**(min(-17.5-force(a,19200),5-p,14)/20),2)));GI.append('%s:%g'%(k,round(10**(min(-15.5-force(a,2400),4-p,14)/20),2)))
print('GA={'+','.join(GA)+'}');print('GI={'+','.join(GI)+'}')
