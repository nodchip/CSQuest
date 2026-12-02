import {playEvents} from './workshop-measurements.js';

const pattern=[1,0,1,0,1,0,1,0];
const pulse=[0,1,0,0,0,0,0,0];
const join=values=>values.join('、');
function parity(values,i){
  return values.filter((_,position)=>position%2===i);
}
const split={
  prompt:'八枚を前半と後半に分けよう。次は先頭を0番として、0・2・4・6と1・3・5・7に分けて比べよう。',
  controls:{blocks:'最初の四枚と残りの四枚に分ける',alternate:'先頭から一枚おきに分ける'},
  start:()=>({kind:null,groups:null}),
  send(_,kind){
    const groups=kind==='blocks'?[pattern.slice(0,4),pattern.slice(4)]:[parity(pattern,0),parity(pattern,1)];
    return {kind,groups,note:'選んだ順番で測りの札を二組に分けた。'};
  },
  read:s=>[['八枚の測り',join(pattern)],...(s.groups?
    [['手前の組',join(s.groups[0])],['もう一つの組',join(s.groups[1])]]:[['分けた札','未確認']])],
  checks:{'前半と後半に分けた札を記す':s=>s.kind==='blocks',
    '一枚おきに分けた札を記す':s=>s.kind==='alternate'},
};

const add=([a,b],[c,d])=>[a+c,b+d];
const subtract=([a,b],[c,d])=>[a-c,b-d];
const multiply=([a,b],[c,d])=>[a*c-b*d,a*d+b*c];
function turn(index,length){
  const angle=-2*Math.PI*index/length;
  return [Math.cos(angle),Math.sin(angle)];
}
function direct(samples){
  const size=samples.length;
  return samples.map((_,slot)=>samples.reduce((sum,value,position)=>
    add(sum,multiply([value,0],turn(slot*position,size))),[0,0]));
}
function combine(even,odd,rotate){
  const lower=[],upper=[];
  for(let slot=0;slot<even.length;slot++){
    const moved=rotate?multiply(odd[slot],turn(slot,even.length*2)):odd[slot];
    lower.push(add(even[slot],moved));
    upper.push(subtract(even[slot],moved));
  }
  return [...lower,...upper];
}
function subdivide(samples){
  if(samples.length===1)return {values:[[samples[0],0]],steps:0};
  const a=subdivide(parity(samples,0)),b=subdivide(parity(samples,1));
  return {values:combine(a.values,b.values,true),steps:a.steps+b.steps+a.values.length};
}
const equal=(a,b)=>a.every(([x,y],i)=>Math.hypot(x-b[i][0],y-b[i][1])<1e-9);
const rounded=n=>Number(n.toFixed(3));
function display([x,y]){
  return '（'+rounded(x)+'、'+rounded(y)+'）';
}
const compensate={
  prompt:'今度は1番目の位置だけに高さ1があり、ほかは0です。二組をそのまま足し引きした場合と、もう一つの組の向きを位置ごとに合わせた場合を比べよう。',
  controls:{plain:'二組をそのまま足したり引いたりする',rotate:'位置ごとに向きを合わせてから足し引きする'},
  start:()=>({kind:null,values:null}),
  send(_,kind){
    const even=direct(parity(pulse,0)),odd=direct(parity(pulse,1));
    const values=combine(even,odd,kind==='rotate');
    return {kind,values,expected:direct(pulse),note:'二組を使って八つの結果を出した。'};
  },
  read:s=>s.values?[
    ['一つ目の波の向き',display(s.values[1])],
    ['一つずつ調べた時の向き',display(s.expected[1])],
    ['一つずつ調べた結果と',equal(s.values,s.expected)?'八つとも合う':'合わない'],
  ]:[['合わせた結果','未確認']],
  checks:{'向きを合わせずに足し引きすると、別の計算と合わない':s=>s.kind==='plain'&&!equal(s.values,s.expected),
    '向きを合わせてから合成すると、八つとも合う':s=>s.kind==='rotate'&&equal(s.values,s.expected)},
};
const compare={
  prompt:'交互に高さが変わる水面と、一か所だけ高くなった水面を調べます。一つずつ計算する場合と小分けにする場合で、同じ結果になるか、向きを合わせた回数はいくつか比べよう。',
  controls:{pattern:'高さ1と0が交互の札を使う',single:'一か所だけ高さ1の札を使う',compare:'二通りで計算して照合する'},
  start:()=>({kind:'pattern',result:null}),
  send(s,a){
    if(a!=='compare')return {kind:a,result:null,note:'水面の測りを入れ替えた。'};
    const samples=s.kind==='pattern'?pattern:pulse;
    const divided=subdivide(samples);
    return {...s,result:{matched:equal(divided.values,direct(samples)),steps:divided.steps,direct:samples.length**2},note:'二通りの結果を一つずつ照合した。'};
  },
  read:s=>[['水面の測り',join(s.kind==='pattern'?pattern:pulse)],
    ...(s.result?[['結果の照合',s.result.matched?'八つとも合う':'合わない'],['一つずつ計算',s.result.direct+'回'],
      ['分けて計算',s.result.steps+'回']]:[['結果の照合','未確認']])],
  checks:{'交互に変わる水面で結果と回数を記す':s=>s.kind==='pattern'&&s.result?.matched,
    '一か所だけ高い水面でも結果と回数を確かめる':s=>s.kind==='single'&&s.result?.matched},
};

const cargo={
  cloth:{name:'布',weight:2,value:5},
  oil:{name:'油',weight:3,value:6},
  tools:{name:'道具',weight:4,value:8},
  wood:{name:'板',weight:2,value:4},
};
const keys=Object.keys(cargo),limit=5;
function combinations(items){
  return items.reduce((all,item)=>[...all,...all.map(group=>[...group,item])],[[]]);
}
function weigh(items){
  return items.reduce(({weight,value},key)=>({weight:weight+cargo[key].weight,value:value+cargo[key].value}),{weight:0,value:0});
}
const names=items=>join(items.map(key=>cargo[key].name));
const candidates=combinations(keys);
const best=candidates.reduce((winner,group)=>{
  const trial=weigh(group);
  return trial.weight<=limit&&trial.value>weigh(winner).value?group:winner;
},[]);
const inventory=Object.values(cargo).map(({name,weight,value})=>name+' 重さ'+weight+'・価値'+value).join('、');
const inspect={
  prompt:'四つの荷を載せるか、置いていくかで組を作ります。まず空の荷車を調べ、次に残りの組が荷車に載るか確かめよう。',
  controls:{next:'次の一組を量る',rest:'残りの組をすべて量る',reset:'空の荷車を量る前に戻す'},
  start:()=>({checked:0,fit:0,record:null,best:[]}),
  send(s,a){
    if(a==='reset')return inspect.start();
    const end=a==='rest'?candidates.length:Math.min(s.checked+1,candidates.length);
    let {fit,record,best}=s;
    for(const group of candidates.slice(s.checked,end)){
      const trial=weigh(group);
      record=group;
      if(trial.weight<=limit){
        fit++;
        if(trial.value>weigh(best).value)best=group;
      }
    }
    return {checked:end,fit,record,best,note:'組の重さと価値を量った。'};
  },
  read:s=>[['運ぶ荷',inventory],['調べた組',s.checked+' / '+candidates.length],
    ['最後に量った荷',s.record?names(s.record):'未確認'],['運べる組',s.fit+'組'],['今までの一番',names(s.best)]],
  checks:{'空の荷車を一組として調べる':s=>s.checked===1&&s.record.length===0,
    '全部を調べ、布と油が載る組の中で最も価値が高いと確かめる':s=>s.checked===16&&s.best.join()===best.join()},
};
const cart={
  prompt:'まず布と道具を載せ、価値と重さを量ろう。道具を下ろして油に替え、重さが5までに収まる組を見つけよう。',
  controls:{...Object.fromEntries(keys.map(key=>[key,cargo[key].name+'を載せる・下ろす'])),weigh:'重さと価値を量る',reset:'荷をすべて下ろす'},
  start:()=>({loaded:[],result:null}),
  send(s,a){
    if(a==='reset')return cart.start();
    if(a==='weigh')return {...s,result:weigh(s.loaded),note:'載せた荷をまとめて量った。'};
    const loaded=s.loaded.includes(a)?s.loaded.filter(item=>item!==a):[...s.loaded,a];
    return {loaded,result:null,note:'荷車の荷を替えた。'};
  },
  read:s=>[['運ぶ荷',inventory],['載せた荷',names(s.loaded)],...(s.result?
    [['重さ',String(s.result.weight)],['価値',String(s.result.value)],['出発できるか',s.result.weight<=limit?'運べる':'重すぎる']]:[['重さと価値','未確認']])],
  checks:{'布と道具は価値が大きくても重さで載せられない':s=>s.loaded.includes('cloth')&&s.loaded.includes('tools')&&s.result?.weight===6,
    '布と油を載せて、重さ5以内で最も高い価値になる':s=>s.result?.weight<=limit&&s.result?.value===weigh(best).value},
};
const countOptions={four:4,five:5,ten:10};
const growth={
  prompt:'荷が四つ、五つ、十ある時に、選ばない荷も含めて何通りの荷車を作れるか数えよう。',
  controls:{four:'荷を四つにする',five:'荷を五つにする',ten:'荷を十にする',count:'荷を入れるかどうかで組を作る'},
  start:()=>({size:4,total:null}),
  send(s,a){
    if(a!=='count')return {size:countOptions[a],total:null,note:'選べる荷の数を変えた。'};
    const weights=Array.from({length:s.size},(_,i)=>i);
    return {...s,total:combinations(weights).length,note:'荷を載せる場合と載せない場合を合わせて数えた。'};
  },
  read:s=>[['選べる荷',s.size+'個'],['調べた組',s.total===null?'未確認':s.total+'通り']],
  checks:{'四つで16通りになる':s=>s.size===4&&s.total===16,'五つで32通りになる':s=>s.size===5&&s.total===32,
    '十で1024通りになる':s=>s.size===10&&s.total===1024},
};

export const workshopWavesAndCargoExperiments={
  'workshop-combine-the-two-small-patterns-into-one-spectrum':playEvents([split,compensate,compare]),
  'workshop-check-every-cargo-combination-that-fits-the-cart':playEvents([inspect,cart,growth]),
};
