import {networkEconomicsPairs} from './network-economics.js';
import {changingConditions,measurement} from './workshop-measurements.js';

const split=['red','red','blue','blue'];
const concentrated=['red','red','red','blue'];
const reach=measurement('町には赤と青の伝令網があって、ダンは青の網を使っています。四人の分かれ方と、二つの網をつなぐかどうかを変えて、町とダンの連絡先を数えよう。',
 [['groups','四人の分かれ方',{split:'赤に二人、青に二人',big:'赤に三人、青に一人'}],
  ['bridge','網どうし',{off:'別のまま',on:'つなぐ'}]],
 ({groups,bridge})=>{
  const pairs=networkEconomicsPairs(groups==='split'?split:concentrated,bridge==='on');
  return [['町でやり取りできる組',pairs.length+'組'],
   ['ダンが連絡できる相手',pairs.filter(pair=>pair.includes(3)).length+'人']];
 },[{groups:'split',bridge:'off'},{groups:'big',bridge:'off'},{groups:'split',bridge:'on'}]);
const carriers={
 keep:{fee:2,team:split,startsOnBlue:true,bridge:false},
 move:{fee:4,team:['red','red','red','red'],startsOnBlue:false,bridge:false},
 connect:{fee:3,team:split,startsOnBlue:true,bridge:true},
};
const network=measurement('アオとダンは青の網を使い、赤の網にも二人います。ダンが網を替えるか、使っている網をつなぐかで、届く相手と支払う銅貨を比べよう。',
 [['method','ダンと仲間の連絡の取り方',{keep:'青に残り、網をつながない',move:'青の二人も赤へ移る',connect:'青に残り、網をつなぐ'}]],
 ({method})=>{
  const {fee,team,startsOnBlue,bridge}=carriers[method];
  const pairs=networkEconomicsPairs(team,bridge);
  return [['ダンの相手',pairs.filter(pair=>pair.includes(3)).length+'人'],['今週ダンが払う銅貨',fee],
   ['元から使っていた青の網',startsOnBlue?'選べる':'二人とも移った']];
 },[{method:'keep'},{method:'move'},{method:'connect'}]);
const providers=[
 {name:'赤の網',routes:['広場','川沿い'],cost:4},
 {name:'青の網',routes:['広場','遠い坂の家'],cost:6},
 {name:'新しい網',routes:['広場'],cost:3},
];
const market=measurement('街の広場はどの伝令も通ります。坂の家まで運ぶには足代がいります。各店に任せた場合と、町が坂まで届ける約束と足代を出した場合で、届け方と参加できる店を比べよう。',
 [['policy','伝令網の決まり',{open:'店ごとに届け方を決める',minimum:'坂まで届ける約束を置く'}],
  ['aid','坂への足代',{'0':'町から出さない','2':'町から銅貨２枚を出す'}]],
 ({policy,aid})=>{
  const constrained=policy==='minimum',subsidy=Number(aid);
  const shops=providers.filter(provider=>!constrained||provider.routes.includes('遠い坂の家')||provider.cost+2-subsidy<=5);
  return [['広場で選べる網',shops.length+'つ'],
   ['坂に届けられる網',shops.filter(provider=>constrained||provider.routes.includes('遠い坂の家')).length+'つ'],
   ['町が負担する銅貨',constrained?shops.length*subsidy:0]];
 },[{policy:'open',aid:'0'},{policy:'minimum',aid:'0'},{policy:'minimum',aid:'2'}]);
const switching=measurement('料金が変わると聞いて、ダンは知らせを頼む網を選び直します。使っていた名簿を引き続き使えるかと、赤の網の相手に知らせられるかを別々に試そう。',
 [['book','連絡の控え',{kept:'今の控えを持っていける',locked:'控えは元の網に残る'}],
  ['bridge','網どうし',{open:'つながっている',closed:'つながっていない'}]],
 ({book,bridge})=>{
  const redo=book==='kept'?0:2;
  const pairs=networkEconomicsPairs(split,bridge==='open');
  return [['写し直す連絡先',redo+'件'],['変更にかかる銅貨',2+redo],
   ['網を選んだ後で連絡できる人数',pairs.filter(pair=>pair.includes(3)).length]];
 },[{book:'kept',bridge:'open'},{book:'locked',bridge:'open'},{book:'kept',bridge:'closed'}]);
const knowledge=measurement('街では、道の地図を直す人と、お店の知らせを掲示する人が同じ４刻の作業台を使います。地図を直す時間と広告を並べる時間を配り、どちらの仕事がどれだけ進むか数えよう。',
 [['hours','地図に回す時間',{'1':'１刻','2':'２刻','3':'３刻'}]],
 ({hours})=>{
  const mapTime=Number(hours),adTime=4-mapTime;
  return [['地図で直せた間違い',Math.min(mapTime,3)+'か所'],
   ['急ぐ旅人が読める道',Math.min(mapTime,3)+'本'],['広告を並べた枠',adTime*2+'枠'],
   ['広告で受け取る銅貨',adTime*2]];
 },[{hours:'1'},{hours:'2'},{hours:'3'}]);
const council=measurement('四人全員がお互いに知らせを送れ、青の網も選べる案を探そう。今週払う銅貨は、ダン一人につき３枚までです。条件を替え、どの案が三つとも満たせるかを確かめよう。',
 [['method','町で使う伝令網',{keep:'赤と青は別のまま',move:'四人とも赤へ移る',connect:'二人ずつ残って網をつなぐ'}]],
 ({method})=>{
  const {fee,team,startsOnBlue,bridge}=carriers[method];
  const pairs=networkEconomicsPairs(team,bridge);
  return [['連絡できる組',pairs.length+'組'],['青の網も選べるか',startsOnBlue?'選べる':'誰も使わない'],
   ['ダンが払う銅貨',fee],['町に渡せる案か',pairs.length===6&&startsOnBlue&&fee<=3?'条件を満たした':'条件が残っている']];
 },[{method:'keep'},{method:'move'},{method:'connect'}]);

export const guideMessageMarketPlay={
 'guide-message-market':changingConditions([reach,network,market,switching,knowledge,council]),
};
