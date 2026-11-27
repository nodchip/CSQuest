import {majorityReplay,majoritySources} from './memory-majority.js';
import {forgeMemoryTraces,traceDirectCache} from './forge-memory-workloads.js';

const workCards={
 a:['元の A を作業行１に写す','copy-a'],
 b:['元の B を作業行２に写す','copy-b'],
 zero:['作業行３を０で埋める','fill-0'],
 one:['作業行３を１で埋める','fill-1'],
 run:['作業用の３行で列ごとに多数決を取る','activate'],
 store:['結果を別の記録へ写す','store'],
};

function workPlan(mode,keys,answer){
 return {
  choices:keys.map(key=>workCards[key][0]),answer,
  run(selection){
   const actions=selection.map(index=>workCards[keys[index]]?.[1]);
   let result;
   try{
    result=majorityReplay(mode,actions);
   }catch{
    return {ok:false,lines:['元の２行を写して３行目も決めてから、多数決と結果の保存を行います。']};
   }
   const exact=selection.length===answer.length&&selection.every((value,index)=>value===answer[index]);
   return {
    ok:exact&&result.correct,
    lines:[
     '元の A は '+majoritySources.A.join('')+'、B は '+majoritySources.B.join('')+'。作業用の行の中で処理しました。',
     result.result===null?'まだ多数決を取っていません。':'列ごとの多数決は '+result.result.join('')+'。この依頼で求める値は '+result.expected.join('')+' です。',
     '多数決の後は、使った３行がすべて結果になります。元の A・B を残すために、作業用の行に写してから始めます。',
    ],
   };
  },
 };
}

export const memoryProcessingPlans={
 and:workPlan('and',['run','a','one','b','store','zero'],[1,3,5,0,4]),
 or:workPlan('or',['zero','b','one','store','a','run'],[4,1,2,5,3]),
};

export const walkSize=2**17;
export function memoryWalks(size=walkSize){
 const sequence=Uint32Array.from({length:size},(_,index)=>(index+1)%size);
 const order=Uint32Array.from({length:size},(_,index)=>index);
 let seed=0x6b31;
 for(let i=size-1;i>0;i--){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const j=seed%(i+1);
  const previous=order[i];
  order[i]=order[j];
  order[j]=previous;
 }
 const shuffled=new Uint32Array(size);
 for(let i=0;i<size;i++)shuffled[order[i]]=order[(i+1)%size];
 return {sequence,shuffled};
}

export function walkRecordLinks(links){
 let position=0,checksum=0;
 for(let count=0;count<links.length;count++){
  checksum+=position;
  position=links[position];
 }
 return {position,checksum};
}

export function measureMemoryWalks(clock=()=>performance.now(),size=walkSize){
 const walks=memoryWalks(size);
 for(const links of Object.values(walks))walkRecordLinks(links);
 const checksum=size*(size-1)/2;
 const samples=[];
 for(let index=0;index<4;index++){
  const order=index%2===0?['sequence','shuffled']:['shuffled','sequence'];
  const durations={};
  for(const mode of order){
   const begin=clock();
   const result=walkRecordLinks(walks[mode]);
   const end=clock();
   if(!Number.isFinite(begin)||!Number.isFinite(end)||end<begin||result.position!==0||result.checksum!==checksum)return null;
   durations[mode]=end-begin;
  }
  samples.push({first:order[0],...durations});
 }
 return {samples,checksum,size};
}

function select(choices,answer,describe){
 return {
  choices,answer,
  run(selection){
   if(selection.length!==1||choices[selection[0]]===undefined){
    return {ok:false,lines:['試す札を１枚選びましょう。']};
   }
   return {ok:selection[0]===answer,lines:describe(selection[0])};
  },
 };
}

const average=(samples,key)=>samples.reduce((sum,sample)=>sum+sample[key],0)/samples.length;
const millis=time=>time.toFixed(3)+' ms';

export const memoryProcessingTrials={
 traffic:select([
  'プロセッサで処理しても、記憶で処理しても、元の行と結果の行は同じ回数だけ外へ出る',
  'プロセッサで処理すると２行を読み１行を書き戻す。記憶の中で完了するなら、その３行の中身は外へ出ない',
  '作業用の行を使えば、何を操作するか伝える信号も、結果を後から読む転送も不要である',
 ],1,()=>[
  '記憶の外を通る行の中身を数えると、プロセッサ側は入力２行と出力１行の合計３行、記憶の中では０行です。',
  '記憶の中の写しや作業は行います。処理開始の指示、結果を後から読む場合の転送、特別な回路の費用はこの３行に含めません。',
  'この演算は対応する回路を持つ記憶を仮定します。一般の製品で同じ操作ができるとは限りません。',
 ]),
 penalty:select(['合計時間は２種類とも８ ns','通常は68 ns、遅い場合は158 ns','通常は168 ns、遅い場合は408 ns'],1,()=>[
  ...[20,50].map(penalty=>{
   const report=traceDirectCache(forgeMemoryTraces.B,{penalty});
   return 'ミスで追加 '+penalty+' ns の場合、８回確認し '+report.misses+' 回ミス。全体で '+report.time+' ns です。';
  }),
  'この模型は１回ずつ読み、前の結果を待ちます。全体の差は、同じ３ミスに掛かる追加時間の差です。',
 ]),
 sample:{
  choices:[
   '同じ個数を同じ計算で読み、近い順とばらばらの順を、計る順も入れ替えて比べる',
   '近い順は10個、ばらばらの順は100個を読み、合計の時間だけを比べる',
   '近い順だけを一度測り、それを使ってすべての記憶装置の速度を決める',
  ],
  answer:0,
  run(selection){
   if(selection.length!==1||selection[0]!==0){
    return {ok:false,lines:['読み取った件数や計算が違うと、読み順で所要時間が変わったかを比べにくくなります。']};
   }
   const result=measureMemoryWalks();
   if(!result)return {ok:false,lines:['この環境では時計か読取り結果を確認できませんでした。もう一度試せます。']};
   return {ok:true,lines:[
    '１試行につき '+result.size+' 個の番地をたどり、どちらの読み方でも合計 '+result.checksum+' を確かめました。',
    ...result.samples.map((sample,index)=>(index+1)+' 組目。'+(sample.first==='sequence'?'近い順から':'ばらばらの順から')+
     '測定。近い順 '+millis(sample.sequence)+'、ばらばらの順 '+millis(sample.shuffled)+'。'),
    '４組の平均は近い順 '+millis(average(result.samples,'sequence'))+'、ばらばらの順 '+millis(average(result.samples,'shuffled'))+' です。',
   ]};
  },
 },
 limits:select([
  'かかった時間の差が、そのまま主記憶１回の遅延になる',
  'ほかの端末でも、必ず同じ値と順位になる',
  'この端末での全体の時間を比べられる。時計の細かさ、処理系、並行して動く仕事も結果に影響する',
 ],2,()=>[
  '測った値には、番地をたどる計算、読み取り、ブラウザーや端末の状態が含まれます。この試験だけで個々のキャッシュのミス回数や主記憶１回の遅延までは分かりません。',
  '同じ準備で複数回比べ、時計の刻みと同じくらいの差や試行ごとのばらつきがある場合は、慎重に結果を読みます。',
 ]),
};
