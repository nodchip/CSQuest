import {base,fields,readOffset,recordSize,stepWidth,width} from './workshop-tile-addresses.js';
import {frame} from './workshop-travelling-code.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const indexes={zero:0,one:1,two:2};
const rowNames={zero:'0段目',one:'1段目'},columnNames={zero:'0列目',one:'1列目',two:'2列目'};
const offset=(row,column)=>base+(indexes[row]*width+indexes[column])*stepWidth;
const addresses={first:4,second:10};
const labels={first:'棚番号4',second:'棚番号10'};
const access=measurement('数22の札を探します。棚の番号を直接指定する、案内札が指す番号を読む、段と列で指定する、三つの方法を使います。指定が違うと数も変わるか見よう。',
  [['way','札を探す方法',{direct:'棚の番号で探す',indirect:'案内札が指す棚へ行く',indexed:'段と列で探す'}],
    ['location','指定する棚または案内札',labels],['row','棚の段',rowNames],['column','棚の列',columnNames]],
  ({way,location,row,column})=>{
    const tags={first:{pointsTo:4},second:{pointsTo:10}};
    const position=way==='direct'?addresses[location]:way==='indirect'?tags[location].pointsTo:offset(row,column);
    const via=way==='direct'?'番号から直接':way==='indirect'?'案内札を読み、その札が指す先へ':rowNames[row]+'と'+columnNames[column];
    return [['たどり方',via],['着いた棚の番号',position],['見つけた数',readOffset(position)]];
  },[{way:'direct',location:'first'},{way:'direct',location:'second'},{way:'indirect',location:'second'},
    {way:'indexed',row:'one',column:'two'}]);
const grid=measurement('棚は二段あり、各段に三列あります。札は一枚につき棚の目盛り二つ分です。左上を0として、段と列を替えながら棚の番号と中身を調べよう。',
  [['row','棚の段',rowNames],['column','棚の列',columnNames]],
  ({row,column})=>[['着いた棚の番号',offset(row,column)],['見つけた数',readOffset(offset(row,column))]],
  [{row:'zero',column:'two'},{row:'one',column:'zero'},{row:'one',column:'two'}]);

const pockets={tag:'荷札の印',power:'道具の強さ',next:'次の棚を示す番号'};
const containers={first:0,second:recordSize};
const storage=new DataView(new ArrayBuffer(2*recordSize));
for(const [index,power] of [5,9].entries()){
  const start=index*recordSize;
  storage.setUint8(start,index+1);
  storage.setUint16(start+2,power,true);
  storage.setUint32(start+4,index===0?recordSize:0,true);
}
const packed=measurement('同じ形の箱が二つ並んでいます。一箱は空けてあるすき間も含めて目盛り八つ分です。箱と調べる欄を選び、箱の先頭からと、棚の先頭からの番号を比べよう。',
  [['box','調べる箱',{first:'一箱目',second:'二箱目'}],['part','箱の中の欄',pockets]],
  ({box,part})=>{
    const [,length,relative]=fields.find(([key])=>key===part);
    const position=containers[box]+relative;
    const readers={1:'getUint8',2:'getUint16',4:'getUint32'};
    return [['箱の先頭から',relative],['棚の先頭から',position],['欄に入った数',storage[readers[length]](position,true)]];
  },[{box:'first',part:'power'},{box:'second',part:'power'},{box:'first',part:'next'}]);

const structures=measurement('値を控えた札、札を順に置いた棚、次の札への案内、数を答える道具があります。それぞれ何をたどって数を読むか試そう。',
  [['kind','調べるもの',{alias:'同じ一枚を指す二つの呼び名',list:'順に並んだ棚の三枚目',next:'第一の札が指す次の札',tool:'数を答える道具'}]],
  ({kind})=>{
    const quantity={value:4},alias=quantity;
    const list=new Uint16Array([3,5,8]);
    const nodes=[{value:4,next:1},{value:9,next:null}];
    const tool={ask:()=>7};
    if(kind==='alias'){alias.value=9;return [['読み方','別の呼び名から書いた札を読む'],['見つけた数',quantity.value]];}
    if(kind==='list')return [['読み方','先頭から二つ進む'],['見つけた数',list[2]]];
    if(kind==='next')return [['読み方','最初の札の案内をたどる'],['見つけた数',nodes[nodes[0].next].value]];
    return [['読み方','道具に数を尋ねる'],['見つけた数',tool.ask()]];
  },['alias','list','next','tool'].map(kind=>({kind})));

const firstByte=bytes=>bytes?String.fromCharCode(bytes[0]):'まだ写していない';
const clone={
  prompt:'作業台にある札を、別の棚に写します。棚を指す案内札をもう一枚作り、その案内札から棚の先頭をBに変えてね。元の作業台と二枚の案内札から、何が読めるか比べよう。',
  controls:{copy:'作業台の札を別の棚に写す',tag:'同じ棚を指す案内札をもう一枚作る',edit:'二枚目の案内札で棚へ行き、Bに替える',reset:'写す前に戻す'},
  start:()=>({desk:frame,shelf:null,alias:false}),
  send(s,a){
    if(a==='reset')return {...clone.start(),note:'写す前に戻した。'};
    if(a==='copy')return {...s,shelf:s.desk.slice(),alias:false,note:'作業台の札を別の棚へ写した。'};
    if(!s.shelf)return {...s,note:'先に作業台の札を棚へ写そう。'};
    if(a==='tag')return {...s,alias:true,note:'同じ棚を指す案内札を作った。'};
    if(!s.alias)return {...s,note:'先に棚を指す二枚目の案内札を作ろう。'};
    const shelf=s.shelf.slice(),lookup=shelf;
    lookup[0]=66;
    return {...s,shelf,note:'案内札が指す棚の先頭をBに変えた。'};
  },
  read:s=>[['元の作業台',firstByte(s.desk)],['一枚目の案内札から読める字',firstByte(s.shelf)],
    ['二枚目の案内札から読める字',s.alias?firstByte(s.shelf):'案内札がない']],
  checks:{'作業台の札を別の棚へ写す':s=>firstByte(s.shelf)==='A',
    '二枚の案内札が同じ棚を指す':s=>s.alias&&firstByte(s.shelf)==='B'&&firstByte(s.desk)==='A'},
};

const reading={
  prompt:'札に「A」、区切りの印、「é」、区切りの印が並んでいます。最初の区切りまで読む場合と、最初の四目盛りを読む場合で、どこまで読めるか試そう。「é」は二目盛り分です。',
  controls:{end:'最初の区切りで読むのを止める',length:'先頭から四目盛りを読む'},
  start:()=>({way:null,text:null,count:0}),
  send(s,way){
    const count=way==='end'?frame.indexOf(0):4;
    const text=new TextDecoder().decode(frame.subarray(0,count)).replace('\0','［区切り］');
    return {way,count,text,note:'選んだ読み方で札を読んだ。'};
  },
  read:s=>s.way?[['読んだ字と印',s.text],['読んだ目盛り',s.count+'つ']]:[],
  checks:{'区切りまで読む':s=>s.way==='end'&&s.count===1,'長さを決めて読む':s=>s.way==='length'&&s.count===4},
};
const machine={
  prompt:'同じ指示書を西と東の作業台に渡すと、どちらも置き場に数7を用意します。西だけ12に替え、両方で同じ番号から何が読めるか確かめよう。',
  controls:{start:'西と東の台で同じ指示を始める',edit:'西の台だけ置き場の数を12にする',west:'西の台の置き場を読む',
    east:'東の台の同じ番号の置き場を読む',reset:'作業を始める前に戻す'},
  start:()=>({benches:null,seen:null}),
  send(s,a){
    if(a==='reset')return {...machine.start(),note:'作業を始める前に戻した。'};
    if(a==='start')return {benches:{west:[7],east:[7]},seen:null,note:'両方の台を同じ指示で用意した。'};
    if(!s.benches)return {...s,note:'先に指示を動かそう。'};
    if(a==='edit')return {benches:{...s.benches,west:[12]},seen:null,note:'西の台だけで、番号0の置き場を書き直した。'};
    return {...s,seen:{side:a,value:s.benches[a][0]},note:'選んだ台の番号0を読んだ。'};
  },
  read:s=>s.seen?[[s.seen.side==='west'?'西の台で読んだ数':'東の台で読んだ数',s.seen.value]]:[],
  checks:{'初めに置き場から7を読む':s=>s.seen?.value===7&&s.benches.west[0]===7,
    '西を書き替えて12を読む':s=>s.seen?.side==='west'&&s.seen.value===12,
    '西が12のまま、東では7を読む':s=>s.seen?.side==='east'&&s.seen.value===7&&s.benches.west[0]===12},
};
const link={
  prompt:'指示書には「数の札を読んで1を足す」とあります。札を置く場所は棚によって違います。札を置き、指示書をその場所につないでから動かそう。',
  controls:{low:'札を棚番号10に置く',high:'札を棚番号20に置く',connect:'指示書の行き先を札の場所につなぐ',test:'指示書を動かす'},
  start:()=>({address:null,linked:null,result:null}),
  send(s,a){
    if(a==='low'||a==='high')return {address:a==='low'?10:20,linked:null,result:null,note:'数7の札を選んだ棚へ置いた。'};
    if(a==='connect')return {...s,linked:s.address,result:null,note:s.address?'指示書を札のある棚へつないだ。':'先に数の札を置こう。'};
    const shelves=new Map(s.address?[[s.address,7]]:[]),value=shelves.get(s.linked);
    return {...s,result:value===undefined?'札の場所が分からない':value+1,note:'指示書から、つないだ棚の数を読もうとした。'};
  },
  read:s=>[['札のある棚',s.address??'まだ置いていない'],['指示書が指す棚',s.linked??'つないでいない'],
    ['指示書の答え',s.result??'まだ動かしていない']],
  checks:{'札を置くだけでは読めない':s=>s.address!==null&&s.linked===null&&s.result==='札の場所が分からない',
    '棚番号10につないで数を得る':s=>s.linked===10&&s.result===8,
    '棚番号20につないでも同じ結果になる':s=>s.linked===20&&s.result===8},
};

export const workshopShelvesAndWorkbenches={
  'workshop-tile-addresses':changingConditions([access,grid,packed,structures]),
  'workshop-travelling-code':playEvents([clone,reading,machine,link]),
};
