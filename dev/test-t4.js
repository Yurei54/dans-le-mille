const fs=require('fs'),a=require('assert');const src=fs.readFileSync(__dirname+'/jeu.html','utf8').split('/*ENGINE*/')[1].split('/*END*/')[0];
const E=new Function(src+';return{run,botThrow}')();const G=(t,n=1,o={hv:2})=>E.run({id:'x',mode:'halve',opt:{legs:1,...o},pl:Array(n).fill({}),t});const M='M';
a.equal(G(['D12',M,M]).P[0].pts,64);a.equal(G(['S12','T12','D13']).P[0].pts,88);a.equal(G([M,M,'S13']).P[0].pts,20);
const pre=['S12',M,M,'S13',M,M,'S14',M,M];a.equal(G(pre).P[0].pts,79);a.equal(G([...pre,'D3','D20','S5']).P[0].pts,125);a.equal(G([...pre,'B50',M,M]).P[0].pts,129);a.equal(G([...pre,'S3','T20',M]).P[0].pts,39);
const all=[...pre,'D1',M,M,'S15',M,M,'S16',M,M,'S17',M,M,'T1',M,M,'S18',M,M,'S19',M,M,'S20',M,M,'B25',M,M];let s=G(all);a(!s.over);a.equal(s.round,13);const p=s.P[0].pts;s=G([...all,'B50',M,M]);a(s.over);a.equal(s.P[0].pts,p+50);s=G([...all,'B25',M,M]);a.equal(s.P[0].pts,Math.floor(p/2));
s=G(Array(27).fill(M),1,{});a(s.over);
let mx=0,f=[];for(let lv=1;lv<8;lv++){let q=0;for(let g=0;g<150;g++){const m={id:'h'+g,mode:'halve',opt:{hv:2,legs:1},pl:[{},{}],t:[]};let s=E.run(m),i=0;while(!s.over&&i++<900){m.t.push(E.botThrow(m,s,lv).t);s=E.run(m)}a(s.over);q+=s.P[0].pts}f.push(Math.round(q/150))}console.log('moitie ok, bots',f.join(' '));

a.equal(G(['D12',M,M],1,{hv:3}).P[0].pts,24);a.equal(G([M,M,M,'S13',M,M],1,{hv:3}).P[0].pts,13);a.equal(G(['T12',M,M,M,M,M],1,{hv:3}).P[0].pts,18);console.log('depart 0 ok');