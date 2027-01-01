"""Arbitre : decoupe les MP3 ElevenLabs (phrases separees par un silence) et fabrique snd/arbitre-N.mp3 + la table ARB de dev/jeu.html.
Nouvelles phrases : deposer le MP3 ici, ajouter une ligne a SRC (fichier, silence mini entre phrases, cles dans l'ordre), augmenter N, lancer, puis dev/build.py.
Cles : t1..t25 tour, td dernier tour, ms mort subite, at a toi de jouer, mg manche gagnee, vi victoire, jp joueurs en place, qm que le meilleur gagne, nm nouvelle manche, pt partie terminee, rv on remet ca, cr le Colosse se reveille, ct Colosse a terre, kl killer, el elimine, pf il peut finir, bm balle de match, dp depasse, eg egalite, qr remontee, cb c'est la belle, cq 180, bv belle volee, zp zero point, pm dans le mille, qf quel finish, nr nouveau record, f-CLE nom d'une figure, fe ferme, tf tout ferme, to touche, dv derniere vie, dd divise par deux, p3 plus que trois tours, un un seul numero, cv Colosse vacille, cd Colosse se defend, br le boss resiste, tr trophee, ns niveau. Variantes tirees au hasard : meme cle suivie de _b, _c...
Au lieu du silence mini, on peut donner la liste des (debut, fin) en secondes."""
import subprocess,numpy as np,os,re,json
D=os.path.dirname(os.path.abspath(__file__));N=3;SR=44100
SRC=[('1-tours.mp3',.2,[f't{i}' for i in range(1,26)]+['td','ms','at','mg','vi']),('3-tension.mp3',[(.01,2.01),(2.16,3.17),(3.21,5.09),(5.18,6.68),(6.79,7.935),(7.94,10.08)],['pf','bm','dp','eg','qr','cb']),
 ('4-reactions.mp3',[(0,1.18),(1.21,2.75),(2.97,4.68),(4.94,6.18),(6.32,7.46),(7.53,8.66)],['cq','bv','zp','pm','qf','nr']),
 ('5-partie.mp3',[(0,1.47),(1.68,2.88),(3.04,4.02),(4.22,5.27),(5.52,6.25),(6.44,7.87),(8.08,9.28),(9.52,11.18),(11.36,12.06)],['jp','qm','nm','pt','rv','cr','ct','kl','el']),
 ('6-figures.mp3',[(0,2.13),(2.25,4.20),(4.41,6.45),(6.71,8.31),(8.56,10.90),(11.11,14.245),(14.245,16.68),(16.92,18.73),(18.90,20.75),(20.97,23.07),(23.25,25.38),(25.61,28.60),(28.76,30.95)],['f-'+k for k in('hat','shang','bed','horse','black','fish','nine','high','low','ton_out','mad','bb','nails')]),
 ('7-variantes.mp3',[(0,.80),(.82,2.09),(2.23,3.55),(3.69,4.93),(5.32,6.30),(6.52,7.98),(8.20,9.96),(10.20,12.16),(12.36,13.74),(13.99,14.53),(14.69,15.51),(15.66,16.57),(16.80,18.74),(18.96,20.86)],['bv_b','bv_c','bv_d','bv_e','zp_b','zp_c','zp_d','dp_b','dp_c','at_b','at_c','at_d','bm_b','vi_b']),
 ('8-modes.mp3',[(.03,.72),(.77,1.98),(2.21,3.84),(4.00,5.70),(5.83,7.87),(8.04,9.19),(9.28,10.77),(10.94,12.22),(12.35,13.62),(13.78,16.02),(16.16,17.15),(17.29,18.62)],['fe','tf','to','dv','dd','p3','un','cv','cd','br','tr','ns'])]
# 9-mots.mp3 (simple, double, triple, bull, double bull, rate, total, il reste, score) : en attente des nombres de 0 a 180 pour remplacer la voix de l'appareil
def lit(f):return np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32)
def segs(x,gap,th=.018):
    h=441;e=np.array([np.sqrt((x[i:i+h*2]**2).mean()) for i in range(0,len(x)-h,h)]);on=np.where(e>th)[0];S=[[on[0],on[0]]]
    for i in on[1:]:
        if (i-S[-1][1])*.01>gap:S.append([i,i])
        S[-1][1]=i
    return [(max(0,a*h-int(.035*SR)),min(len(x),b*h+int(.11*SR))) for a,b in S]
T={};o=[np.zeros(int(.1*SR),np.float32)];at=.1
for f,g,K in SRC:
    x=lit(f'{D}/{f}');s=segs(x,g) if isinstance(g,float) else [(int(a*SR),min(len(x),int(b*SR))) for a,b in g];assert len(s)==len(K),(f,len(s),len(K))
    for k,(a,b) in zip(K,s):
        y=x[a:b].copy();y*=min(.125/np.sqrt((y**2).mean()),.66/np.abs(y).max());r=int(.012*SR);y[:r]*=np.linspace(0,1,r);y[-r*3:]*=np.linspace(1,0,r*3);d=len(y)/SR
        T[k]=[round(at*100),round(d*100)];z=int(.2*SR);o+=[y,np.zeros(z,np.float32)];at+=d+z/SR
p=f'{D}/../../snd/arbitre-{N}.mp3';subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a','96k','-map_metadata','-1',p],input=np.concatenate(o).astype(np.float32).tobytes(),check=True)
J=f'{D}/../jeu.html';h=open(J).read();l="const ARB="+json.dumps(T,separators=(',',':')).replace('"',"'")+f",ARF='snd/arbitre-{N}.mp3';";h,n=re.subn(r"const ARB=.*?;",lambda m:l,h,count=1);assert n==1;open(J,'w').write(h);print(len(T),'phrases',round(at,1),'s',os.path.getsize(p))

# nombres et mots du score : fichier a part (24 kHz, debit +6 %), table ARNB
B=json.load(open(f'{D}/nombres.json'));M=[(.01,.64),(.80,1.43),(1.60,2.18),(2.29,2.92),(3.00,3.86),(3.99,4.62),(4.78,5.43),(5.57,6.29),(6.42,7.02)];NB=2
L=[('9-mots.mp3',M,['simple','double','triple','bull','dbull','rate','total','reste','score'])];i=0
for f in('10-nombres-a.mp3','11-nombres-b.mp3','12-nombres-c.mp3'):L.append((f,B[f],[f'n{i+k}' for k in range(len(B[f]))]));i+=len(B[f])
assert i==181
import parselmouth
from parselmouth.praat import call
def lier(y,cible,duree,chute):
    # un mot qui en annonce un autre : intonation qui reste en l'air (cible = hauteurs en Hz du debut a la fin), plus court, fin coupee net (chute = dB sous le maximum)
    e=np.array([np.sqrt((y[i:i+441]**2).mean()) for i in range(0,len(y)-441,220)]);ok=np.where(20*np.log10(e/e.max()+1e-6)>-chute)[0];y=y[:min(len(y),(ok[-1]+2)*220)]
    sn=parselmouth.Sound(y.astype(np.float64),SR);m=call(sn,'To Manipulation',.01,70,400);p=call('Create PitchTier','p',0,sn.duration)
    for i,f in enumerate(cible):call(p,'Add point',sn.duration*i/(len(cible)-1),f)
    d=call('Create DurationTier','d',0,sn.duration);call(d,'Add point',0,duree);call([p,m],'Replace pitch tier');call([d,m],'Replace duration tier');z=call(m,'Get resynthesis (overlap-add)').values[0].astype(np.float32);z[-500:]*=np.linspace(1,0,500);return z*.9
LIE={'triple':([205,200,195,205],1,24),'double':([170,175,185,200],.96,22),'reste':([140,170,185,200],.95,19)}
T={};o=[np.zeros(2400,np.float32)];at=.1;R2=24000
for f,g,K in L:
    x=lit(f'{D}/{f}')
    for j,(k,(a,b)) in enumerate(zip(K,g)):
        y=x[int(a*SR):min(len(x),int(b*SR))].copy();e=np.abs(y)>.012;q=np.where(e)[0];y=y[max(0,q[0]-900):min(len(y),q[-1]+1500)];y*=min(.125/np.sqrt((y**2).mean()),.66/np.abs(y).max());y[:400]*=np.linspace(0,1,400);y[-900:]*=np.linspace(1,0,900)
        if k in LIE:y=lier(y,*LIE[k])
        y=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af','atempo=1.06','-ar',str(R2),'-f','f32le','-'],input=y.astype(np.float32).tobytes(),capture_output=True).stdout,np.float32)
        T[k]=[round(at*100),round(len(y)/R2*100)];o+=[y,np.zeros(int(.12*R2),np.float32)];at+=len(y)/R2+.12
p=f'{D}/../../snd/arbitre-nb-{NB}.mp3';subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(R2),'-ac','1','-i','-','-b:a','64k','-map_metadata','-1',p],input=np.concatenate(o).astype(np.float32).tobytes(),check=True)
h=open(J).read();l="const ARNB="+json.dumps(T,separators=(',',':')).replace('"',"'")+f",ARNF='snd/arbitre-nb-{NB}.mp3';";h,n=re.subn(r"const ARNB=.*?;",lambda m:l,h,count=1);assert n==1;open(J,'w').write(h);print(len(T),'nombres et mots',round(at,1),'s',os.path.getsize(p))
