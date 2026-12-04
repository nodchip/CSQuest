import { changingConditions, measurement, playEvents } from './workshop-measurements.js';

const signalNames={a:'桟橋の控え',b:'窓口の控え',wait:'船の印を渡す刻まで待つ',reset:'次の便を用意する'};
const dispatch=playEvents([{
 prompt:'舟の申込を確定するには、桟橋と窓口の控えが必要です。届く順を変え、同じ控えを二度渡し、片方が来ない時を試しましょう。',
 controls:signalNames,
 start:()=>({received:[],confirmed:0,expired:false,note:'二枚の控えを待っています。'}),
 send(state,signal){
  if(signal==='reset')return {received:[],confirmed:0,expired:false,note:'次の便はまだ確認していません。'};
  if(signal==='wait')return {...state,expired:true,note:'出航の前に、届いた控えを調べます。'};
  if(state.expired)return {...state,note:'期限を過ぎた控えは、次の便の分に使えません。'};
  const received=[...state.received,signal];
  const confirmed=received.includes('a')&&received.includes('b')?1:0;
  return {received,confirmed,expired:false,note:confirmed?'控えがそろいました。':'もう一枚の控えを待っています。'};
 },
 read:state=>[['届いた順',state.received.map(value=>signalNames[value]).join(' → ')||'なし'],
  ['出した印',state.confirmed+'枚'],['旅人への返事',state.confirmed?'受付済み':state.expired?'時間までに控えがそろわず、未確認':'控えを確認中']],
 checks:{
  '桟橋の控えが先に届いた':state=>state.received.join('')==='ab'&&state.confirmed===1,
  '窓口の控えが先に届いた':state=>state.received.join('')==='ba'&&state.confirmed===1,
  '同じ控えが二度届いた':state=>new Set(state.received).size===2&&state.received.length===3&&state.confirmed===1,
  '片方が来ないまま時間が過ぎた':state=>state.expired&&state.received.length===1&&state.confirmed===0,
 },
},{
 prompt:'今の道具を別の係も試せるように、届いた便と刻を控えます。両方そろった日、一枚が重なった日、片方が来なかった日の紙を見比べよう。',
 controls:{complete:'通常の日の控え',double:'同じ札が重なった日の控え',missing:'片方が来なかった日の控え'},
 start:()=>({recent:null,note:'まだ読み返していない。'}),
 send(state,recent){return {recent,note:'控えを開きました。'};},
 read:state=>[['先に控えたこと',{
  complete:'二つの控えを渡す順番と、確認した番号',
  double:'どちらを二回渡したかと、同じ番号だったこと',
  missing:'どちらが届かず、いつまで待ったか',
 }[state.recent]??'どの紙を開くか選ぶ']],
 checks:{'二枚とも届いた日を記す':state=>state.recent==='complete',
  '二度届いた日を記す':state=>state.recent==='double',
  '片方が来なかった日を記す':state=>state.recent==='missing'},
}]);

const guide={
 old:['前の手引き','予約を確かめる','次の便のことは書いていない'],
 new:['今の手引き','申込みを確認','満員なら次の便を選ぶ'],
};
const follow = measurement('手引きと窓口の札を並べました。申し込む時、満員の時、前の申込を開く時に、今の窓口のどこを選べばよいか読んでみよう。',
 [['book','開いた手引き',Object.fromEntries(Object.entries(guide).map(([key,[label]])=>[key,label]))],
  ['case','窓口で行う仕事',{book:'申込みを確かめる',full:'満員の便を試す',resume:'前の日の申込を読み直す'}]],
 ({book,case:task})=>{
  const [,name,next]=guide[book];
  return [['手引きから読めたこと',task==='book'?name:task==='full'?next:'昨日の印を開く'],
   ['実際の窓口で見える札',task==='book'?'申込みを確認':task==='full'?'満員。次の便を選ぶ':'前の日と同じ申込の番号']];
 },[{book:'old',case:'book'},{book:'new',case:'book'},{book:'new',case:'full'},{book:'new',case:'resume'}]);

const exercise = measurement('旅人が初めて手引きを読みます。窓口の札と名前がそろうか確かめ、手引きに沿って満員のときも次の便へ行けるか、旅人として試そう。',
 [['book','読む手引き',{old:'前の手引き',new:'札の名前と満員の案内を更新した手引き'}],
  ['reader','読む人',{clerk:'窓口の札を前に作った係',guest:'初めて来た旅人'}]],
 ({book,reader})=>{
  const trained=reader==='clerk'||book==='new';
  return [['満員から次の便を見つけたか',trained?'次の便を選べた':'手引きでは次の便へ進む札が分からない'],
   ['引き継ぐこと',book==='new'?'どの版の手引きを試したか控える':'今の札との違いを手引きに直す']];
 },[{book:'old',reader:'clerk'},{book:'old',reader:'guest'},{book:'new',reader:'guest'}]);

const sailings=[
 {number:4,time:13},{number:6,time:11},{number:8,time:9},
];
function ordering({order,reader}){
 const list=sailings.toSorted((a,b)=>order==='number'?a.number-b.number:a.time-b.time);
 const selected=reader==='first'?list[0]:list.find(({number})=>number===4);
 return [['窓口で返る順',list.map(({number})=>number+'番').join('、')],
  ['道具が選んだ便',selected.number+'番 '+selected.time+'時']];
}
const listing = measurement('舟の一覧は、番号と時刻を知らせる約束です。今までは番号順でしたが、出発の早い舟を上にすると、どの便が最初に読まれるか調べよう。',
 [['order','一覧の並べ方',{number:'番号の小さい順',time:'時刻が早い順'}],
  ['reader','旅人の道具',{first:'一覧で最初の便を選ぶ',number:'行の中の4番を選ぶ'}]],
 ordering,[{order:'number',reader:'first'},{order:'time',reader:'first'},
  {order:'time',reader:'number'},{order:'number',reader:'number'}]);

const checkUse=measurement('別の工房の道具は、一覧の最初を番号が小さい便として使っていました。前の約束、届いた使い方の控え、まだ回答がない工房を分けて調べよう。',
 [['source','窓口の控え',{contract:'渡す欄を決めた紙',observed:'一覧の先頭を使う工房から返事が来た',unseen:'まだ回答がない別の工房'}]],
 ({source})=>[['今わかること',{contract:'返す欄は便の番号と時刻。並び順の記載はない',
  observed:'最初の便を使っている。並べ替えると選ぶ便が変わる',
  unseen:'道具がどの欄や順を使っているかは未確認'}[source]]],
 [{source:'contract'},{source:'observed'},{source:'unseen'}]);

export const seCompatibility={
 'workshop-plan-tests-for-out-of-order-duplicate-and-missing-route-updates':dispatch,
 'workshop-verify-a-ferry-guide-against-its-interface-and-validate-it-by-following-it':changingConditions([follow,exercise]),
 'workshop-find-an-undocumented-ordering-assumption-before-changing-a-list':changingConditions([listing,checkUse]),
};
