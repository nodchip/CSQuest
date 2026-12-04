import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const two=[[1,2],[3,4]],otherTwo=[[5,6],[7,8]];
function flowGrid(a,b,ticks){
  const value=a.map(()=>b[0].map(()=>0)),steps=[];
  for(let tick=0;tick<ticks;tick++){
    const events=[];
    for(let row=0;row<a.length;row++)for(let col=0;col<b[0].length;col++){
      const inner=tick-row-col;
      if(inner<0||inner>=b.length)continue;
      const x=a[row][inner],y=b[inner][col];
      value[row][col]+=x*y;
      events.push({row,col,x,y});
    }
    steps.push(events);
  }
  return {value,steps};
}
const corners=['左上','右上','左下','右下'];
const moveGrid={
  prompt:'四人で二枚の数の表を重ねます。横から届く数と、上から届く数を組にして掛け、その場の答えに足します。鐘を一度ずつ鳴らし、右下の答えがいつそろうか調べよう。',
  controls:{tick:'鐘を一度鳴らす'},
  start:()=>({ticks:0}),
  send(s){
    const ticks=Math.min(4,s.ticks+1);
    const changed=flowGrid(two,otherTwo,ticks).steps.at(-1);
    return {ticks,note:changed.map(({row,col,x,y})=>corners[row*2+col]+' '+x+'×'+y).join('、')};
  },
  read(s){
    const frame=flowGrid(two,otherTwo,s.ticks);
    return [['鳴った鐘',s.ticks],...frame.value.flat().map((v,i)=>[corners[i],v]),
      ['いま足した数',(frame.steps.at(-1)??[]).map(({row,col,x,y})=>corners[row*2+col]+' '+x+'×'+y).join('、')||'まだ鳴らしていない']];
  },
  checks:{'三刻目に右下へ届いた数を確かめる':s=>s.ticks===3,'四刻目にそろった答えを確かめる':s=>s.ticks===4},
};
const gridRows={full:'二行の札',single:'一行の札'};
const gridFeed=measurement('同じ数を隣へ渡せる置き方と、必要になった数を毎回棚から取り直す置き方を試そう。一行しかない仕事では、働かない場所も数えてね。',
  [['rows','行の数',gridRows],['use','数を渡す道',{repeat:'毎回棚から取る',share:'隣へ渡す'}]],({rows,use})=>{
    const a=rows==='full'?two:[two[0]];
    const trace=flowGrid(a,otherTwo,4);
    const products=trace.steps.flat();
    const reused=products.length*2-(a.flat().length+otherTwo.flat().length);
    return [['棚から取り出した数',products.length*2-(use==='share'?reused:0)],['掛け算した回数',products.length],
      ['四人が待った刻の延べ数',16-products.length],['できた札',trace.value.flat().join('、')]];
  },[{rows:'full',use:'repeat'},{rows:'full',use:'share'},{rows:'single',use:'share'}]);
const gridShapes={small:'二×二の小さな表',edge:'六十五×六十五の表'};
function compareGrid(size){
  const iota=Array.from({length:size},(_,i)=>i);
  const a=size===2?two:iota.map(row=>iota.map(col=>(row*3+col*7)%17-8));
  const b=size===2?otherTwo:iota.map(row=>iota.map(col=>(row*5+col*2)%13-6));
  const ref=a.map(values=>iota.map(col=>values.reduce((sum,value,k)=>sum+value*b[k][col],0)));
  const tiled=iota.map(()=>iota.map(()=>0));
  for(let row=0;row<size;row+=4)for(let col=0;col<size;col+=4)
    for(let k=0;k<size;k++)for(let y=row;y<Math.min(size,row+4);y++)
      for(let x=col;x<Math.min(size,col+4);x++)tiled[y][x]+=a[y][k]*b[k][x];
  const mismatches=ref.flatMap((row,y)=>row.filter((value,x)=>value!==tiled[y][x])).length;
  return [['照合した答え',size*size],['違った答え',mismatches],
    ['四隅の答え',[tiled[0][0],tiled[0].at(-1),tiled.at(-1)[0],tiled.at(-1).at(-1)].join('、')]];
}
const gridCompare=measurement('一つずつ計算する台と、四つの組に分けて計算する台に同じ表を渡しました。小さな表でも、組の端が半端な表でも、全部の答えを照合しよう。',
  [['shape','重ねる表',gridShapes]],({shape})=>compareGrid(shape==='small'?2:65),Object.keys(gridShapes).map(shape=>({shape})));
const gridBudget=measurement('専用の台は支度に八刻かかります。同じ支度で十枚を続けられるときも含め、手前の台と専用の台で終わる時間を比べよう。',
  [['job','注文',{small:'小さな表を一枚',large:'大きな表を一枚',batch:'大きな表を十枚'}],['table','使う台',{near:'手前の台',special:'専用の台'}]],({job,table})=>{
    const count=job==='batch'?10:1;
    const calc=(table==='near'?(job==='small'?2:90):(job==='small'?1:18))*count;
    const prep=table==='near'?0:8;
    return [['計算の刻',calc],['支度の刻',prep],['全部の刻',calc+prep]];
  },['small','large','batch'].flatMap(job=>['near','special'].map(table=>({job,table}))));
const timingGrid=playEvents([moveGrid]),measureGrid=changingConditions([gridFeed,gridCompare,gridBudget]);
function joinScenes(parts){
  const stages=parts.flatMap(type=>type.prompts.map((prompt,index)=>({type,index,prompt})));
  return {
    prompts:stages.map(({prompt})=>prompt),
    controls(stage){const {type,index}=stages[stage];return type.controls(index);},
    start(stage){const {type,index}=stages[stage];return type.start(index);},
    apply(s,action,stage){const {type,index}=stages[stage];return type.apply(s,action,index);},
    view(s,stage){const {type,index}=stages[stage];return type.view(s,index);},
    complete(stage,s){const {type,index}=stages[stage];return type.complete(index,s);},
    pending(stage,s){const {type,index}=stages[stage];return type.pending(index,s);},
  };
}

const cleanReports=[['A',7,2,1],['B',10,2,2],['C',0,2,6],['D',6,2,5]];
const arrivalReports=[cleanReports[0],cleanReports[1],['C',100,1,3],['B',10,2,4],cleanReports[3],cleanReports[2]];
function totalReports(values,policy,limit=512){
  const arrived=new Map();
  let sum=0;
  for(const [place,amount,year] of values){
    if(policy==='safe'&&(year!==2||arrived.has(place)))continue;
    sum=(sum+amount)%limit;
    arrived.set(place,amount);
  }
  return {sum,count:arrived.size,places:[...arrived.keys()].sort().join('・')};
}
const methodRelay={letters:'一通ずつ村へ送る',total:'途中の塔で合計を作る'};
const sendReports=measurement('四つの場所から収穫の報告が届きます。村が知りたいのは合計です。一通ずつ届けた場合と、塔でまとめた場合で、道ごとの荷の数を見てね。',
  [['method','村への届け方',methodRelay]],({method})=>{
    const total=totalReports(cleanReports,'safe');
    const beyond=method==='letters'?total.count:1;
    return [['塔に届いた荷',cleanReports.length+'通'],['塔から村へ送った荷',beyond+'通'],['塔から先で運んだ大きさ',beyond*12],['村で読む合計',total.sum]];
  },Object.keys(methodRelay).map(method=>({method})));
const countRound=measurement('届いた順に札を見ます。前の回の札と出し直した札も混ざるので、今の回に届いた場所を一度ずつ記録しよう。Cから0が届く前も、記録を開いてみてね。',
  [['policy','札を受け取る決まり',{all:'届いた数を全部足す',safe:'今の回の場所ごとに一度だけ足す'}],['time','届いた数',{'5':'五通目まで','6':'六通目まで'}]],({policy,time})=>{
    const result=totalReports(arrivalReports.slice(0,Number(time)),policy);
    const safe=totalReports(arrivalReports.slice(0,Number(time)),'safe');
    return [['書き取った場所',result.places],['合計',result.sum],['今の回の報告',safe.count===4?'四か所そろった':'まだ届いていない場所がある']];
  },[{policy:'all',time:6},{policy:'safe',time:5},{policy:'safe',time:6}]);
const carryReportWidths=measurement('今度は各地から100ずつ報告が来ます。一度に記せる上限が255の帳面と511の帳面で、足し終えた数を比べよう。終わりの鐘に一通遅れた場合も見てね。',
  [['limit','帳面に書ける上限',{'256':'255まで','512':'511まで'}],['missing','届いた札',{full:'四か所から届いた',missing:'一か所から未着'}]],({limit,missing})=>{
    const values=cleanReports.slice(0,missing==='full'?4:3).map(([place,,year])=>[place,100,year]);
    const result=totalReports(values,'safe',Number(limit));
    return [['足した数',result.sum],['到着の印',result.count===4?'四か所そろった':'未着の場所がある']];
  },[{limit:256,missing:'full'},{limit:512,missing:'full'},{limit:512,missing:'missing'}]);
const detailReport=measurement('村から「それぞれの場所の数も知りたい」と言われたら、どんな札を送る？ 合計だけの注文と二つを比べ、待った刻も数えよう。',
  [['need','村が欲しいもの',{sum:'合計',detail:'場所ごとの数'}],['method','届け方',methodRelay]],({need,method})=>{
    const {sum}=totalReports(cleanReports,'safe');
    const arrives=Math.max(...cleanReports.map(([, , ,at])=>at));
    const packets=method==='letters'?cleanReports.map(([place,n])=>place+' '+n).join('、'):String(sum);
    return [['届く知らせ',packets],['最後の答えが届く刻',arrives+(method==='letters'?2:3)],['村が知りたいこと',need==='sum'||method==='letters'?'分かった':'場所ごとの数は分からない']];
  },[{need:'sum',method:'total'},{need:'detail',method:'total'},{need:'detail',method:'letters'}]);

const controlSetup={local:'水辺で決める',remote:'遠くの塔で決める',both:'水辺で決めて塔へ記録を送る'};
const links={online:'塔と連絡できる',offline:'塔と連絡できない'};
function lampLocation(place,link){
  const round=place==='remote';
  const reply=link==='online'||!round;
  const time=reply?4+2+6+(round?48:0):null;
  return [['水を見た高さ',8],['案内灯を変えるまで',time===null?'返事が届かない':time],
    ['五十の期限',time!==null&&time<=50?'間に合った':'間に合わなかった'],
    ['塔への記録',place==='local'?'水辺に保管':link==='online'?'塔へ届けた':'次に連絡できるまで保管']];
}
const oneLamp=measurement('水面の高さが8になったら、案内灯を消します。水辺に置いた小さな道具と、遠い塔へ使いを出す場合で、どちらが先に案内できるかな。',
  [['place','灯りを決める場所',controlSetup]],({place})=>lampLocation(place,'online'),
  [{place:'local'},{place:'remote'}]);
const lakeWords={steady:'境目を二つに分ける',single:'高さが7になれば消す'};
const waterHeights=[4,6,7,6,8,7,6,5];
const quietLamp=measurement('模型の水が高さ7の近くで揺れます。一つの境目で灯りを変える場合と、消す高さを8、点け直す高さを5に分ける場合で、切り替わる様子を比べよう。',
  [['mode','灯りを変える決まり',lakeWords]],({mode})=>{
    let on=true,changes=0;
    const trace=waterHeights.map(height=>{
      const next=mode==='single'?height<7:height>=8?false:height<=5||on;
      if(next!==on)changes++;
      on=next;
      return height+' '+(on?'点灯':'消灯');
    });
    return [['高さと灯り',trace.join('／')],['灯りを切り替えた回数',changes]];
  },[{mode:'steady'},{mode:'single'}]);
const delayedLamp=measurement('五十目盛りまでに案内すると約束しました。塔に行く連絡が途切れたとき、灯りを消せるか、観測の記録を残せるかも見てね。',
  [['place','灯りを決める場所',controlSetup],['link','塔との連絡',links]],({place,link})=>lampLocation(place,link),
  [{place:'remote',link:'online'},{place:'remote',link:'offline'},{place:'both',link:'offline'}]);
const lampReports={new:'ついさっき調べた高さ4',old:'六十一目盛り前に調べた高さ4',broken:'観測の道具が壊れた高さ4',restored:'直して調べ直した高さ4'};
const returnLamp=measurement('前に高さ4を記した札が残っています。古い札、壊れた道具の札、新しく調べ直した札を渡してね。模型では新しい正常な札が届くまで知らせの灯りを消します。',
  [['report','届いた札',lampReports]],({report})=>{
    const age=report==='old'?61:1;
    const ok=report!=='broken'&&age<=50;
    return [['観測に出た高さ',4],['札の確認',report==='broken'?'道具の故障':age>50?'古い札':'使える札'],
      ['通ってよい印の灯り',ok?'点灯':'消灯']];
  },Object.keys(lampReports).map(report=>({report})));

function runPulses(times,mode='leak',weight=.75,ticks=8){
  let carried=0;
  const output=[],trace=[];
  for(let tick=0;tick<ticks;tick++){
    const fromBefore=mode==='leak'?carried/2:carried;
    const amount=times.filter(time=>time===tick).length;
    const strength=fromBefore+amount*weight;
    if(strength>=1)output.push(tick);
    trace.push({tick,fromBefore,amount,strength});
    carried=strength>=1?0:strength;
  }
  return {output,trace};
}
const shownTimes=times=>times.length?times.join('、'):'なし';
const pulseIntervals={short:'0刻と1刻に送る',long:'0刻と3刻に送る'};
const holdModes={leak:'毎刻半分に減る',save:'減らずに残る'};
const clockPulse=measurement('灯火に二つの合図を送り、ちょうど1以上の力がたまったときだけ次の合図を出します。間隔を変えたとき、二度目に残っていた力を比べよう。',
  [['interval','合図を送る刻',pulseIntervals],['mode','残った力',holdModes]],({interval,mode})=>{
    const gap=interval==='short'?1:3;
    const p=runPulses([0,gap],mode);
    return [['二度目の直前に残った力',p.trace[gap].fromBefore],['二度目が届いた直後の力',p.trace[gap].strength],['合図を返した刻',shownTimes(p.output)]];
  },[{interval:'short',mode:'leak'},{interval:'long',mode:'leak'},{interval:'long',mode:'save'}]);
function chainPulses(interval,travel){
  const a=runPulses([0,1]), b=runPulses(interval==='short'?[1,2]:[3,4]);
  const times=[...a.output,...b.output].map(n=>n+Number(travel));
  const c=runPulses(times);
  return {a,b,c,times};
}
const pulseBridge=measurement('左の二つの灯火が返した合図を、右の灯火へ渡します。届くまでの刻と、二つ目の合図の間隔を変え、右が合図を返す刻を追ってね。',
  [['interval','二つの灯火',{short:'一刻違いで光る',long:'三刻違いで光る'}],['travel','渡す時間',{'1':'一刻','2':'二刻'}]],({interval,travel})=>{
    const {a,b,c,times}=chainPulses(interval,travel);
    return [['左で光った刻',shownTimes([...a.output,...b.output])],['右に届いた刻',shownTimes(times)],['右が合図を返した刻',shownTimes(c.output)]];
  },[{interval:'short',travel:1},{interval:'short',travel:2},{interval:'long',travel:1}]);
const countPulses=measurement('八刻の間に灯火を三つ見守ります。刻ごとに全部を確かめる数と、合図が届いたときだけ帳面に書く数を比べてね。',
  [['mode','帳面に書く時',{each:'各灯火を毎刻見る',signal:'合図が届いた刻を見る'}]],({mode})=>{
    const {a,b,c}=chainPulses('short',1);
    const entered=[...a.trace,...b.trace,...c.trace].reduce((total,row)=>total+row.amount,0);
    return [['数えているもの',mode==='each'?'灯火の確認':'合図の到着'],['帳面に数えた回数',mode==='each'?a.trace.length+b.trace.length+c.trace.length:entered]];
  },[{mode:'each'},{mode:'signal'}]);
const sortingPulse=measurement('近い合図だけを見分けて知らせる灯火を頼まれました。弱い合図、元の強さの合図、強い合図を、近い場合と離れた場合の両方で試そう。',
  [['signal','合図の強さ',{weak:'0.5',usual:'0.75',strong:'1'}]],({signal})=>{
    const value={weak:.5,usual:.75,strong:1}[signal];
    const close=runPulses([0,1],'leak',value).output,far=runPulses([0,3],'leak',value).output;
    return [['近い合図から灯りが返った刻',shownTimes(close)],['離れた合図から灯りが返った刻',shownTimes(far)],
      ['近い合図だけに返事',close.length===1&&far.length===0?'できた':'できなかった']];
  },['weak','usual','strong'].map(signal=>({signal})));

export const workshopGridsAndSignals={
  'workshop-send-each-number-through-the-multiply-grid':joinScenes([timingGrid,measureGrid]),
  'workshop-collect-the-reports-at-the-relay':changingConditions([sendReports,countRound,carryReportWidths,detailReport]),
  'workshop-let-the-little-lamp-decide-by-the-water':changingConditions([oneLamp,quietLamp,delayedLamp,returnLamp]),
  'workshop-pass-a-signal-when-the-two-pulses-meet':changingConditions([clockPulse,pulseBridge,countPulses,sortingPulse]),
};
