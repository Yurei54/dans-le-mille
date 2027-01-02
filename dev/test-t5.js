const fs=require('fs'),a=require('assert');const src=fs.readFileSync(__dirname+'/jeu.html','utf8').split('/*ENGINE*/')[1].split('/*END*/')[0];
const E=new Function(src+';return{run,botThrow}')();const G=(mode,o,t,n=1)=>E.run({id:'x',mode,opt:{legs:1,...o},pl:Array(n).fill({}),t});const M='M',m3=[M,M,M];
const C=(o,t)=>G('clock',o,t);
// horloge : ancienne règle inchangée
a.equal(C({},['T1','D2','S3']).P[0].pos,4);
a.equal(C({jp:1},['S1','D2','T4']).P[0].pos,7);a.equal(C({jp:1},['T1','T4','T7','T10','T13','T16','T19']).P[0].pos,21);
const u=Array.from({length:20},(_,i)=>'S'+(i+1));a(C({},[...u,'B25']).over);a(C({jp:1},[...u,'B50']).over);
let s=C({b2:1},[...u,'B25']);a(!s.over);a(!C({b2:1},[...u,'B25','B25']).over);a(C({b2:1},[...u,'B25','B50']).over);a(!C({b2:1},[...u,'B50']).over);
// défis
const D=(df,t,n=1,o={})=>G('defi',{df,ne:5,...o},t,n);
s=D('fish',['T20','T20','B50']);a(s.over);a.equal(s.tot[0].df.fish,1);a.match(s.ev.why,/vaincu/);a(!D('fish',['B50','T20','T20']).over);a(!D('fish',['T20','T20','B25']).over);
s=D('t180',['T20','T20','T20']);a(s.over);a.equal(s.tot[0].aw.t180,1);a.equal(s.tot[0].df.t180,1);a.equal(s.tot[0].df.c150,1);
a(D('sh20',['T20','S20','D20']).over);a(!D('sh20',['S20','S20','D20']).over);a.equal(D('sh20',['S20','S20','D20']).P[0].pts,2);
a(D('c150',['T20','T20','D15']).over);a(!D('c150',['T20','T20','S20']).over);
s=D('fish',Array(5).fill(m3).flat());a(s.over);a(!s.ev.why);s=D('t180',['T20',M,M,...m3,...Array(8).fill(m3).flat()],2);a(s.over);a.equal(s.winner,0);a(!s.ev.why);
s=D('t180',Array(10).fill(m3).flat(),2);a(!s.over);a.equal(s.round,6);
// réussites dans les autres jeux
s=G('x01',{start:501,out:'d',in:'s'},['T20','T20','T20']);a.equal(s.tot[0].df.t180,1);s=G('x01',{start:501,out:'d',in:'s'},['N180']);a.equal(s.tot[0].df.t180,1);a.equal(s.tot[0].df.c150,1);
s=G('x01',{start:301,out:'d',in:'s'},['N131','T20','T20','B50']);a(s.over);a.equal(s.tot[0].df.fish,1);a.equal(G('x01',{start:501,out:'d',in:'s'},['T20','T20','B50']).tot[0].df.fish,undefined);
s=D('hole',['B50','B50','B50']);a(s.over);a.equal(s.tot[0].df.hole,1);a(!D('hole',['B50','B25','B50']).over);
let mx=0;for(let lv=1;lv<8;lv++)for(let g=0;g<120;g++){const cl=g%3===0,m={id:'d'+g+lv,mode:cl?'clock':'defi',opt:cl?{legs:1,jp:g%2,b2:g%4>1?1:0}:{legs:1,ne:10,df:['fish','t180','hole','sh20'][g%4]},pl:[{},{}],t:[]};let s=E.run(m),i=0;while(!s.over&&i++<1500){m.t.push(E.botThrow(m,s,lv).t);s=E.run(m)}a(s.over,m.mode+lv);mx=Math.max(mx,m.t.length)}
console.log('horloge et défis ok, max flèches',mx);
// illimité et arrêt
s=D('fish',Array(60).fill(m3).flat(),1,{ne:0});a(!s.over);a.equal(s.round,61);
const St=(t,n)=>E.run({id:'x',mode:'defi',stop:1,opt:{legs:1,df:'t180',ne:0},pl:Array(n).fill({}),t});s=St(['T20',M,M],1);a(s.over);a(!s.ev.why);s=St([...m3,'T20',M,M],2);a.equal(s.winner,1);a(St([],1).over);
a(D('t180',[...m3,'T20','T20','T20'],1,{ne:0}).over);console.log('illimité ok');
a.equal(D('fish',['T20','T20','B50']).tot[0].aw.fish,1);s=G('bmaster',{nt:8},['B50','B50','B50']);a.equal(s.tot[0].df.hole,1);
// Colosse
const K=(pv,t,o={},n=1)=>E.run({id:'x',mode:'defi',opt:{legs:1,df:'col',ne:10,pv,...o},pl:Array(n).fill({}),t});
s=K(501,['N180','N180','N140']);a(!s.over);a.equal(s.P[0].left,1);s=K(501,['N180','N180','N140','S20']);a(s.over);a.match(s.ev.why,/vaincu/);a.equal(s.tot[0].df.c501,1);a.equal(s.tot[0].df.col,1);a.equal(s.P[0].left,0);
s=K(501,Array(30).fill('S1'));a(s.over);a(!s.ev.why);a.equal(s.P[0].left,471);
s=K(901,['N180','N180','N180','N180','N141','S20','S20']);a(!s.over||s.ev.why);s=K(901,['N180','N180','N180','N180','N141','S20','S20'],{co:'d'});a(!s.over);a.equal(s.P[0].left,40);a.equal(s.cur,0);a.equal(s.visit.length,0);
s=K(901,['N180','N180','N180','N180','N141','D20'],{co:'d'});a(s.over);a.equal(s.tot[0].df.c901d,1);a.equal(s.tot[0].df.c901,1);
s=K(701,Array(10).fill(['N60','N45']).flat(),{},2);a(s.over);a.equal(s.winner,0);a(!s.ev.why);
s=K(501,Array(20).fill('N45'),{},2);a(!s.over);a.equal(s.round,11);
for(let g=0;g<40;g++){const m={id:'k'+g,mode:'defi',opt:{legs:1,df:'col',ne:10,pv:[501,701,901][g%3],co:g%2?'d':'l'},pl:[{},{}],t:[]};let q=E.run(m),i=0;while(!q.over&&i++<900){m.t.push(E.botThrow(m,q,1+g%7).t);q=E.run(m)}a(q.over)}console.log('colosse ok');
// Colosse à plusieurs : chacun va au bout
const X=(t,n=2,o={})=>K(501,t,{cx:1,...o},n),rp=(x,k)=>Array(k).fill(x).flat();
s=X(['N180','N60','N180','N60','N141','S1',M,M]);a(!s.over);a.equal(s.P[0].ko,3);a.equal(s.cur,1);a.equal(s.round,4);
s=X(['N180','N60','N180','N60','N141','N60',...rp(['N60'],3)]);a(!s.over);a.equal(s.cur,1);
s=X(['N180','N60','N180','N60','N141','N60',...rp(['N60'],5),'N21']);a(s.over);a.equal(s.winner,0);a.equal(s.P[1].ko,9);a.equal(s.tot[1].df.c501,1);a.equal(s.tot[0].df.c501,1);
s=X(['N180','N60','N180','N60','N141',...rp(['N45'],7)]);a(!s.over);s=X(['N180','N60','N180','N60','N141',...rp(['N45'],8)]);a(s.over);a.equal(s.winner,0);a(!s.P[1].ko);a.equal(s.tot[1].v,10);
s=X(rp(['N45','N41'],10));a(s.over);a.equal(s.winner,0);a(!s.ev.why);s=X(rp(['N45'],20));a(!s.over);a.equal(s.round,11);
s=X(['N60','N180','N60','N180','N60','N141'],3);a(!s.over);
s=K(501,['N180','N60','N180','N60','N141'],{},2);a(s.over); // anciennes parties : inchangé
for(let g=0;g<40;g++){const m={id:'c'+g,mode:'defi',opt:{legs:1,df:'col',ne:10,cx:1,pv:501,co:'l'},pl:[{},{},{}].slice(0,2+g%2),t:[]};let q=E.run(m),i=0;while(!q.over&&i++<900){m.t.push(E.botThrow(m,q,3+g%5).t);q=E.run(m)}a(q.over)}console.log('colosse à plusieurs ok');
// horloge en doubles, en triples
const LV=(lv,t,n=1)=>G('clock',{lv},t,n),dd=Array.from({length:20},(_,i)=>'D'+(i+1)),tt=dd.map(x=>'T'+x.slice(1));
s=LV('d',['S1','T1','D1']);a.equal(s.P[0].pos,2);a.equal(s.P[0].pts,1);s=LV('d',dd);a(!s.over);a(!LV('d',[...dd,'B25']).over);s=LV('d',[...dd,'B50']);a(s.over);a.match(s.ev.why,/bouclé/);
s=LV('t',['D1','T1']);a.equal(s.P[0].pts,1);s=LV('t',tt);a(s.over);a.match(s.ev.why,/bouclé/);
s=LV('d',['D1',...Array(73).fill(M)]);a(!s.over);s=LV('d',['D1',...Array(74).fill(M)]);a(s.over);a(!s.ev.why);a.equal(s.tot[0].v,25);
s=LV('t',[M,M,M,'T1',M,M,...Array(144).fill(M)],2);a(s.over);a.equal(s.winner,1);s=LV('t',Array(150).fill(M),2);a(!s.over);a.equal(s.round,26);
for(let g=0;g<60;g++){const m={id:'v'+g,mode:'clock',opt:{legs:1,lv:g%2?'d':'t'},pl:[{},{}],t:[]};let q=E.run(m),i=0;while(!q.over&&i++<2000){m.t.push(E.botThrow(m,q,1+g%7).t);q=E.run(m)}a(q.over)}console.log('horloge doubles et triples ok');
// précision mesurée
s=G('clock',{},['S1','M','T2']);a.equal(s.tot[0].sk.n,'101');s=LV('d',['D1','S2','D2']);a.equal(s.tot[0].sk.d,'101');s=LV('t',['T1','M']);a.equal(s.tot[0].sk.t,'10');
s=G('bmaster',{nt:8},['B25','B50','M']);a.equal(s.tot[0].sk.b,'110');s=G('shanghai',{},['S1','T1','S5','S2']);a.equal(s.tot[0].sk.n,'1101');
s=G('x01',{start:501,out:'d',in:'s'},['N60','T20','S1','M']);a.deepEqual(s.tot[0].xv,[[60,3],[61,3]]);console.log('précision ok');
// prolongations : toujours une fin
s=K(501,[...Array(18).fill('N45'),'N141','N141'],{cx:1},2);a(!s.over||s.ev.why);s=K(501,[...Array(20).fill('N45'),'N60','N45'],{cx:1},2);a(s.over);a.equal(s.winner,0);s=K(501,[...Array(20).fill('N45'),'N60','N60','N45','N60'],{cx:1},2);a.equal(s.winner,1);
for(let g=0;g<700;g++){const m={id:'z'+g,mode:g%2?'clock':'defi',opt:g%2?{legs:1,lv:g%4>1?'d':'t'}:{legs:1,df:'col',ne:10,cx:g%4?1:0,pv:501,co:'l'},pl:[{},{}],t:[]};let q=E.run(m),i=0;while(!q.over&&i++<900){m.t.push(E.botThrow(m,q,1+g%3).t);q=E.run(m)}a(q.over,'sans fin '+g)}console.log('prolongations ok');
// Colosse en solo : arret quand c'est impossible (opt.cut)
{const Z=(pv,t,o={},n=1)=>K(pv,t,{cut:1,...o},n),N=(k,v)=>Array(k).fill('N'+v);
s=Z(501,N(9,20));a(s.over);a(!s.ev.why);a.equal(s.tot[0].v,9);a.equal(s.cutR,1);           // 321 avec une volee
s=Z(501,[...N(8,20),'N161']);a(!s.over);a.equal(s.P[0].left,180);                          // 180 : encore possible
s=Z(501,[...N(8,20),'N160']);a(s.over);a.equal(s.cutR,1);
s=Z(901,[...N(8,91),'N3'],{co:'d'});a(!s.over);a.equal(s.P[0].left,170);s=Z(901,[...N(8,91),'N4'],{co:'d'});a(s.over);a.equal(s.P[0].left,169);s=Z(901,[...N(8,91),'N2'],{co:'d'});a(s.over);
s=Z(901,N(8,60));a(s.over);a.equal(s.cutR,2);s=Z(901,N(7,60));a(!s.over);                  // 421 en 2 tours : impossible
a(!K(501,N(9,20)).over);a(!Z(501,N(18,20),{cx:1},2).over);a(Z(501,[...N(9,50),'N51']).ev.why);console.log('arret Colosse ok')}
