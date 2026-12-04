import { changingConditions, measurement, playEvents } from './workshop-measurements.js';
import { explore, fits, nextState } from './workshop-se-formal-ferry.js';
import { seatOutcome } from './workshop-se-validation-models.js';

const specifications={
 wall:'「席があれば予約できる」という窓口の紙',
 model:'空席と受け付けの数、札を渡した後の二つの数を決める紙',
 rules:'模型を動かし、二つを足すと舟の席数になるかを見る',
};
const definition=measurement('窓口は「席があれば予約できる」と案内します。どこまで分かるか、旅人の紙と、席の数がどう動くかまで決めた紙で比べよう。',
 [['spec','机に広げる控え',specifications]],
 ({spec})=>{
  if(spec==='wall')return [['旅人から分かること','空席があれば申し込める。二つの数の変わり方は書いていない']];
  if(spec==='model'){
   const moved=nextState({free:2,booked:0},'book');
   return [['札を渡した後の空きと受け付け',moved.free+'席と'+moved.booked+'席']];
  }
  const states=explore();
  return [['二つの数を足して2席になる組',states.filter(fits).length+' / '+states.length+'通り']];
 },[{spec:'wall'},{spec:'model'},{spec:'rules'}]);
const limitations=measurement('舟の模型で確かめた三つの状態のうち、帳面へ書くことや、伝言が止まった時をどこまで入れたか、係の紙で確かめよう。',
 [['subject','次の係に聞かれたこと',{seats:'空席と受け付けの数',storage:'帳面を開き直すと印が残るか',network:'伝言が止まった後に札が届くか'}]],
 ({subject})=>[['この模型で読めること',{seats:'二つの数が範囲内で、足すと2席になるか調べた',
  storage:'模型に保存がないので、窓口の帳面を閉じて開く試しが要る',
  network:'模型に伝言の便はないので、止まる日を別に試す'}[subject]]],
 [{subject:'seats'},{subject:'storage'},{subject:'network'}]);

const initialChoices={stale:'先に誰かが帳面を更新した',clear:'読んだ後、誰も帳面を変えていない',repeat:'別の係の札が続けて先に届く'};
const contested=measurement('二人の係が同じ帳面を読みます。自分が読んだ印と、今の印が一致する時だけ、残席と受け付けの数を一緒に変えます。近くの係が先に書いた時も試そう。',
 [['arrival','読んだ後の窓口の様子',initialChoices]],
 ({arrival})=>{
  const attempts={clear:[0],stale:[1],repeat:[1,2,3]}[arrival];
  let revision=0,done=0,retry=0;
  for(const observed of attempts){
   if(observed===revision){done++;revision++;}
   else {retry++;revision=observed;}
  }
  return [['自分が書き換えられた回数',done+'回'],
   ['帳面の印を読み直した回数',retry+'回'],
   ['別の係が書けたか',arrival==='clear'?'先に来た係はいない':'別の係は進んだ']];
 },Object.keys(initialChoices).map(arrival=>({arrival})));

const guarantees=measurement('二人が交代で帳面を更新しました。一回で残席と受け付けを一緒に変えられたか、何度読み直しても一人が待つことがあるかを分けて確かめよう。',
 [['report','開く控え',{mark:'印が合う時に二つの数を一度に変えた',other:'別の係が先に何度も更新した',limit:'各係が何回以内に書けるかを確かめたい'}]],
 ({report})=>[['控えが伝えること',{mark:'残席と受け付けの途中の片方だけが見えることを避ける',
  other:'別の係が進んでも、最初の係が進む刻は分からない',
  limit:'どちらの係が先になる場合も、何回で進むかを別に調べる'}[report]]],
 [{report:'mark'},{report:'other'},{report:'limit'}]);

const stages=playEvents([{
 prompt:'北と南の係が、互いの準備を知らせてから一緒に働きます。二人とも待つ約束と、北から先に準備を知らせられる約束を試そう。',
 controls:{north:'北の係が、準備の札を渡す',south:'南の係が、準備の札を渡す',begin:'北が先に知らせる約束へ替える'},
 start:()=>({mode:'wait',ready:[],looked:false,note:'どちらの係も相手の札を待っています。'}),
 send(state,action) {
  if(action==='begin')return {mode:'north',ready:[],looked:false,note:'北の係が先に知らせられます。'};
  const allowed=action==='north'?state.mode==='north':state.ready.includes('north');
  if(!allowed)return {...state,looked:true,note:'先に相手の札を待っています。'};
  return {...state,ready:[...new Set([...state.ready,action])],looked:true,note:'準備の札が届きました。'};
 },
 read:state=>[['準備を知らせた係',state.ready.map(id=>id==='north'?'北':'南').join('、')||'どちらもいない'],
  ['次の仕事',state.ready.length===2?'両方の準備がそろった':state.mode==='wait'?'相手の札を待つため、どちらも進めない':'まだ準備を知らせられる係がいる']],
 checks:{'最初の取り決めで互いに待って止まる':s=>s.mode==='wait'&&s.looked,
  '北の係だけ準備を知らせた':s=>s.ready.length===1,'二人とも準備を知らせた':s=>s.ready.length===2},
},{
 prompt:'二人が準備を知らせられる模型で、まだ加えていない条件を確かめます。札が順に届く日と、遅れや紛失がある日で何を見直すか比べよう。',
 controls:{usual:'二人の札が順に届く模型',late:'札が遅れて届く別の日',lost:'札が見つからない別の日'},
 start:()=>({kind:null,note:'控えを選びます。'}),
 send(state,kind){return {kind,note:'控えを読みました。'};},
 read:state=>[['確かめること',{usual:'準備を知らせた二人は、終わった状態のまま作業を続けられる',
  late:'遅れは最初の模型に入っていない。先に来た札と待つ時間を試す',
  lost:'札が来ない時、別の知らせが必要かを試す'}[state.kind]??'まだ控えを読んでいない']],
 checks:{'もとの模型の範囲を読む':s=>s.kind==='usual','遅れを確かめる控えを読む':s=>s.kind==='late','紛失を確かめる控えを読む':s=>s.kind==='lost'},
}]);

const results = measurement('同じ舟の窓口について、二席の模型をたどる、前の帳面を一つ読んでみる、0から4の札を作ってみる、の三つを試します。どこまで確かめられたか見よう。',
 [['method','調べ方',{model:'模型で到達する席の組を調べる',saved:'以前の札を読み直す',generate:'0から4までの札を作る'}]],
 ({method})=>{
  if(method==='model')return [['調べた組の数',explore().length+'組'],['他の控え','以前の帳面を読み直す試しは別に行う']];
  if(method==='saved')return [['以前の印に対する返事',seatOutcome(0,2,true).reason],['他の控え','この札以外の並びは試していない']];
  const values=[0,1,2,3,4];
  return [['作った札',values.length+'枚'],['受け付けに通った札',values.filter(count=>seatOutcome(2,count).free<2).join('、')]];
 },[{method:'model'},{method:'saved'},{method:'generate'}]);
const evidence = measurement('次の係から、舟の窓口の三つの相談が届きました。どの試しを渡せば、聞かれたことの根拠になるか考えよう。',
 [['need','聞かれたこと',{sum:'模型で、空きと受け付けの合計はいつも二席か',
  old:'昨日の受付の印が今の窓口に出るか',range:'違う数字の札を続けて送るとどうなるか'}]],
 ({need})=>[['渡す控え',{sum:'二席の模型で辿れる席の組を全部調べた控え',
  old:'旧い札を実際の窓口へ渡して読んだ結果',
  range:'作る数字の範囲、選んだ値と返事を記録した控え'}[need]]],
 [{need:'sum'},{need:'old'},{need:'range'}]);

const enumerate=measurement('二席の舟に席を取ったり取り消したりします。初めの空席と、札が全部届いた後に出会える空き方を比べ、どの組でも二席か見よう。',
 [['view','開く模型の控え',{start:'札を渡す前',all:'受け付けと取り消しで行けるすべての組'}]],
 ({view})=>{
  const places=view==='start'?[{free:2,booked:0}]:explore();
  return [['行ける組',places.map(({free,booked})=>free+'席と'+booked+'席').join('、')],
   ['合計が2席の組',places.filter(fits).length+'通り']];
 },[{view:'start'},{view:'all'}]);

const assignments=measurement('今度は東と西の窓口に渡す最後の一席を分けます。両方とも0か1にして合計を1とします。どちらにも席を渡す約束まで足すと、満たす組が残るか比べよう。',
 [['limit','窓口の約束',{one:'東と西は各0か1、合わせて一席',both:'合わせて一席で、東と西にも一席ずつ'}]],
 ({limit})=>{
  const possible=[0,1].flatMap(east=>[0,1].map(west=>[east,west])).filter(([east,west])=>
   east+west===1&&(limit==='one'||(east===1&&west===1)));
  return [['約束に合う組',possible.length+'通り'],
   ['東と西へ渡す席',possible.map(([east,west])=>'東'+east+'・西'+west).join('、')||'該当する組はない']];
 },[{limit:'one'},{limit:'both'}]);

export const seLimitsAndProof={
 'workshop-compare-natural-language-with-a-precise-reservation-model':changingConditions([definition,limitations]),
 'workshop-reason-about-shared-state-and-progress-in-a-lock-free-design':changingConditions([contested,guarantees]),
 'workshop-check-a-circular-wait-and-a-noncircular-message-protocol-in-tlc':stages,
 'workshop-compare-a-finite-model-check-with-examples-and-safe-generated-tests':changingConditions([results,evidence]),
 'workshop-check-reservation-states-with-tlc-and-find-valid-assignments-with-z-three':changingConditions([enumerate,assignments]),
};
