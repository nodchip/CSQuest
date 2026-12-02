import {edges,expression,names,routes} from './workshop-copper-route.js';
import {closed,search,signed} from './workshop-stamped-routes.js';
import {playEvents} from './workshop-measurements.js';

const routeText=path=>path.map(place=>names[place]).join(' → ');
const weightText=route=>route.weights.join(' + ')+' = '+route.cost;
const tally={
  prompt:'橋を経由する道では、最初の区間で銅貨2枚、次の区間で3枚払います。案内札に足し算を写す場合と、合計を書く場合を試します。橋を点検した記録も、新しい行として加えてね。',
  controls:{copy:'案内札に足し算を写す',sum:'計算した合計を案内札に書く',mark:'橋の点検を帳面に書く'},
  start:()=>({action:null,entry:null,marked:false}),
  send(s,action){
    const {left,operator,right}=expression;
    const entry=action==='copy'?[left,operator,right].join(' '):action==='sum'?left+right:s.entry;
    const marked=s.marked||action==='mark';
    const note=action==='mark'?'橋の点検を帳面に一件加えた。':'案内札を書き直した。';
    return {action,entry,marked,note};
  },
  read:s=>[['案内札に書かれた内容',s.entry??'まだ書いていない'],['橋の点検の記録',s.marked?'あり':'なし']],
  checks:{'足し算の形を写して確かめる':s=>s.action==='copy','計算した値を書いて確かめる':s=>s.action==='sum',
    '橋の点検を帳面に加える':s=>s.marked},
};

function selectRoad(from,to){return edges.find(([start,next])=>start===from&&next===to);}
const passMark={
  prompt:'水車から門まで進みます。最初に橋か森を選び、そこで受け取った場所の札を次の係に渡すと何が変わるか比べよう。',
  controls:{bridge:'水車から橋へ進む',forest:'水車から森へ進む',carry:'今いる場所の札を次の係に渡す'},
  start:()=>({middle:null,legs:[],note:null}),
  send(s,action){
    if(action!=='carry')return {middle:action,legs:[selectRoad('mill',action)],note:names[action]+'まで進んだ。'};
    if(!s.middle)return {...s,note:'先に水車から一歩進もう。'};
    return {...s,legs:[s.legs[0],selectRoad(s.middle,'gate')],note:'次の係が'+names[s.middle]+'を出発点にして門までの道を探した。'};
  },
  read:s=>s.legs.map(([from,to,weight],i)=>[i===0?'最初の区間':'次の区間',routeText([from,to])+'（銅貨'+weight+'枚）']),
  checks:{'橋の札を渡し、橋から門へ進む':s=>s.middle==='bridge'&&s.legs.length===2,
    '森の札を渡し、森から門へ進む':s=>s.middle==='forest'&&s.legs.length===2},
};

const findRoutes=()=>routes('mill','gate');
const allRoutes={
  prompt:'一つの道を見つけたら、分かれ道に戻って残りの道を探します。道ごとに区間の通行料を足し、別々に記録してね。',
  controls:{next:'分かれ道から次の道を探す',reset:'水車から調べ直す'},
  start:()=>({found:[],ended:false}),
  send(s,a){
    if(a==='reset')return {...allRoutes.start(),note:'水車から調べ直す。'};
    const candidate=findRoutes();
    for(let i=0;i<s.found.length;i++)candidate.next();
    const next=candidate.next();
    return next.done?{...s,ended:true,note:'ほかに道は見つからなかった。'}:
      {...s,found:[...s.found,next.value],note:'新しい道を見つけ、区間ごとの通行料を足した。'};
  },
  read:s=>[...s.found.map(r=>[routeText(r.path),weightText(r)]),['残りの道',s.ended?'すべて調べた':'まだ調べている']],
  checks:{'橋を通る道を調べる':s=>s.found.some(r=>r.path.includes('bridge')),
    '森を通る道を調べる':s=>s.found.some(r=>r.path.includes('forest')),'道が残っていないか確認する':s=>s.ended},
};

const limits={
  prompt:'銅貨4枚ちょうどで通れる道はあるかな。銅貨5枚や6枚の通行料と照らし合わせて、どの道に当てはまるか調べよう。',
  controls:{four:'通行料が銅貨4枚の道を調べる',five:'通行料が銅貨5枚の道を調べる',six:'通行料が銅貨6枚の道を調べる'},
  start:()=>({weight:null,matches:[]}),
  send(s,action){
    const weight={four:4,five:5,six:6}[action];
    const matches=[...findRoutes()].filter(r=>r.cost===weight);
    return {weight,matches,note:'見つけた道の合計と、頼まれた合計を照らし合わせた。'};
  },
  read:s=>s.weight===null?[]:[['頼まれた合計',s.weight],['通行料が一致する道',s.matches.map(r=>routeText(r.path)).join('、')||'なし']],
  checks:{'合計4の道を探す':s=>s.weight===4,'合計5の道を探す':s=>s.weight===5,'合計6の道を探す':s=>s.weight===6},
};

const allStamps={
  prompt:'出発地点から印のある道を探します。一つずつ道を調べ、印が見つからなくても分かれ道に戻って次を見てね。',
  controls:{next:'分かれ道から次の道を確かめる'},
  start:()=>({seen:[],found:[]}),
  send(s){
    const rows=search('none').rows;
    const row=rows[s.seen.length];
    if(!row)return {...s,note:'これですべての道を調べた。'};
    const [road,stamp]=row;
    return {seen:[...s.seen,row],found:signed.has(road)?[...s.found,road]:s.found,note:road+'の道には'+stamp+'。'};
  },
  read:s=>[...s.seen.map(([road,stamp])=>[road,stamp]),['印の見つかった道',s.found.join('、')||'なし']],
  checks:{'最初の道に印がないことを確かめる':s=>s.seen[0]?.[0]==='橋','次の道で印を見つける':s=>s.found.includes('森'),
    'さらに残りの道でも印を探す':s=>s.found.includes('門')},
};

const cards={pick:'道を選ぶ',look:'印を確かめる',stop:'探索を終える'};
const assemble={
  prompt:'今度は、印がある道を一つ見つければ十分です。三枚の作業札を並べて動かし、探索を終える札を置く場所で何が変わるか試そう。',
  controls:{pick:'「道を選ぶ」を置く',look:'「印を確かめる」を置く',stop:'「探索を終える」を置く',
    reset:'作業札をすべて外す',test:'並べた札の順で確かめる'},
  start:()=>({cards:[],mode:null,result:null}),
  send(s,a){
    if(a==='reset')return {...assemble.start(),note:'作業札を外した。'};
    if(a!=='test')return {...s,cards:s.cards.includes(a)?s.cards:[...s.cards,a],mode:null,result:null,note:'作業札を並べた。'};
    if(s.cards.length!==3||s.cards[0]!=='pick')return {...s,mode:null,result:null,note:'道を選ぶ札を先頭にして、三枚を並べよう。'};
    const mode=s.cards[1]==='look'?'late':'early';
    return {...s,mode,result:search(mode),note:'作業札の順に印を探した。'};
  },
  read:s=>[['札の順番',s.cards.map(card=>cards[card]).join(' → ')||'まだ並べていない'],
    ...(s.result?[['調べた道',s.result.rows.map(([road])=>road).join(' → ')],['見つかった道',s.result.answers.join('、')||'なし']]:[])],
  checks:{'調べる前に打ち切る場合を試す':s=>s.mode==='early'&&s.result.answers.length===0,
    '最初に印を見つけたところで終わる':s=>s.mode==='late'&&s.result.answers.includes('森')},
};

const policies={
  none:'最後の道まで探す',late:'印が見つかったら終える',early:'最初の道を選んだら後戻りしない',
};
const compare={
  prompt:'道をいくつ案内できるか、探索を終える決まりを替えて比べよう。道と印の記録は同じです。',
  controls:policies,start:()=>({policy:null,result:null}),
  send:(s,policy)=>({policy,result:search(policy),note:'同じ道を、選んだ決まりで調べた。'}),
  read:s=>s.result?[['調べた道',s.result.rows.map(([road])=>road).join(' → ')],['見つかった道',s.result.answers.join('、')||'なし']]:[],
  checks:Object.fromEntries(Object.entries(policies).map(([policy,label])=>[label,s=>s.policy===policy])),
};

const roadEvidence={
  prompt:'丘は印も閉鎖の知らせも届いていません。橋には閉鎖の知らせが届いています。帳面の印だけを調べる場合と、現地の状況を案内する場合を比べてね。',
  controls:{hill:'丘を調べる',bridge:'橋を調べる',ledger:'帳面に印があるか確かめる',field:'現地について分かることを確かめる'},
  start:()=>({road:'丘',way:null}),
  send(s,a){
    if(a==='hill'||a==='bridge')return {road:a==='hill'?'丘':'橋',way:null,note:'調べる道を替えた。'};
    return {...s,way:a,note:'いま届いている記録を調べた。'};
  },
  read:s=>[['道',s.road],['確かめたこと',s.way==='ledger'?(signed.has(s.road)?'帳面に印がある':'帳面に印がない'):
    s.way==='field'?(closed.has(s.road)?'閉鎖の知らせがある':'現地で通れるかは分からない'):'まだ調べていない']],
  checks:{'丘の印を帳面で探す':s=>s.road==='丘'&&s.way==='ledger','丘の現地の状況を調べる':s=>s.road==='丘'&&s.way==='field',
    '橋の閉鎖の知らせを確かめる':s=>s.road==='橋'&&s.way==='field'},
};

export const workshopRouteSearch={
  'workshop-copper-route':playEvents([tally,passMark,allRoutes,limits]),
  'workshop-stamped-routes':playEvents([allStamps,assemble,compare,roadEvidence]),
};
