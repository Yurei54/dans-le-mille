"""Arbitre : decoupe les MP3 ElevenLabs (phrases separees par un silence) et fabrique snd/arbitre-N.mp3 + la table ARB de dev/jeu.html.
Nouvelles phrases : deposer le MP3 ici, ajouter une ligne a SRC (fichier, silence mini entre phrases, cles dans l'ordre), augmenter N, lancer, puis dev/build.py.
Cles : t1..t25 tour, td dernier tour, ms mort subite, at a toi de jouer, mg manche gagnee, vi victoire, jp joueurs en place, qm que le meilleur gagne, nm nouvelle manche, pt partie terminee, rv on remet ca, cr le Colosse se reveille, ct Colosse a terre, kl killer, el elimine, pf il peut finir, bm balle de match, dp depasse, eg egalite, qr remontee, cb c'est la belle, cq 180, bv belle volee, zp zero point, pm dans le mille, qf quel finish, nr nouveau record.
Au lieu du silence mini, on peut donner la liste des (debut, fin) en secondes."""
import subprocess,numpy as np,os,re,json
D=os.path.dirname(os.path.abspath(__file__));N=2;SR=44100
SRC=[('1-tours.mp3',.2,[f't{i}' for i in range(1,26)]+['td','ms','at','mg','vi']),('3-tension.mp3',[(.01,2.01),(2.16,3.17),(3.21,5.09),(5.18,6.68),(6.79,7.935),(7.94,10.08)],['pf','bm','dp','eg','qr','cb']),
 ('4-reactions.mp3',[(0,1.18),(1.21,2.75),(2.97,4.68),(4.94,6.18),(6.32,7.46),(7.53,8.66)],['cq','bv','zp','pm','qf','nr']),
 ('5-partie.mp3',[(0,1.47),(1.68,2.88),(3.04,4.02),(4.22,5.27),(5.52,6.25),(6.44,7.87),(8.08,9.28),(9.52,11.18),(11.36,12.06)],['jp','qm','nm','pt','rv','cr','ct','kl','el'])]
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
