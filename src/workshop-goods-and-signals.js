import {priorityInterruptReplay,priorityInterruptStep} from './interrupt-priority.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const present={empty:'まだ荷を出していない',offer:'荷Aを出している'};
const recipient={wait:'まだ空いていない',ready:'受け取れる'};
const checkSignals=measurement('荷を渡すには、渡し手が荷を出し、受け手が手を空けている必要があります。二つの合図を替え、一刻進めて、荷がどちらに残るか調べよう。',
  [['offer','渡し手の合図',present],['ready','受け手の合図',recipient]],({offer,ready})=>{
    const took=offer==='offer'&&ready==='ready';
    return [['受け手の控え',took?'荷Aを一つ受け取った':'受取りなし'],
      ['渡し手に残った荷',!took&&offer==='offer'?'荷A':'なし']];
  },Object.keys(present).flatMap(offer=>Object.keys(recipient).map(ready=>({offer,ready}))));
const allParcels=['A','B','C'];
const startHatch=()=>({slot:[],sender:['A','B'],received:[],ready:false,moment:0,held:false,swap:false});
function hatchTick(state,capacity){
  const slot=state.slot.slice(),sender=state.sender.slice(),received=state.received.slice();
  const sent=state.ready&&slot.length>0;
  if(sent)received.push(slot.shift());
  const accepts=slot.length<capacity&&sender.length>0;
  if(accepts)slot.push(sender.shift());
  return {...state,slot,sender,received,moment:state.moment+1,
    held:state.held||(!sent&&state.slot.length===capacity&&state.sender.length>0),
    swap:state.swap||(sent&&accepts)};
}
const hatchRead=s=>[['受け口の荷',s.slot.join('、')||'空'],['渡し手に残った荷',s.sender.join('、')||'なし'],
  ['受け手の控え',s.received.join('、')||'まだなし'],['進めた刻',s.moment]];
const oneHatch={
  prompt:'中に置ける荷は一つ。受け手が忙しいまま二刻進め、Aが受け口に、Bが渡し手に残るか見てね。そのあと受け取れるようにして、Aを渡すときBも中へ入るか確かめよう。',
  controls:{wait:'受け手を待たせる',ready:'受け手の手を空ける',tick:'一刻進めて受け渡す',reset:'荷AとBを渡し手に戻す'},
  start:startHatch,
  send(s,a){
    if(a==='reset')return {...startHatch(),note:'荷AとBを渡し手に戻しました。'};
    if(a==='tick'){
      const next=hatchTick(s,1);
      return {...next,note:next.swap&&!s.swap?'受け手にAを渡すのと同じ刻に、Bを口に入れました。':'受け渡しを一刻進めました。'};
    }
    return {...s,ready:a==='ready',note:a==='ready'?'受け手が手を空けました。':'受け手はまだ忙しいままです。'};
  },
  read:hatchRead,
  checks:{'受け口にAを入れてBを待たせる':s=>s.held&&s.received.length===0,'Aを渡した刻にBを入れる':s=>s.swap&&s.received.length===1,
    'A、Bの順で一度ずつ渡す':s=>s.received.join()==='A,B'&&!s.slot.length},
};
const resizeHatch=measurement('受け手は三刻のあいだ荷を取れません。その間に、渡し手にはA、B、Cが順に来ます。一枠と二枠に替え、どこにどの荷が残るか比べよう。',
  [['space','受け口の枠',{one:'一枠',two:'二枠'}],['state','確かめる時',{wait:'三刻待たせたところ',drain:'受け手の手を空けたあと'}]],({space,state})=>{
    const capacity=space==='one'?1:2;
    let hatch={...startHatch(),sender:allParcels};
    for(let moment=0;moment<3;moment++)hatch=hatchTick(hatch,capacity);
    if(state==='drain'){
      hatch={...hatch,ready:true};
      while(hatch.slot.length||hatch.sender.length)hatch=hatchTick(hatch,capacity);
    }
    return hatchRead(hatch);
  },['one','two'].flatMap(space=>['wait','drain'].map(state=>({space,state}))));
const countPasses=measurement('受け手が忙しい間、渡し手は荷を変えずに合図を続けます。受け手の手を空ける時刻を替え、合図を出した刻と、本当に荷を渡した刻を数えよう。',
  [['pause','受け手が忙しい長さ',{one:'一刻目だけ',three:'はじめの三刻'}]],({pause})=>{
    const delay=pause==='one'?1:3;
    let s=startHatch(),signals=0;
    while(s.received.length<2){
      if(s.sender.length)signals++;
      s=hatchTick({...s,ready:s.moment>=delay},1);
    }
    return [['渡し手が合図を出していた刻',signals],['実際に渡した荷の数',s.received.length],['受け取った順',s.received.join('、')]];
  },[{pause:'one'},{pause:'three'}]);
const hatchEvents=playEvents([oneHatch]);
const hatchMeasurements=changingConditions([checkSignals,resizeHatch,countPasses]);
const hatchType=i=>i===1?hatchEvents:hatchMeasurements;
const hatchIndex=i=>[0,0,1,2][i];

const statusStart=()=>({polls:0,ready:false,read:0,value:123,denied:false});
const statusHatch={
  prompt:'古い台帳には123とあります。窓の準備が整うまで、台帳を書き換えないでね。合図を三回確かめ、札を受け取った直後に同じ札をもう一度取れるかも試そう。',
  controls:{check:'準備の合図を確かめる',take:'窓から札を取る'},
  start:statusStart,
  send(s,a){
    if(a==='check'){
      const polls=s.polls+1;
      return {...s,polls,ready:!s.read&&polls>=3,note:'準備の合図を確かめました。'};
    }
    if(!s.ready)return {...s,denied:true,note:'準備の合図がないため、札は受け取れません。'};
    return {...s,ready:false,read:s.read+1,value:65,denied:false,note:'窓の札を一度受け取り、台帳に数を記しました。'};
  },
  read:s=>[['確かめた回数',s.polls],['準備の合図',s.ready?'出た':'まだない'],['札を取った回数',s.read],['台帳にある数',s.value]],
  checks:{'準備前には札を取れない':s=>s.denied&&!s.read,
    '合図が出たので一度受け取る':s=>s.read===1&&!s.denied,
    '同じ札を二度取れないことを確かめる':s=>s.read===1&&s.denied},
};
function waitForSlip(arrivesAt,limit){
  let polls=0;
  while(polls<limit){
    polls++;
    if(polls===arrivesAt)return {polls,reads:1,value:65};
  }
  return {polls,reads:0,value:123};
}
const repeats=measurement('窓の準備は三回目の確認で整うと言われました。確かめに行ける回数が一、二、三と違う場合に、いつ札を受け取り、古い台帳はどうなるか比べよう。',
  [['limit','確認できる回数',{1:'一回まで',2:'二回まで',3:'三回まで'}]],({limit})=>{
    const s=waitForSlip(3,Number(limit));
    return [['確かめた回数',s.polls],['札を取った回数',s.reads],['台帳にある数',s.value]];
  },[{limit:1},{limit:2},{limit:3}]);
const limits=measurement('窓は普段なら三回目に開きます。今日は四回まで確認します。窓が開かない日には、前の台帳を残したまま、いつ待つのをやめるか試そう。',
  [['day','窓の様子',{normal:'三回目に窓が開く',shut:'四回確かめても開かない'}]],({day})=>{
    const s=waitForSlip(day==='normal'?3:Infinity,4);
    return [['確かめた回数',s.polls],['札を取った回数',s.reads],['台帳にある数',s.value],['受け取りへの返事',s.reads?'札を受け取った':'待つ時間が切れた']];
  },[{day:'normal'},{day:'shut'}]);
const carrierWays={poll:'窓をのぞいて係が札を運ぶ',notice:'鐘を聞いて係が札を運ぶ',automatic:'運び役が札を運んで、終わったら鐘を鳴らす'};
const carrier=measurement('鐘で知らせる役と、窓から札を運ぶ役は同じとは限りません。三通りのやり方で、鐘や窓を確かめた時と、台帳へ札が入る時に、誰が働いたか見よう。',
  [['plan','札を運ぶ手順',carrierWays]],({plan})=>{
    const told=plan==='poll'?'係が窓の合図を見た':'鐘の知らせを受け取った';
    const mover=plan==='automatic'?'運び役':'窓口の係';
    const transferred=plan==='automatic'?65:null;
    return [['準備を知らせた方法',told],['知らせを知った時点の台帳',transferred??'まだ札がない'],['札を運んだ人',mover],['運んだあとの数',transferred??65]];
  },Object.keys(carrierWays).map(plan=>({plan})));
const statusEvents=playEvents([statusHatch]);
const statuses=changingConditions([repeats,limits,carrier]);
const statusType=i=>i?statuses:statusEvents;
const statusIndex=i=>Math.max(0,i-1);

const statusBell=measurement('来たという合図を知らせの道へ、札は荷を受け取る小窓へ通します。どちらか一つしか調べない場合と、両方を順に確かめる場合で、台帳に何が残るか見よう。',
  [['check','確かめる道',{flag:'鐘の道だけ',slip:'札の小窓だけ',both:'鐘を聞いてから札の窓へ行く'}]],({check})=>{
    const notified=check!=='slip',read=check!=='flag';
    return [['鐘の知らせ',notified?'荷が来た':'聞いていない'],['窓から持ち帰った札',read?'青の荷札':'取っていない']];
  },['flag','slip','both'].map(check=>({check})));
const irqNumber={water:3,fire:4};
const handlerWords={water:0x08000201,fire:0x08000241};
const handIndex=measurement('水鐘は三番、火鐘は四番と呼ばれます。本棚の手前には鐘とは別の十六枠があり、鐘の札はその先にあります。鐘番号だけで探した場合と、本棚の十六枠を数えてから探した場合を比べよう。',
  [['bell','探す鐘',{water:'水鐘',fire:'火鐘'}],['offset','棚を探す時',{only:'鐘の番号だけ進む',slots:'手前の十六枠も進む'}]],({bell,offset})=>{
    const index=irqNumber[bell]+(offset==='slots'?16:0);
    const shelf=0x08000000+4*index;
    const word=offset==='slots'?handlerWords[bell]:0;
    const mark=word&~1;
    return [['見た札の位置',index+'番目'],['棚の札に書いてある印',word?word.toLocaleString('ja-JP'):'鐘の札はなかった'],
      ['札を見た棚',shelf.toLocaleString('ja-JP')+'番'],['向かう場所',word?mark.toLocaleString('ja-JP')+'番':'まだ分からない']];
  },['water','fire'].flatMap(bell=>['only','slots'].map(offset=>({bell,offset}))));
const nestedHandoff={
  prompt:'最初は水鐘だけが鳴ります。水鐘に応じている最中に火鐘を鳴らし、火鐘を先に終えてから水鐘へ戻ろう。別の試行では、両方の鐘が聞こえてから受付を開け、どちらに先に向かうか調べます。',
  controls:{stop:'最初は知らせを待たせる',water:'水鐘を鳴らす',fire:'火鐘を鳴らす',open:'受付を開ける',
    guess:'火鐘が先に終わる見込みを札に記す',first:'水鐘の部屋へ行く',second:'火鐘の部屋へ行く',finish:'今の知らせへの応対を終える',reset:'鐘が鳴る前に戻す'},
  start:()=>({mode:'nested',history:[]}),
  send(s,a){
    if(a==='reset')return {mode:'nested',history:[],note:'鐘が鳴る前に戻りました。'};
    if(a==='stop'&&!s.history.length)return {mode:'queued',history:[],note:'窓口はあとで開けることにしました。'};
    const action={water:'arrive:low',fire:'arrive:high',open:'unmask',guess:'predict:high',first:'vector:32',second:'vector:48',finish:'finish'}[a];
    if(!action)return {...s,note:'鐘が鳴ってからは、受付を始める前の状態に戻せません。'};
    const next=priorityInterruptStep(s.mode,s.history,action);
    return {...s,history:next.ok?next.history:s.history,note:next.ok?next.message:'待っている鐘と、いま応じている鐘を確かめましょう。'};
  },
  read:s=>{
    const trial=priorityInterruptReplay(s.mode,s.history);
    const names={low:'水鐘',high:'火鐘'};
    return [['いま応じている鐘',names[trial.stack.at(-1)]??'元の仕事'],['待っている鐘',trial.pending.map(id=>names[id]).join('、')||'なし'],
      ['終わった順',trial.finished.map(id=>names[id]).join('、')||'まだなし'],['窓口',trial.masked?'待たせている':'開いている']];
  },
  checks:{'水鐘へ戻れることを確かめる':s=>s.mode==='nested'&&priorityInterruptReplay(s.mode,s.history).done,
    '受付を開けるまで両方の知らせを待たせる':s=>s.mode==='queued'&&priorityInterruptReplay(s.mode,s.history).pending.length===2,
    '受付を開けて火鐘から応じる':s=>s.mode==='queued'&&priorityInterruptReplay(s.mode,s.history).done},
};
const cleanWork=measurement('鐘が鳴ったとき、受け取れる荷と、荷の札を読み終えたかを確かめます。荷札の整理もすべてその場でする場合と、札だけ受け取って整理を後で行う場合を比べよう。',
  [['work','鐘に応じて行うこと',{noCargo:'荷がない窓から古い札を取る',all:'荷札を取り、並べ替えるまで窓口にいる',later:'荷札を控え、並べ替えは後にする'}]],({work})=>{
    const available=work!=='noCargo';
    const first=1+(available?1:0),sorting=available?4:0;
    return [['台帳に置いた新しい札',available?'荷の札を一枚置いた':'準備ができていないので置けない'],
      ['窓口が空くまで',first+(work==='all'?sorting:0)+'刻'],['普通の仕事に戻ってから使う時間',work==='later'?sorting+'刻':'なし']];
  },['noCargo','all','later'].map(work=>({work})));
const bellSteps=playEvents([nestedHandoff]);
const bellCheck=changingConditions([statusBell,handIndex,cleanWork]);
const priorityType=i=>i===2?bellSteps:bellCheck;
const priorityIndex=i=>[0,1,0,2][i];

const instruments={key:'文字を入れる板',pointer:'場所を指す道具',image:'絵を取り込む鏡',temperature:'熱を測る棒',screen:'数字を見せる板',chime:'音で知らせる鐘',motor:'窓を動かす取っ手'};
const instrumentInputs=measurement('文字、場所、絵、熱を受け取る道具があり、人に知らせたり窓を動かしたりする道具もあります。机につなぐ道具を替えて、何が机に届き、何が机から返るか調べよう。',
  [['tool','机とつなぐ道具',instruments]],({tool})=>{
    const inbound={key:'押した文字の知らせ',pointer:'指した場所',image:'鏡で写した絵',temperature:'測った熱の数'}[tool];
    const outbound={screen:'人が読める表示',chime:'人に届く音',motor:'窓を動かす力'}[tool];
    return [['道具の向き',inbound?'机へ知らせを送る':'机から決まりを受け取る'],['入る知らせや外へ返るもの',inbound??outbound]];
  },Object.keys(instruments).map(tool=>({tool})));
const entryStart=()=>({text:'',key:'まだ押していない',where:null,shown:null});
const writingDesk={
  prompt:'文字の板で同じ場所を押しても、切替の印を押すと大きな字になります。小さなaと大きなAを入れ、決定する場所を指して、表示された文字を確かめよう。',
  controls:{small:'aの位置を押す',large:'切替の印とaの位置を押す',point:'指す道具で決定の札を押す',
    accept:'文字の板で決定する',reset:'文字の板を空にする'},
  start:entryStart,
  send(s,a){
    if(a==='reset')return {...entryStart(),note:'文字の板を空にしました。'};
    if(a==='small'||a==='large'){
      const key=a==='small'?'a':'A';
      return {...s,text:s.text+key,key,where:'aの位置',note:'同じ場所から'+key+'の知らせが入りました。'};
    }
    return {...s,shown:s.text,where:a==='point'?'指す道具':'文字の板の決定',note:'確定した文字を表示の板へ送りました。'};
  },
  read:s=>[['さっき届いた文字',s.key],['さっき操作したもの',s.where??'なし'],['途中の文字',s.text||'まだない'],['表示で確定した文字',s.shown??'まだない']],
  checks:{'小さな字の合図':s=>s.key==='a','大きな字の合図':s=>s.key==='A',
    '指す道具でaAを確定する':s=>s.shown==='aA'&&s.where==='指す道具',
    '文字の板からもaAを確定する':s=>s.shown==='aA'&&s.where==='文字の板の決定'},
};
const windowRoute=measurement('温室は50度より高いときに窓を開けます。測った温度と窓へ送った合図と、窓が本当に動いたかを別々に見ます。動く取っ手と、固くなった取っ手で試そう。',
  [['temp','熱を測った数',{48:'48度',52:'52度'}],['lever','窓の取っ手',{moves:'動く取っ手',stuck:'固まった取っ手'}]],({temp,lever})=>{
    const open=Number(temp)>50;
    const moved=open&&lever==='moves';
    return [['測った温度',temp+'度'],['窓へ送った合図',open?'開ける':'閉じたままにする'],['実際の窓',moved?'開いた':'閉じたまま']];
  },[{temp:48,lever:'moves'},{temp:52,lever:'moves'},{temp:52,lever:'stuck'}]);
const alternatives=measurement('温度が届かないとき、前に読んだ52度をそのまま使うか、温室を見に行くように知らせるか決めます。新しい温度があるときとないときで、窓をどう動かすか試そう。',
  [['reading','測った知らせ',{fresh:'新しい52度が届いた',missing:'新しい数が届かない'}],['rule','数が届かないときの決まり',{hold:'止めて人に知らせる',old:'前の52度をそのまま使う'}]],({reading,rule})=>{
    const heat=reading==='fresh'||rule==='old'?52:null;
    return [['現在の温度として読んだ数',heat??'まだ分からない'],['窓へ送った合図',heat===null?'直接動かさず温室を見に行くよう知らせた':'開ける'],
      ['新しい値を使ったか',reading==='fresh'?'使った':'使っていない']];
  },[{reading:'fresh',rule:'hold'},{reading:'missing',rule:'old'},{reading:'missing',rule:'hold'}]);
const windowPlans=changingConditions([instrumentInputs,windowRoute,alternatives]);
const entryEvents=playEvents([writingDesk]);
const deviceType=i=>i===1?entryEvents:windowPlans;
const deviceIndex=i=>[0,0,1,2][i];

export const workshopGoodsAndSignals={
  'workshop-pass-each-parcel-once-through-the-hatch':{
    prompts:[checkSignals.prompt,oneHatch.prompt,resizeHatch.prompt,countPasses.prompt],
    start:i=>hatchType(i).start(hatchIndex(i)),
    controls:i=>hatchType(i).controls(hatchIndex(i)),
    apply:(s,a,i)=>hatchType(i).apply(s,a,hatchIndex(i)),
    view:(s,i)=>hatchType(i).view(s,hatchIndex(i)),
    complete:(i,s)=>hatchType(i).complete(hatchIndex(i),s),
    pending:(i,s)=>hatchType(i).pending(hatchIndex(i),s),
  },
  'workshop-read-the-status-before-taking-the-parcel':{
    prompts:[statusHatch.prompt,repeats.prompt,limits.prompt,carrier.prompt],
    start:i=>statusType(i).start(statusIndex(i)),
    controls:i=>statusType(i).controls(statusIndex(i)),
    apply:(s,a,i)=>statusType(i).apply(s,a,statusIndex(i)),
    view:(s,i)=>statusType(i).view(s,statusIndex(i)),
    complete:(i,s)=>statusType(i).complete(statusIndex(i),s),
    pending:(i,s)=>statusType(i).pending(statusIndex(i),s),
  },
  'workshop-choose-which-bell-to-answer-first':{
    prompts:[statusBell.prompt,handIndex.prompt,nestedHandoff.prompt,cleanWork.prompt],
    start:i=>priorityType(i).start(priorityIndex(i)),
    controls:i=>priorityType(i).controls(priorityIndex(i)),
    apply:(s,a,i)=>priorityType(i).apply(s,a,priorityIndex(i)),
    view:(s,i)=>priorityType(i).view(s,priorityIndex(i)),
    complete:(i,s)=>priorityType(i).complete(priorityIndex(i),s),
    pending:(i,s)=>priorityType(i).pending(priorityIndex(i),s),
  },
  'workshop-match-the-devices-to-what-they-sense-and-do':{
    prompts:[instrumentInputs.prompt,writingDesk.prompt,windowRoute.prompt,alternatives.prompt],
    start:i=>deviceType(i).start(deviceIndex(i)),
    controls:i=>deviceType(i).controls(deviceIndex(i)),
    apply:(s,a,i)=>deviceType(i).apply(s,a,deviceIndex(i)),
    view:(s,i)=>deviceType(i).view(s,deviceIndex(i)),
    complete:(i,s)=>deviceType(i).complete(deviceIndex(i),s),
    pending:(i,s)=>deviceType(i).pending(deviceIndex(i),s),
  },
};
