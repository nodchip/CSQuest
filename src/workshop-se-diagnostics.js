import { changingConditions, measurement } from './workshop-measurements.js';

const records={
 fresh:['新しく申し込んだ便の札',11],
 old:['時刻を書かなかった以前の札',null],
 full:['満員で返した今日の札',11],
};
const defect=measurement('以前の舟の印が窓口に出ないと旅人から言われました。古い札と今日の札を、新旧の窓口へ渡して、どの場合に表示がなくなるか調べよう。',
 [['card','渡す受付札',Object.fromEntries(Object.entries(records).map(([id,[label]])=>[id,label]))],
  ['desk','窓口の机',{old:'時刻が必ず書いてあると考える机',new:'時刻なしの札も開けるよう直した机'}]],
 ({card,desk})=>{
  const [,hour]=records[card];
  return [['印が出たか',card==='old'&&desk==='old'?'札を読めず、印が出なかった':
   card==='full'?'満員の印を出した':'受け付けた印を表示した'],
   ['知らせた時刻',hour===null?'札に記録がない':hour+'時']];
 },[{card:'fresh',desk:'old'},{card:'old',desk:'old'},{card:'old',desk:'new'},{card:'full',desk:'new'}]);

const phase=measurement('窓口に返事を出すまでには、同じ札で困ったことを確かめ、机を直し、次の係が関係する札で確かめ直します。机の今の状態と、控えを渡してよい状態を区別しよう。',
 [['phase','係が書いた控え',{reproduced:'前の札で、印を読めないことを確かめた',fixed:'前の札を読めるよう、机を直した',verified:'次の係が、前の札・今日の札・満員を調べた'}]],
 ({phase})=>[['今伝えられること',{reproduced:'どの机にどの札を渡すと印が出ないか分かった',
  fixed:'机を直した。別の係の試しはこれから',verified:'直した机で三枚を確認し、控えを渡せる'}[phase]]],
 [{phase:'reproduced'},{phase:'fixed'},{phase:'verified'}]);

const load = measurement('使う机と札は同じにして、旅人が少ない時と混む時の処理を比べます。机を準備する時間も含めるかをそろえて、返事までどのくらい待ったか見よう。',
 [['load','旅人の人数',{little:'一人ずつ来る',busy:'先に三人が並ぶ'}],
  ['setup','窓口の机',{first:'札を詰めてから使う時間も数える',ready:'先に札を詰めておく'}]],
 ({load,setup})=>{
  const arrival=load==='little'?[0,3,6]:[0,0,0];
  let finished=setup==='first'?2:0;
  const elapsed=arrival.map(time=>{
   finished=Math.max(time,finished)+2;
   return finished-time;
  });
  return [['三人それぞれの待ち時間',elapsed.join('、')+'刻'],['受付を終えた数',elapsed.length+'人'],
   ['最後の返事が出た時点',finished+'刻']];
 },[{load:'little',setup:'ready'},{load:'busy',setup:'ready'},{load:'busy',setup:'first'}]);
const deliveries = measurement('窓口は、予約の控えと旅人への案内を別々の便で受け取ります。どちらが先に来ても、まだ確かめていない席を取れたと知らせないか試そう。',
 [['order','届いた順',{notice:'旅人への案内が先、帳面の控えが後',record:'帳面の控えが先、古い案内が後',missing:'案内は届いたが、帳面の控えがない'}]],
 ({order})=>{
  const routes={notice:['notice','record'],record:['record','notice'],missing:['notice']};
  let confirmed=false;
  const views=routes[order].map(event=>{
   confirmed||=event==='record';
   return confirmed?'受付済み':'確認中';
  });
  return [['窓口の返事の順',views.join(' → ')],['届かなかった場合の案内',confirmed?'受付の印を渡す':'帳面を読める係へ確認を頼む']];
 },[{order:'notice'},{order:'record'},{order:'missing'}]);

const stop=measurement('工房の模型に、進める合図、何も届かない時、読めない札を渡します。止まる時の返事と、模型を離れて実物を試す時に調べる項目を確かめよう。',
 [['signal','模型に届いた合図',{clear:'進んでよいと当番が知らせた',none:'道が途切れて合図がない',unknown:'読めない印の札が届いた'}]],
 ({signal})=>[['模型の動き',signal==='clear'?'係の合図を読んで動く':'止まり、現地の確認が要ると知らせる'],
  ['模型で確かめていないこと','実物の測り方、周りの様子、係が返事を読めるか']],
 [{signal:'clear'},{signal:'none'},{signal:'unknown'}]);

const readings={
 rounded:['0.1と0.2を足し、0.3と比べる',0.1+0.2,0.3],
 large:['10万と、そこから0.05ずれた値を比べる',100000,100000.05],
 missing:['測る道具から数字が届かなかった',NaN,0.3],
};
const precision=measurement('帳面には、見た目が同じでもわずかに違う数が載ることがあります。ぴったり同じ、差が小さい、測れなかった場合を替え、何が言えるか比べよう。',
 [['value','測りの控え',Object.fromEntries(Object.entries(readings).map(([key,[label]])=>[key,label]))],
  ['rule','数字の比べ方',{exact:'全ての桁が同じか見る',close:'差を調べ、今回は元の数の百万分の一以下か見る'}]],
 ({value,rule})=>{
  const [,a,b]=readings[value];
  if(!Number.isFinite(a))return [['確かめたこと','数が届いていないので、比べられない']];
  const error=Math.abs(a-b);
  const accepted=rule==='exact'?error===0:error<=1e-6*Math.max(Math.abs(a),Math.abs(b));
  return [['二つの数字',a+'と'+b],['この決まりの返事',accepted?'同じと扱える':'違うと扱う']];
 },[{value:'rounded',rule:'exact'},{value:'rounded',rule:'close'},
  {value:'large',rule:'close'},{value:'missing',rule:'close'}]);

export const seDiagnostics={
 'workshop-record-a-repeatable-reservation-defect-and-verify-its-fix':changingConditions([defect,phase]),
 'workshop-choose-benchmark-and-event-order-tests-for-different-engineering-domains':changingConditions([load,deliveries]),
 'workshop-check-the-limits-of-tests-for-high-consequence-controls-and-floating-point-results':changingConditions([stop,precision]),
};
