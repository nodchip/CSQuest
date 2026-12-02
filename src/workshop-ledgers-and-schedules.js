import {inspectCall} from './workshop-intervening-calls.js';
import {iterationOrder,iterationRead,simulateIterations} from './workshop-independent-iterations.js';
import {locksetAnalyze,locksetCases} from './lockset-inspection.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const yes=value=>value?'はい':'いいえ';
const readEvidence=['evidence','係について分かること',{unknown:'どこに書くか分からない',read:'見るだけ',separate:'隣の帳面だけに書く'}];
const readouts=({difference,fromCopy})=>[['実際の差',difference],['控えから出した差',fromCopy]];
const ledgers=changingConditions([
  measurement('帳面に「3」と書いておきます。途中で係に帳面を見てもらう場合と、同じ帳面に「9」と書いてもらう場合を比べよう。読み直した差と控えを使った差を確かめてね。',
    [['effect','途中で頼む仕事',{read:'帳面を見て報告する',write:'同じ帳面に9を書く'}]],({effect})=>readouts(inspectCall(effect)),
    [{effect:'read'},{effect:'write'}]),
  measurement('係がどこに書くか分からない場合、前の控えを使ってよいかな。見て帰ると分かる場合と、隣の帳面だけに書く場合も比べてみよう。',
    [readEvidence],({evidence})=>{
      const effect=evidence==='unknown'?'write':evidence;
      const tested=inspectCall(effect);
      return [['控えで代用',evidence==='unknown'?'まだ決められない':'できる'],
        ['数が変わった帳面',effect==='write'?'この帳面も変わり得る':tested.otherChanged?'隣の帳面':'なし'],
        ...readouts(tested)];
    },[{evidence:'unknown'},{evidence:'read'},{evidence:'separate'}]),
  measurement('係に帳面を見てもらう仕事は残します。どこに書くか分からない場合と、見るだけと確かめた場合で、帳面を読む回数がどう変わるか見よう。',
    [readEvidence],({evidence})=>{
      const guaranteed=evidence!=='unknown';
      const run=inspectCall(guaranteed?evidence:'write',guaranteed);
      return [['帳面を読んだ回数',run.reads+'回'],['受け取った報告',run.report?'あり':'なし'],['記した差',run.result]];
    },[{evidence:'unknown'},{evidence:'read'}]),
  measurement('係は帳面を見て報告するので、読み直しを省けます。ここで係に頼む仕事まで省くと報告は届くかな。同じ控えを使い、係を呼ぶ場合と比べてね。',
    [['helper','係に頼む仕事',{skip:'仕事も省く',call:'仕事は頼む'}]],({helper})=>{
      const run=inspectCall('read',true,helper==='call');
      return [['記した差',run.result],['受け取った報告',run.report?'あり':'なし']];
    },[{helper:'skip'},{helper:'call'}]),
]);

const benches=['bench','作業台',{separate:'札ごとに材料を数える台',chain:'前の札を読んで足す台'}];
const orders={one:'作業1',two:'作業2',three:'作業3'};
function arranged(first,second){
  const a=Object.keys(orders).indexOf(first)+1,b=Object.keys(orders).indexOf(second)+1;
  if(a===b)return null;
  return [a,b,iterationOrder.find(job=>job!==a&&job!==b)];
}
function compareSchedule(bench,order){
  if(!order)return [['作業の順','先の二つに別の作業を置こう']];
  const chained=bench==='chain';
  const {values,premature}=simulateIterations(order,chained);
  const base=simulateIterations(iterationOrder,chained).values;
  return [['作業の順',order.join(' → ')],['まだ書いていない札を読んだ',premature.map(i=>'作業'+i).join('、')||'なし'],
    ['荷札の数字',values.join('、')],['順番どおりと同じ荷札',yes(values.every((value,i)=>value===base[i]))]];
}
const jobs=changingConditions([
  measurement('どちらの台も作業1から3までの札を書きます。作業2を調べ、どの札を読んで数字を作るかを見よう。',
    [benches],({bench})=>{
      const read=iterationRead(2,bench==='chain');
      return [['作業2が読むもの',read===null?'作業2の材料の札':'作業'+read+'が書いた札'],
        ['作業2が書くもの','作業2の荷札'],['前の仕事が書く札を読む',yes(read!==null)]];
    },[{bench:'separate'},{bench:'chain'}]),
  measurement('三つの作業を並べます。最初と二番目に置く作業を選ぶと、残った作業は最後になります。二つの台で、1から3へ進む順と逆の順を比べよう。',
    [benches,['first','最初の作業',orders],['second','二番目の作業',{two:orders.two,one:orders.one,three:orders.three}]],
    ({bench,first,second})=>compareSchedule(bench,arranged(first,second)),
    [{bench:'separate',first:'one',second:'two'},{bench:'separate',first:'three',second:'two'},
      {bench:'chain',first:'three',second:'two'},{bench:'chain',first:'one',second:'two'}]),
  measurement('二人がそれぞれ作業に取り掛かります。一人が先に作業3を終える日を想定します。前の荷札を読む台で結果が変わったら、先に必要な札を待つよう伝えてね。',
    [benches,['plan','仕事の取り掛かり方',{together:'空いた人から先に進める',wait:'必要な札を待って進める'}]],
    ({bench,plan})=>compareSchedule(bench,plan==='wait'?iterationOrder:iterationOrder.toReversed()),
    [{bench:'separate',plan:'together'},{bench:'chain',plan:'together'},{bench:'chain',plan:'wait'}]),
]);

const logs=['record','記録',Object.fromEntries(Object.entries(locksetCases).map(([key,{name}])=>[key,name]))];
const lockName=locks=>locks.length?'帳面の鍵':'なし';
const lookAtRecords=measurement('アオとビオが同じ帳面に触れた四つの記録を見ます。二人が何をし、共通の鍵があるかを確かめてから、鍵の記録だけでどこに警告が出るか比べよう。',
  [logs],({record})=>{
    const {common,warn}=locksetAnalyze(record);
    const accesses=locksetCases[record].accesses.map(({who,op,locks})=>[who,(op==='write'?'書く':'読む')+'・鍵 '+lockName(locks)]);
    return [...accesses,['共通の鍵',lockName(common)],['鍵だけで見た警告',warn?'あり':'なし']];
  },Object.keys(locksetCases).map(record=>({record})));
const useKey=measurement('帳面には「書くときはこの帳面の鍵を持つ」と書いてあります。書く指示だけの場合と、鍵を借りてから書く場合を、手順を動かさずに照らし合わせよう。',
  [['plan','指示書',{direct:'すぐ帳面に書く',borrow:'鍵を借りてから書き、鍵を返す'}]],({plan})=>{
    const steps=plan==='direct'?['write']:['borrow','write','return'];
    let holds=false;
    const failures=[];
    for(const step of steps){
      if(step==='write'&&!holds)failures.push('鍵を持たずに書く');
      if(step==='borrow')holds=true;
      if(step==='return')holds=false;
    }
    return [['鍵の決まりを外れたところ',failures.join('、')||'なし']];
  },[{plan:'direct'},{plan:'borrow'}]);

const look=changingConditions([lookAtRecords]);
const keys=changingConditions([useKey]);
const handoff=playEvents([{
  prompt:'帳面の最初の数は3です。まずビオに読んでもらい、次にアオが9を書いて合図を渡したあと、もう一度読んでもらおう。',
  controls:{read:'ビオが読む',write:'アオが9を書く',signal:'書き終えた合図をビオに渡す',reset:'帳面を初めの状態に戻す'},
  start:()=>({value:3,delivered:false,seen:null,afterSignal:false}),
  send(s,a){
    if(a==='reset')return {value:3,delivered:false,seen:null,afterSignal:false,note:'帳面を3に戻した。'};
    if(a==='write')return {...s,value:9,note:'アオが9と書いた。'};
    if(a==='signal')return s.value===9?{...s,delivered:true,note:'合図がビオに届いた。'}:{...s,note:'合図を送る前にアオが書き終える必要がある。'};
    return {...s,seen:s.value,afterSignal:s.delivered,note:'ビオがその時点の数を読んだ。'};
  },
  read:s=>[['今の帳面',s.value],['届いた合図',s.delivered?'あり':'なし'],['ビオが見た数',s.seen??'まだ読んでいない'],
    ['合図を受けてから読んだ',yes(s.afterSignal)]],
  checks:{
    '先に読むと書き換えの前の3が見える':s=>s.seen===3&&!s.delivered,
    '読んでから合図が届いても、読んだ数は3のまま':s=>s.seen===3&&s.delivered&&!s.afterSignal,
    '書き終えた合図の後なら9が見える':s=>s.afterSignal&&s.seen===9,
  },
}]);
const lockStages=[look,handoff,keys];
const locks={
  prompts:lockStages.map(stage=>stage.prompts[0]),
  start:stage=>lockStages[stage].start(0),
  controls:stage=>lockStages[stage].controls(0),
  apply:(s,a,stage)=>lockStages[stage].apply(s,a,0),
  view:(s,stage)=>lockStages[stage].view(s,0),
  complete:(stage,s)=>lockStages[stage].complete(0,s),
  pending:(stage,s)=>lockStages[stage].pending(0,s),
};

export const workshopLedgersAndSchedules={
  'workshop-intervening-calls':ledgers,
  'workshop-independent-iterations':jobs,
  'workshop-lock-evidence':locks,
};
