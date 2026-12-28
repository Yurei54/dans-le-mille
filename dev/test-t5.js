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
