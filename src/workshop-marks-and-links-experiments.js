import {playEvents} from './workshop-measurements.js';

const contents={quantities:[2,6,10],names:['鉄鍋','布袋','水差し']};
const chooseSlot={first:0,second:1,third:2};
const orders={
  prompt:'左から二番目を頼まれました。数の棚と品名の棚を選び、それぞれ二番目の札を読もう。',
  controls:{quantities:'数札を並べた棚を見る',names:'品名の札を並べた棚を見る',first:'左から一番目を指す',
    second:'左から二番目を指す',third:'左から三番目を指す',read:'指した札を読む'},
  start:()=>({kind:null,slot:null,result:null}),
  send(s,a){
    if(a==='read'){
      if(!s.kind||s.slot===null)return {...s,note:'棚と位置を決めてから読もう。'};
      return {...s,result:contents[s.kind][s.slot],note:'指した位置の札を読んだ。'};
    }
    if(Object.hasOwn(contents,a))return {...s,kind:a,result:null,note:'読む棚を変えた。'};
    return {...s,slot:chooseSlot[a],result:null,note:'読む場所を指した。'};
  },
  read:s=>[['棚の札',s.kind?contents[s.kind].join('、'):'棚を選んでいない'],
    ['左からの位置',s.slot===null?'まだ指していない':(s.slot+1)+'番目'],['読んだ札',String(s.result??'まだ読んでいない')]],
  checks:{'数の棚の二番目から6を読む':s=>s.kind==='quantities'&&s.slot===1&&s.result===6,
    '品名の棚の二番目から布袋を読む':s=>s.kind==='names'&&s.slot===1&&s.result==='布袋'},
};
const fixedGroups=['A','🍀','e\u0301'];
const marking=fixedGroups.join('');
const counters={
  units:{label:'印を刻むための細かい単位',parts:()=>marking.split('')},
  points:{label:'文字として付けた印の一つずつ',parts:()=>[...marking].map(point=>point==='\u0301'?'´':point)},
  clusters:{label:'見た目でひとまとまりの印',parts:()=>typeof Intl.Segmenter==='function'?
    Array.from(new Intl.Segmenter('ja',{granularity:'grapheme'}).segment(marking),part=>part.segment):fixedGroups},
};
const lettering={
  prompt:'同じ札を三つの数え方で調べます。見た目では四つ葉が一つ、eとその上の印が一つです。札を保管するために分けた時は幾つになるかな。',
  controls:{...Object.fromEntries(Object.entries(counters).map(([id,counter])=>[id,counter.label+'で数える'])),count:'札の印を調べる'},
  start:()=>({method:null,result:null}),
  send(s,a){
    if(a!=='count')return {method:a,result:null,note:'数え方を選んだ。'};
    if(!s.method)return {...s,note:'数え方を先に選ぼう。'};
    return {...s,result:counters[s.method].parts(),note:'選んだ単位で印を分けた。'};
  },
  read:s=>[['見えている印',marking],['数え方',counters[s.method]?.label??'未選択'],
    ['分けた印',!s.result?'未確認':s.method==='units'?fixedGroups.map(group=>group+' '+group.length+'つ').join('、'):s.result.join(' / ')],['数えた結果',s.result?s.result.length+'つ':'未確認']],
  checks:{'保管に使う細かい単位を五つと数える':s=>s.method==='units'&&s.result?.length===5,
    '文字として付けた印を一つずつ四つと数える':s=>s.method==='points'&&s.result?.length===4,
    '見た目のまとまりを三つと数える':s=>s.method==='clusters'&&s.result?.length===3},
};
const table=[[1,2,3],[4,5,6]];
const layouts={
  rows:table.flat(),
  columns:table[0].flatMap((_,column)=>table.map(row=>row[column])),
};
const flat={
  prompt:'探すのは元の表の二行目、一列目です。行ごとに並べた棚の四番目を読み、列ごとに並べた棚で四番目と二番目を比べよう。',
  controls:{rows:'行ごとに一列へ並べる',columns:'列ごとに一列へ並べる',slot2:'左から二番目を指す',slot4:'左から四番目を指す',read:'指した札の数を読む'},
  start:()=>({layout:'rows',slot:null,value:null}),
  send(s,a){
    if(a==='rows'||a==='columns')return {...s,layout:a,slot:null,value:null,note:'札の置き方を変えた。'};
    if(a==='read')return {...s,value:layouts[s.layout][s.slot]??null,note:s.slot===null?'読む場所を先に指そう。':'棚から札の数を読んだ。'};
    return {...s,slot:a==='slot2'?1:3,value:null,note:'読む場所を指した。'};
  },
  read:s=>[['表の一行目',table[0].join('、')],['表の二行目',table[1].join('、')],['一列に置いた札',layouts[s.layout].join('、')],
    ['読んだ数',String(s.value??'未確認')]],
  checks:{'行ごとに並べた棚の四番目で4を読む':s=>s.layout==='rows'&&s.slot===3&&s.value===4,
    '列ごとの棚では四番目が違うことを確かめる':s=>s.layout==='columns'&&s.slot===3&&s.value===5,
    '列ごとの棚の二番目で元の表と同じ4を読む':s=>s.layout==='columns'&&s.slot===1&&s.value===4},
};

const labels={A:'赤',B:'青',C:'金',S:'目印'};
const modes={single:{name:'前へ進むひもだけ',next:{A:'B',B:'C',C:null}},
  double:{name:'前と次へつながる直線',next:{A:'B',B:'C',C:null},prev:{A:null,B:'A',C:'B'}},
  loop:{name:'両方向につながる輪',next:{A:'B',B:'C',C:'A'},prev:{A:'C',B:'A',C:'B'}}};
const traverse={
  prompt:'まず赤から次をたどり、端を調べよう。前にもつながるひもに替えて金から一枚戻り、輪に替えて金の次へ進もう。',
  controls:{next:'次のひもをたどる',prev:'前のひもをたどる',single:'次だけをつなぎ赤から始める',
    double:'前と次をつないで金から始める',loop:'札を輪にして金から始める'},
  start:()=>({mode:'single',at:'A'}),
  send(s,a){
    if(Object.hasOwn(modes,a))return {mode:a,at:a==='single'?'A':'C',note:'ひものつなぎ方を替えた。'};
    if(s.at===null)return {...s,note:'端まで着いた。別のつなぎ方で始めよう。'};
    const links=modes[s.mode][a];
    if(!links)return {...s,note:'前に戻るひもはない。'};
    return {...s,at:links[s.at],note:'ひもをたどった。'};
  },
  read:s=>[['つなぎ方',modes[s.mode].name],['いまの場所',s.at===null?'ひもの端':labels[s.at]],['今の様子',s.note??'赤の札から始める。']],
  checks:{'次だけの直線は金の札の先で終わる':s=>s.mode==='single'&&s.at===null,
    '前のひもで金から青へ戻る':s=>s.mode==='double'&&s.at==='B',
    '輪では金の次が赤になっている':s=>s.mode==='loop'&&s.at==='A'},
};
const unhook={
  prompt:'赤、青、金の順です。赤の次だけ金に結び直したら、金から前へたどってみよう。金の前も赤につなぎ直してから青を外そう。',
  controls:{tieNext:'赤の次を金につなぐ',tiePrev:'金の前を赤につなぐ',detach:'青の札を外す',
    forward:'赤の次をたどる',back:'金の前をたどる',reset:'三枚を元につなぐ'},
  start:()=>({next:'B',prev:'B',forward:null,back:null,detached:false}),
  send(s,a){
    if(a==='reset')return unhook.start();
    if(a==='tieNext')return {...s,next:'C',forward:null,note:'赤の次を金に結んだ。'};
    if(a==='tiePrev')return {...s,prev:'A',back:null,note:'金の前を赤に結んだ。'};
    if(a==='detach')return s.next==='C'&&s.prev==='A'?{...s,detached:true,note:'二本を結び直し、青を外した。'}:
      {...s,note:'まだ青につながっているひもがある。'};
    if(a==='back')return {...s,back:s.prev,note:s.prev==='B'?'青の札に戻ってしまう。':'金から赤に戻れた。'};
    return {...s,forward:s.next,note:'赤から次の札へ進んだ。'};
  },
  read:s=>[['赤の次',labels[s.next]],['金の前',labels[s.prev]],['次へたどった先',labels[s.forward]??'未確認'],
    ['前へたどった先',labels[s.back]??'未確認'],['青の札',s.detached?'外した':'まだある'],['今の様子',s.note??'三枚が並んでいる。']],
  checks:{'赤の次だけを直すと、金の前はまだ青になる':s=>s.next==='C'&&s.back==='B',
    '両方を結び直し、青を外して前後から確かめる':s=>s.detached&&s.forward==='C'&&s.back==='A'},
};
const sentinel={
  prompt:'目印、赤、青を輪にしました。赤を外したら目印の前後を調べ、残る青を外したあとにも調べよう。',
  controls:{removeRed:'赤の札を輪から外す',removeBlue:'青の札を輪から外す',inspect:'目印の前と次をたどる',reset:'輪に二枚あった時に戻る'},
  start:()=>({links:{S:{prev:'B',next:'A'},A:{prev:'S',next:'B'},B:{prev:'A',next:'S'}},seen:null}),
  send(s,a){
    if(a==='reset')return sentinel.start();
    if(a==='inspect')return {...s,seen:{...s.links.S},note:'目印から両方のひもをたどった。'};
    const id=a==='removeRed'?'A':'B';
    if(!s.links[id])return {...s,note:'その札はすでに外した。'};
    const links=Object.fromEntries(Object.entries(s.links).map(([key,record])=>[key,{...record}]));
    const {prev,next}=links[id];
    links[prev].next=next;
    links[next].prev=prev;
    delete links[id];
    return {links,seen:null,note:labels[id]+'の札を外して、残るひもを結んだ。'};
  },
  read:s=>[['輪にある札',Object.keys(s.links).length-1+'枚'],['目印の前',labels[s.seen?.prev]??'未確認'],
    ['目印の次',labels[s.seen?.next]??'未確認'],['今の様子',s.note??'輪には二枚の札がある。']],
  checks:{'赤を外し、目印の前後に一枚の青があることを確かめる':s=>s.seen?.prev==='B'&&s.seen.next==='B',
    '最後の青を外して、目印の前後が目印へ戻る':s=>s.seen?.prev==='S'&&s.seen.next==='S'},
};

export const workshopMarksAndLinksExperiments={
  'workshop-read-the-right-value-from-a-row-column-or-string':playEvents([orders,lettering,flat]),
  'workshop-unhook-a-card-without-breaking-its-neighbors':playEvents([traverse,unhook,sentinel]),
};
