import {playEvents} from './workshop-measurements.js';

const fmt=new Intl.NumberFormat('ja-JP');
const counts=values=>values.reduce((acc,value)=>acc+value,0);
const number=n=>fmt.format(n);
function addTowerCount(state,value){
  return {...state,total:state.total+value,writes:state.writes+1};
}
function publishNext(state){
  if(state.next>=state.local.length)return {...state,note:'まだ届けていない小計はない。'};
  const index=state.next;
  return {...addTowerCount(state,state.local[index]),next:index+1,seen:false,note:(index===0?'西':'東')+'の小計を帳面に載せた。'};
}
const emptyCounts={total:0,writes:0,next:0,local:[],note:''};
const bulk={
  prompt:'二つの塔に5,000件ずつ知らせが来ます。知らせのたびに広場の帳面を開く場合と、塔ごとの小計を一枚ずつ載せる場合を試しましょう。',
  controls:{each:'知らせのたびに広場の帳面へ書く',local:'塔ごとの帳面で数える',
    record:'東西の知らせを数える',publish:'次の塔の小計を広場の帳面へ写す'},
  start:()=>({...emptyCounts,mode:null,heard:false}),
  send(state,action){
    if(action==='local'||action==='each')return {...bulk.start(),mode:action,note:'最初から数え直す。'};
    if(action==='publish')return publishNext(state);
    if(!state.mode||state.heard)return {...state,note:state.mode?'二つの塔の知らせは数え終えている。':'数え方を決めよう。'};
    const received=[5000,5000];
    const total=counts(received);
    return state.mode==='each'?{...state,total,writes:total,heard:true,note:'知らせを一件ずつ帳面に加えた。'}:
      {...state,local:received,heard:true,note:'それぞれの塔で数えた。広場の帳面にはまだ載せていない。'};
  },
  read:({total,writes,note})=>[['広場の合計',number(total)+'件'],['広場の帳面','帳面に'+number(writes)+'回書いた'],['今回の結果',note]],
  checks:{
    '知らせのたびに書いた合計と書いた回数を確かめる':s=>s.mode==='each'&&s.heard&&s.total===10000,
    '小計を二枚写した合計と書いた回数を確かめる':s=>s.mode==='local'&&s.total===10000&&s.writes===2,
  },
};
const reading={
  prompt:'今日は西と東で知らせの件数が違います。知らせが来たら、小計を届ける前、西から届けた後、両方が届いた後に、塔と広場の帳面を見比べましょう。',
  controls:{notice:'東西の塔に知らせが届く',publish:'次の塔の小計を広場へ届ける',
    inspect:'広場と二つの塔の帳面を見比べる',reset:'最初から試す'},
  start:()=>({...emptyCounts,seen:false}),
  send(state,action){
    if(action==='reset')return reading.start();
    if(action==='notice')return state.local.length?{...state,note:'二つの塔は知らせを数え終えている。'}:
      {...state,local:[1200,900],seen:false,note:'塔ごとに届いた知らせを数えた。'};
    if(action==='publish')return publishNext(state);
    return {...state,seen:state.local.length===2,note:'広場は'+number(state.total)+'件、塔では合わせて'+number(counts(state.local))+'件。'};
  },
  read:({total,local,note})=>[['西の塔',number(local[0]??0)+'件'],['東の塔',number(local[1]??0)+'件'],
    ['広場の帳面',number(total)+'件'],['今回の結果',note]],
  checks:{
    'どちらの小計も届く前に帳面を見比べる':s=>s.seen&&s.next===0,
    '西の小計だけ届いたところで帳面を見比べる':s=>s.seen&&s.next===1,
    '両方の小計が届いたところで帳面を見比べる':s=>s.seen&&s.next===2,
  },
};
const deliveries=[{mark:'西の松印',count:5000},{mark:'西の松印',count:5000},{mark:'東の鳥印',count:5000}];
const retries={
  prompt:'西の小計札を伝令が二度届け、東からも札が届きます。届くたびに足す場合と、印を記録して同じ札を一度だけ足す場合を試しましょう。',
  controls:{every:'届いた札を全部足す',unique:'同じ印の札は一度だけ足す',deliver:'次の札が広場に届く'},
  start:()=>({...emptyCounts,mode:null,marks:[]}),
  send(state,action){
    if(action!=='deliver')return {...retries.start(),mode:action,note:'最初の配達から試し直す。'};
    const card=deliveries[state.next];
    if(!state.mode||!card)return {...state,note:state.mode?'三枚とも届いた。':'先に帳面への載せ方を決めよう。'};
    const duplicate=state.marks.includes(card.mark);
    const skip=state.mode==='unique'&&duplicate;
    const next=skip?state:addTowerCount(state,card.count);
    return {...next,next:state.next+1,marks:duplicate?state.marks:[...state.marks,card.mark],
      note:skip?card.mark+'は前に足した。今回はそのまま。':card.mark+'の小計を足した。'};
  },
  read:({next,total,note})=>[['届いた札',next+'枚'],['広場の帳面','広場の合計は'+number(total)+'件'],['今回の結果',note]],
  checks:{'届くたびに足した場合の合計を確かめる':s=>s.next===3&&s.mode==='every'&&s.total===15000,
    '同じ印を一度だけ足した合計を確かめる':s=>s.next===3&&s.mode==='unique'&&s.total===10000},
};

const bundles=[[-2,1,4,7,8],[1,4,7],[8,9,2]];
const loadValue=(value,factor=2)=>Number.isInteger(value)&&value>=4?value*factor:0;
const totalFor=cards=>counts(cards.map(value=>loadValue(value)));
const firstBundle=bundles[0];
const sequential={
  prompt:'札を一枚ずつ見ます。四以上の数だけを、そのまま足した場合と二倍して足した場合を比べましょう。',
  controls:{raw:'四以上の数をそのまま足す',double:'四以上の数を二倍して足す',next:'次の札を見る'},
  start:()=>({factor:null,pos:0,out:[],note:''}),
  send(state,action){
    if(action!=='next')return {...sequential.start(),factor:action==='raw'?1:2,note:'束の最初から調べる。'};
    const {factor,pos}=state;
    if(!factor||pos>=firstBundle.length)return {...state,note:factor?'すべての札を見終えた。':'足し方を決めよう。'};
    const value=firstBundle[pos];
    const add=loadValue(value,factor);
    return {...state,pos:pos+1,out:[...state.out,add],
      note:add?value+'の札から'+add+'を足した。':value+'の札は四より小さいので足さなかった。'};
  },
  read:({pos,out,note})=>[['札の束',firstBundle.join('、')],['調べた札',pos+'枚'],['帳面','合計は'+counts(out)],['今回の結果',note]],
  checks:{'そのまま足して束の合計を出す':s=>s.factor===1&&s.pos===firstBundle.length,
    '二倍して束の合計を出す':s=>s.factor===2&&s.pos===firstBundle.length},
};
const slots=[...bundles[1],null];
const lanes={
  prompt:'四つの枠に札を並べると、一つ空きました。空いた枠でも直前の札をもう一度数える場合と、札がある枠だけを見る場合を調べましょう。',
  controls:{repeat:'空いた枠では直前の札を読み直す',empty:'空いた枠は空けておく',scan:'四つの枠の札を一度に調べる'},
  start:()=>({mode:null,out:[],note:''}),
  send(state,action){
    if(action!=='scan')return {mode:action,out:[],note:'空いた枠の扱いを決めた。'};
    if(!state.mode)return {...state,note:'空いた枠をどう扱うか決めよう。'};
    const out=slots.map((value,i)=>loadValue(value??(state.mode==='repeat'?slots[i-1]:null)));
    return {...state,out,note:state.mode==='repeat'?'空いた枠でも一つ前の数を足してしまった。':'四未満の札と空いた枠の分は足していない。'};
  },
  read:({out,note})=>slots.map((value,i)=>[(i+1)+'番の枠',String(value??'空き')+(out.length?' → '+out[i]:'')])
    .concat([['帳面',out.length?'この台の小計は'+counts(out):'まだ調べていない'],['今回の結果',note]]),
  checks:{'空いた枠で札を読み直した小計を記録する':s=>s.mode==='repeat'&&s.out.length===slots.length,
    '空いた枠を足さずに小計を記録する':s=>s.mode==='empty'&&s.out.length===slots.length},
};
const merge={
  prompt:'三つの台がそれぞれの束から四以上の数を二倍し、小計を出します。札を一枚ずつ受け取り、三つの小計を足した合計と一人で調べた合計を比べましょう。',
  controls:{many:'三つの台でそれぞれの束を調べる',place:'次の台の小計を帳面に載せる',single:'全ての束を一人で調べる'},
  start:()=>({parts:[],posted:[],single:null,note:''}),
  send(state,action){
    if(action==='many')return {...state,posted:[],parts:bundles.map(totalFor),note:'三つの台が小計を出した。'};
    if(action==='single')return {...state,single:totalFor(bundles.flat()),note:'同じ札を一人ですべて調べた。'};
    const part=state.parts[state.posted.length];
    if(part===undefined)return {...state,note:state.parts.length?'三つとも載せた。':'先に三つの台に調べてもらおう。'};
    return {...state,posted:[...state.posted,part],note:'次の台の小計を帳面に加えた。'};
  },
  read:({parts,posted,single,note})=>[['台の小計',parts.length?parts.join('、'):'まだない'],['帳面','帳面には'+counts(posted)],
    ['一人の帳面',single===null?'まだ調べていない':'一人で数えた合計は'+single],['今回の結果',note]],
  checks:{'一つだけ取り込んだ時の合計を確かめる':s=>s.posted.length===1,
    '三つを取り込んだ時の合計を確かめる':s=>s.posted.length===3,
    '三つの小計の合計と一人で数えた合計を照合する':s=>s.posted.length===3&&s.single===counts(s.posted)},
};

export const workshopTowerAndTagExperiments={
  'workshop-count-many-signals-with-fewer-shared-updates':playEvents([bulk,reading,retries]),
  'workshop-let-many-calculators-filter-and-sum-the-tags':playEvents([sequential,lanes,merge]),
};
