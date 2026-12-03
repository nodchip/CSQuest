import {changingConditions,measurement} from './workshop-measurements.js';

const plates={solid:'一枚に彫る',side:'二枚を横につなぐ',stack:'上下に重ねる',cool:'風を通して上下に重ねる'};
const builds={
  solid:{input:17,accepted:.70,time:6,heat:75,ties:0,arrangement:'一枚の札の中'},
  side:{input:7/.8+4/.9+3,accepted:.95,time:8,heat:77,ties:1,arrangement:'二枚の横'},
  stack:{input:7/.8+4/.9+4,accepted:.88,time:3,heat:91,ties:1,arrangement:'二枚の上下'},
  cool:{input:7/.8+4/.9+5,accepted:.88,time:3,heat:84,ties:1,arrangement:'二枚の上下'},
};
const placePlates=measurement('計算する印と、外へ知らせる印を一枚に彫ることも、別の板に彫ってつなぐこともできます。印が離れると、どこをつなぐ必要があるか見よう。',
  [['build','二つの印の置き方',{solid:plates.solid,side:plates.side,stack:plates.stack}]],({build})=>{
    const {ties,arrangement}=builds[build];
    return [['印をつないだ場所',arrangement],['板をまたぐつなぎ目',ties+'か所']];
  },[{build:'solid'},{build:'side'},{build:'stack'}]);
const costPlates=measurement('作る途中で使えなくなる板があります。使える板一組を手に入れる値段と、組み立てで外れる分を合わせ、組み上がった一つの値段を比べよう。',
  [['build','板を作る方法',{solid:plates.solid,side:plates.side,stack:plates.stack}]],({build})=>{
    const {input,accepted}=builds[build];
    return [['組むところまでの値段',input.toFixed(2)],['組み上がる割合',(accepted*100).toFixed(0)+'%'],
      ['使える道具一つの値段',(input/accepted).toFixed(2)]];
  },[{build:'solid'},{build:'side'},{build:'stack'}]);
const limitsPlates=measurement('注文は、五目盛り以内に知らせが届き、熱さが85以下の道具です。板の置き方と風の通し方を替えて、両方を満たすものを探そう。',
  [['build','板の置き方',plates]],({build})=>{
    const {time,heat,input,accepted}=builds[build];
    return [['知らせが届くまで',time],['一番熱いところ',heat],['使える道具一つの値段',(input/accepted).toFixed(2)],
      ['注文の条件',time<=5&&heat<=85?'両方とも満たした':'どちらかを超えた']];
  },Object.keys(builds).map(build=>({build})));
const inspection={part:'組む前に一枚ずつ調べる',joint:'組んだあとにつなぎ目を調べる',warm:'動かして熱を調べる'};
const badPlates={unmarked:'印が薄い板',connection:'つなぎ目が緩い板',heat:'風が通らない板'};
const checkPlates=measurement('工房に仕上がった板を渡す前に、一枚ずつ、つないだあと、動かしてからの三回で調べよう。それぞれの不具合はどの時点で見つけられるかな。',
  [['fault','材料の状態',badPlates],['check','調べる場面',inspection]],({fault,check})=>{
    const detected={unmarked:'part',connection:'joint',heat:'warm'}[fault]===check;
    return [['点検の結果',detected?'この点検で見つけた':'この点検では見つからなかった']];
  },[{fault:'unmarked',check:'part'},{fault:'connection',check:'joint'},{fault:'heat',check:'warm'}]);

const trainOrders=[[.5,'carry'],[1,'carry'],[1.5,'carry'],[2.5,'work'],[3,'work'],[5,'work']];
const newOrders=[[.75,'carry'],[2.1,'carry'],[4,'work'],[6,'work']];
const ratioNames={carry:'荷を運ぶ待ち',work:'台で数える待ち'};
const bounds={'1':'1から台の待ち','2':'2から台の待ち','4':'4から台の待ち'};
function accountOrders(orders,limit){
  const rows=orders.map(([ratio,known])=>({ratio,known,guess:ratio>=Number(limit)?'work':'carry'}));
  const misses=rows.filter(r=>r.known!==r.guess);
  return [['違った件数',misses.length],['外した注文',misses.map(r=>r.ratio+'は実際に「'+ratioNames[r.known]+'」').join('、')||'なし']];
}
const learnJobs=measurement('前の注文では、荷を運ぶ時間と台で数える時間を調べました。「一包みに何回数える仕事があるか」の境目を三つ試し、記録に合う決まりを探そう。',
  [['bound','境目',bounds]],({bound})=>accountOrders(trainOrders,bound),Object.keys(bounds).map(bound=>({bound})));
const freshJobs=measurement('新しい四つの注文の待ちを見てね。前の六つにぴったり合った決まりでも、新しい仕事には合わないところがあるかもしれません。',
  [['bound','境目',bounds]],({bound})=>accountOrders(newOrders,bound),Object.keys(bounds).map(bound=>({bound})));
const benchNames={x:'手前の台',y:'奥の台',z:'予備の台'};
const benchHistory={x:[[12,48],[16,64]],y:[[8,64],[12,96]],z:[[16,96],[18,108]]};
const dueDates={'12':'十二刻','15':'十五刻'};
const mean=(a,b)=>(a+b)/2;
function timesForOrder(bench,due,seen=false){
  const [a,b]=benchHistory[bench];
  const predicted=mean(a[0],b[0]);
  const energy=mean(a[1],b[1]);
  const observed=seen&&bench==='y'?13:predicted;
  return [['帳面から見込む時間',predicted],['帳面から見込む力',energy],
    ...(seen?[['新しい仕事でかかった刻',observed]]:[]),
    ['締切',observed<=Number(due)?'間に合った':'過ぎた']];
}
const chooseJobs=measurement('似た二つの仕事から、新しい注文にかかる時間と力を見積もります。十二刻と十五刻の注文では、間に合う台を選ぶと力にどんな違いがあるかな。',
  [['bench','使う台',benchNames],['due','注文の締切',dueDates]],({bench,due})=>timesForOrder(bench,due),
  [{bench:'x',due:12},{bench:'x',due:15},{bench:'y',due:12},{bench:'z',due:15}]);
const testJobs=measurement('奥の台を候補にして、新しい注文を渡しました。帳面では十刻の見込みだったけど、少し荷が違います。試した仕事の結果を締切と見比べよう。',
  [['due','注文の締切',dueDates]],({due})=>timesForOrder('y',due,true),[{due:12},{due:15}]);

const storageWork={wide:'すべてを工房へ運ぶ',near:'棚のそばで足す',inside:'棚で読みながら足す'};
const cards=Int32Array.from({length:65536},(_,i)=>i%101);
const sumCards=values=>values.reduce((sum,n)=>sum+n,0);
function totalFromShelf(mode,values){
  if(mode==='wide')return {total:sumCards(values),sent:values.length*4};
  if(mode==='inside'){
    let total=0;
    for(const value of values)total+=value;
    return {total,sent:4};
  }
  const pieces=[];
  for(let start=0;start<values.length;start+=1024)pieces.push(sumCards(values.subarray(start,start+1024)));
  return {total:sumCards(pieces),sent:pieces.length*4};
}
const lessCarry=measurement('棚に65,536枚の記録があります。そのまま運ぶ場合と、1,024枚ずつ棚のそばで足した結果だけを運ぶ場合で、荷の大きさと合計を照合しよう。',
  [['mode','工房へ届ける方法',{wide:storageWork.wide,near:storageWork.near}]],({mode})=>{
    const x=totalFromShelf(mode,cards);
    return [['工房へ届ける印の数',x.sent],['合計',x.total]];
  },[{mode:'wide'},{mode:'near'}]);
const shelfMath=measurement('棚から一枚ずつ読む間に加算できる仕掛けを取り付けました。加算を頼んだ場合と、値を大きい順に並べるよう頼んだ場合で使える道具が変わるかな。',
  [['mode','使う道具',storageWork],['request','注文',{sum:'数を足す',sort:'大きい順に並べる'}]],({mode,request})=>{
    if(request==='sum')return [['届けた合計',totalFromShelf(mode,cards).total]];
    if(mode==='inside')return [['出来上がり','この棚は足し算だけできる']];
    const values=Array.from(cards.slice(95,102)).sort((a,b)=>b-a);
    return [['大きい順に並べた札',values.join('、')]];
  },[{mode:'inside',request:'sum'},{mode:'inside',request:'sort'},{mode:'wide',request:'sort'}]);
const shelfUpdates=measurement('使いが最初の札を0から101に直したよ。棚の写しにも知らせた場合と、まだのときで、合計を頼んだ結果は変わるかな。個別の札を頼まれた場合も比べよう。',
  [['synced','棚に新しい札が届いたか',{no:'まだ届いていない',yes:'届いた'}],['request','注文',{sum:'合計',detail:'最初の札の数'}]],({synced,request})=>{
    const values=cards.slice();
    if(synced==='yes')values[0]=101;
    return [['棚で使った最初の札',values[0]],
      ['工房へ届く数',request==='sum'?totalFromShelf('near',values).total:values[0]],
      ['新しい札を使った',synced==='yes'?'はい':'いいえ']];
  },[{synced:'no',request:'sum'},{synced:'yes',request:'sum'},{synced:'yes',request:'detail'}]);

const assets={gear:'仕事を始める歯車',seal:'記録に押す工房の印',spare:'交換用の歯車',room:'別の組の帳面'};
const crew={maker:'整備係',keeper:'帳面係',visitor:'見学の人'};
const actions={start:'交換して仕事を再開する',sign:'記録に印を押す',read:'帳面を開く'};
const policies={
  gear:{maker:'start'},seal:{keeper:'sign'},spare:{maker:'start'},room:{keeper:'read'},
};
const assignAsset=measurement('歯車の交換は整備係、帳面と印は帳面係に任せています。見学の人も同じように道具を使えるか、工房の番人に札を見せて確かめよう。',
  [['item','使いたいもの',assets],['who','札を出す人',crew],['action','したいこと',actions]],({item,who,action})=>{
    const allowed=policies[item][who]===action;
    return [['番人の返事',allowed?'引き受けてもらった':'この係の札では引き受けられない']];
  },[{item:'gear',who:'maker',action:'start'},{item:'gear',who:'visitor',action:'start'},{item:'seal',who:'keeper',action:'sign'},
    {item:'spare',who:'maker',action:'start'},{item:'room',who:'keeper',action:'read'}]);
const risks={gear:'歯車を受け入れ間違える',seal:'工房の印を違う人に渡す',notes:'整備の帳面をなくす',spare:'交換用の歯車を使えない'};
const ranks={gear:[3,4],seal:[2,4],notes:[3,2],spare:[1,4]};
const rankAssets=measurement('工房の点検で先に見るものを決めたいんだ。起きる見込みと、仕事への影響を掛け合わせ、予備の歯車が前より傷みやすい時にも比べよう。',
  [['incident','調べること',risks],['condition','道具の状態',{usual:'普段どおり',aging:'予備の歯車が傷んできた'}]],({incident,condition})=>{
    const [prior,impact]=ranks[incident];
    const likelihood=incident==='spare'&&condition==='aging'?4:prior;
    const score=likelihood*impact;
    const outranked=Object.entries(ranks).filter(([key,[other,effect]])=>(key==='spare'&&condition==='aging'?4:other)*effect>score).length;
    return [['起きる見込み',likelihood],['仕事への影響',impact],['点検の目安',score],['先に見るものの数',outranked]];
  },[{incident:'gear',condition:'usual'},{incident:'seal',condition:'usual'},{incident:'spare',condition:'usual'},{incident:'spare',condition:'aging'}]);
const layerCases={new:'知らない歯車が届いた',damaged:'使っていた歯車が壊れた',lost:'交換用の控えが空になった'};
const guards={prevent:'受け入れ前に確かめる',observe:'動き出す前に点検する',recover:'点検済みの予備に替える'};
function evidenceForAsset(issue,guard,backup='ready'){
  if(guard==='prevent')return issue==='new'?'印を照合して保留した':'以前の受付記録では分からない';
  if(guard==='observe')return issue==='damaged'?'歯車が動かないと番人に知らせた':'動かしていない控えは別に調べる';
  return issue==='lost'||backup==='empty'?'点検済みの予備が見つからない':
    issue==='damaged'?'交換できて仕事を再開した':'いまの仕事は交換せずに続けられる';
}
const safeguard=measurement('新しい歯車を受け入れるときと、動かすものが壊れたときでは、確かめる順が違います。工房の中で札を受け取り、控えで再開できるか場面ごとに見よう。',
  [['issue','起きたこと',layerCases],['guard','点検するところ',guards]],({issue,guard})=>[['工房の記録',evidenceForAsset(issue,guard)]],
  [{issue:'new',guard:'prevent'},{issue:'damaged',guard:'observe'},{issue:'damaged',guard:'recover'},{issue:'lost',guard:'recover'}]);
const rehearse=measurement('放っておいた予備は、使う日に開けるまで中身が分からない。仕事の始まる前と、予備を点検しないまま使った場合で、再開できるか確かめよう。',
  [['backup','予備の状態',{empty:'使える控えがない',ready:'新しい控えを点検してある'}]],({backup})=>
    [['工房の記録',evidenceForAsset('damaged','recover',backup)]],[{backup:'empty'},{backup:'ready'}]);

export const workshopPlatesAndStores={
  'workshop-fit-small-calculating-plates-together':changingConditions([placePlates,costPlates,limitsPlates,checkPlates]),
  'workshop-learn-which-orders-suit-each-design':changingConditions([learnJobs,freshJobs,chooseJobs,testJobs]),
  'workshop-send-only-the-total-from-the-store-room':changingConditions([lessCarry,shelfMath,shelfUpdates]),
  'workshop-guard-the-assets-that-keep-it-running':changingConditions([assignAsset,rankAssets,safeguard,rehearse]),
};
