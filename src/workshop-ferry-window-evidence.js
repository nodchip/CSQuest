import { changingConditions, measurement } from './workshop-measurements.js';

const trips = [
 { id:1, gate:'東', hour:18 },
 { id:2, gate:'西', hour:10 },
 { id:3, gate:'東', hour:14 },
 { id:4, gate:'東', hour:16 },
];
const byNumber=new Map(trips.map(trip=>[trip.id,trip]));
const index = trips.slice().sort((a,b)=>a.gate.localeCompare(b.gate,'ja')||a.hour-b.hour);

function findTrips(mode, view, cold = false) {
  const byGate=view==='east';
  const source=mode==='temporary'&&cold?[]:mode==='ordered'?index:trips;
  const hasNumber=mode!=='plain'&&source.length>0;
  const found=byGate?source.filter(trip=>trip.gate==='東').sort((a,b)=>a.hour-b.hour):
    (hasNumber?[byNumber.get(4)]:source.filter(trip=>trip.id===4));
  const search=!source.length?'閉じる前の控えを読めない':
    byGate&&mode==='ordered'?'東の札が並んだ棚を開く':!byGate&&hasNumber?'番号から一枚の札を開く':
    byGate?'全札を調べ、東の札を時刻順に並べる':'全札から4番を探す';
  return [['探し方',search],['読めた便',found.map(({id,hour})=>id+'番 '+hour+'時').join('、')||'なし']];
}
const listing = measurement('旅人は「4番の便に乗りたい」人と「東の船着き場を早く出る便に乗りたい」人です。二つの聞き方で、使う棚によって調べる手間がどう変わるか比べよう。',
 [['mode','棚の並べ方',{plain:'一冊の帳面を順に読む',ordered:'便番号から開ける控えと、船着き場ごとに時刻順の棚を用意する'}],
  ['view','旅人の聞き方',{number:'4番の便を探す',east:'東の便を時刻順に調べる'}]],
 ({mode,view})=>findTrips(mode,view),
 [{mode:'plain',view:'number'},{mode:'ordered',view:'number'},{mode:'plain',view:'east'},{mode:'ordered',view:'east'}]);
const shelf = measurement('窓口を閉じて、翌朝に同じ順の便を読めるか確かめます。机だけに残した控えと、帳面へ写しておいた控えで、閉じる前と翌朝に東の便を開いてみよう。',
 [['mode','控えを残した場所',{temporary:'今だけ使う机の上',ordered:'明日も使う棚と帳面'}],
  ['when','帳面を開く時',{now:'窓口を閉じる前',cold:'翌朝に窓口を開き直した後'}]],
 ({mode,when})=>findTrips(mode,'east',when==='cold'),
 [{mode:'temporary',when:'now'},{mode:'temporary',when:'cold'},{mode:'ordered',when:'cold'}]);

const proof = {
 book:['空きのある舟の席を取る',true,{ordinary:true,complete:true}],
 full:['空きがない便を断る',true,{ordinary:false,complete:true}],
 notice:['知らせを希望した人にだけ送る',false,{ordinary:false,complete:true}],
};
const checkboxes = Object.fromEntries(Object.entries(proof).map(([key,[label]])=>[key,label]));
const findings = measurement('新しく窓口を引き継ぐ前に、三つの約束を調べます。どう動くかを決めた紙と、実際に試した控えがそろっているかを一枚ずつ確かめよう。',
 [['rule','調べる約束',checkboxes]],
 ({rule})=>[['窓口の決め方',proof[rule][1]?'紙が見つかった':'まだ決まっていない'],
  ['試した控え',proof[rule][2].ordinary?'読める':'その約束を確かめる控えがない']],
 Object.keys(proof).map(rule=>({rule})));

const retest = measurement('窓口の約束を書き直しました。新しい版について普段の動きだけ確かめた時と、満員や知らせが要らない時も試した後で、控えを見比べよう。',
 [['edition','使った控えの版',{old:'前の窓口で試した控え',new:'新しい窓口から持ち帰った控え'}],
  ['runSet','窓口へ渡した札',{ordinary:'空席がある便だけ',complete:'空席・満員、知らせの希望なし・あり・取り消し'}]],
 ({edition,runSet})=>[['今の窓口の動きについて控えがそろった約束',
  edition==='old'?'新しい窓口の控えはない':Object.values(proof).filter(([, , results])=>results[runSet]).map(([label])=>label).join('、')],
  ['どちらの版で確かめたか',edition==='old'?'前の窓口':'新しい窓口']],
 [{edition:'old',runSet:'ordinary'},{edition:'new',runSet:'ordinary'},{edition:'new',runSet:'complete'}]);

const desk = {
 live:{cost: [9,10,10,10,11], online:new Set([0,2,5,8])},
 copy:{cost: [10,10,11,13,16], online:new Set([0,1,2,3,4,5,6,7,8,9])},
};
function simulateNotices({design,state}) {
  if(state==='normal') {
   const waits=desk[design].cost;
   return [['旅人が待った時間',waits.join('、')+'刻'],['真ん中の待ち時間',waits[2]+'刻'],
     ['一番長く待った時間',Math.max(...waits)+'刻'],['旅人に渡した札','今出ている知らせ']];
  }
  const offered=Array.from({length:10},(_,index)=>desk[design].online.has(index)).filter(Boolean).length;
  return [['代わりの案内を渡せた回数',offered+' / 10回'],
   ['見せる控え',design==='copy'?'写した時刻を添え、今の知らせは読めないと伝える':'案内係がその場で用意できた控え']];
}
const compare = measurement('船着き場に二通りの案内台を置けます。普段は五人の旅人が待つ間を測り、急ぎの便が止まった日は十人に代わりの案内を渡せるか試そう。',
 [['design','置く案内台',{live:'今の知らせをすぐ取り寄せる台',copy:'別の場所に残した写しと時刻も使える台'}],
  ['state','知らせを運ぶ道',{normal:'いつも通り知らせが届く',outage:'今の知らせを運ぶ便が止まった'}]],
 simulateNotices,[{design:'live',state:'normal'},{design:'copy',state:'normal'},{design:'live',state:'outage'},{design:'copy',state:'outage'}]);

const explain = measurement('便が止まったとき、鐘が鳴ったのは前の知らせが届いた刻でした。前の控えを渡すとき、時刻の札で今の知らせと見分けられるか、初めての旅人として画面を開こう。',
 [['copy','写しの横に出した案内',{missing:'舟が出る時刻だけ載せる',seen:'控えを作った刻と、今の便は案内所で確認するよう載せる'}],
  ['place','旅人が確認できる場所',{remote:'離れた峠',desk:'舟の窓口のすぐ近く'}]],
 ({copy,place})=>[['古い控えだと見分ける手がかり',copy==='seen'?'写した時刻と、今の便は分からないという案内':'便の時刻だけでは見分けられない'],
  ['確かめ直せる手段',place==='desk'?'窓口の係に今日の便を聞く':'係に聞ける最寄りの場所を案内する']],
 [{copy:'missing',place:'remote'},{copy:'seen',place:'remote'},{copy:'seen',place:'desk'}]);

const permission = measurement('港の受付には旅人の札と、窓口を動かすための決まりがあります。三人が同じ札を開いた時に、見える行と直せるところを確かめよう。',
 [['role','札を開く人',{visitor:'自分の控えを持つ旅人',worker:'本人を確認した窓口の係',unconfirmed:'控えとの関わりがまだ分からない人'}],
  ['record','見る札',{own:'旅人本人の受付の控え',others:'他の旅人の控え',rules:'窓口全体の決まり'}]],
 ({role,record})=>{
  const allowed=record==='own'&&role!=='unconfirmed';
  return [['開いた札',allowed?'本人の受付と残した希望':'この札を開く許しがない'],
   ['直せる場所',allowed&&role==='worker'?'本人が確かめた訂正だけ':'この手順では変更できない']];
 },[{role:'visitor',record:'own'},{role:'visitor',record:'others'},{role:'worker',record:'own'},
    {role:'worker',record:'rules'},{role:'unconfirmed',record:'own'}]);

const recovery = measurement('本人が印をなくした時に、もう一度当人の控えを開ける窓口を用意します。いつもの方法が使えない旅人にも、助けを呼べる道があるかを試そう。',
 [['help','窓口の案内',{single:'本人が持つ古い印を見せる方法だけ',alternate:'古い印のほかに、担当の係に確認を頼める'}],
  ['situation','旅人の今の状況',{lost:'古い印をなくした。本人確認はしていない',confirmed:'相談した担当の係が本人を確認できた'}]],
 ({help,situation})=>[['旅人が次にできること',help==='single'?'この窓口に別の道がない':
  situation==='lost'?'使える連絡方法を選び、担当の係に本人の確認を頼める':'本人の控えを開き、用件を続けられる'],
  ['他の旅人の情報','見せない']],
 [{help:'single',situation:'lost'},{help:'alternate',situation:'lost'},{help:'alternate',situation:'confirmed'}]);

export const ferryWindowEvidence = {
 'workshop-choose-data-structures-and-a-storage-index-for-a-trip-api':changingConditions([listing,shelf]),
 'workshop-trace-which-ferry-requirements-are-covered-by-a-design-and-tests':changingConditions([findings,retest]),
 'workshop-measure-the-speed-and-outage-tradeoffs-of-two-ferry-notice-designs':changingConditions([compare,explain]),
 'workshop-restore-service-with-least-access-and-a-recovery-flow-people-can-use':changingConditions([permission,recovery]),
};
