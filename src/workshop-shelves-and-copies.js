import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const fourSlips=[1,5,9,2];
const oddJobs=[[-213,6,13],[21,43,-30]];
const benches={same:'同じ指図を一斉に出す台',own:'別々の指図を出せる台',single:'一枚ずつ動かす台'};
const sendOrders=measurement('四枚の札に同じ数を足すときと、二人が違う仕事をするときで、指図を出す場所と結果を比べよう。',
  [['bench','台の種類',benches],['job','する仕事',{add:'四枚に3を足す',mix:'合計と最大の数を出す'}]],({bench,job})=>{
    if(job==='add'){
      const amount=bench==='single'?1:4;
      return [['一度に使った札',amount],['3を足した札',fourSlips.slice(0,amount).map(value=>value+3).join('、')]];
    }
    const [a,b]=oddJobs;
    const left=a.reduce((sum,value)=>sum+value,0);
    const right=bench==='same'?b.reduce((sum,value)=>sum+value,0):Math.max(...b);
    return [['左の札の合計',left],['右の札に出た数',bench==='single'?'まだ動かしていない':right],
      ['合計と最大がそろった',bench==='own'?'そろった':'まだそろわない']];
  },[{bench:'single',job:'add'},{bench:'same',job:'add'},{bench:'same',job:'mix'},{bench:'own',job:'mix'}]);
const laneModes={guard:'余った場所は空ける',extra:'最後も四つとも動かす'};
const useLanes=measurement('札が10,003枚あります。四枚ずつ並べると、最後の台には三枚だけ載ります。空いた一か所を使った場合にも、決められた範囲を守れるかな。',
  [['tail','端の空き',laneModes]],({tail})=>{
    const count=10003;
    const out=new Int32Array(count);
    let extra=0,blocks=0;
    for(let start=0;start<count;start+=4){
      for(let i=start;i<(tail==='guard'?Math.min(start+4,count):start+4);i++){
        if(i<count)out[i]=i%57+3;else extra++;
      }
      if(start+4<=count)blocks++;
    }
    return [['四枚そろう組',blocks],['最後の札',count%4],['空いた場所を書こうとした回数',extra],
      ['全結果の違い',out.filter((value,i)=>value!==i%57+3).length]];
  },[{tail:'guard'},{tail:'extra'}]);
const laneWords={aligned:'四枚とも同じ道',split:'二枚ずつ別の道'};
function runLanePaths(split){
  const paths=split?['left','right','left','right']:Array(4).fill('left');
  const through={left:value=>value+3,right:value=>value*2};
  const out=[];
  let empty=0;
  for(const name of new Set(paths)){
    paths.forEach((path,i)=>{
      if(path===name)out[i]=through[name](fourSlips[i]);else empty++;
    });
  }
  return [['通った道の種類',new Set(paths).size],['使わなかった場所の延べ数',empty],['出来上がった札',out.join('、')]];
}
const splitLane=measurement('一度に同じ道を進む四つの台です。二枚だけ寄り道する場合は、その道を使う札がそろう番まで待ちます。道が一つの場合と比べよう。',
  [['path','札が通る道',laneWords]],({path})=>runLanePaths(path==='split'),[{path:'aligned'},{path:'split'}]);
const jobsForBench={pairs:'四枚に3を足す',separate:'合計と最大を別々に出す',matrix:'積の合計を二つ出す'};
const bestBench=measurement('三種類の注文が届きました。同じ手順が続く札は一斉の台へ、別々の仕事は別の指図を出せる台へ。品がそろうか、使った手順と一緒に見よう。',
  [['job','注文',jobsForBench],['bench','使う道具',{shared:'一人が指図する台',free:'左右に指図できる台',multiply:'積をまとめる台'}]],({bench,job})=>{
    if(job==='pairs'){
      return [['届ける札',fourSlips.map(value=>value+3).join('、')],['指図の数',bench==='shared'?1:4]];
    }
    if(job==='separate'){
      return [['左の合計',oddJobs[0].reduce((a,b)=>a+b,0)],['右の最大',Math.max(...oddJobs[1])],['指図を出した回数',bench==='free'?'同じ刻に二つ':'順に二つ']];
    }
    const result=[[1,2],[3,4]].map(values=>values.reduce((sum,value,i)=>sum+value*[2,1][i],0));
    return [['積の合計',result.join('、')],['置き換えた指図',bench==='multiply'?'積を作って足すまでをまとめた':'積と足し算を別々に出した']];
  },[{job:'pairs',bench:'shared'},{job:'separate',bench:'free'},{job:'matrix',bench:'multiply'}]);

const shelfTypes={shared:'両方から同じ棚を見る',copy:'棚は別々で、写しを送る',named:'同じ名札で遠い棚も開く'};
function shelves(type,transfer){
  const origin={value:7};
  const desk=type==='shared'?origin:{value:7};
  origin.value=14;
  if(transfer==='done'&&desk!==origin)desk.value=origin.value;
  const used=type==='named'?origin:desk;
  return [['手前の棚に書いた数',origin.value],['隣の台が読んだ数',used.value],
    ['読んだ場所',type==='named'?'同じ名札で開いた遠い棚':type==='shared'?'手前の棚':'隣の台の棚']];
}
const shelfNames=measurement('元の棚の数を7から14に直しました。二つの台から同じ棚を開くときと、写しを送るときで、隣の台が読む数を比べよう。',
  [['type','棚の置き方',shelfTypes],['transfer','写しを渡す',{none:'まだ渡していない',done:'写しを渡し終えた'}]],({type,transfer})=>shelves(type,transfer),
  [{type:'shared',transfer:'none'},{type:'copy',transfer:'none'},{type:'copy',transfer:'done'},{type:'named',transfer:'none'}]);
const stores={each:'一仕事ごとに手前へ戻す',last:'三つ終わるまで台に置く'};
const carryResults=measurement('三つの仕事を順番にします。途中の数を毎回手前に戻す場合と、最後だけ持ち帰る場合で、往復の数と完成した札を確かめよう。',
  [['keep','途中の札',stores]],({keep})=>{
    const head=Int32Array.from({length:16384},(_,i)=>Math.floor(i*30/16384));
    let main=head,table=null,carried=0;
    for(let stage=0;stage<3;stage++){
      if(!table){carried++;table=main.slice();}
      table=table.map(value=>value+7);
      if(keep==='each'||stage===2){carried++;main=table.slice();table=null;}
    }
    return [['行き帰りの回数',carried],['運んだ量',carried*main.byteLength/1024+'目盛り'],['最初と最後の札',main[0]+'、'+main.at(-1)],
      ['受け取った札の違い',main.filter((value,i)=>value!==head[i]+21).length+'件']];
  },[{keep:'each'},{keep:'last'}]);
const timingKinds={all:'全部近い棚',mixed:'四つは近い棚、二つは遠い棚',remote:'全部遠い棚'};
const distances={all:[70,70,70,70,70,70],mixed:[70,70,70,70,130,130],remote:[130,130,130,130,130,130]};
const distancesReading=measurement('六枚の札を一枚ずつ受け取ります。前の札が届くまで次を頼めないとき、棚が近い場合と遠い場合で、全部届くまで何刻違うか比べよう。',
  [['shelf','札の置き場',timingKinds]],({shelf})=>[['待った刻の内訳',distances[shelf].join('＋')],
    ['待った刻の合計',distances[shelf].reduce((a,b)=>a+b,0)]],Object.keys(timingKinds).map(shelf=>({shelf})));
const tripVolume=measurement('小包を一つ読むときと、大箱をまとめて送るときで、はじめに待つ刻と、単位時間に運べた量を別々に記録しよう。',
  [['place','棚までの道',{near:'近い道',far:'遠い道'}],['load','荷物の量',{'1':'一包み','8':'八包み'}]],({place,load})=>{
    const overhead=place==='near'?7:13;
    const total=overhead+Number(load)*(place==='near'?2:3);
    return [['届き始める前の待ち',overhead],['荷物をすべて届けた刻',total],['一刻あたりの量',Number((Number(load)/total).toFixed(3))]];
  },['near','far'].flatMap(place=>['1','8'].map(load=>({place,load}))));

const places={work:'台の手元',out:'書き出しを待つ盆',store:'保存を終えた巻物'};
const restartWhere=measurement('元の巻物には7が残っています。14を台、書き出しを待つ盆、巻物のどこまで運ぶか決めてから灯りを消そう。新しい灯りで読める数を確かめてね。',
  [['place','14を運んだ先',places],['power','灯り',{on:'まだ灯っている',off:'一度消して灯し直す'}]],({place,power})=>{
    const record={work:14,out:place==='work'?null:14,store:place==='store'?14:7};
    if(power==='off'){record.work=null;record.out=null;}
    return [['台で読める数',record.work??'残らなかった'],['盆で読める数',record.out??'残らなかった'],['巻物から読める数',record.store]];
  },[{place:'work',power:'off'},{place:'out',power:'off'},{place:'store',power:'off'}]);
const distinctProcess=measurement('日番が台に置いた9と、巻物に書いた14があります。日番の仕事を終え、夜番が自分の台からそれぞれを開くとどうなるかな。',
  [['worker','読む人',{same:'台を替わる前の日番',new:'日番から台を受け取った夜番'}],['from','読む場所',{table:'日番が使っていた台',scroll:'受け渡しの巻物'}]],({worker,from})=>{
    const book={scroll:14};
    const day={table:9,...book};
    const night={...book};
    return [['読み取った数',(worker==='same'?day:night)[from]??'引き継がれなかった'],
      ['灯り','この場面では灯ったまま']];
  },[{worker:'same',from:'table'},{worker:'new',from:'table'},{worker:'new',from:'scroll'}]);
const keepOrder={correct:'中身を書いてから封をする',reverse:'封をしてから中身を書く'};
const saveCuts={none:'書き始める前',first:'最初の作業を終えた直後',both:'二つ終えたあと'};
function reopen(order,cut,durability='durable'){
  const saved={value:null,seal:false};
  const operations=order==='correct'?['value','seal']:['seal','value'];
  const events=operations.slice(0,{none:0,first:1,both:2}[cut]);
  for(const event of events){
    if(durability==='durable')saved[event]=event==='value'?14:true;
  }
  return [['残った中身',saved.value??'なし'],['残った封',saved.seal?'あり':'なし'],
    ['次に使う数',saved.seal?(saved.value??'封だけで中身がない'):7]];
}
const cutRecords=measurement('中身と封を巻物に残します。灯りが一度消えても、中身と封がそろった巻物だけを開きます。封を先につけて作業が止まった場合も試そう。',
  [['order','作業する順',keepOrder],['cut','灯りが消えたところ',saveCuts]],({order,cut})=>reopen(order,cut),
  [{order:'correct',cut:'none'},{order:'correct',cut:'first'},{order:'reverse',cut:'first'},{order:'correct',cut:'both'}]);
const choosePlace=measurement('仕事でよく読む数には台を使います。夜の引き継ぎに使う巻物は、最後まで書いたあとに開けるように準備しよう。',
  [['durability','引き継ぎの置き場',{volatile:'台の手元に置く',durable:'巻物に保存する'}],['cut','灯りが消えたところ',saveCuts]],({durability,cut})=>
    reopen('correct',cut,durability),[{durability:'volatile',cut:'both'},{durability:'durable',cut:'first'},{durability:'durable',cut:'both'}]);

const copyModes={notify:'古い写しを預けてもらう',silent:'古い写しを残す'};
const people={a:'左の台',b:'右の台'};
const readings={E:'その台だけの写し',S:'両方に同じ写し',M:'書き換えた写し',I:'使える写しなし'};
function copyEvent(){
  return {mode:'notify',caches:{a:['I',null],b:['I',null]},common:7,last:null,stale:false};
}
function moveCopy(state,action){
  const [type,side]=action.split(':');
  if(type==='mode')return {...copyEvent(),mode:side,note:'新しい札を置いて作業を始めます。'};
  const other=side==='a'?'b':'a';
  const caches={...state.caches};
  if(type==='write'){
    caches[side]=['M',14];
    if(state.mode==='notify')caches[other]=['I',null];
    return {...state,caches,last:state.last,note:people[side]+'で14を書いた。'};
  }
  let [kind,value]=caches[side];
  let common=state.common;
  if(kind==='I'){
    const [elseKind,elseValue]=caches[other];
    if(elseKind==='I'){kind='E';value=common;}
    else{kind='S';value=elseValue;common=value;caches[other]=[kind,value];}
    caches[side]=[kind,value];
  }
  return {...state,common,caches,last:{side,value},stale:kind==='S'&&value===7&&caches[other][0]==='M',
    note:people[side]+'で'+value+'を読んだ。'};
}
const swapCopies={
  prompt:'両方の台で7を読み、左だけ14に書き換えます。右に古い写しが残る場合と、預けて新しく読む場合を比べよう。',
  controls:{'mode:notify':'古い写しを預けてもらう','mode:silent':'古い写しを残す','read:a':'左の台で読む','read:b':'右の台で読む','write:a':'左の台で14を書く'},
  start:copyEvent,send:moveCopy,
  read:event=>[['写しの扱い',copyModes[event.mode]],...Object.entries(event.caches).map(([side,[kind,value]])=>
    [people[side],readings[kind]+(value===null?'':'（'+value+'）')]),['直前に読んだ数',event.last?.value??'まだ読んでいない']],
  checks:{
    '両方の台で7を読んだ':event=>event.caches.a[0]==='S'&&event.caches.b[0]==='S'&&event.last?.value===7,
    '右の台で古い7を読んだ':event=>event.mode==='silent'&&event.stale&&event.last?.side==='b',
    '右の台で新しい14を読んだ':event=>event.mode==='notify'&&event.last?.side==='b'&&event.last.value===14,
  },
};
const messages=['write','send','finish','read'];
const handoffWays={early:['send','write','finish','read'],unfinished:['write','send','read','finish'],agreed:messages};
const handoffCopy=measurement('違う棚へ送るときは、送った数が届くまで別々です。受け取る前に読んだ場合、古い数を送った場合、受け取ってから読んだ場合を比べよう。',
  [['order','札を渡す順',{early:'14を書く前に送る',unfinished:'受け取る前に読む',agreed:'14を書き、届いてから読む'}]],({order})=>{
    let origin=7,destination=7,travel=null,last=null;
    for(const action of handoffWays[order]){
      if(action==='write')origin=14;
      if(action==='send')travel=origin;
      if(action==='finish')destination=travel;
      if(action==='read')last=destination;
    }
    return [['隣の台が読んだ数',last],['最後に隣の棚へ届いた数',destination]];
  },Object.keys(handoffWays).map(order=>({order})));
const broadTrays=measurement('左と右で、隣り合う別の欄を四回ずつ書きます。一つの盆を使う場合と、盆を分ける場合で、使うたびに盆を渡した回数を数えよう。',
  [['layout','欄をのせる盆',{one:'同じ盆',two:'別々の盆'}]],({layout})=>{
    const trays={},counts={a:0,b:0};
    let handoffs=0;
    for(let turn=0;turn<8;turn++){
      const side=turn%2?'b':'a';
      const tray=layout==='one'?'both':side;
      if(trays[tray]&&trays[tray]!==side)handoffs++;
      trays[tray]=side;
      counts[side]++;
    }
    return [['盆を渡した回数',handoffs],['二つの欄に最後に書いた数',counts.a+'と'+counts.b]];
  },[{layout:'one'},{layout:'two'}]);
const loseUpdate=measurement('二人が一つの欄に1ずつ足します。最後に左右の合計が増えたか、二人とも前の数を読んでから書いた場合と、順番に読んで書いた場合を比べよう。',
  [['order','書き方',{overlap:'二人とも先に読む',separate:'一人が読み書きしてから交代する'}]],({order})=>{
    let value=7;
    const first=value;
    const second=order==='overlap'?value:null;
    value=first+1;
    value=(second??value)+1;
    return [['最後の合計',value],['二人分の更新',value===9?'残った':'一回分しか残らなかった']];
  },[{order:'overlap'},{order:'separate'}]);
const copyComparisons=changingConditions([handoffCopy,broadTrays,loseUpdate]);
const firstCopy=playEvents([swapCopies]);
function copyStep(stage){
  return stage===0?[firstCopy,0]:[copyComparisons,stage-1];
}
const sharedCopies={
  prompts:[swapCopies.prompt,...copyComparisons.prompts],
  controls(stage){const [mode,index]=copyStep(stage);return mode.controls(index);},
  start(stage){const [mode,index]=copyStep(stage);return mode.start(index);},
  apply(state,action,stage){const [mode,index]=copyStep(stage);return mode.apply(state,action,index);},
  view(state,stage){const [mode,index]=copyStep(stage);return mode.view(state,index);},
  complete(stage,state){const [mode,index]=copyStep(stage);return mode.complete(index,state);},
  pending(stage,state){const [mode,index]=copyStep(stage);return mode.pending(index,state);},
};
export const workshopShelvesAndCopies={
  'workshop-follow-the-orders-to-each-bench':changingConditions([sendOrders,useLanes,splitLane,bestBench]),
  'workshop-leave-intermediate-work-near-the-bench':changingConditions([shelfNames,carryResults,distancesReading,tripVolume]),
  'workshop-keep-the-record-after-the-lamps-go-out':changingConditions([restartWhere,distinctProcess,cutRecords,choosePlace]),
  'workshop-trade-an-old-copy-for-the-current-one':sharedCopies,
};
