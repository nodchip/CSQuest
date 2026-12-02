import {playEvents} from './workshop-measurements.js';

const service=4;
const decimal=value=>value.toFixed(3);
function estimate(arrival,capacity){
  const ratio=arrival/service;
  if(capacity===Infinity){
    if(ratio>=1)return null;
    const average=ratio/(1-ratio);
    return {average,accepted:arrival,time:average/arrival,full:0,probabilities:null};
  }
  const weights=Array.from({length:capacity+1},(_,n)=>ratio**n);
  const normalizer=weights.reduce((sum,n)=>sum+n,0);
  const probabilities=weights.map(weight=>weight/normalizer);
  const full=probabilities.at(-1);
  const accepted=arrival*(1-full);
  const average=probabilities.reduce((sum,p,n)=>sum+p*n,0);
  return {average,accepted,time:average/accepted,full,probabilities};
}

const queueControls={slow:'届く速さを平均2通にする',fast:'届く速さを平均4通にする',
  two:'置ける手紙を二通までにする',unlimited:'置ける手紙の数に上限を設けない',measure:'長く続けた時を見積もる'};
function forecast({prompt,actions,checks}){
  return {
    prompt,controls:Object.fromEntries(actions.map(key=>[key,queueControls[key]])),
    start:()=>({arrival:2,capacity:2,result:undefined,note:''}),
    send(state,action){
      if(action==='slow'||action==='fast')return {...state,arrival:action==='slow'?2:4,result:undefined,note:'届く速さを変えた。'};
      if(action==='two'||action==='unlimited')return {...state,capacity:action==='two'?2:Infinity,result:undefined,note:'窓口に置ける数を決め直した。'};
      const result=estimate(state.arrival,state.capacity);
      if(result===null)return {...state,result,note:'届く速さが読む速さ以上なので、長く続けた時の平均は求められない。'};
      return {...state,result,note:'一刻みの受け付けは'+decimal(result.accepted)+'通。受け付けた一通は平均で'+decimal(result.time)+'刻みここにいる。'};
    },
    read:({arrival,capacity,result,note})=>[
      ['一刻みに届く平均',arrival+'通'],['読む速さ','一刻み平均'+service+'通'],['読んでいる分も含めて置ける手紙',capacity===Infinity?'上限なし':capacity+'通'],
      ['0通・1通・2通の割合',result?.probabilities?.map(decimal).join('、')??'—'],
      ['満員で断る割合',result?decimal(result.full):'—'],['窓口にある手紙の平均',result?decimal(result.average)+'通':'—'],['今回の結果',note],
    ],
    checks,
  };
}

const measured=(state,capacity,arrival)=>state.capacity===capacity&&state.arrival===arrival&&!!state.result;
const receiving=forecast({
  prompt:'読んでいる分を入れ、窓口には二通まで置けます。読む速さは一刻みに平均4通です。届く速さを平均2通と4通にして、預かれる数を比べましょう。',
  actions:['two','slow','fast','measure'],
  checks:{'平均2通が届く時に受け付ける数を記録する':s=>measured(s,2,2),
    '平均4通が届く時に受け付ける数を記録する':s=>measured(s,2,4)},
});
const staying=forecast({
  prompt:'届く速さは平均2通、読む速さは平均4通です。二通まで置ける窓口と、置く場所に上限がない窓口で、預かった手紙が読み終わるまでどれくらいいるか比べましょう。',
  actions:['two','unlimited','measure'],
  checks:{'二通までの窓口にいる時間を記録する':s=>measured(s,2,2),
    '上限のない窓口にいる時間を記録する':s=>measured(s,Infinity,2)},
});
const busiest=forecast({
  prompt:'届く速さと読む速さを、どちらも平均4通にします。二通まで置ける時と、いくつでも置ける時で、長く続けた時の見積もりを比べましょう。',
  actions:['two','fast','unlimited','measure'],
  checks:{'平均4通が届く時の二通までの窓口で、各通数の割合を確かめる':s=>measured(s,2,4),
    '上限のない窓口では長く続けた時の平均が出ないことを確かめる':s=>s.capacity===Infinity&&s.arrival===4&&s.result===null},
});

const people={a:'甲',b:'乙'};
const colors={red:'赤',blue:'青'};
const order=['red','blue'];
const keyControls={a:'甲が次の作業をする',b:'乙が次の作業をする',align:'二人とも赤、青の順にして初めから試す',
  reset:'同じ取り方で初めから試す'};
function keyScene({prompt,actions,checks}){
  const start=(aligned=false)=>({aligned,owners:{},step:{a:0,b:0},waited:{},finish:[],result:null,note:''});
  const sequence=(state,person)=>state.aligned||person==='a'?order:[...order].reverse();
  const nextKey=(state,person)=>sequence(state,person)[state.step[person]];
  return {
    prompt,controls:Object.fromEntries(actions.map(action=>[action,keyControls[action]])),start,
    send(state,action){
      if(action==='align'||action==='reset')return {...start(action==='align'||state.aligned),note:'鍵を棚に戻して試し直す。'};
      const person=action;
      const opponent=person==='a'?'b':'a';
      const name=people[person];
      const step=state.step[person];
      if(step===3)return {...state,note:name+'の作業は済んでいる。'};
      if(step===2){
        const owners=Object.fromEntries(Object.entries(state.owners).filter(([,owner])=>owner!==person));
        const finish=[...state.finish,person];
        return {...state,owners,step:{...state.step,[person]:3},finish,result:'finished',
          note:finish.length===2?'二人とも仕事を終えた。':'先に終えたのは'+name+'。二つの鍵を戻した。'};
      }
      const key=nextKey(state,person);
      if(state.owners[key]){
        const cycle=state.waited[opponent]&&state.owners[nextKey(state,opponent)]===person;
        return {...state,waited:{...state.waited,[person]:true},result:cycle?'cycle':person+'Waiting',note:cycle?
          '二人が互いの鍵を待っている。':name+'は'+colors[key]+'の鍵を待つ。'};
      }
      return {...state,owners:{...state.owners,[key]:person},step:{...state.step,[person]:step+1},
        result:'took',note:name+'が'+colors[key]+'の鍵を取った。'};
    },
    read(state){
      const keyOwner=key=>people[state.owners[key]]??'棚にある';
      const next=person=>{
        const step=state.step[person];
        const key=nextKey(state,person);
        if(step===3)return '終わった';
        if(step===2)return '引き出しの仕事を終え、鍵を戻す';
        return colors[key]+'の鍵を'+(state.owners[key]?'待つ':'取れる');
      };
      return [['赤の鍵',keyOwner('red')],['青の鍵',keyOwner('blue')],['甲の次の作業',next('a')],['乙の次の作業',next('b')],
        ['仕事を終えた順',state.finish.map(person=>people[person]).join('、')||'まだ誰も終えていない'],['今回の結果',state.note]];
    },
    checks,
  };
}
const differentOrder=keyScene({
  prompt:'甲は赤から、乙は青から取るつもりです。赤と青を一つずつ取らせてから、二人が次の鍵を取ろうとすると何が起こるか確かめましょう。',
  actions:['a','b','reset'],
  checks:{
    '甲が赤を持ったまま青を待つところを記録する':s=>!s.aligned&&s.waited.a&&s.owners.red==='a'&&s.owners.blue==='b',
    '二人が互いの鍵を待ち、仕事が進まないところを記録する':s=>!s.aligned&&s.result==='cycle'&&s.waited.a&&s.waited.b,
  },
});
const sameOrder=keyScene({
  prompt:'今度は二人とも赤から取る順にしましょう。甲が赤を取った時に乙がどう待つか確認し、最後は二人とも鍵を棚に戻します。',
  actions:['a','b','align'],
  checks:{
    '同じ順にし、甲が赤を持つ間は乙が赤を待つことを記録する':s=>s.aligned&&s.result==='bWaiting',
    '同じ順を守り、二人とも終える':s=>s.aligned&&s.finish.length===2,
  },
});
const whoFirst=keyScene({
  prompt:'赤、青の順をそろえたまま、甲が先に赤を取る場合と乙が先に赤を取る場合を比べます。相手が赤を取ろうとした時、どうなるかも確かめましょう。',
  actions:['a','b','align'],
  checks:{
    '乙が待つ間に甲が先に終える場合を記録する':s=>s.aligned&&s.finish[0]==='a'&&s.waited.b,
    '甲が待つ間に乙が先に終える場合を記録する':s=>s.aligned&&s.finish[0]==='b'&&s.waited.a,
  },
});

export const workshopCountersAndKeysExperiments={
  'workshop-estimate-how-many-letters-a-small-counter-can-keep':playEvents([receiving,staying,busiest]),
  'workshop-take-both-drawer-keys-in-the-same-order':playEvents([differentOrder,sameOrder,whoFirst]),
};
