import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const stages={
 origin:'門番の控えの時刻を読む',weather:'古い控えで道案内を試す',paint:'札に絵を描く',deliver:'札を広場へ運んで試す',
};
const workOrder={
 prompt:'広場の案内を作ります。西門の閉鎖は旅人を危ない道へ向かわせるので、まず古い控えで何が起きるか調べたいそうです。順番に仕事を進め、広場へ運ぶ前に備えよう。',
 controls:{...stages,reset:'仕事の順番を初めに戻す'},
 start:()=>({steps:[], note:''}),
 send(state,action){
  if(action==='reset')return {steps:[],note:'机に仕事の札を並べ直しました。'};
  if(state.steps.includes(action))return {...state,note:'その仕事はもう終わっています。'};
  if(action==='weather'&&!state.steps.includes('origin'))return {...state,note:'いつの控えか、先に門番に聞きます。'};
  if(action==='deliver'&&(!state.steps.includes('weather')||!state.steps.includes('paint')))return {...state,note:'古い控えでの試しと絵の準備をしてから運びます。'};
  return {steps:[...state.steps,action],note:stages[action]+'。その仕事を終えました。'};
 },
 read({steps}){
   const early=steps.indexOf('weather');
   return [['先に取りかかったこと',steps.length?stages[steps[0]]:'まだ仕事を始めていない'],
    ['古い控えでの試し',early<0?'門が閉まった日にどうなるか未確認':early<steps.indexOf('paint')||!steps.includes('paint')?
      '絵を仕上げる前に、閉まった門を案内するおそれが分かった':'絵を仕上げてから前の案内が危ないと分かった'],
    ['広場へ運べるか',steps.includes('deliver')?'広場で受け付けまで試せた':'まだ広場へ運んでいない']];
 },
 checks:{'古い控えを絵の仕上げより先に試して広場へ運ぶ':({steps})=>steps.includes('deliver')&&steps.indexOf('weather')<steps.indexOf('paint')},
};

const closure=measurement('古い案内では西門は開いていましたが、いまは閉鎖中です。いつの控えか読めないまま旅人を案内する場合と、門番へ先に聞く場合を比べよう。',
 [['record','手元にある控え',{stale:'朝の控え',fresh:'今の門番から届いた控え'}],
  ['plan','旅人に見せる札',{old:'いま読める控えの道だけを書き写す',time:'確認時刻を示し、古い時は東門の案内所へ'}]],({record,plan})=>{
   const current=record==='fresh';
   return [['旅人に出る案内',current?'西門は閉鎖。東門へ':plan==='time'?'朝の控えなので、いまは東門の案内所へ':
     '西門は開いていると表示した'],
    ['今は閉まった西門に向かうか',!current&&plan==='old'?'閉まった西門へ向かった':'西門には向かわなかった']];
 },[{record:'stale',plan:'old'},{record:'stale',plan:'time'},{record:'fresh',plan:'time'}]);

const initial=()=>({seats:1,status:'none',note:''});
const board={
 prompt:'舟には一席だけ残っています。頼まれた札を二度受け取っても、同じ旅人に席を二度渡さないよう、順番に窓口を動かそう。',
 controls:{send:'小屋の窓口から一人分を頼む',again:'返事を待つ旅人が同じ札を送り直す',other:'別の旅人が新しい札を届ける'},
 start:initial,
 send(state,action){
  if(action==='again'&&state.status!=='reserved')return {...state,note:'先に最初の申し込みを受け取りましょう。'};
  if(action==='again')return {...state,note:'同じ控えを見つけた。同じ予約の返事を届けます。',status:'reserved',repeated:true};
  if(action==='other'&&state.seats===0)return {...state,note:'別の旅人には満員と伝えました。',refused:true};
  if(action==='other')return {...state,note:'先に小屋の旅人から届く札を調べましょう。'};
  if(state.seats===0)return {...state,note:'小屋からの申し込みは、すでに控えにあります。'};
  return {...state,seats:0,status:'reserved',note:'初めて届いた札で、最後の席を一つ渡しました。'};
 },
 read(state){return [['舟の空き',state.seats+'席'],
   ['小屋から来た人への返事',state.status==='reserved'?'受け付けた控えが一件':'まだ受け付けていない'],
   ['同じ札がもう一度届いた時',state.repeated?'同じ予約の返事を届け直した':'送り直した札はまだ試していない'],
   ['別の旅人への返事',state.refused?'満員なので次の便を案内した':'別の旅人の札はまだ調べていない']];},
 checks:{'同じ旅人の送り直しを受け取っても席は一度だけ渡す':state=>state.repeated&&state.seats===0,
  '別の旅人には満員と伝える':state=>state.refused&&state.seats===0},
};

const writeRules=measurement('次の窓口でも同じ返事ができるよう、使った札と帳面を残します。申し込みと送り直しが分かる控えに何を書くか選ぼう。',
 [['plan','あとで読む係に渡す控え',{status:'今の空きと受け付けた人数',
  process:'受付の印、返事、空きが変わる条件、未決の取り消し'}]],({plan})=>[
   ['同じ札を見分けられるか',plan==='process'?'札の印で、受け付け済みか確かめられる':'同じ人が送り直したか分からない'],
   ['取り消しを受けた時',plan==='process'?'まだ決めていないことを先に相談する':'どうするか控えに書かれていない'],
 ],[{plan:'status'},{plan:'process'}]);

const prototype=measurement('紙の受け付け台を組み立てます。舟に空きがある時、満員の時、別の便も満員の時の三つで、どの札を置くと旅人が次に進めるか試そう。',
 [['boat','申し込んだ舟',{open:'一席空いている',full:'満員、次の便に空きあり',none:'満員、次の便も満員'}],
  ['page','置く札',{one:'満員の知らせだけ',next:'満員の知らせと次の便',leave:'次の便と、後から調べ直す札'}]],({boat,page})=>[
   ['舟の返事',boat==='open'?'予約の札を一枚受け取った':'満員なので席は取れなかった'],
   ['旅人ができること',boat==='open'?'予約できた便を確かめる':page==='one'?'満員だと分かったが次が見えない':
     boat==='full'?'次の便の空きを確かめられた':page==='leave'?'後から調べ直せると分かって帰れた':
      '次も満員で、どこで調べ直せるか分からない'],
 ],[{boat:'open',page:'one'},{boat:'full',page:'one'},{boat:'full',page:'next'},
    {boat:'none',page:'next'},{boat:'none',page:'leave'}]);

const present=measurement('組合が受け取る前に、旅人に紙の試作を触ってもらいました。一人の結果だけで終わる場合と、三つの返事を控える場合を比べよう。',
 [['plan','組合へ渡す控え',{open:'受け付けられた例だけ',all:'受け付け、別の便、後で調べ直した人の例を残す'}]],({plan})=>[
   ['組合が分かったこと',plan==='all'?'満員でもどこに戻るかまで試した':'空きがある時に予約できることだけ試した'],
   ['次に調べられること',plan==='all'?'別の便も満員だった人が相談へ行けたか':'満員の時の使い方'],
 ],[{plan:'open'},{plan:'all'}]);

const count=measurement('舟の混雑で、一度に申し込める上限が2席から1席になりました。札の見た目だけを直す場合と、帳面を更新する条件まで直す場合を、新しい札と昔の控えで試そう。',
 [['rule','直した所',{sign:'窓口の札を一席までに替える',ledger:'窓口と新しい申し込みを受ける台を一席までにする'}],
  ['ticket','申し込みを出した時',{now:'切り替えた後に2席を頼む',one:'切り替えた後に1席を頼む',old:'切り替える前の2席を読み直す'}]],({rule,ticket})=>{
   const accepted=ticket!=='now'||rule==='sign';
   const seats=ticket==='one'?1:2;
   return [['窓口の帳面',ticket==='old'?'前に受け付けた2席が残っている':accepted?'新しく'+seats+'席受け付けた':'2席の新しい申し込みを断った'],
    ['旅人への案内',ticket==='old'?'古い控えはそのまま読める':accepted?'受け付け番号を渡す':'今は一度に1席と知らせる']];
 },[{rule:'sign',ticket:'now'},{rule:'ledger',ticket:'now'},{rule:'ledger',ticket:'one'},{rule:'ledger',ticket:'old'}]);

const revert=measurement('港で混雑が落ち着いた時、上限は元に戻せます。前の控えを壊さず、新しい受付だけ元の数に戻ることを試そう。',
 [['plan','混雑した日の決まりの戻し方',{screen:'札の表示だけ2席に戻す',both:'札と、新しく受ける数の決まりを2席に戻す'}]],({plan})=>[
   ['新しく二席を申し込んだ時',plan==='both'?'2席の札を受け取った':'札には2席とあるが申し込みを断られた'],
   ['昔の二席の控え','引き続き2席と読める'],
 ],[{plan:'screen'},{plan:'both'}]);

function pair(first,second){
 const scenes=[playEvents([first]),changingConditions([second])];
 return {
  prompts:scenes.map(scene=>scene.prompts[0]),
  start:stage=>scenes[stage].start(0),
  controls:stage=>scenes[stage].controls(0),
  apply:(state,action,stage)=>scenes[stage].apply(state,action,0),
  complete:(stage,state)=>scenes[stage].complete(0,state),
  pending:(stage,state)=>scenes[stage].pending(0,state),
  view:(state,stage)=>scenes[stage].view(state,0),
 };
}

export const workshopFerryPlans={
 'workshop-schedule-early-tests-for-the-riskiest-route-requirements':pair(workOrder,closure),
 'workshop-assemble-a-reservation-specification-from-checkable-state-transitions':pair(board,writeRules),
 'workshop-assemble-and-use-a-ferry-reservation-mockup-to-confirm-a-requirement':changingConditions([prototype,present]),
 'workshop-trace-a-new-boat-reservation-cap-through-tests-and-saved-records':changingConditions([count,revert]),
};
