import {searchTrace,worstComparisons} from './search-growth.js';
import {conflictAccess,conflictCases} from './cache-conflict.js';
import {createInstructionTrial,tickInstruction} from './instruction-pipeline.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const count=n=>n+'回';
const tick=n=>n+'拍';
const compare=size=>[['順番',count(worstComparisons(size,'linear'))],['半分ずつ',count(worstComparisons(size,'binary'))]];
const way=['way','探し方',{linear:'端から順に見る',binary:'半分ずつ絞る'}];

const growth=changingConditions([
  measurement('番号順の本が八冊の棚と六十四冊の棚があります。ある番号とない番号をすべて試します。どちらの探し方で、最大で何回本を開くか比べよう。',
    [['size','棚の本',{'8':'八冊','64':'六十四冊'}]],({size})=>compare(Number(size)),[{size:'8'},{size:'64'}]),
  measurement('本が三十二冊の棚と、その倍の棚を比べます。二冊ずつ組にして読む場合の組数も数えます。どの数がいちばん増えるかな。',
    [['size','棚の本',{'32':'三十二冊','64':'六十四冊'}]],
    ({size})=>{
      const books=Number(size);
      return [...compare(books),['すべての二冊組',books*(books-1)/2+'組']];
    },[{size:'32'},{size:'64'}]),
  measurement('六十四冊ある棚で、先頭の本を二通りで探そう。半分ずつ見る道具で、中央の本や、棚にない番号も探してね。',
    [['volume','探す本',{first:'先頭の2番',middle:'中央の64番',absent:'棚にない129番'}],way],
    ({volume,way})=>{
      const {visited,found}=searchTrace(64,{first:2,middle:64,absent:129}[volume],way);
      return [['調べた本',visited.join('、')],['調べた回数',count(visited.length)],['結果',found?'見つかった':'棚にない']];
    },[{volume:'first',way:'linear'},{volume:'first',way:'binary'},{volume:'middle',way:'binary'},{volume:'absent',way:'binary'}]),
  measurement('今回は一冊調べるのに二拍。半分ずつ探すときだけ、乱れた棚を整えるのに八拍かかります。二つの棚で半分ずつ探し、乱れた棚を端から調べる場合とも比べよう。探す本は端の2番です。',
    [['shelf','棚の様子',{tidy:'番号順に並んだ棚',untidy:'先頭以外は並んでいない棚'}],
      ['way','探し方',{binary:'半分ずつ絞る',linear:'端から順に見る'}]],
    ({shelf,way})=>{
      // The linear run only checks the first book, which is first in both shelves.
      const checks=searchTrace(64,2,way).visited.length;
      const preparation=shelf==='untidy'&&way==='binary'?8:0;
      return [['棚を整える時間',tick(preparation)],['本を調べた回数',count(checks)],['見積り',tick(preparation+2*checks)]];
    },[{shelf:'tidy',way:'binary'},{shelf:'untidy',way:'binary'},{shelf:'untidy',way:'linear'}]),
]);

const condition=scene=>changingConditions([scene]);
const event=scene=>playEvents([scene]);
function stages(scenes){
  return {
    prompts:scenes.map(scene=>scene.prompts[0]),
    start:i=>scenes[i].start(0),controls:i=>scenes[i].controls(0),
    apply:(state,action,i)=>scenes[i].apply(state,action,0),view:(state,i)=>scenes[i].view(state,0),
    complete:(i,state)=>scenes[i].complete(0,state),pending:(i,state)=>scenes[i].pending(0,state),
  };
}
const firstRead=layout=>({layout,cache:[null,null],reads:[],cycles:0});
const labelByAddress={0:'甲',2:'乙',3:'乙'};
const journeys={
  near:['手元で見つかった'],
  room:['手元にはない。保管棚を探す','保管棚で見つかった'],
  deep:['手元にはない。保管棚を探す','保管棚にもない。遠い倉から取り寄せる','届いた巻物で仕事を再開した'],
};
const routes=stages([
  event({
    prompt:'甲、乙、甲、乙の順に巻物を読みます。最初は二つとも同じ棚に写すので、後から読んだ巻物が前の写しを押し出します。四回ずつ読み、別の棚を使ったときも拍を記そう。',
    controls:{tick:'次の巻物を読む',shared:'二つとも同じ棚に写す',split:'二つの棚に分けて写す'},
    start:()=>firstRead('conflict'),
    send(state,action){
      if(action!=='tick')return {...firstRead(action==='shared'?'conflict':'moved'),note:'写しを空にして置き方を替えた。'};
      const request=conflictCases[state.layout].trace[state.reads.length];
      if(!request)return {...state,note:'四回とも読み終えた。'};
      const result=conflictAccess(state.cache,request.address);
      const note=labelByAddress[request.address]+(result.hit?'は棚にあった。':'を取り寄せた。');
      return {...state,cache:result.cache,reads:[...state.reads,note],cycles:state.cycles+result.cycles,note};
    },
    read:state=>[['手前の棚',labelByAddress[state.cache[0]]??'空き'],['奥の棚',labelByAddress[state.cache[1]]??'空き'],
      ['読んだ順',state.reads.join(' ')||'まだ読んでいない'],['ここまでの拍',state.cycles]],
    checks:{'同じ棚で四回読む':s=>s.layout==='conflict'&&s.reads.length===4,
      '棚を分けて四回読む':s=>s.layout==='moved'&&s.reads.length===4},
  }),
  condition(measurement('別の作業台で、赤に書く新しい2を使い、1を足して青に書きます。すぐ赤を読む、赤に書き終えるのを待つ、新しい数を先に渡す、の三通りを試そう。',
    [['rule','赤の数を受け取る時',{unsafe:'すぐ読む',stall:'書き終えるのを待つ',forward:'新しい数を先に渡す'}]],
    ({rule})=>{
      let state=createInstructionTrial(rule);
      while(!state.done)state=tickInstruction(state);
      return [['赤の数',state.red],['青の数',state.blue],['待った拍',tick(state.stalls)],['終わるまで',tick(state.cycle)]];
    },['unsafe','stall','forward'].map(rule=>({rule})))),
  event({
    prompt:'新しい巻物を手元から順に探します。手元に写しがある場合、保管棚にある場合、遠い倉から届くのを待つ場合を試そう。',
    controls:{near:'手元に写しのある巻物',room:'保管棚にある巻物',deep:'遠い倉にある巻物',advance:'探す仕事を一つ進める'},
    start:()=>({path:'near',step:0}),
    send(state,action){
      if(action!=='advance')return {path:action,step:0,note:'別の巻物を手元から探す。'};
      const length=journeys[state.path].length,step=Math.min(state.step+1,length);
      return {...state,step,note:journeys[state.path][step-1]};
    },
    read:s=>[['探した結果',journeys[s.path][s.step-1]??'まだ探していない']],
    checks:{'手元で探す':s=>s.path==='near'&&s.step===1,
      '保管棚まで探す':s=>s.path==='room'&&s.step===2,'遠い倉から取り寄せる':s=>s.path==='deep'&&s.step===3},
  }),
  condition(measurement('千件の読み取りを試します。うち一件が遠い倉へ行く場合と、その巻物を先に移しておいた場合で、遠くから取り寄せる時間と一件あたりの平均を比べてね。',
    [['retrieval','倉の支度',{once:'一件だけ遠い倉へ取り寄せる',none:'前もって保管棚へ移す'}]],
    ({retrieval})=>{
      const far=retrieval==='once'?1:0,local=2-far,near=998;
      const distant=far*1000000;
      const sum=near*10+local*200+distant;
      return [['手元で見つかった数',near],['保管棚から読んだ数',local],['遠くから取り寄せた拍',distant],['一件あたりの拍',sum/1000]];
    },[{retrieval:'once'},{retrieval:'none'}])),
]);
export const workshopShelfExperiments={
  'workshop-how-much-more-work':growth,
  'workshop-track-the-slow-path':routes,
};
