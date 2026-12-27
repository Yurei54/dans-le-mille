const fs=require('fs'),a=require('assert');const src=fs.readFileSync(__dirname+'/jeu.html','utf8').split('/*ENGINE*/')[1].split('/*END*/')[0];
const E=new Function(src+';return{run,botThrow}')();
const G=(n,o,t)=>E.run({id:'x',mode:'bmaster',opt:{nt:8,legs:1,...o},pl:Array(n).fill({}),t});
const MM=['M','M','M'],rep=(x,n)=>Array(n).fill(x).flat();

let s=G(2,{},['B25','B25','B50',...MM,...rep(MM,14)]);a(s.over);a.equal(s.P[0].pts,4);a.equal(s.P[0].nb,2);a.equal(s.P[0].nd,1);
// 7 bulls + 3 doubles = 13
let t=[];const q=[...rep(['B25'],7),...rep(['B50'],3),...rep(['M'],14)];for(let i=0;i<8;i++)t.push(...q.slice(i*3,i*3+3),...MM);s=G(2,{},t);a.equal(s.P[0].pts,13);a.equal(s.winner,0);
// egalite 2 bulls contre 1 double -> mort subite, double = 2
t=['B25','B25','M','B50','M','M',...rep(MM,14)];s=G(2,{},t);a(s.sud&&!s.over);s=G(2,{},[...t,'B25','M','M','B50','M','M']);a.equal(s.winner,1);a.match(s.ev.why,/subite/);
s=G(2,{},[...t,...MM,...MM]);a(!s.over);
t=[...MM,'B25','M','M','B25','M','M',...rep(MM,21)];s=G(3,{},t);a(s.sud&&s.P[0].out);a.equal(s.cur,1);s=G(3,{},[...t,...MM,'B50','M','M']);a.equal(s.winner,2);
s=G(1,{nt:10},rep(MM,10));a(s.over);s=G(2,{legs:2},['B25','M','M',...rep(MM,15)]);a(!s.over);a.equal(s.legs[0],1);
let mx=0;for(let lv=1;lv<=7;lv++){let p=0;for(let g=0;g<200;g++){const m={id:'g'+g+lv,mode:'bmaster',opt:{nt:g%2?8:10,legs:1,td:g%3?'d':'m'},pl:[{},{}],t:[]};let s=E.run(m),i=0;while(!s.over&&i++<900){m.t.push(E.botThrow(m,s,lv).t);s=E.run(m)}a(s.over);p+=s.P[0].pts;mx=Math.max(mx,m.t.length)}console.log('bot',lv,'points par partie',(p/200).toFixed(1))}
console.log('bull master ok, max flèches',mx);
