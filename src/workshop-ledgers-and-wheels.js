import {workloads,energy} from './workshop-energy-balance.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const frameStart=()=>({mode:'ordinary',remaining:2,waiting:[],sum:0,done:false});
function stepFrame(s){
  if(s.done)return s;
  if(s.remaining>0){
    const {remaining,mode}=s;
    return {...s,remaining:remaining-1,
      waiting:mode==='ordinary'?[...s.waiting,remaining]:s.waiting,
      sum:mode==='tail'?s.sum+remaining:s.sum,done:mode==='tail'&&remaining===1};
  }
  return {...s,waiting:s.waiting.slice(0,-1),sum:s.sum+s.waiting.at(-1),done:s.waiting.length===1};
}
function total(method,input){
  if(method==='loop'){
    let sum=0;
    for(let n=input;n>0;n--)sum+=n;
    return [sum,1];
  }
  let frame={...frameStart(),mode:method,remaining:input,done:input===0},peak=1;
  while(!frame.done){
    frame=stepFrame(frame);
    peak=Math.max(peak,frame.waiting.length+1);
  }
  return [frame.sum,peak];
}
const comparison=changingConditions([
  measurement('1から4までを足します。一人で足す、戻ってから足す、足してから次に任せる、の三つを動かし、合計と一度に使う机の数を比べよう。',
    [['method','やり方',{loop:'一つの机で足し続ける',ordinary:'答えが戻ってから足す',tail:'足してから次の机に任せる'}]],
    ({method})=>{
      const [sum,peak]=total(method,4);
      return [['合計',sum],['机を使った最大数',peak]];
    },[{method:'loop'},{method:'ordinary'},{method:'tail'}]),
]);
const trace={
  prompt:'1と2の合計を二通りの引き継ぎで求めます。一手ずつ進め、前の机が待つのはどちらか確かめてから、どちらも合計まで出そう。',
  controls:{ordinary:'戻ってから足す仕事を始める',tail:'足してから次へ任せる仕事を始める',advance:'仕事を一手進める'},
  start:frameStart,
  send(s,a){
    if(a!=='advance')return {...frameStart(),mode:a,note:'最初の机で仕事を始めた。'};
    const next=stepFrame(s);
    return {...next,note:s.done?'仕事はすでに終わっている。':next.done?'合計が出て、すべての机が空いた。':
      s.mode==='tail'?'足してから次の机へ渡した。':s.remaining>0?'続きを頼み、この机で答えを待つ。':'戻ってきた答えに足した。'};
  },
  read:s=>[['次に足す数',s.remaining||'なし'],['答えを待つ机',s.waiting.join('、')||'なし'],
    [s.done?'仕上がった合計':'途中の合計',s.sum]],
  checks:{
    '戻ってから足すと、前の机は答えを待つ':s=>s.mode==='ordinary'&&s.waiting.length===1&&!s.done,
    '戻って答えを足し、すべての机を空ける':s=>s.mode==='ordinary'&&s.done&&s.sum===3,
    '先に足すと、前の机は答えを待たない':s=>s.mode==='tail'&&s.remaining===1,
    '最後の机でも足し、同じ合計を出す':s=>s.mode==='tail'&&s.done&&s.sum===3,
  },
};
const argumentsTrial={
  prompt:'机に「5」と書いた札があります。隣の人に札を渡すと、その人は書いてある数に2を足し、同じ札に答えを書きます。写しを渡す場合と元の札を渡す場合で、元の札に書かれた数を比べてください。',
  controls:{copy:'写しを渡す',original:'元の札を渡す',work:'隣の人に、数を足してもらう'},
  start:()=>({mode:null,original:5,answer:null}),
  send(s,a){
    if(a!=='work')return {mode:a,original:5,answer:null,note:a==='copy'?'「5」と書いた写しを渡しました。':'「5」と書いた元の札を渡しました。'};
    if(!s.mode||s.answer!==null)return {...s,note:s.mode?'この札にはもう答えを書きました。別の渡し方を試せます。':'先に札を渡してください。'};
    const answer=s.original+2;
    return {...s,answer,original:s.mode==='original'?answer:s.original,note:'隣の人が5に2を足して、受け取った札の数を「7」に書き直しました。'};
  },
  read:s=>[['渡し方',s.mode==='copy'?'写し':s.mode==='original'?'元の札':'まだ渡していない'],
    ['元の札に書かれた数',s.original],['隣の人が出した答え',s.answer??'まだ出ていない']],
  checks:{
    '写しに足しても元の札は5のまま':s=>s.mode==='copy'&&s.answer===7&&s.original===5,
    '元の札に足すと元の数も7に変わる':s=>s.mode==='original'&&s.answer===7&&s.original===7,
  },
};
const continuation={
  prompt:'手前の机は、隣に5を渡して2を足してもらいます。隣から答えが返ったら、手前の机でさらに4を足そう。',
  controls:{send:'隣の机に5を渡す',work:'隣の机で2を足す',return:'答えを手前の机に返す'},
  start:()=>({input:null,answer:null,total:null}),
  send(s,a){
    if(a==='send')return {input:5,answer:null,total:null,note:'札を渡し、手前の机に続きの仕事を残した。'};
    if(a==='work'&&s.input!==null&&s.total===null)return {...s,answer:s.input+2,note:'隣の机で2を足した。'};
    if(a==='return'&&s.answer!==null&&s.total===null)return {...s,total:s.answer+4,note:'手前の机で続きを済ませた。'};
    return {...s,note:'手前の机から札を渡し、隣の仕事を終えてから返そう。'};
  },
  read:s=>[['渡した数',s.input??'まだ渡していない'],
    ['空くまで残す仕事',s.input!==null&&s.total===null?'返った答えに4を足す':'なし'],
    ['返す答え',s.answer??'まだ出ていない'],['仕上がった合計',s.total??'まだ出ていない']],
  checks:{
    '5を渡し、続きの仕事を残す':s=>s.input===5&&s.answer===null,
    '隣の机で2を足す':s=>s.answer===7&&s.total===null,
    '返った答えに4を足す':s=>s.total===11,
  },
};
const frames=playEvents([trace,argumentsTrial,continuation]);
const framesFor=stage=>stage===0?comparison:frames;
const at=stage=>Math.max(0,stage-1);
const calls={
  prompts:[...comparison.prompts,...frames.prompts],
  controls:stage=>framesFor(stage).controls(at(stage)),
  start:stage=>framesFor(stage).start(at(stage)),
  apply:(s,a,stage)=>framesFor(stage).apply(s,a,at(stage)),
  view:(s,stage)=>framesFor(stage).view(s,at(stage)),
  complete:(stage,s)=>framesFor(stage).complete(at(stage),s),
  pending:(stage,s)=>framesFor(stage).pending(at(stage),s),
};

const wheelField=['wheel','車',{steady:'ゆっくり回る車',quick:'速く回る車',strong:'水を強く受ける車'}];
const wheels=Object.fromEntries(Object.keys(wheelField[2]).map((key,i)=>[key,workloads[i]]));
function grind(wheel,full=true){
  const batch=full?2:1;
  const entry=wheels[wheel];
  const seconds=entry.seconds*batch/2;
  return {batch,seconds,rate:entry.watts,water:energy({...entry,seconds})};
}
const shelf=Array.from({length:1000},(_,id)=>[id,id*3]);
function findBags(count,method){
  const ids=Array.from({length:count},(_,i)=>900+i);
  if(method==='book'){
    const index=new Map(shelf);
    return {found:ids.map(id=>index.get(id)),setup:index.size,lookups:ids.length};
  }
  let comparisons=0;
  const found=ids.map(id=>shelf.find(([key])=>{
    comparisons++;
    return key===id;
  })[1]);
  return {found,comparisons};
}
const water=changingConditions([
  measurement('どの車にも麦を二袋ずつ入れます。車を選んで粉をひき、一拍に使う水と、ひき終えるまでに使った水を比べよう。',
    [wheelField],({wheel})=>{
      const {batch,rate,seconds,water}=grind(wheel);
      return [['ひけた袋',batch+'袋'],['一拍に使う水',rate],['ひくのにかかった時間',seconds+'拍'],['使った水',water]];
    },[{wheel:'steady'},{wheel:'quick'},{wheel:'strong'}]),
  measurement('川に戻る濁りは、使う水の量と取り入れ口で変わります。速い車につなぐ口を替え、ゆっくり回る車とも比べよう。',
    [wheelField,['intake','取り入れ口',{clear:'濁りの少ない上流',muddy:'泥が多い支流'}]],({wheel,intake})=>{
      const {water}=grind(wheel);
      const ratio=intake==='clear'?1:3;
      return [['使った水',water],['濁りの目盛り',ratio],['川に戻る濁り',water*ratio/100]];
    },[{wheel:'steady',intake:'clear'},{wheel:'quick',intake:'muddy'},{wheel:'quick',intake:'clear'}]),
  measurement('棚から指定された粉袋を探します。毎回端から探すか、袋の場所を控えた帳面を使うかを選び、一袋と五十袋で手間を比べよう。',
    [['method','探し方',{scan:'棚の端から探す',book:'帳面を作って探す'}],['count','頼まれた数',{one:'一袋',many:'五十袋'}]],
    ({method,count})=>{
      const n=count==='one'?1:50;
      const {found,comparisons,setup,lookups}=findBags(n,method);
      const correct=found.every((id,i)=>id===(900+i)*3);
      return [['頼まれた袋',correct?found.length+'袋そろった':'違う袋が混じった'],
        ...(method==='scan'?[['袋を見比べた回数',comparisons]]:[['帳面に書いた件数',setup],['帳面で探した回数',lookups]])];
    },[{method:'scan',count:'one'},{method:'book',count:'one'},{method:'scan',count:'many'},{method:'book',count:'many'}]),
  measurement('車を使うときの記録をまとめます。麦を一袋だけ入れた結果と、依頼どおり二袋ともひいた結果を比べます。車を作るときの記録も別に確かめよう。',
    [['scope','見る記録',{run:'粉をひくとき',build:'車を作るとき'}],['batch','用意する麦',{half:'一袋だけ',full:'依頼どおり二袋'}]],
    ({scope,batch})=>{
      if(scope==='build')return [['道具を作るときの記録','別の調べが必要']];
      const outcome=grind('quick',batch==='full');
      return [['ひけた袋',outcome.batch+'袋'],['かかった時間',outcome.seconds+'拍'],['使った水',outcome.water],
        ['同じ仕事として比べられる',outcome.batch===2?'はい':'いいえ']];
    },[{scope:'run',batch:'half'},{scope:'run',batch:'full'},{scope:'build'}]),
]);

export const workshopLedgersAndWheels={
  'workshop-reused-call-frames':calls,
  'workshop-energy-balance':water,
};
