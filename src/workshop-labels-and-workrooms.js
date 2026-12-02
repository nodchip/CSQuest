import {ship} from './workshop-checked-stock-rules.js';
import {lamps,alerts} from './workshop-task-languages.js';
import {groups,squares} from './workshop-parallel-workrooms.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const yes=value=>value?'はい':'いいえ';
const pattern=/^(灯り|地図)・([0-9]{2})$/u;
const cards={lamp:'灯り・04',map:'地図・12',short:'灯り・4',extra:'灯り・04・予備'};
const cardField=['card','倉庫の札',cards];
const stock=['stock','棚にある数',{four:'4',nine:'9'}];
const stockValue={four:4,nine:9};
const rewrite=card=>card.replace(pattern,'$2・$1');
const labels=changingConditions([
  measurement('灯りか地図の品名と二桁の番号がそろう札を読みます。番号が一桁だったり、後ろに別の文字があったりする札からも読み取れるか確かめよう。',
    [cardField],({card})=>{
      const match=pattern.exec(cards[card]);
      return [['札の形',match?'合う':'合わない'],...(match?[['品名',match[1]],['番号',match[2]]]:[])];
    },Object.keys(cards).map(card=>({card}))),
  measurement('控えには番号を先に書きます。灯りと地図の札を写し、形が合わない札はどうなるかも確かめてね。',
    [cardField],({card})=>{
      const result=rewrite(cards[card]);
      return [['写した札',result],['変更した',yes(result!==cards[card])]];
    },[{card:'lamp'},{card:'map'},{card:'extra'}]),
  measurement('「棚の数に2を足す」と書いた指示があります。その文を帳面に写す場合と、棚の数を使って計算する場合を比べよう。棚が9になったときも試してね。',
    [stock,['mode','指示の扱い',{show:'文をそのまま写す',calculate:'棚の数を計算する'}]],({stock,mode})=>
      [['帳面に出たもの',mode==='show'?'棚の数に2を足す':stockValue[stock]+2]],
    [{stock:'four',mode:'show'},{stock:'four',mode:'calculate'},{stock:'nine',mode:'calculate'}]),
  measurement('工房には、倉庫の札を並べ替える道具と、棚の数に2を足す仕掛けがあります。仕事ごとに道具を選び、合うものを確かめよう。',
    [['task','頼む仕事',{label:'灯りの札を控えに写す',increase:'棚の数4に2を足す'}],
      ['tool','使う道具',{add:'棚の数を足す仕掛け',sort:'札を並べ替える道具'}]],({task,tool})=>{
      const result=task==='label'?(tool==='sort'?rewrite(cards.lamp):'この仕事に数の計算は使わない'):
        tool==='add'?stockValue.four+2:'棚の数は札の品名と番号ではない';
      return [['確かめた結果',result]];
    },[{task:'label',tool:'add'},{task:'label',tool:'sort'},{task:'increase',tool:'add'}]),
]);

const operations={normal:(before,amount)=>before-amount,add:(before,amount)=>before+amount,negative:()=>-1};
const checkpoints={'事前条件の違反':'棚の数を超える注文で止めた','事後条件の違反':'渡した分だけ減っていない',
  '不変条件の違反':'負の数を記録する前に止めた','全条件を確認':'棚と帳面の数が合った'};
function shipStock(amount,operation){
  const [check,answer,left]=ship(4,amount,operations[operation]);
  return [['点検',checkpoints[check]],['計算から受けた数',answer==='実行しない'?'計算する前に止めた':answer],['帳面に残った数',left]];
}
const stockroom=changingConditions([
  measurement('棚には品が四つあります。五つ頼まれたときと、一つ頼まれたときで、品を渡す仕事を始められるか確かめよう。',
    [['amount','注文',{five:'五つ欲しい',one:'一つ欲しい'}]],({amount})=>shipStock(amount==='five'?5:1,'normal'),
    [{amount:'five'},{amount:'one'}]),
  measurement('一つ渡すときの計算を見ます。道具が数を足した場合や、負の答えを返した場合にも、帳面が書き換わるか確かめてね。',
    [['work','道具の計算',{add:'渡した数を足す',negative:'答えを−1にする',normal:'渡した数だけ引く'}]],
    ({work})=>shipStock(1,work),[{work:'add'},{work:'negative'},{work:'normal'}]),
  measurement('手で帳面を直す別の仕事があります。−1を書こうとしたときに、点検を通る場合と通らない場合を比べます。点検を付けて2も書いてね。',
    [['value','書き換える数',{bad:'−1',good:'2'}],['gate','書き換えの前',{skip:'数を確かめない',check:'0以上か確かめる'}]],({value,gate})=>{
      const number=value==='bad'?-1:2;
      const accept=gate==='skip'||number>=0;
      const saved=accept?number:4;
      return [['点検',saved<0?'負の数が帳面に残った':accept?'新しい数を記した':'元の数を残した'],['帳面に残った数',saved]];
    },[{value:'bad',gate:'skip'},{value:'bad',gate:'check'},{value:'good',gate:'check'}]),
]);

const lampNames={L1:'灯り一号',L2:'灯り二号',L3:'灯り三号'};
const toggles={yes:'あり',no:'なし'};
const tools=changingConditions([
  measurement('灯りの札を帳面から明るさで選びます。明るさ3以上を暗い順に並べたあと、4以上を明るい順に並べよう。',
    [['threshold','残す明るさ',{three:'3以上',four:'4以上'}],['sort','並べる順',{dim:'暗い順',bright:'明るい順'}]],({threshold,sort})=>{
      const limit=threshold==='three'?3:4,order=sort==='dim'?1:-1;
      const selected=lamps.filter(lamp=>lamp.power>=limit).toSorted((a,b)=>order*(a.power-b.power));
      return [['並んだ札',selected.map(lamp=>lampNames[lamp.id]).join(' → ')||'なし']];
    },[{threshold:'three',sort:'dim'},{threshold:'four',sort:'bright'}]),
  measurement('観測の控えには基準になる1と、調べたい列を並べます。風だけ書く場合と、風と大きさの両方を書く場合を比べてね。',
    [['columns','控えに入れる列',{wind:'風だけ',both:'風と大きさ'}]],({columns})=>{
      const records=[{風:1,大きさ:4},{風:2,大きさ:1}];
      const names=columns==='wind'?['風']:['風','大きさ'];
      return [['作った列',['基準',...names].join('、')],...records.map((row,i)=>['観測'+(i+1),[1,...names.map(name=>row[name])].join('、')])];
    },[{columns:'wind'},{columns:'both'}]),
  measurement('明るさが3未満なら灯りをつける仕掛けを試します。2、3、5を順に渡して、境目の3で出る合図を確かめよう。',
    [['level','明るさ',{dark:'2',edge:'3',bright:'5'}]],({level})=>{
      const light={dark:2,edge:3,bright:5}[level];
      return [['受け取った明るさ',light],['出した合図',light<3?'点灯':'消灯']];
    },['dark','edge','bright'].map(level=>({level}))),
  measurement('三刻のうち最初と最後に知らせが届きます。届いた刻に合図する方法と、一刻遅らせる方法を比べよう。最初の刻より前には知らせはありません。',
    [['mode','いつの知らせを使うか',{now:'今の刻',previous:'前の刻'}]],({mode})=>{
      const result=mode==='now'?alerts:[false,...alerts.slice(0,-1)];
      return [['刻ごとの合図',result.map(value=>value?'あり':'なし').join(' → ')]];
    },[{mode:'now'},{mode:'previous'}]),
  measurement('準備と頼みの合図が両方来たときだけ動かしたいです。片方でも動く決まりと比べ、二つの合図の全組み合わせを試してね。',
    [['ready','準備',{yes:'あり',no:'なし'}],['request','頼み',{no:'なし',yes:'あり'}],
      ['rule','動く決まり',{either:'片方でも合図が来たら動く',both:'両方から合図が来たら動く'}]],({ready,request,rule})=>{
      const [a,b]=[ready,request].map(value=>value==='yes');
      return [['準備',toggles[ready]],['頼み',toggles[request]],['出した合図',(rule==='both'?a&&b:a||b)?'あり':'なし']];
    },[{ready:'yes',request:'no',rule:'either'},...['yes','no'].flatMap(ready=>['yes','no'].map(request=>({ready,request,rule:'both'})))]),
]);

const partSums=()=>groups.map(squares);
function reduceParts(values,inPairs){
  let parts=values,adds=0,rounds=0;
  while(parts.length>1){
    const width=inPairs?parts.length:2,next=[];
    for(let i=0;i<width;i+=2){
      next.push(parts[i]+parts[i+1]);
      adds++;
    }
    parts=[...next,...parts.slice(width)];
    rounds++;
  }
  return {count:rounds,adds,total:parts[0]};
}
const shared=playEvents([{
  prompt:'左の台に1から4、右の台に5から8を任せます。各台でそれぞれの数を自分自身とかけてから足し、両方の数字が届いてから合計しよう。',
  controls:{left:'左の台を動かす',right:'右の台を動かす',merge:'二つの数字を足す',reset:'最初から試す'},
  start:()=>({left:null,right:null,merge:null,missing:false}),
  send(s,a){
    if(a==='reset')return {left:null,right:null,merge:null,missing:false,note:'台を動かす前に戻した。'};
    if(a==='left'||a==='right')return {...s,[a]:squares(groups[a==='left'?0:1]),note:'台で計算して数字を書いた。'};
    if(s.left===null||s.right===null)return {...s,missing:true,note:'数字が届いていない台がある。'};
    return {...s,merge:s.left+s.right,missing:false,note:'両方の数字を足した。'};
  },
  read:s=>[['左の台',s.left??'まだ'],['右の台',s.right??'まだ'],['全体の合計',s.merge??'まだ']],
  checks:{
    '左の台の合計を出す':s=>s.left===30,
    '片方だけでは合計できないことを確認する':s=>s.missing,
    '両方から数字を受け取って足す':s=>s.merge===204,
  },
}]);
const rooms=changingConditions([
  measurement('同じ部屋で台が帳面を共用する場合と、別々の部屋で作業する場合を比べます。別の部屋の答えが見えないときは、数字を書いた札を届けよう。',
    [['place','台の置き場所',{shared:'同じ帳面を使う部屋',rooms:'別々の部屋'}],
      ['courier','数字を書いた札',{stay:'送らない',send:'届ける'}]],({place,courier})=>{
      const parts=partSums();
      const received=place==='shared'||courier==='send';
      return [['届いた数字',received?parts.join('、'):'まだ届いていない'],['合計',received?parts[0]+parts[1]:'札が届くまで待つ']];
    },[{place:'shared',courier:'stay'},{place:'rooms',courier:'stay'},{place:'rooms',courier:'send'}]),
  measurement('八台から届いた数を、一つの台で順番に足す方法と、二台ずつ同時に組を作る方法でまとめます。足し算の回数と、待つ段数を比べよう。',
    [['plan','まとめ方',{series:'一つの台で順に足す',pairs:'二台ずつ組にして足す'}]],({plan})=>{
      const result=reduceParts(groups.flat().map(n=>n*n),plan==='pairs');
      return [['かかった段',result.count],['足し算',result.adds+'回'],['合計',result.total]];
    },[{plan:'series'},{plan:'pairs'}]),
  measurement('一台で一つの仕事を進めるのに一刻、仕事を配る・答えを集めるのに台ごとに一刻ずつかかる模型です。仕事の数をそろえる場合と、台を増やすと仕事も増える場合を比べよう。',
    [['tables','台の数',{two:'二台',four:'四台'}],['load','頼む仕事',{fixed:'全部で十六',grow:'一台に八つずつ'}]],({tables,load})=>{
      const n=tables==='two'?2:4,count=load==='fixed'?16:8*n;
      const work=Math.ceil(count/n);
      return [['仕事の数',count],['分けて進める刻',work],['配って集める刻',2*n],['合わせた刻',work+2*n]];
    },[{tables:'two',load:'fixed'},{tables:'four',load:'fixed'},{tables:'four',load:'grow'}]),
]);
const at=i=>i===0?0:i-1;
const pick=i=>i===0?shared:rooms;
const parallel={
  prompts:[...shared.prompts,...rooms.prompts],
  controls:i=>pick(i).controls(at(i)),start:i=>pick(i).start(at(i)),
  apply:(s,a,i)=>pick(i).apply(s,a,at(i)),view:(s,i)=>pick(i).view(s,at(i)),
  complete:(i,s)=>pick(i).complete(at(i),s),pending:(i,s)=>pick(i).pending(at(i),s),
};

export const workshopLabelsAndWorkrooms={
  'workshop-writing-as-pattern-or-rule':labels,
  'workshop-checked-stock-rules':stockroom,
  'workshop-task-languages':tools,
  'workshop-parallel-workrooms':parallel,
};
