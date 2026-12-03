import {topologyResult,topologyCreate} from './bus-topology.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const cabinets={turn:'回る棚',page:'札を敷く棚'};
const cratePositions={first:0,next:1,far:6};
const whereShelf=measurement('台帳の札に同じ番号が書いてあっても、回る棚と札を敷く棚では、札の場所を見つける仕掛けが違います。読む札を替え、見に行く場所がどう変わるか調べよう。',
  [['archive','使う棚',cabinets],['position','読む札',{first:'最初の札',next:'次の札',far:'離れた札'}]],({archive,position})=>{
    const n=cratePositions[position];
    const track=Math.floor(n/4)+1,shelf=n%4+1;
    const block=Math.floor((n+2)/3)+1,page=(n+2)%3+1;
    return [['同じ台帳の番号',n],['数が書かれた所',archive==='turn'?track+'列目の'+shelf+'番':'仕切り'+block+'の札'+page],
      ['使う仕掛け',archive==='turn'?'筒を回して読む先を合わせる':'管理する札から読む場所を探す']];
  },['turn','page'].flatMap(archive=>['first','far'].map(position=>({archive,position}))));
const moves={few:'離れた場所の小さな束を読む',large:'つながった場所で大きな束を読む'};
function archiveTiming(archive,work){
  const bytes=work==='few'?4096:64*1024*1024;
  const prepare=archive==='turn'?8+60000/7200/2:0.1;
  const rate=archive==='turn'?200_000_000:500_000_000;
  const duration=bytes*1000/rate;
  return {prepare,duration,total:prepare+duration};
}
const measureLoad=measurement('小さな束は棚を探す時間がかかります。大きな束はつながった所から読みます。同じ仕事を二つの棚で頼み、準備にかかる時間と、読み始めてからの時間を見よう。',
  [['archive','使う棚',cabinets],['load','読む仕事',moves]],({archive,load})=>{
    const {prepare,duration,total}=archiveTiming(archive,load);
    return [['準備にかかった時間',prepare.toFixed(3)+'刻'],['読むのにかかった時間',duration.toFixed(3)+'刻'],['全部の時間',total.toFixed(3)+'刻']];
  },['turn','page'].flatMap(archive=>['few','large'].map(load=>({archive,load}))));
const fitShelf=measurement('大きな蔵には三束の台帳があり、銀貨90枚まで使えます。受付は小さな札を度々読み、読み始めまでに1刻も待てません。どちらの棚が、それぞれの条件に合うか確かめよう。',
  [['archive','使う棚',cabinets],['place','置きたい場所',{hall:'大きな蔵',desk:'混み合う受付'}]],({archive,place})=>{
    const [hold,price]=archive==='turn'?[4,80]:[2,100];
    const {prepare}=archiveTiming(archive,'few');
    const conditions=place==='hall'?[hold>=3?'':'台帳が収まらない',price<=90?'':'予算を越える']:[prepare<1?'':'読むまでに1刻以上待つ'];
    return [['入る台帳の束',hold],['必要な銀貨',price+'枚'],['足りない条件',conditions.filter(Boolean).join('、')||'求められた条件に合った']];
  },['turn','page'].flatMap(archive=>['hall','desk'].map(place=>({archive,place}))));
const archiveStart=()=>({main:7,copies:null,writes:0,failed:false,tried:false});
const archiveCopy={
  prompt:'どちらの棚でも、故障すると元の台帳は読めません。写しを取らずに故障したときと、台帳が九になってから別の場所に写しを取ったときで、読み戻せるか比べよう。',
  controls:{write:'台帳の数を九に直す',copy:'別の蔵に写しを残す',break:'元の棚を閉めて故障を試す',restore:'別の蔵の写しから読み戻す',reset:'最初の台帳に戻す'},
  start:archiveStart,
  send(s,a){
    if(a==='reset')return {...archiveStart(),note:'元の台帳に七を書いて戻しました。'};
    if(a==='write'&&!s.failed)return {...s,main:9,writes:s.writes+1,note:'元の台帳を九に直しました。'};
    if(a==='copy'&&!s.failed)return {...s,copies:s.main,note:'元の台帳を別の蔵へ写しました。'};
    if(a==='break')return {...s,main:null,failed:true,note:'元の棚からは台帳を読めません。'};
    if(a==='restore'&&s.failed)return {...s,main:s.copies,tried:true,note:s.copies===null?'別の蔵に写しがないため戻せません。':'別の蔵に残っていた数を読み戻しました。'};
    return {...s,note:'元の棚が読める間に写しを残しましょう。'};
  },
  read:s=>[['元の棚から読めた数',s.main??'読めない'],['別の蔵の写し',s.copies??'まだない'],['元の台帳を書き換えた回数',s.writes]],
  checks:{'写しがないときに読み戻せるか':s=>s.failed&&s.tried&&s.copies===null,
    '新しい数を写してから読み戻す':s=>s.failed&&s.tried&&s.copies===9&&s.main===9},
};
const archiveReading=changingConditions([whereShelf,measureLoad,fitShelf]);
const copyEvents=playEvents([archiveCopy]);
const shelfType=i=>i===3?copyEvents:archiveReading;
const shelfIndex=i=>i===3?0:i;

const readRoutes=measurement('棚の「32番に何が書いてあるか」と「42番に何が書いてあるか」は別の仕事です。読む場所、書く合図、渡す数を取り違えたときにどんな控えが返るか調べよう。',
  [['spot','届ける棚',{store:'32番',other:'42番'}],['action','持っていく合図',{read:'読む',write:'九を書き込む'}]],({spot,action})=>{
    const address=spot==='store'?32:42;
    const shelves={32:42,42:16};
    if(action==='write')shelves[address]=9;
    return [['届けた棚',address+'番'],['頼んだ仕事',action==='read'?'棚の札を読んだ':'棚に九と書いた'],['棚から読み返した数',shelves[address]]];
  },['store','other'].flatMap(spot=>['read','write'].map(action=>({spot,action}))));
const lanesStart=()=>({spot:false,toWrite:false,value:false,stored:false,confirmed:false,notYet:false,read:null});
const lanes={
  prompt:'読むときは、場所の札を出し、返ってくる数を受け取ります。書くときは、場所の札と渡す数を別々に出して、受け取ったという返事まで確かめよう。',
  controls:{read:'読みたい棚の札を出す',receive:'返ってきた数を受け取る',write:'書きたい棚の札を出す',
    value:'棚へ書く数を送る',commit:'場所と数がそろったので棚に書く',ack:'書いたという返事を受け取る',reset:'棚の操作を始め直す'},
  start:lanesStart,
  send(s,a){
    if(a==='reset')return {...lanesStart(),note:'棚の操作を始め直しました。'};
    if(a==='read')return {...s,spot:true,note:'32番の棚を読むよう頼みました。'};
    if(a==='receive'&&s.spot)return {...s,read:42,note:'32番の棚から数が返りました。'};
    if(a==='write')return {...s,toWrite:true,note:'32番の棚に書くよう頼みました。'};
    if(a==='value')return {...s,value:true,note:'書き込む九の札を送りました。'};
    if(a==='commit'&&s.toWrite&&s.value)return {...s,stored:true,note:'場所と数がそろったので、棚に九と書きました。'};
    if(a==='ack')return s.stored?{...s,confirmed:true,note:'棚に書いたという返事を受け取りました。'}:
      {...s,notYet:true,note:'まだ棚に書けていないので、完了の返事はありません。'};
    return {...s,note:'場所か数の札がまだ届いていません。'};
  },
  read:s=>[['読取りの答え',s.read??'まだ受け取っていない'],['書く場所の札',s.toWrite?'送った':'まだ送っていない'],['書く数の札',s.value?'送った':'まだ送っていない'],
    ['書いたという返事',s.confirmed?'受け取った':'まだ受け取っていない']],
  checks:{'読む場所と返ってくる数を確かめる':s=>s.read===42,
    '棚に書く前は返事がないと確かめる':s=>s.notYet,'場所と数を送り、書いたという返事を受け取る':s=>s.confirmed},
};
const topologyPaths={thermo:'温度を測る棒を呼ぶ',image:'絵を写す鏡へたどる',ledger:'記録庫へたどる',memory:'計算台から作業中の棚を読む'};
const pathBindings={thermo:'i2c',image:'usb',ledger:'pcie'};
function testPath(path,symbol){
  if(path==='memory')return {ok:symbol==='two',label:symbol==='two'?'計算をした台の近くの棚':'別々の器具の入口に届いた'};
  const state=topologyCreate();
  if(path==='thermo'&&symbol==='two')state.lamp='0x49';
  if(path==='image')state.usb=symbol==='old'?1:2;
  if(path==='ledger')state.pcie=symbol==='old'?2:1;
  const result=topologyResult(state,pathBindings[path]);
  const target=path==='thermo'?(result.ok?'温度を測る棒だけが返事した':'温度を測る棒と灯りが同じ札に返事した')
    :path==='image'?(result.ok?'分かれ道の二番にある鏡':'分かれ道の一番にある文字の板')
    :(result.ok?'根元の一番から記録庫に着いた':'根元の二番から表示の板に着いた');
  return {ok:result.ok,label:target};
}
const paths=measurement('同じ枝にいる二つの道具は違う名札で呼びます。枝分かれする鏡の道、根元から一つずつつながる道、台のそばの棚も、それぞれ合う道をたどってね。',
  [['path','たどりたい道',topologyPaths],['symbol','入口の選び方',{old:'手元の古い札を使う',two:'道に合わせて直した札を使う'}]],({path,symbol})=>{
    const {ok,label}=testPath(path,symbol);
    return [['行き着いた所',label],['頼んだ道具に届いたか',ok?'届いた':'届かなかった']];
  },Object.keys(topologyPaths).flatMap(path=>['old','two'].map(symbol=>({path,symbol}))));
const failures=measurement('温度を測る棒の返事が重なる、鏡が見つからない、棚へ書いたという返事がない。見に行く所を選び、どの道が止まっているか調べよう。',
  [['issue','困っている仕事',{thermo:'温度計の返事がまざる',image:'鏡が見つからない',reply:'書いたという返事がない'}],
    ['part','見に行く所',{labels:'道具の名札',branches:'道の枝分かれ',ack:'書き付けの返事が通る道'}]],({issue,part})=>{
    const correct={thermo:'labels',image:'branches',reply:'ack'}[issue];
    const clue={thermo:'同じ名札に二つの返事が来た',image:'鏡は枝分かれの二番につながっている',reply:'書き付けをしたという札がまだ届いていない'}[issue];
    return [['見つけた原因',correct===part?clue:'この場所からは原因が分からない']];
  },[{issue:'thermo',part:'labels'},{issue:'image',part:'labels'},{issue:'image',part:'branches'},{issue:'reply',part:'ack'}]);
const laneEvents=playEvents([lanes]);
const routeTests=changingConditions([readRoutes,paths,failures]);
const routeType=i=>i===1?laneEvents:routeTests;
const routeIndex=i=>[0,0,1,2][i];

const carts=['A','B','C'];
const policies={fixed:'Aから先に通す',round:'前に通った荷車の次から探す'};
function bridgeRun(policy,ready,convoy=1){
  let head=0,remaining=convoy;
  const outcome=ready.map(canPass=>{
    const candidate=policy==='fixed'?'A':carts[head];
    if(canPass&&policy==='round'){
      remaining--;
      if(!remaining){head=(head+1)%carts.length;remaining=convoy;}
    }
    return {candidate,passed:canPass?candidate:null};
  });
  return {wanted:outcome.map(t=>t.candidate),passed:outcome.map(t=>t.passed)};
}
const bridgeChoice=measurement('三台とも毎刻橋を渡ろうとします。いつもAを先にする場合と、前に通った荷車の次から順を回す場合で、三台目の仕事までの通行記録を比べよう。',
  [['policy','通す順の決まり',policies]],({policy})=>{
    const {passed}=bridgeRun(policy,[true,true,true]);
    return [['橋を渡った荷車',passed.join('、')],['渡る順が一度も来なかった荷車',carts.filter(id=>!passed.includes(id)).join('、')||'なし']];
  },[{policy:'fixed'},{policy:'round'}]);
const bridgeStart=()=>({ready:false,clock:[]});
const crossing={
  prompt:'受け手の手が空くまで橋を渡れません。一刻は止めたまま進めて、まだAが待っているか見よう。手を空けたあと、どの荷車が渡るか記そう。',
  controls:{open:'受け手の手を空ける',hold:'受け手が忙しくなった',tick:'橋の見張りを一刻進める',reset:'橋を渡る前に戻す'},
  start:bridgeStart,
  send(s,a){
    if(a==='reset')return {...bridgeStart(),note:'最初の刻へ戻りました。'};
    if(a==='tick')return {...s,clock:[...s.clock,s.ready],note:s.ready?'渡れる荷車を一台通しました。':'受け手の手が空くまで、同じ荷車が待ちます。'};
    return {...s,ready:a==='open',note:a==='open'?'荷車を受け取れるようになりました。':'荷車を受け取れない状態になりました。'};
  },
  read:s=>{
    const {wanted,passed}=bridgeRun('round',s.clock);
    const firstFree=bridgeRun('round',[...s.clock,true]).wanted.at(-1);
    return [['順に渡ろうとした荷車',wanted.join('、')||'まだなし'],['渡った荷車',passed.filter(Boolean).join('、')||'まだなし'],
      ['次に渡れる荷車',firstFree],['進んだ刻',s.clock.length]];
  },
  checks:{'Aを選んでいても受け手が忙しい間は渡せない':s=>s.clock.some(ready=>!ready)&&s.clock.every(ready=>!ready),
    '受け手が空いた刻にAを渡す':s=>bridgeRun('round',s.clock).passed.filter(Boolean).join()==='A',
    'Aに続いてBとCが渡る':s=>bridgeRun('round',s.clock).passed.filter(Boolean).join()==='A,B,C'},
};
const afterWaiting=measurement('順番を回して橋を開けます。はじめから渡れるときと、途中で三刻止まるときで、通った台数と最後の荷車が来る時刻を比べてね。',
  [['pause','受け手の状態',{none:'休まず受け取る',three:'Aのあと三刻止まる'}]],({pause})=>{
    const ready=pause==='none'?[true,true,true]:[true,false,false,false,true,true];
    const {passed}=bridgeRun('round',ready);
    return [['渡った順',passed.filter(Boolean).join('、')],['Cが渡るまで',passed.indexOf('C')+1+'刻'],['その前に渡った回数',passed.slice(0,passed.indexOf('C')).filter(Boolean).length]];
  },[{pause:'none'},{pause:'three'}]);
const chooseBridge=measurement('Aは急ぎの荷を続けて運び、BとCにも待っている荷があります。いつもAを先にする、荷一つごとに順を回す、一度の許しで四つ運ぶ場合で、Bの荷が初めて渡れる時刻を比べよう。',
  [['plan','一度に通す荷',{fast:'いつもAを先に通す',cycle:'一つ運ぶごとに順を回す',batch:'四つずつ運んで順を回す'}]],({plan})=>{
    const {passed}=bridgeRun(plan==='fast'?'fixed':'round',Array(8).fill(true),plan==='batch'?4:1);
    const seen=passed.indexOf('B');
    return [['八刻で通った順',passed.join('、')],['Bの荷が初めて渡った時刻',seen<0?'八刻の間には渡れなかった':seen+1+'刻']];
  },['fast','cycle','batch'].map(plan=>({plan})));
const crossingEvents=playEvents([crossing]);
const crossingTrials=changingConditions([bridgeChoice,afterWaiting,chooseBridge]);
const bridgeType=i=>i===1?crossingEvents:crossingTrials;
const bridgeIndex=i=>[0,0,1,2][i];

const cargo=['A','B','C','D'];
const emptyCargo=()=>Array(4).fill('・');
const spaceChecks=measurement('四枠の棚を用意しました。運び役に、どちらからどちらへ、何枚運ぶかを伝えます。向きや枚数に間違いがあると、棚はどうなるか調べよう。',
  [['direction','運ぶ向き',{good:'窓口から棚へ',wrong:'棚から窓口へ'}],['length','運ぶ札の数',{4:'四枚',5:'五枚'}]],({direction,length})=>{
    const canCopy=direction==='good'&&Number(length)<=emptyCargo().length;
    return [['運び役の返事',canCopy?'窓口から棚へ運ぶ':'この向きと枚数では受け付けられない'],
      ['送り先の棚',(canCopy?cargo:emptyCargo()).join('')]];
  },[{direction:'good',length:4},{direction:'good',length:5},{direction:'wrong',length:4}]);
const carrierStart=()=>({tick:0,shelf:emptyCargo(),work:[],noted:false,tried:false});
const carryJob={
  prompt:'運び役は2刻目にAとB、4刻目にCとDを運び、3刻目は別の荷が道を使います。別の仕事を進めながら、札がまだそろっていない時と、終わりの知らせを確認した時の棚を比べよう。',
  controls:{order:'運び役に頼む',other:'自分の別の仕事を進める',block:'道が空くまで待つ',read:'終わりを確かめて棚を読む',reset:'もう一度初めから運ぶ'},
  start:carrierStart,
  send(s,a){
    if(a==='reset')return {...carrierStart(),note:'すべての札を運ぶ前に戻しました。'};
    if(a==='read'){
      const done=s.tick>=4;
      return {...s,noted:done,tried:s.tried||!done,note:done?'運び役の知らせを受け、全部の札を読みました。':'まだ終わりの知らせがありません。'};
    }
    if(a==='order'&&!s.tick)return {...s,tick:1,note:'窓口から棚へ四枚を運ぶよう頼みました。'};
    if(!s.tick||s.tick>=4||a==='order')return {...s,note:'運び役に頼んでから、刻を進めましょう。'};
    const tick=s.tick+1,connected=!(tick%2),shelf=s.shelf.slice();
    if(connected){
      const first=tick===2?0:2;
      shelf.splice(first,2,...cargo.slice(first,first+2));
    }
    const work=a==='other'?[...s.work,tick]:s.work;
    return {...s,tick,shelf,work,note:connected?'運び役が二枚を棚へ置きました。':'別の荷が道を使っていたので、運び役は待ちました。'};
  },
  read:s=>[['運んでいる刻',s.tick],['いま棚にある札',s.shelf.join('')],['自分の仕事が進んだ刻',s.work.join('、')||'まだなし'],['終わりの知らせ',s.noted?'確認した':'まだ確認していない']],
  checks:{'運ぶ途中は終わりを確認できない':s=>s.tried,'AとBが先に届いたところを見る':s=>s.tick===2,'道がふさがって運び役が待ったところを見る':s=>s.tick===3,
    'すべての札が届き自分の仕事も進む':s=>s.noted&&s.shelf.join('')==='ABCD'&&s.work.length>0},
};
const validatePermit=measurement('用意した枠は四つで、受け取り専用です。運ぶ前の棚の札は末尾がXです。札を全部置き換える依頼と、末尾を残す依頼、枠を越える依頼を見比べよう。',
  [['permit','運び役への頼み',{all:'四枠に四枚運ぶ',some:'最初の三枠に三枚運ぶ',more:'四枠に五枚運ぶ',back:'棚から窓口へ四枚運ぶ'}]],({permit})=>{
    const available=permit==='all'?4:permit==='some'?3:0;
    const before=['・','・','・','X'];
    const after=[...cargo.slice(0,available),...before.slice(available)];
    return [['運んだ札の数',available],['送り先の棚',after.join('')],['運び役の返事',available?'頼まれた範囲へ運んだ':'決めた向きと範囲を守るため運ばなかった']];
  },['all','some','more','back'].map(permit=>({permit})));
const otherWork=measurement('五刻で四枚の札を棚へ運び、ほかにも二つの仕事を進めたいそうです。自分で札を運ぶ場合と、運び役へ任せる場合で、五刻目までにどの仕事が終わるか比べよう。',
  [['who','札を運ぶ人',{self:'受付の係自身',carrier:'別の運び役'}]],({who})=>{
    let chars=[];
    const done=[];
    for(const tick of [1,2,3,4,5]){
      if(tick===2||tick===4){
        chars=[...chars,...cargo.slice(chars.length,chars.length+2)];
        if(who==='carrier')done.push(tick===2?'札の数え直し':'別の荷の控え');
      }
    }
    return [['棚へ運んだ札',chars.join('')],['係が五刻までに終えた別の仕事',done.join('、')||'まだ手を付けていない']];
  },[{who:'self'},{who:'carrier'}]);
const carrierEvents=playEvents([carryJob]);
const carrierTests=changingConditions([spaceChecks,validatePermit,otherWork]);
const carrierType=i=>i===1?carrierEvents:carrierTests;
const carrierIndex=i=>[0,0,1,2][i];

function withAttempts(prompts,type,index){
  return {prompts,
    start:i=>type(i).start(index(i)),
    controls:i=>type(i).controls(index(i)),
    apply:(s,a,i)=>type(i).apply(s,a,index(i)),
    view:(s,i)=>type(i).view(s,index(i)),
    complete:(i,s)=>type(i).complete(index(i),s),
    pending:(i,s)=>type(i).pending(index(i),s),
  };
}
export const workshopShelvesAndCrossings={
  'workshop-choose-how-to-keep-the-outside-archives':withAttempts([whereShelf.prompt,measureLoad.prompt,fitShelf.prompt,archiveCopy.prompt],shelfType,shelfIndex),
  'workshop-choose-the-right-road-for-each-device':withAttempts([readRoutes.prompt,lanes.prompt,paths.prompt,failures.prompt],routeType,routeIndex),
  'workshop-give-every-cart-a-turn-at-the-crossing':withAttempts([bridgeChoice.prompt,crossing.prompt,afterWaiting.prompt,chooseBridge.prompt],bridgeType,bridgeIndex),
  'workshop-let-the-carrier-move-the-crates':withAttempts([spaceChecks.prompt,carryJob.prompt,validatePermit.prompt,otherWork.prompt],carrierType,carrierIndex),
};
