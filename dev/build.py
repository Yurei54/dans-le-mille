import shutil,os,json,re
# Fabrique index.html (version en ligne) a partir de dev/jeu.html. A lancer depuis n'importe ou.
D=os.path.dirname(os.path.abspath(__file__))+'/';O=D+'../'
s=open(D+'jeu.html').read()
def r(a,b,c=1):
    global s
    assert s.count(a)==c,(s.count(a),a[:110]);s=s.replace(a,b)
F=[('Anton','anton-latin-400-normal',400,''),('Barlow','barlow-latin-500-normal',500,''),('Barlow','barlow-latin-600-normal',600,''),('Barlow Condensed','barlow-condensed-latin-600-normal',600,''),('Barlow Condensed','barlow-condensed-latin-700-normal',700,''),('Barlow Condensed','barlow-condensed-latin-700-italic',700,'font-style:italic;'),('Press Start 2P','press-start-2p-latin-400-normal',400,'')]
css=''.join(f"@font-face{{font-family:'{f}';font-weight:{w};{i}font-display:swap;src:url(fonts/{n}.woff2) format('woff2')}}" for f,n,w,i in F)
G='''#gate{position:fixed;inset:0;z-index:20;overflow:auto;background:linear-gradient(#04081266,#040812f2 62%),url(logo.jpg) 62% 0/auto 74vh no-repeat #040812;display:grid;align-items:end;justify-items:center;color:#f6f8fc}#gate form{width:100%;max-width:440px;padding:29vh 20px 22px;display:grid;gap:12px}#gate h1{font-size:60px;text-shadow:0 0 26px #1f7bff,0 3px 12px #000}#gate p{margin:0}#gate .ios{font-size:16px;line-height:1.45;padding:12px 14px;border-radius:12px;background:#0b1730cc;border:1px solid #2b5fb0}#gate label{display:grid;gap:5px;font-weight:600}#gate input{background:#f1e6cf;color:#0a0d14}#gate .gt2{display:grid;grid-template-columns:1fr 1fr;gap:4px;background:#0009;border-radius:14px;padding:4px}#gate .gt2 button:not(.on){background:none}#gate .gb{background:linear-gradient(180deg,#f5382c,#c9170f);box-shadow:0 6px 22px #e3241b55,inset 0 1px #ffffff55;color:#fff;font-size:26px;font-style:italic;min-height:56px}#gate .gl2{background:none;font:600 16px Barlow,sans-serif;text-decoration:underline}#gate .ga{display:block;text-align:center;color:#fff;padding:12px}.ga2{color:#fff;font-weight:600;padding:8px 0}#gate .gm{min-height:22px;font-weight:600;color:#ffb3ab}#gate .gm.ok{color:#8ff0b0}@media(min-width:900px){#gate{align-items:center;background:linear-gradient(90deg,#040812f2 30%,#04081233),url(logo.jpg) 100% 50%/auto 100% no-repeat #040812;justify-items:start}#gate form{padding:30px 0;margin-left:8vw}}'''
s,n=re.subn(r'<link href="https://fonts\.googleapis[^>]*>',lambda m:'<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icon-192.png"><link rel="apple-touch-icon" href="icon-192.png"><meta name="theme-color" content="#040812"><meta name="robots" content="noindex"><style>'+css+G+'</style>',s);assert n==1
s=re.sub(r'<meta name="claude:search"[^>]*>','',s)
i=s.index('</head><body>');s=s[:i]+'</head><body><script src="lib/firebase-app-compat.js"></script><script src="lib/firebase-auth-compat.js"></script><script src="lib/firebase-firestore-compat.js"></script><script src="online.js"></script>'+s[i+len('</head><body>'):]
r('<img class="av" src="/_blob/${l.p}"','<img class="av" data-ph="${l.p}" src="${PHO(l.p)}"')
r("Hors ligne : connecte-toi à Claude pour jouer à distance. Les parties sur ce téléphone marchent.","Hors ligne : les parties sur ce téléphone marchent, le reste reprendra avec le réseau.")
r("Le chat marche quand tu es connecté à Claude.","Le chat marche quand tu es connecté à internet.")
r("Pour mettre une photo, il faut être connecté et invité en Éditeur.","Pour mettre une photo, il faut être connecté à internet.")
r("Pour parler, ouvre le jeu dans Chrome et autorise le micro.","Pour parler, autorise le micro dans les réglages, puis réessaie.")
i=s.index("Invite chaque joueur par e-mail, en Éditeur");j=s.index("</p>",i);s=s[:i]+"Envoie le lien du jeu à tes potes, avec le code d’invitation. Chacun crée son compte et son perso, et il apparaît ici."+s[j:]
r("<h2>Connexion</h2><p>${NET[net]}</p>","${WEBSET()}<h2>Connexion</h2><p>${NET[net]}</p>")
# vocal : appel direct
r("const room=await rm.join(n);vc={n,room,","const room=await rm.join(n,{mic,vol:()=>vol.c/100,talk:k=>{const e=[...document.querySelectorAll('#voc b')].find(b=>b.dataset.p===k);if(e){e.className='tk';clearTimeout(e.h);e.h=setTimeout(()=>e.className='',450)}},lag:(k,ms)=>{if(!vc)return;(vc.lag??={})[k]=ms;vocL()},fail:()=>note('La liaison vocale ne passe pas sur ce réseau. Essayez en Wi-Fi.')});vc={n,room,")
r("if(mic)await vcTx(vc);","")
r("{V=d.V;","{V=d.V;")
r("const boot=d=>{","window.FL={get S(){return S},get me(){return me},save,okM,note,draw:()=>draw()};\nconst boot=d=>{")
s=s.replace(' Demande une invitation en Éditeur.','').replace('ou ton invitation en Éditeur','').replace('Ton accès ne permet pas de parler : il faut être Éditeur.','Ton accès ne permet pas de parler.')
for m in re.finditer('.{60}Éditeur.{40}',s):print('RESTE',m[0])
for f in('online.js','sw.js'):shutil.copy(D+f,O)
w=open(O+'sw.js').read();assert w.count('const OK = [];')==1;open(O+'sw.js','w').write(w.replace('const OK = [];','const OK = '+json.dumps(sorted(d+'/'+f for d in('vid','snd','mus') for f in os.listdir(O+d)))+';'))
# version de l'appli Android publiee, pour proposer la mise a jour dans le jeu
v=re.search(r'versionCode="(\d+)"',open(D+'apk/AndroidManifest.xml').read())[1];o=open(O+'online.js').read();assert o.count('APKV = 0')==1;open(O+'online.js','w').write(o.replace('APKV = 0','APKV = '+v))
N=json.load(open(D+'nouveautes.json'));assert [x['id'] for x in N]==list(range(len(N),0,-1)),'nouveautes.json : ids a la suite, le plus recent en premier'
r('const NEWS=[]/*NEWS*/','const NEWS='+json.dumps(N,ensure_ascii=False,separators=(',',':')).replace('</','<\\/'));shutil.copy(D+'nouveautes.json',O)
# version : empreinte de la page, pour que les jeux deja ouverts sachent qu'il y a du neuf
import hashlib
ver=hashlib.sha1((s+open(O+'online.js').read()+open(O+'sw.js').read()).encode()).hexdigest()[:10]
r("const VER=''/*VER*/","const VER='"+ver+"'");json.dump({'v':ver},open(O+'version.json','w'))
open(O+'index.html','w').write(s)
