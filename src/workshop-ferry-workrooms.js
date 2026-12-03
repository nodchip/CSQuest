import {changingConditions,measurement} from './workshop-measurements.js';

const work={
 talk:{bounds:[1,2,3],actual:2,note:'追加の相談がなかった'},
 model:{bounds:[2,3,8],actual:6,note:'前の申し込みを読み直す仕事が後で加わった'},
 verify:{bounds:[1,3,5],actual:4,note:'満員の時の案内を見直した'},
};
const workLabel={talk:'相談の控えをまとめる',model:'受け付け台の見本を作る',verify:'三通りの申し込みを確かめる'};
const hours=task=>{
 const [fast,usual,slow]=work[task].bounds;
 return (fast+4*usual+slow)/6;
};
const estimate=measurement('三つの仕事に、早く済んだ場合、よくある場合、時間が掛かった場合の見積もりがあります。よくある場合を重くする見積もりと、それだけを使う見積もりを比べよう。',
 [['task','時間を数える仕事',workLabel],['method','控えの使い方',{usual:'よくある時の見積もりだけを使う',all:'早い・ふつう・遅いを使い、ふつうを四つ分数える'}]],({task,method})=>{
  const [fast,usual,slow]=work[task].bounds;
  return [['早く済んだ時と遅い時',fast+'時間から'+slow+'時間'],
   ['予定に書く時間',(method==='usual'?usual:Number(hours(task).toFixed(2)))+'時間']];
 },[{task:'talk',method:'all'},{task:'model',method:'usual'},{task:'model',method:'all'},{task:'verify',method:'all'}]);

const lookBack=measurement('仕事の時間が記録に残りました。長くかかった理由を調べ、次の見積もりにどの仕事を含め直すか考えよう。',
 [['task','予定と実際を比べる仕事',workLabel]],({task})=>{
  const {actual,note}=work[task];
  return [['記録した時間',actual+'時間'],
    ['三つの見積もりで出した値との差',Number((actual-hours(task)).toFixed(2))+'時間'],
    ['次に調べたいこと',note]];
 },Object.keys(workLabel).map(task=>({task})));

function receiveBooking(mode,left,idSeen){
 const accepted=mode==='direct'||(left>0&&!idSeen);
 return {accepted,free:left-Number(accepted),reason:accepted?'札を渡した':idSeen?'すでに受け付けた札':'満員'};
}
const book=measurement('船着き場の窓口が、空きの数を記した棚に直接書いてしまう時と、受け付けの決まりを読む係を通る時があります。空きがない時や、同じ札が二度来た時を比べよう。',
 [['mode','窓口からの頼み方',{direct:'窓口が棚へ直接書く',rules:'受け付けの係が決まりを確認して書く'}],
  ['request','旅人が持ってきた札',{open:'空きがある時に初めて頼む',closed:'満員で初めて頼む',repeat:'受け付け済みの札をもう一度出す'}]],({mode,request})=>{
  const booking=receiveBooking(mode,request==='closed'?0:1,request==='repeat');
  return [['旅人への返事',booking.reason],['棚に残った空き',booking.free+'席']];
 },[{mode:'direct',request:'closed'},{mode:'rules',request:'closed'},{mode:'rules',request:'repeat'},{mode:'rules',request:'open'}]);

const storage=measurement('倉庫で控えの置き場所が変わりました。窓口が置き場所を知る場合と、受け付けの係に札を渡す場合で、前と同じ仕事に戻れるか試そう。',
 [['mode','窓口が知っていること',{direct:'古い空きの欄を自分で開く',rules:'受け付けの係に同じ頼みをする'}],
  ['shelf','倉庫が使う棚',{old:'今までの棚',changed:'空きの控えを別の棚に移す'}]],({mode,shelf})=>[
   ['申し込みの結果',mode==='direct'&&shelf==='changed'?'古い空きの欄が見つからない':'一席の受け付けを記録した'],
   ['次に直す場所',mode==='direct'&&shelf==='changed'?'窓口にも新しい場所を知らせる':'窓口では頼む札をそのまま使える'],
 ],[{mode:'direct',shelf:'old'},{mode:'direct',shelf:'changed'},{mode:'rules',shelf:'changed'}]);

const designs={
 direct:{地図:['倉庫の棚'],窓口:['倉庫の棚'],受付:['倉庫の棚']},
 boundary:{地図:['受付の返事'],窓口:['受付の返事'],受付:['倉庫の公開札']},
};
const dependencies=measurement('席の控えの置き場所を替えます。地図、窓口、受付が棚を直接読む場合と、決まった頼み方を使う場合で、修理する札の枚数を調べよう。',
 [['design','部品がどこへ頼むか',{direct:'地図と窓口と受付が倉庫の棚を見る',
    boundary:'地図と窓口は受付、受付は倉庫の公開札を読む'}],
  ['change','変わったもの',{shelf:'倉庫の棚の場所',answer:'受付から地図や窓口へ返す札'}]],({design,change})=>{
   const affected=Object.entries(designs[design]).filter(([,links])=>links.includes(change==='shelf'?'倉庫の棚':'受付の返事')).map(([name])=>name);
   return [['外から頼む側で影響を受ける箇所',affected.length+'か所'],
    ['知らせを受け取る係',affected.join('、')||'この外側の三つは前の頼み方で動く']];
 },[{design:'direct',change:'shelf'},{design:'boundary',change:'shelf'},{design:'boundary',change:'answer'}]);

const separation=measurement('次に、案内の言葉、満員の時の決まり、保管する控えを見直します。変更ごとに、まず担当する人と確かめたいことが変わります。',
 [['work','変える仕事',{words:'表示する言葉と順番',policy:'満員の時の受け付け方',shelf:'保管する控えの置き方'}]],({work})=>[
   ['先に声をかける係',{words:'旅人へ案内する係',policy:'舟の申し込みを受け付ける係',shelf:'帳面を預かって読み直す係'}[work]],
   ['その係と試す例',{words:'受付の返事が前と同じで、新しい案内が読める',policy:'空きがある時と満員の時に期待した返事が出る',
    shelf:'前の控えも新しい控えも取り出せる'}[work]],
 ],[{work:'words'},{work:'policy'},{work:'shelf'}]);

function routeBooking(place,full){
 const steps=place==='through'?['窓口','受け付け','保管所']:['窓口','保管所'];
 const allowed=!full||!steps.includes('受け付け');
 return {steps,allowed};
}
const layers=measurement('船着き場の仕事を、旅人に返事をする所、空きを確かめる所、控えを置く所に分けました。満員の日、どこを通ると約束どおりに返事が出るか試そう。',
 [['route','窓口が申し込みを渡す先',{shortcut:'空きの控えの棚へ渡す',through:'受け付けを通ってから棚へ渡す'}],
  ['space','今の便',{full:'満員',open:'一席空いている'}]],({route,space})=>{
   const run=routeBooking(route,space==='full');
   return [['札の進み方',run.steps.join(' → ')],['申し込みの結果',run.allowed?(space==='full'?'満員なのに受け付けの札が出た':'一席を受け付けた'):'断り、別の便を案内した']];
 },[{route:'shortcut',space:'full'},{route:'through',space:'full'},{route:'through',space:'open'}]);

const structures=measurement('窓口だけでなく、行き先ごとの人数を数える仕事と、閉まった門の知らせを各係に渡す仕事があります。どこから手順を作るか仕事ごとに変えてみよう。',
 [['task','頼まれた仕事',{desk:'舟を申し込む',count:'行き先ごとの人数をまとめる',notice:'門の閉鎖を二つの係が受け取る'}],
  ['plan','初めに考えること',{route:'画面から受け付けと保管の順を決める',
   record:'どの帳面の行を合わせて数えるか決める',events:'知らせを受け取る係を先に決める'}]],({task,plan})=>{
   const works={desk:'route',count:'record',notice:'events'}[task]===plan;
   return [['今の手順で作れたもの',works?{desk:'申し込みが控えの場所に届いた',count:'行き先ごとに同じ様式で人数を出せた',
    notice:'閉鎖の札を、地図の係と広場の係が別々に受け取った'}[task]:'今回頼まれた仕事がどこで終わるか、まだ決まらない']];
 },[{task:'desk',plan:'route'},{task:'count',plan:'record'},{task:'notice',plan:'events'}]);

export const workshopFerryWorkrooms={
 'workshop-compare-three-point-effort-estimates-with-a-recorded-work-log':changingConditions([estimate,lookBack]),
 'workshop-separate-a-public-reservation-operation-from-its-storage-details':changingConditions([book,storage]),
 'workshop-trace-dependencies-and-keep-related-reservation-work-together':changingConditions([dependencies,separation]),
 'workshop-decompose-a-ferry-request-from-the-top-into-tested-layers':changingConditions([layers,structures]),
};
