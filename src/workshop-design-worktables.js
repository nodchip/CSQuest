import {changingConditions,measurement} from './workshop-measurements.js';

const worktables={
 layers:['窓口から受付、受付から棚へ','各係を順に渡って、席を一つ受け付けた'],
 extracts:['書式をそろえ、行き先を抜き出し、数をまとめる','荷札三枚から東二件と西一件をまとめた'],
 views:['旅人の操作を受ける係、帳面を持つ係、見せる係','帳面を一件変え、同じ控えを窓口と広場で見られた'],
 request:['旅人の台から、共通の台帳を持つ係へ頼む','旅人の台は返事を受け取り、今の空きを示した'],
 resources:['便を示す札を選び、いつも同じ開き方で読む','東へ行く便の札から、出発時刻と空きだけを受け取った'],
 services:['予約の台と知らせの台を別に運営する','知らせの台が止まっても、席を受け付けて控えに残せた'],
};
const styles=Object.fromEntries(Object.entries(worktables).map(([key,[name]])=>[key,name]));
const movement=measurement('同じ広場に、席を取る台、日報を作る台、帳面を二つの場所に出す台があります。札がどこを通るか順に追おう。',
 [['plan','札が通る係',{layers:styles.layers,extracts:styles.extracts,views:styles.views}]],({plan})=>{
   const sample={layers:['席一つ'],extracts:['東','東','西'],views:['窓口','広場']}[plan];
   const counted=plan==='extracts'?['東','西'].map(place=>[place,sample.filter(tag=>tag===place).length]):[];
   return [['使った見本の札',sample.join('、')],...counted,['台を動かした結果',worktables[plan][1]]];
 },[{plan:'layers'},{plan:'extracts'},{plan:'views'}]);

const locations=measurement('違う場所の係も、広場から仕事を頼めます。誰が返事を作り、どんな札で知らせを読めるか、三つの仕事を動かそう。',
 [['plan','仕事の渡し方',{request:styles.request,resources:styles.resources,services:styles.services}]],({plan})=>[
   ['仕事を渡す経路',worktables[plan][0]],['台を動かした結果',worktables[plan][1]],
 ],[{plan:'request'},{plan:'resources'},{plan:'services'}]);

const windows=['東の窓口','西の窓口','広場の台'];
const threeRules=measurement('三つの窓口では二席まで申し込めます。予約を一席までにする日、三つでそれぞれ決まりを直す場合と、共通の札を読む場合を試そう。',
 [['edit','一席までにする知らせ',{before:'まだ変更していない',partial:'東の窓口の控えだけ直す',shared:'三つの窓口が読む共通の札を直す'}],
  ['seats','旅人が頼む数',{two:'2席',one:'1席'}]],({edit,seats})=>{
   const wanted=seats==='two'?2:1;
   return windows.map((window,index)=>{
    const limit=edit==='shared'||edit==='partial'&&index===0?1:2;
    return [window,wanted<=limit?'受け付けた':'一席までと伝えた'];
   });
 },[{edit:'before',seats:'two'},{edit:'partial',seats:'two'},{edit:'shared',seats:'two'},{edit:'shared',seats:'one'}]);

const size=measurement('東の窓口だけ直したところまで戻ります。窓口を一つだけ試す場合と三つ試す場合に、それぞれどこまで分かるか確かめよう。',
 [['plan','変更したあとに試す所',{only:'東の窓口で同じ一件を頼む',multi:'三つの窓口で上限前後と控えの再開を試す'}]],({plan})=>[
   ['気づいたこと',plan==='multi'?'同じ人数でも窓口で返事が違うと分かった':'東の窓口の通常の返事だけ分かった'],
   ['次に確かめること',plan==='multi'?'前の控えでも同じ条件で読めるか':'ほかの窓口で上限が同じか'],
 ],[{plan:'only'},{plan:'multi'}]);

const requestCards=measurement('旅人と荷物を二つの窓口で受け付けます。窓口ごとに便と数の置き場所が違う時と、同じ札で頼める時を比べよう。',
 [['desk','申し込むもの',{seat:'舟の席',cargo:'荷物の置き場'}],
  ['format','窓口の用紙',{different:'席と荷物で札の並びを変える',same:'どちらも、先に便、次に申し込む数を書く'}]],({desk,format})=>{
   const mismatch=desk==='cargo'&&format==='different';
   const accepted=!mismatch;
   return [['渡した札','東行きの便、2つ'],
    ['窓口の返事',accepted?'控えは東38番。受け付けました':'便に「2つ」が入り、行き先が決められません']];
 },[{desk:'seat',format:'different'},{desk:'cargo',format:'different'},{desk:'cargo',format:'same'},{desk:'seat',format:'same'}]);

const extend=measurement('申し込みが終わったら、変更した時に同じ番号を使います。今の旅人は知らせも頼みたがり、前の札を持つ旅人は今までと同じように使いたいそうです。',
 [['card','旅人の札',{old:'いつもの便と人数の札',note:'変更を知らせてほしい印を足した札'}],
  ['choice','新しく決める欄',{required:'知らせの印がない札を断る',optional:'希望する人だけ知らせの印を足す'}]],({card,choice})=>{
   const accepted=card==='note'||choice==='optional';
   return [['申し込みの結果',accepted?'控えは東38番':'知らせの印がなく、申し込めない'],
    ['変更を頼む時',accepted?'同じ東38番の控えを渡せる':'控えが発行されない'],
    ['知らせの送り先',accepted&&card==='note'?'希望した席の変更を知らせる':'新しい知らせは頼んでいない']];
 },[{card:'old',choice:'required'},{card:'old',choice:'optional'},{card:'note',choice:'optional'}]);

function tryBooking(plan,room) {
 const seatHeld=true;
 const baggage=room==='space';
 const confirmed=seatHeld&&baggage;
 const finished=confirmed||plan!=='wait';
 return {confirmed,seat:confirmed||!finished?0:1,baggage,waiting:!finished};
}
const pair=measurement('旅人は一席と、荷物を置く場所を一つ頼みました。両方を受け付けられる時、片方が空いていない時に、どんな返事が届くか試そう。',
 [['room','荷物を置く所',{space:'空きがある',full:'空きがない'}],
  ['plan','席と荷物の頼み方',{together:'同じ帳面で両方そろったら確定',back:'先に席を押さえ、荷物が無理なら席を戻す',
    wait:'席を押さえ、戻せたか確かめられるまで待つ'}]],({room,plan})=>{
   const result=tryBooking(plan,room);
   return [['旅人への返事',result.confirmed?'席と荷物の両方を確定した':result.waiting?
    '荷物は置けない。席が戻ったかは確認中':'荷物を置けないので席の確定もない'],
    ['今の空き',result.seat+'席'],['荷物の置き場',result.baggage?'受け付けた':'受け付けていない']];
 },[{room:'space',plan:'together'},{room:'full',plan:'together'},
    {room:'full',plan:'back'},{room:'full',plan:'wait'}]);

const retry=measurement('荷物を届ける約束はできたのに、旅人に返事が届きませんでした。同じ番号で前の控えを探してから返事をする場合と、新しい申し込みにする場合を比べよう。',
 [['plan','もう一度届いたら行うこと',{again:'新しい申し込みとして受け取る',match:'同じ申し込みの番号で前の返事を探す'}]],({plan})=>{
   const receipts=new Set(['east38',plan==='match'?'east38':'east39']);
   return [['帳面で受け付けた申し込み',receipts.size+'件'],
     ['旅人への返事',receipts.size===1?'前と同じ申し込みの返事を届ける':'同じ人に二枚の成立した札が出てしまう']];
 },[{plan:'again'},{plan:'match'}]);

export const workshopDesignWorktables={
 'workshop-recognize-six-architecture-styles-from-the-way-components-communicate':changingConditions([movement,locations]),
 'workshop-distinguish-correct-behavior-from-design-smells-in-a-growing-system':changingConditions([threeRules,size]),
 'workshop-compare-an-api-for-consistency-composition-and-extending-it':changingConditions([requestCards,extend]),
 'workshop-compose-two-reservation-operations-with-a-clear-failure-outcome':changingConditions([pair,retry]),
};
