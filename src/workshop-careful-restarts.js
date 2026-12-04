import {createTransaction,stepTransaction} from './transaction.js';
import {watchdogStep,watchdogTrial} from './watchdog-recovery.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const reservation=measurement('空きは四つ、予約済みはありません。三つを予約するとき、二つの数をそろえる前に止まる場合と、そろえて保存した後に止まる場合を比べよう。',
  [['stop','止まった時点',{before:'二つの数をそろえる前',after:'そろった数を保存した後'}]],({stop})=>{
    const before={...createTransaction('atomic'),committed:{A:4,B:0}};
    const actions=stop==='before'?['begin','debit','crash']:['begin','debit','crash','recover','begin','debit','credit','commit','crash'];
    const {committed}=actions.reduce(stepTransaction,before);
    return [['空き',committed.A],['予約済み',committed.B]];
  },[{stop:'before'},{stop:'after'}]);

const startGate=()=>({boat:true,known:false,open:false,last:null});
const gate={
  prompt:'水門を開くよう頼み、返事がないときの結果を記そう。次に見張りが舟を見つけた場合を確かめます。舟が通り過ぎたら、現場を見直してから水門を開いてね。',
  controls:{open:'水門を開くよう頼む',inspect:'見張りから現場の合図を受け取る',clear:'舟が通り過ぎるまで待つ',reset:'最初の水門に戻す'},
  start:startGate,
  send(s,a){
    if(a==='reset')return {...startGate(),note:'水門を調べる前に戻しました。'};
    if(a==='inspect')return {...s,known:true,last:s.boat?'舟がいると知らせが届いた':'前に舟がいないと知らせが届いた',note:'見張りから現場の知らせを受け取りました。'};
    if(a==='clear')return {...s,boat:false,known:false,last:'もう一度見張りに聞く',note:'舟が通り過ぎる時間を待ちました。改めて現場の合図を受け取りましょう。'};
    const allowed=s.known&&!s.boat;
    const last=allowed?'水門を開いた':s.known?'前に舟がいるので止めた':'現場の様子が分からないので止めた';
    return {...s,open:allowed,last,note:last+'。'};
  },
  read:s=>[['水門',s.open?'開いている':'閉じている'],['返事',s.last??'まだ頼んでいない']],
  checks:{'現場が分かるまでは開かなかった':s=>s.last==='現場の様子が分からないので止めた',
    '舟がいるときは開かなかった':s=>s.last==='前に舟がいるので止めた','舟がいないことを確かめて開いた':s=>s.open},
};

const watch=measurement('完全に止まった仕事と、4刻で進んだ合図が届く仕事があります。見張りが3刻待つ場合と5刻待つ場合を比べよう。',
  [['job','仕事',{stalled:'完全に止まった',slow:'4刻で合図が届く'}],['wait','見張りが待つ時間',{three:'3刻',five:'5刻'}]],
  ({job,wait})=>{
    const trial=watchdogTrial();
    const id=job+(wait==='three'?3:5);
    while(watchdogStep(id,trial)){}
    return [['最後に確かめた刻',trial.time],['見張りの判定',trial.reset?trial.time+'刻で止めた':'進んだ合図を受け取った']];
  },['stalled','slow'].flatMap(job=>['three','five'].map(wait=>({job,wait}))));

const resumption=measurement('台帳の数を照合したことと、見張りから水門の前に舟がいないと聞いたことを、別々に変えます。どちらの仕事を始められるか調べよう。',
  [['record','台帳',{checked:'二つの数を確かめた',unchecked:'まだ確かめていない'}],['field','水門',{waiting:'現場の合図を待っている',clear:'前に舟がいない'}]],
  ({record,field})=>[['台帳の仕事',record==='checked'?'予約を再開できる':'数を照合してから受付を開く'],
    ['水門の仕事',field==='clear'?'水門を開けられる':'現場の合図を待つ']],
  [{record:'checked',field:'waiting'},{record:'checked',field:'clear'},{record:'unchecked',field:'clear'}]);
const restartConditions=changingConditions([reservation,watch,resumption]);
const restartEvents=playEvents([gate]);
const restartType=i=>i===1?restartEvents:restartConditions;
const restartIndex=i=>Math.max(0,i-1);

const signals=measurement('返事の鐘と、注文が仕上がった印を別々に数えます。注文が止まった場合と進んだ場合を、三刻ぶん見てみよう。',
  [['state','受付の調子',{stalled:'鐘は鳴るが注文が止まった',normal:'注文も進んでいる'}]],({state})=>{
    const ticks=[1,2,3];
    const replies=ticks.map(tick=>({tick,done:state==='normal'}));
    return [['返事',replies.length+'回'],['仕上げた注文',replies.filter(reply=>reply.done).length+'件']];
  },[{state:'stalled'},{state:'normal'}]);

const startWorker=()=>({phase:0,looked:false,oil:null,ink:null});
const worker={
  prompt:'油の受付に返事を聞き、注文が進んでいないことを記そう。その係だけを交代し、残した台帳を読んでから、新しい注文が進むか確かめてね。',
  controls:{inspect:'油の受付に進んだ注文を聞く',replace:'油の受付の係だけ交代させる',load:'残した台帳を開く',send:'油を一つ頼む',reset:'交代する前に戻す'},
  start:startWorker,
  send(s,a){
    if(a==='reset')return {...startWorker(),note:'油の係を交代させる前に戻しました。'};
    if(a==='inspect')return {...s,looked:true,note:s.phase===0?'返事はありましたが、仕上がった注文はありません。':'油の係が交代してからの仕事を確認しました。'};
    if(a==='replace'&&s.phase===0&&s.looked)return {...s,phase:1,note:'油の係だけ交代しました。墨の受付は続いています。'};
    if(a==='load'&&s.phase===1)return {...s,phase:2,oil:4,ink:2,note:'油4、墨2の台帳を読みました。'};
    if(a==='send'&&s.phase===2)return {...s,phase:3,oil:s.oil+1,note:'油の新しい注文を一件、台帳に記しました。'};
    return {...s,note:'油の受付を点検し、係を交代して、台帳を読み直してから頼みましょう。'};
  },
  read:s=>[['油の台帳',s.oil??'まだ読み直していない'],['墨の台帳',s.ink??'そのまま'],['次の油の注文',s.phase===3?'一件進んだ':'進んでいない'],['墨の受付','開いている']],
  checks:{'返事があっても注文は進んでいない':s=>s.looked&&s.phase===0,'油の係だけで注文を再開した':s=>s.phase===3},
};

const scope=measurement('油の受付だけが止まる場合、道具が壊れた場合、工房全体が使えない場合を想定します。どこを交代すると仕事が戻り、開いたままにできる受付が残るか確かめよう。',
  [['fault','止まった所',{worker:'油の係だけ',tool:'油の道具',whole:'工房全体'}],['plan','再開の仕方',{worker:'油の係だけ交代',alternate:'予備の道具へ替える',whole:'別の工房へ移す'}]],
  ({fault,plan})=>{
    const results={worker:{worker:'油の受付が戻った',alternate:'係が止まったまま',whole:'別の工房で仕事を再開した'},
      tool:{worker:'道具の故障は残った',alternate:'予備の道具で続けられた',whole:'別の工房で仕事を再開した'},
      whole:{worker:'工房は開けない',alternate:'工房は開けない',whole:'別の工房で仕事を再開した'}};
    return [['仕事が戻る',results[fault][plan]],['墨の受付',fault==='whole'||plan==='whole'?'移す間は止まった':'続けられた']];
  },[{fault:'worker',plan:'worker'},{fault:'tool',plan:'worker'},{fault:'tool',plan:'alternate'},{fault:'whole',plan:'whole'}]);

const attempts=measurement('一回目に来た係は注文を終えられず、二回目の係なら一件仕上げます。一回で交代を打ち切る場合と、二回目まで試す場合を比べよう。',
  [['limit','交代を試す上限',{one:'一回まで',two:'二回まで'}]],({limit})=>{
    const trials=[false,true].slice(0,limit==='one'?1:2);
    return [['交代した回数',trials.length+'回'],['最後の結果',trials.some(Boolean)?'一件の注文を受けた':'上限に達して当番を呼んだ']];
  },[{limit:'one'},{limit:'two'}]);
const workerConditions=changingConditions([signals,scope,attempts]);
const workerEvents=playEvents([worker]);
const workerType=i=>i===1?workerEvents:workerConditions;
const workerIndex=i=>Math.max(0,i-1);

export const workshopCarefulRestarts={
  'workshop-restore-the-record-and-resume-safely':{
    prompts:[reservation.prompt,gate.prompt,watch.prompt,resumption.prompt],
    start:i=>restartType(i).start(restartIndex(i)),
    controls:i=>restartType(i).controls(restartIndex(i)),
    apply:(s,a,i)=>restartType(i).apply(s,a,restartIndex(i)),
    view:(s,i)=>restartType(i).view(s,restartIndex(i)),
    complete:(i,s)=>restartType(i).complete(restartIndex(i),s),
    pending:(i,s)=>restartType(i).pending(restartIndex(i),s),
  },
  'workshop-restart-only-the-stalled-work':{
    prompts:[signals.prompt,worker.prompt,scope.prompt,attempts.prompt],
    start:i=>workerType(i).start(workerIndex(i)),
    controls:i=>workerType(i).controls(workerIndex(i)),
    apply:(s,a,i)=>workerType(i).apply(s,a,workerIndex(i)),
    view:(s,i)=>workerType(i).view(s,workerIndex(i)),
    complete:(i,s)=>workerType(i).complete(workerIndex(i),s),
    pending:(i,s)=>workerType(i).pending(workerIndex(i),s),
  },
};
