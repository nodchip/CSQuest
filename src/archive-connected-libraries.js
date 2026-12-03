import {changingConditions,measurement} from './workshop-measurements.js';

function dispatch(packs,connected){
 return {local:packs.filter(({place})=>place==='east').length,
  remote:connected?packs.filter(({place})=>place==='west').length:0};
}
const libraryNetwork=measurement('二つの書庫では、巻物の文を小さな包みに分けて送っています。別の書庫の道にも、送り先と順番を示す札が届くとどうなるか、包みを運ぼう。',
 [['route','二つの道の約束',{separate:'それぞれの書庫だけで包みの札を読む',shared:'送り先と包みの順を共通の札にする'}],
  ['load','小さな包みの届け先',{local:'東の棚に二包み',both:'東の棚に一包み、西の書庫に二包み'}]],({route,load})=>{
   const destinations=load==='local'?['east','east']:['east','west','west'];
   const delivered=dispatch(destinations.map(place=>({place})),route==='shared');
   return [['東の棚へ届いた包み',delivered.local],['西の書庫へ届いた包み',delivered.remote],
    ['まだ開いていない仕事','包みを受け取ってから文を表示する']];
 },[{route:'separate',load:'local'},{route:'separate',load:'both'},{route:'shared',load:'both'}]);

const volume=measurement('手元の案内から、西の書庫の地図を開きます。地図を示す札、届ける道、巻物の読み方のどれかが欠けていても開けるか調べよう。',
 [['plan','地図を読む時に使うもの',{tag:'西の書庫を指す札だけ',
   route:'書庫を指す札と包みを運ぶ道',all:'書庫を指す札、届ける道、巻物を開いて読む約束'}]],({plan})=>[
   ['西の書庫への頼み',plan==='tag'?'地図の行き先はあるが頼みが届かない':'西の書庫が地図の包みを返した'],
   ['手元に見えるもの',plan==='all'?'見出しと、地図へ進む札が読めた':plan==='route'?
     '包みは届いたが、地図の文と絵が開けない':'地図はまだ手元にない'],
 ],[{plan:'tag'},{plan:'route'},{plan:'all'}]);

const readers=measurement('古い台は文と行き先の札を読み、新しい台は地図の絵も並べます。違う工房の台でも、巻物が同じ形なら文を開けるか試そう。',
 [['reader','巻物を読む台',{old:'古い文の台',new:'文と絵を一緒に広げる台'}],
  ['script','巻物の決まり',{shared:'二つの工房が読み方を知っている',local:'書いた人にしか分からない読み方'}]],({reader,script})=>{
   const published=script==='shared';
   return [['開けた文',published?'地図につながる見出しを読める':'巻物をどう開くか分からない'],
    ['地図の絵',published&&reader==='new'?'文と地図を一緒に読めた':'この台では地図を文の横に広げない']];
 },[{reader:'old',script:'shared'},{reader:'new',script:'local'},{reader:'new',script:'shared'}]);

const market=measurement('書庫の目録と港の注文は別々の受付です。便が止まった日に、目録を読めるかと、今の在庫が分かるかを比べよう。',
 [['path','港までの道',{open:'注文の返事が届く',stop:'港への便だけ止まっている'}],
  ['record','手元にある在庫の控え',{old:'朝の控えがある',none:'まだ控えを受け取っていない'}]],({path,record})=>[
   ['書庫の目録','いつもの台で読めた'],
   ['港の現在の在庫',path==='open'?'いまの台帳を読めた':record==='old'?'朝の数は読めるが、いまの数は分からない':'港の数を確かめられない'],
 ],[{path:'open',record:'old'},{path:'stop',record:'old'},{path:'stop',record:'none'}]);

const ventures={
 clerk:{visits:120,paid:8,cost:13},store:{visits:56,paid:18,cost:12},find:{visits:190,paid:7,cost:17},
};
const trade=measurement('遠い土地へ目録、品物、探し物の案内を届ける台が増えました。見た人が多い台だけでなく、受け取った銅貨と一日動かす費用を調べよう。',
 [['booth','控えを開く台',{clerk:'書庫の目録',store:'注文を受ける店',find:'探し物を案内する台'}],
  ['details','広場の人が読みたいこと',{visits:'見に来た人の数',budget:'見に来た人数、受け取った銅貨、使った銅貨'}]],({booth,details})=>{
   const {visits,paid,cost}=ventures[booth];
   return [['見に来た人数',visits+'人'],['一日の終わりに増えた銅貨',details==='budget'?(paid-cost)+'枚':'人数だけでは分からない']];
 },[{booth:'find',details:'visits'},{booth:'find',details:'budget'},{booth:'store',details:'budget'}]);

const travelToRead=measurement('紙の届け物も遠くの巻物を開く台も使えます。近くに台がある旅人と、便が届かない場所にいる旅人で、手紙や地図の使い方を比べよう。',
 [['tool','使う方法',{walk:'書庫へ行くか使いを頼む',reader:'つながった台から開く'}],
  ['path','旅人がいる所',{near:'書庫にもつながる台のある村',isolated:'台への便が止まった集落'}]],({tool,path})=>[
   ['地図を読むまで',tool==='walk'?'書庫の係に頼み、次の便を待つ':path==='near'?'遠くの巻物をその場で開けた':'台への便が戻るまで開けない'],
   ['使った跡',tool==='walk'?'誰に写しを渡すか書庫で確かめる':'どの巻物をいつ開いたか、台に控えが残ることがある'],
 ],[{tool:'walk',path:'near'},{tool:'reader',path:'near'},{tool:'reader',path:'isolated'}]);

export const archiveConnectedLibraries={
 'archive-network-history':changingConditions([libraryNetwork,volume,readers,market,trade,travelToRead]),
};
