import {playEvents} from './workshop-measurements.js';

const tags=[3,1,4,2,6,5,8,7];
function operate(values,style){
  const half=Math.ceil(values.length/2);
  const order=style==='near'?[...values.keys()]:
    Array.from({length:half},(_,i)=>[i,i+half]).flat().filter(i=>i<values.length);
  const output=[];
  let shelf=null,opens=0;
  for(const index of order){
    const nextShelf=Number(index>=half);
    if(nextShelf!==shelf)opens++;
    shelf=nextShelf;
    output[index]=values[index]*2;
  }
  const time=order.length+2*opens;
  return {output,opens,time,oil:2*time};
}
const sameTags={
  prompt:'棚順の台に八枚を渡します。もう一つの台に半分しか渡さない場合と、同じ八枚を渡した場合で、答えがそろうか確かめよう。',
  controls:{short:'棚を行き来する台に四枚だけ渡す',equal:'両方に同じ八枚を渡す',compare:'両方の答えを札ごとに照合する'},
  start:()=>({count:null,result:null}),
  send(s,a){
    if(a!=='compare')return {count:a==='short'?4:8,result:null,note:'台に渡す札を決めた。'};
    if(s.count===null)return {...s,note:'まず札を渡そう。'};
    const near=operate(tags,'near'),switching=operate(tags.slice(0,s.count),'switch');
    const equal=near.output.length===switching.output.length&&near.output.every((value,i)=>value===switching.output[i]);
    return {...s,result:{near:near.output,switching:switching.output,equal},note:'二つの台の答えを札ごとに照合した。'};
  },
  read:s=>[['棚順の台の答え',s.result?.near.join('、')??'未確認'],['棚を行き来する台の答え',s.result?.switching.join('、')??'未確認'],
    ['照合',!s.result?'未確認':s.result.equal?'八枚とも同じ答え':'調べた枚数が違う']],
  checks:{'枚数がそろわない場合の照合を記す':s=>s.count===4&&s.result?.equal===false,
    '両方で同じ八枚を調べ、答えの一致を記す':s=>s.count===8&&s.result?.equal===true},
};
const movement={
  prompt:'八枚をそろえ、棚を開くたびに2刻、札を一枚読むたびに1刻とします。台の灯りは1刻に油2目盛りを使います。二つの台の時間と油を比べよう。',
  controls:{near:'棚の順に読む台を選ぶ',switch:'二つの棚を行き来する台を選ぶ',measure:'八枚を読ませて測る'},
  start:()=>({style:'near',result:null}),
  send(s,a){
    if(a!=='measure')return {style:a,result:null,note:'台を選んだ。'};
    return {...s,result:operate(tags,s.style),note:'札を一枚ずつ読み、棚を開いた回数を数えた。'};
  },
  read:s=>[['台',s.style==='near'?'棚の順に読む':'二つの棚を行き来する'],
    ...(s.result?[['棚を開いた回数',s.result.opens+'回'],['台の時間',s.result.time+'刻'],['台の灯りの油',s.result.oil+'目盛り']]:[['測定','未確認']])],
  checks:{'棚の順に読んだ時の時間と油を記す':s=>s.style==='near'&&s.result!==null,
    '二つの棚を行き来した時の時間と油を記す':s=>s.style==='switch'&&s.result!==null},
};
function scopeMeasure(style,scope){
  const {time,oil}=operate(tags,style);
  return scope==='full'?{time:time+5,oil:oil+7}:{time,oil};
}
const scope={
  prompt:'同じ八枚を二回ずつ調べよう。台で札を読む間だけ測った場合と、札の用意や受け渡しも含めた場合で、何を報告できるか比べよう。',
  controls:{bench:'台で札を読む間だけを測る',full:'札の用意と受け渡しも測る',measure:'二つの台に同じ札を読ませる'},
  start:()=>({scope:'bench',trials:[]}),
  send(s,a){
    if(a!=='measure')return {scope:a,trials:[],note:'測る範囲を変えた。'};
    const trial={near:scopeMeasure('near',s.scope),switch:scopeMeasure('switch',s.scope)};
    return {...s,trials:[...s.trials,trial],note:'同じ範囲で二つの台を測った。'};
  },
  read(s){
    const last=s.trials.at(-1);
    const show=result=>result.time+'刻、'+result.oil+'目盛り';
    return [['測った範囲',s.scope==='bench'?'台で札を読む間':'札の用意と受け渡しを含む'],
      ['繰り返した回数',s.trials.length+'回'],
      ...(last?[['棚順の台',show(last.near)],['行き来する台',show(last.switch)]]:[])];
  },
  checks:{'台だけの記録を二回取る':s=>s.scope==='bench'&&s.trials.length>=2,
    '札の用意と受け渡しを含めた記録も二回取る':s=>s.scope==='full'&&s.trials.length>=2},
};

const labels={A:'赤',B:'青',C:'白',D:'緑'};
const initial=[['A',3],['B',2],['C',null]];
const formatEntry=entry=>!entry?'棚にない':entry[1]===null?'札はある・数は未記入':entry[1]+'個';
const updates={
  prompt:'赤の札の数を4個に書き替え、赤の印で探そう。青の札を外し、青の印を言っても見つからないことを確かめよう。',
  controls:{change:'赤の札を4個に書き替える',remove:'青の札を外す',findA:'赤の札を探す',findB:'青の札を探す',reset:'書き替える前に戻る'},
  start:()=>({entries:initial,read:{}}),
  send(s,a){
    if(a==='reset')return updates.start();
    if(a==='change')return {...s,entries:s.entries.map(([key,value])=>[key,key==='A'?4:value]),read:{...s.read,A:undefined},note:'赤の数を書き替えた。'};
    if(a==='remove')return {...s,entries:s.entries.filter(([key])=>key!=='B'),read:{...s.read,B:undefined},note:'青の札を棚から外した。'};
    const key=a.at(-1),entry=s.entries.find(([mark])=>mark===key)??null;
    return {...s,read:{...s.read,[key]:entry},note:labels[key]+'の札を探した。'};
  },
  read:s=>['A','B'].map(key=>[labels[key]+'の札',s.read[key]===undefined?'まだ探していない':formatEntry(s.read[key])]),
  checks:{'赤を書き替え、探した答えが4個になることを確かめる':s=>s.read.A?.[1]===4,
    '青を外すと、同じ印で探しても棚にないことを確かめる':s=>s.read.B===null},
};
const empty={
  prompt:'白い札はありますが数が書かれていません。緑の札はまだありません。それぞれの印で探して、返事の違いを確かめよう。',
  controls:{blank:'白の札を探す',absent:'緑の札を探す'},
  start:()=>({}),
  send(s,a){
    const key=a==='blank'?'C':'D';
    return {...s,[key]:initial.find(([mark])=>mark===key)??null,note:labels[key]+'の札を探した。'};
  },
  read:s=>['C','D'].map(key=>[labels[key]+'の札',s[key]===undefined?'まだ探していない':formatEntry(s[key])]),
  checks:{'白の札はあるが数は書かれていない':s=>s.C?.[1]===null,'緑の札は棚にない':s=>s.D===null},
};
const bin=key=>(key.charCodeAt(0)-65)%3;
function shelves(style,entries){
  if(style==='sorted')return [[...entries].sort(([left],[right])=>left.localeCompare(right))];
  const groups=[[],[],[]];
  for(const entry of entries)groups[bin(entry[0])].push(entry);
  return groups;
}
const organize={
  prompt:'印を順に並べる棚と、印から棚の番号が決まる棚があります。緑を6個として登録し、どちらの棚でも緑の印で探そう。',
  controls:{sorted:'印の順に並べる棚を使う',bucket:'印から棚の番号を決める',write:'緑の札を6個で登録する',find:'緑の印で札を探す'},
  start:()=>({style:'sorted',entries:initial,read:undefined,slot:null}),
  send(s,a){
    if(a==='sorted'||a==='bucket')return {...organize.start(),style:a,note:'保管方法を替え、元の札を入れた。'};
    if(a==='write')return {...s,entries:[...s.entries.filter(([key])=>key!=='D'),['D',6]],read:undefined,slot:null,note:'緑の札を登録した。'};
    const slot=s.style==='sorted'?0:bin('D'),group=shelves(s.style,s.entries)[slot];
    return {...s,slot,read:group.find(([key])=>key==='D')??null,note:'緑の印を使って保管場所から探した。'};
  },
  read:s=>[['保管方法',s.style==='sorted'?'印の順に並べる':'印から棚を求める'],
    ...shelves(s.style,s.entries).map((group,i)=>['棚 '+(i+1),group.map(([key])=>labels[key]).join('、')||'空']),
    ['見に行った棚',s.slot===null?'まだ見ていない':String(s.slot+1)],
    ['探した札',s.read===undefined?'未確認':s.read===null?'棚にない':'緑 '+formatEntry(s.read)]],
  checks:{'印の順に並べた棚で緑を探す':s=>s.style==='sorted'&&s.read?.[1]===6,
    '印から位置を決める棚でも同じ答えを得る':s=>s.style==='bucket'&&s.read?.[1]===6},
};
export const workshopTrialAndShelvesExperiments={
  'workshop-compare-the-two-guild-calculators-under-the-same-test':playEvents([sameTags,movement,scope]),
  'workshop-find-a-record-without-knowing-which-shelf-holds-it':playEvents([updates,empty,organize]),
};
