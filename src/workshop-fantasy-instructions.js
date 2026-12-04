import {changingConditions,measurement} from './workshop-measurements.js';
import {orders,uniqueReady,firstOccurrence,summarize,pairs,observed} from './workshop-gathered-lanterns.js';

const benches={early:'全部の指示を先に点検する台',late:'使う指示をそのときに点検する台'};
const branch=measurement('灯りをつける途中の右の道に、文字の札を数に足す指示があります。右と左のどちらに進むか決め、二つの台がいつ止まるか調べよう。',
  [['bench','使う台',benches],['route','その日に進む道',{left:'左、数だけを足す',right:'右、数と文字の札を足す'}]],({bench,route})=>{
    const prepares=bench==='early',atBad=route==='right';
    return [['全部の道を点検するか',prepares?'動かす前に調べる':'進む道の値だけ確かめる'],
      ['灯りの仕掛け',prepares?'分かれ道の指示に不整合があり動かせない':atBad?'いま使った指示で止まった':'最後まで進み、8個の灯りを用意した']];
  },[{bench:'early',route:'left'},{bench:'late',route:'left'},{bench:'late',route:'right'},{bench:'early',route:'right'}]);
const repair=measurement('6に「2」の札を足す指示が止まりました。二枚の札をどんな形にして渡すのか替え、必要な8ができるか調べよう。',
  [['values','台に渡すもの',{mixed:'数の6と、文字の「2」',numeric:'数の6と、数の2',text:'文字の「6」と文字の「2」'}]],({values})=>{
    return [['返ったもの',values==='mixed'?'数と文字は一緒に足せない':values==='numeric'?6+2:'文字の「'+String(6)+String(2)+'」'],
      ['灯りの支度に使えるか',values==='numeric'?'8個を用意できる':'8個の支度には使えない']];
  },[{values:'mixed'},{values:'numeric'},{values:'text'}]);
const storeMix=measurement('締め切りまでに数だけの列と、数と備考を一緒に残す列を作ります。二つの台は、受け取る札の種類を違う時点で確かめます。',
  [['rack','札を入れる場所',{numbers:'数の札だけを受け取る列',marked:'数か備考かを示す印の付いた列',mixed:'種類を問わず受け取る列'}],
   ['card','渡す札',{text:'備考の札',number:'数の札'}]],({rack,card})=>{
    const accepted=rack!=='numbers'||card==='number';
    return [['札を受け取るか',accepted?'受け取る':'備考の札は入らない'],['数を足したいとき',!accepted?'足す札が入っていない':
      rack==='numbers'?'数として足せる':rack==='marked'?'札の印で数か区別してから足す':'使うときに何の札か確かめてから足す']];
  },[{rack:'numbers',card:'text'},{rack:'numbers',card:'number'},{rack:'marked',card:'text'},{rack:'mixed',card:'text'}]);
const missing=measurement('「火を弱める」という名前の仕事札を使う道がありますが、仕事札はまだ用意されていません。その道を通るときと通らないときで止まる場所を見よう。',
  [['bench','使う台',benches],['route','旅人の選んだ道',{left:'使う仕事札がそろった道',right:'まだない仕事札を使う道'}]],({bench,route})=>{
    return [['台が知らせたこと',bench==='early'?'動く前に、仕事札が見つからないと分かった':route==='right'?'仕事を頼んだ所で札が見つからなかった':'札の要らない道なので最後まで動いた']];
  },[{bench:'early',route:'left'},{bench:'late',route:'left'},{bench:'late',route:'right'}]);
const checkOutput=measurement('二つの数を足すという形は合っていても、頼まれた灯りの数と違うかもしれません。用意する前の点検と、数を渡して動かす場合でどこまで確かめられるでしょう。',
  [['check','いま確かめること',{types:'指示が数の札を使うか',run:'試しの数を渡して出来た灯りを数える'}],
   ['orders','該当する指示',{seven:'3と4を足す',eight:'3と5を足す'}]],({check,orders})=>{
    const sum=3+(orders==='seven'?4:5);
    return [['点検で分かったこと',check==='types'?'数の札が使える':sum===8?'必要な8個を作れた':'形は合うが必要な8個に足りなかった']];
  },[{check:'types',orders:'seven'},{check:'run',orders:'seven'},{check:'run',orders:'eight'}]);

const target=measurement('工房の台には、山向けと港向けの取付口が違う灯りがあります。どちらに届ける札かを変えて、組み合わせられるか確かめよう。',
  [['request','使う工房',{hill:'山の作業台',port:'港の作業台'}],
   ['designed','出来上がった灯りの取付口',{hill:'山の口に合わせた',port:'港の口に合わせた'}]],({request,designed})=>{
    return [['組み合わせられるか',request===designed?'向こうの作業台に取り付けられた':'取付口の決まりが違う']];
  },[{request:'hill',designed:'hill'},{request:'port',designed:'hill'},{request:'port',designed:'port'}]);
const deliver=measurement('頼まれたのは、届けば台に取り付けられる部品と、職人が書き替えられる巻物の二つです。同じ手順から何を作って渡すか試そう。',
  [['needs','頼まれた品',{put:'すぐ台につなぐ部品',change:'手元で書き替えられる巻物'}],
   ['output','渡すもの',{part:'相手の台に合う形にした部品',scroll:'相手が読んで書ける言葉の巻物'}]],({needs,output})=>{
    const fit=(needs==='put')===(output==='part');
    return [['受け取る人ができたこと',fit?'頼んだ使い方で作業を始められた':needs==='put'?'巻物を読んで取り付ける形に直す必要がある':'部品は届いたが、書き直せる巻物がない']];
  },[{needs:'put',output:'part'},{needs:'change',output:'part'},{needs:'change',output:'scroll'}]);
const foundNames=measurement('灯りを五倍にする札と、くみ上げる数を二倍にする札を、別の職人の書き方で写します。仕事の名前、受け取る数の札と掛ける数を写せるか確かめよう。',
  [['job','どの札を写すか',{lamp:'灯りを増やす',pump:'くみ上げる量を増やす'}],
   ['copy','写す内容',{stamp:'元の印の形をそのまま写す',terms:'名前、受け取る場所、掛ける数を相手の書き方で写す',single:'二枚とも灯りを五倍にする札へそろえる'}]],({job,copy})=>{
    const n=job==='lamp'?5:2;
    return [['数の3を受け取った結果',copy==='stamp'?'相手の台が読めなかった':3*(copy==='single'?5:n)],['元と同じ仕事か',copy==='terms'||copy==='single'&&job==='lamp'?'元と同じ':'元と違う']];
  },[{job:'lamp',copy:'stamp'},{job:'lamp',copy:'terms'},{job:'pump',copy:'terms'},{job:'pump',copy:'single'}]);
const smallNumbers=measurement('元の台は32個の印で数を収めます。たくさん扱える台へ巻物を写したあと、大きな数を掛けて元と同じ答えになるか試そう。',
  [['input','例に渡す数',{simple:'ふつうの数3',large:'元の台で読める最大の数'}],
   ['form','相手の台に追加する決まり',{whole:'大きくなった答えをそのまま返す',bounded:'元の台と同じ幅に答えを収める'}]],({input,form})=>{
    const raw=5*(input==='simple'?3:2**32-1);
    const value=form==='whole'?raw:raw%(2**32);
    return [['作業台から返った数',value],['元の台の答えと同じか',value===raw%(2**32)?'同じ':'違う']];
  },[{input:'simple',form:'whole'},{input:'large',form:'whole'},{input:'large',form:'bounded'}]);

const little=new Uint8Array([0x12,0x34]);
const boxFormat=measurement('数が三つずつ、二行に並ぶ盆を別の台へ渡します。どの場所から何行読んでもらうと、全ての数を足せるでしょう。',
  [['meta','台に渡す札',{place:'盆の置き場所だけ',single:'置き場所と一行分の指定',all:'置き場所、行数、一行の幅'}]],({meta})=>{
    const data=[[1,2,3],[4,5,6]];
    const count=meta==='place'?0:meta==='single'?1:2;
    return [['読めた行数',count],['足して得た数',count?data.slice(0,count).flat().reduce((a,b)=>a+b,0):'何行読むか分からない']];
  },[{meta:'place'},{meta:'single'},{meta:'all'}]);
const rowLayout=measurement('左から右へ、先に一行目を並べる場合と、先に一列目を並べる場合があります。二行目の真ん中までに札何枚を飛ばすか確かめよう。',
  [['order','盆に数を入れる順',{row:'行をひとつずつ',column:'列をひとつずつ'}],
   ['size','一つの数を表す札',{one:'一枚',two:'二枚'}]],({order,size})=>{
    const index=order==='row'?4:3;
    return [['手前にある数の個数',index],['先頭から飛ばす札',index*(size==='one'?1:2)]];
  },[{order:'row',size:'one'},{order:'row',size:'two'},{order:'column',size:'two'}]);
const valueOrder=measurement('二枚の数字札「12」と「34」が届きました。一枚目を大きい位と読む場合と、二枚目を大きい位と読む場合で、一つの数がどう読めるか比べよう。',
  [['higher','大きい位にする札',{first:'手前の12',last:'奥の34'}]],({higher})=>{
    const view=new DataView(little.buffer);
    return [['二枚から読んだ一つの数',view.getUint16(0,higher==='last')]];
  },[{higher:'first'},{higher:'last'}]);
const sendBox=measurement('同じ工房の人なら、手元の棚を指せば盆を読めます。違う町へ知らせるには、棚の場所だけで足りるでしょうか。',
  [['place','読む仕事場',{here:'同じ工房',remote:'離れた工房'}],
   ['send','相手に渡すもの',{location:'元の棚の番だけ',copy:'盆の写しと、数字を入れた順番'}]],({place,send})=>{
    return [['相手が数を受け取れたか',place==='here'||send==='copy'?'同じ数を読めた':'向こうの棚には盆がないので読めない']];
  },[{place:'here',send:'location'},{place:'remote',send:'location'},{place:'remote',send:'copy'}]);

function collect(order,records){
  if(order==='skip')return records.filter(row=>row[3]);
  if(order==='check')return [...uniqueReady(records)];
  return firstOccurrence(records).filter(row=>row[3]);
}
function showCounters(records){
  const totals=summarize(pairs(records));
  return [['札に残った名前',records.map(([id])=>id.toUpperCase()).join('、')],
    ['東の灯り',totals.get('東')??0],['西の灯り',totals.get('西')??0]];
}
const goodRecords=measurement('東と西から灯りの札が届きます。準備が済んでいない札と、同じ名前の札をどちらからよけるか替え、東西の灯りを数えよう。',
  [['order','札をよける順',{check:'準備を先に確かめ、同じ名前は一枚',first:'同じ名前を先に一枚にし、準備をあとで見る',skip:'準備を見て、同じ名前も全部数える'}]],({order})=>showCounters(collect(order,orders)),
  [{order:'check'},{order:'first'},{order:'skip'}]);
const lateOrder=measurement('西のBの札は、最初は準備中でした。二度目の札が準備済みで届いたときと、まだ届いていないときで結果を確かめよう。',
  [['scope','棚にある札',{partial:'二度目のBはまだ来ていない',full:'準備済みのBも届いた'}],
   ['order','札をどう仕分けるか',{check:'準備済みか先に見る',first:'先に、同じ名前の札を一枚にする'}]],({scope,order})=>{
    const records=scope==='full'?orders:orders.filter((_,i)=>i!==3);
    return showCounters(collect(order,records));
  },[{scope:'partial',order:'check'},{scope:'full',order:'check'},{scope:'full',order:'first'}]);
const takeWhat=measurement('最初の札だけと、灯りの合計の二種類の注文が来ました。札をまとめて読む場合と、頼まれた分だけ引き出す場合で、何枚を先に読むか比べよう。',
  [['method','札を読むしかた',{together:'箱にある札をまず全部調べる',next:'頼まれた分だけ手前から調べる'}],
   ['need','欲しい結果',{one:'準備済みの最初の一枚',all:'東と西の合計'}]],({method,need})=>{
    const read=[];
    const filtered=uniqueReady(observed(orders,read));
    const result=method==='together'||need==='all'?[...filtered]:[filtered.next().value];
    return [['調べた札',read.length],...showCounters(need==='all'?result:result.slice(0,1))];
  },[{method:'together',need:'one'},{method:'next',need:'one'},{method:'next',need:'all'}]);
const receipts=measurement('袋に札を入れながら、名前を見た印と、東西の灯りの合計を分けて残します。片方の控えしか使わないと、何をあとで確かめられなくなるでしょう。',
  [['memo','残す控え',{names:'見た名前の印だけ',totals:'東西の数の控えだけ',both:'名前の印と、東西の数の控え'}]],({memo})=>{
    const selected=collect('check',orders), totals=summarize(pairs(selected));
    return [['Bの札をもう読んだか',memo==='totals'?'名前の印はない':selected.some(([id])=>id==='b')?'読んだ':'まだ読んでいない'],
      ['西の灯りはいくつか',memo==='names'?'西の合計は残していない':totals.get('西')]];
  },[{memo:'names'},{memo:'totals'},{memo:'both'}]);

export const workshopFantasyInstructions={
  'workshop-typing-time':changingConditions([branch,repair,storeMix,missing,checkOutput]),
  'workshop-cross-targets':changingConditions([target,deliver,foundNames,smallNumbers]),
  'workshop-exchanged-tiles':changingConditions([boxFormat,rowLayout,valueOrder,sendBox]),
  'workshop-gathered-lanterns':changingConditions([goodRecords,lateOrder,takeWhat,receipts]),
};
