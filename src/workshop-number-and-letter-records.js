import {binary32Interpret} from './binary32-fields.js';
import {fixedPointEncode} from './fixed-point.js';
import {recordArrayAddress,recordLayout} from './record-layout.js';
import {changingConditions,measurement} from './workshop-measurements.js';

const fixedScales={wide:'短い帯で広く測る',fine:'短い帯で細かく測る',long:'長い帯で細かく測る'};
const fixedFormats={wide:[8,4],fine:[8,6],long:[16,8]};
const formatStats=name=>{
  const [width,places]=fixedFormats[name];
  const tick=2**-places;
  const reach=2**(width-1);
  return {tick,low:-reach*tick,high:(reach-1)*tick};
};
const scale=measurement('八つの灯りを、広く測る目盛りと細かく測る目盛りに切り替えます。目盛りの間隔と両端がどう変わるか比べよう。',
  [['format','付ける目盛り板',{wide:fixedScales.wide,fine:fixedScales.fine}]],({format})=>{
    const {tick,low,high}=formatStats(format);
    return [['一目盛りの間隔',tick],['測れる両端',decimalText(low)+'から'+decimalText(high)]];
  },[{format:'wide'},{format:'fine'}]);
const decimalText=n=>String(n).replace('-', '−');
const encodedHeight=name=>{
  if(name==='top')return {input:7.9375,integer:127,tie:false,value:7.9375};
  return fixedPointEncode(name);
};
const ordinaryHeights={ordinary:'1.3',tieZero:'0.03125',tieTwo:'0.09375',lowerTie:'−8.03125'};
const roundMark=measurement('広く測る目盛りでは、間にある値は近い線に寄せます。ぴったり中間のときは、零から数えた線の番号が偶数の方へ寄せます。四通りを試し、帳面を読み返してね。',
  [['height','水面の高さ',ordinaryHeights]],({height})=>{
    const {input,integer,tie,value}=encodedHeight(height);
    return [['零から数えた線の番号',decimalText(integer)],['二本の線の間で',tie?'ぴったり中間だった':'近い方の線を選んだ'],
      ['帳面を読んだ高さ',decimalText(value)],['元との差',decimalText(Number((value-input).toFixed(8)))]];
  },Object.keys(ordinaryHeights).map(height=>({height})));
const toppingHeights={top:'7.9375',upper:'7.96875',lowerTie:'−8.03125',lowerOverflow:'−8.09375'};
const endStops=measurement('同じ目盛り板で、一番上の線とその少し上、下の線をわずかに越えた二つの高さを測ります。どの高さが帳面に入るか見よう。',
  [['height','水面の高さ',toppingHeights]],({height})=>{
    const {integer,value}=encodedHeight(height);
    return [['零から数えた線の番号',decimalText(integer)],['帳面への記録',value===null?'使える線の番号を外れたため記録できない':decimalText(value)+'を記した']];
  },Object.keys(toppingHeights).map(height=>({height})));
const pickScale=measurement('水門では、−3から3まで全部を測り、目盛りの間を0.02以下にしたいそうです。三枚の板を付け替えて、届かない高さや広すぎる間隔を調べよう。',
  [['format','付ける目盛り板',fixedScales]],({format})=>{
    const {tick,low,high}=formatStats(format);
    const misses=[low>-3||high<3?'高さの範囲が足りない':null,tick>0.02?'目盛りの間隔が広い':null].filter(Boolean);
    return [['一目盛りの間隔',tick],['測れる両端',decimalText(low)+'から'+decimalText(high)],['水門からの注文',misses.join('、')||'届く高さと目盛りの間隔が注文に合った']];
  },Object.keys(fixedScales).map(format=>({format})));

const decimalCases={one:1,eighth:0.125,tenth:0.1};
const decimalTags={one:'1',eighth:'0.125',tenth:'0.1'};
function packFloat(value){
  const box=new DataView(new ArrayBuffer(4));
  box.setFloat32(0,value);
  const word=box.getUint32(0);
  return {word,read:box.getFloat32(0),sign:word>>>31,scale:(word>>>23)&255,steps:word&0x7fffff};
}
const encodeFloat=measurement('測った数を、灯りの帯に写す道具に渡します。帯には正負の印、目盛りの倍率、何目盛り進んだかを表す三つの欄があります。1、0.125、0.1を写して読み返そう。',
  [['height','測った数',decimalTags]],({height})=>{
    const value=decimalCases[height];
    const {word,read,sign,scale,steps}=packFloat(value);
    return [['帯の印',word.toString(16).toUpperCase().padStart(8,'0')],['欄に書かれている数',[sign,scale,steps].join('、')],
      ['帯から読み返した数',read],['元の数との照合',read===value?'同じ数':'わずかにずれた']];
  },Object.keys(decimalTags).map(height=>({height})));
const floatSpan=measurement('1のそばと16のそばで、同じ一目盛りだけ上に動かします。それぞれ、どのくらい数が増えるか比べてね。',
  [['height','合わせる目印',{one:'1のそば',large:'16のそば'}]],({height})=>{
    const scale=height==='one'?127:131;
    const a=binary32Interpret(0,scale,0).value,b=binary32Interpret(0,scale,1).value;
    return [['最初の数',a],['一つ上の目盛り',b],['間隔',(b-a).toFixed(14)]];
  },[{height:'one'},{height:'large'}]);
const specialFloat=measurement('正負、目盛り、目盛りをいくつ進むかの札を替え、端まで回した帯を読もう。零の二つの印、零のすぐとなり、上限のない大きさ、数として読めない印が見つかります。',
  [['sign','正負の印',{0:'正',1:'負'}],['exp','目盛りのつまみ',{0:'一番下',255:'一番上'}],['steps','何目盛り進めるか',{0:'動かさない',1:'一つ進める'}]],
  ({sign,exp,steps})=>{
    const {kind,value,hex}=binary32Interpret(Number(sign),Number(exp),Number(steps));
    const label={zero:Number(sign)?'負の零':'正の零',subnormal:'零のすぐとなりの特別な目盛り',
      infinity:'上限のない大きさ',nan:'数として読めない印'}[kind];
    return [['帯の印',hex],['道具の読み方',label],
      ['帯から読み返した数',Object.is(value,-0)?'−0':Number.isFinite(value)?value:label]];
  },[{sign:0,exp:0,steps:0},{sign:1,exp:0,steps:0},{sign:0,exp:0,steps:1},{sign:0,exp:255,steps:0},{sign:0,exp:255,steps:1}]);
const bookNames={stock:'倉庫に残った品物',pay:'小銭まで数える代金',height:'高い所から低い所まで測った記録'};
const inkNames={count:'整数だけ記す',coins:'小銭一枚を一目盛りにする',float:'数の大きさに合わせて目盛りを変える'};
const chooseBook=measurement('倉庫の品物はきっちり数え、お金は小銭一枚の違いも残します。高さは、大きさが違う二つの数を、わずかな誤差は許して同じ帳面に記します。各帳面の書き方で必要な数が残るか試そう。',
  [['book','帳面を付ける仕事',bookNames],['method','数字の書き方',inkNames]],({book,method})=>{
    const values={stock:[4096],pay:[0.1,12.35],height:[0.00008,40000]}[book];
    const copy={count:Math.trunc,coins:value=>Math.round(100*value)/100,float:value=>packFloat(value).read}[method];
    const restored=values.map(copy);
    const expected={stock:0,pay:0,height:0.000001}[book];
    return [['帳面に書き直した数',restored.join('、')],['仕事の条件',restored.every((value,index)=>Math.abs(value-values[index])<=expected)?'必要な数を残せた':'必要な数と違う']];
  },[{book:'stock',method:'count'},{book:'pay',method:'float'},{book:'pay',method:'coins'},{book:'height',method:'coins'},{book:'height',method:'float'}]);

const positions={b2:'二つで一つ上の位に移す',b10:'十で一つ上の位に移す',b16:'十六で一つ上の位に移す'};
const bases={b2:2,b10:10,b16:16};
const baseRead=measurement('同じ181個の玉を、二つずつ、十ずつ、十六ずつ束ねて数えます。束ね方を替えると、札の並びと各桁が表す数がどう変わるか見よう。',
  [['group','玉を束ねる決まり',positions]],({group})=>{
    const base=bases[group],digits=(181).toString(base).toUpperCase();
    const units=[...digits].map((digit,index)=>parseInt(digit,base)*base**(digits.length-1-index));
    return [['束ねた数を書く印',digits],['桁ごとに数えた玉',units.filter(Boolean).join('、')],['合計',units.reduce((sum,n)=>sum+n,0)]];
  },Object.keys(positions).map(group=>({group})));
const signTakes={any:'負の数も表す',none:'零以上の数だけ表す'};
const extraWidths=measurement('八つの灯りが付いた帯を、十六の灯りがある帯に移します。右側の灯りはそのままにして、左に足す八つを消すか点けるか選ぼう。負の数を表す台と、零以上だけ表す台で試してね。',
  [['sign','数を読む台',signTakes],['fill','左に足す八つの灯り',{dark:'すべて消す',lit:'すべて点ける'}]],({sign,fill})=>{
    const word=0xd2+(fill==='lit'?0xff00:0);
    const signed=sign==='any';
    const old=signed?0xd2-256:0xd2;
    const next=signed&&word>=0x8000?word-0x10000:word;
    return [['元の帯から読んだ数',decimalText(old)],['長い帯に残した印',word.toString(16).toUpperCase().padStart(4,'0')],
      ['長い帯から読んだ数',decimalText(next)],['読み比べた結果',old===next?'同じ数':'違う数']];
  },Object.keys(signTakes).flatMap(sign=>['dark','lit'].map(fill=>({sign,fill}))));
const moveFraction=measurement('短い帯に、3.25の高さを記録した印があります。印をそのまま長い帯に写す場合と、いったん数として読んでから長い帯へ写す場合を比べてね。',
  [['copy','印の写し方',{plain:'印をそのまま写す',decode:'数に戻してから写す',count:'整数だけ書ける札に写す'}]],({copy})=>{
    const value=0x34/16;
    if(copy==='count')return [['元の高さ',value],['写した後','小数部があるので、整数だけの札には書けません']];
    const box=new DataView(new ArrayBuffer(4));
    if(copy==='plain')box.setUint32(0,0x34);
    else box.setFloat32(0,value);
    return [['元の高さ',value],['長い帯の印',box.getUint32(0).toString(16).toUpperCase().padStart(8,'0')],
      ['写した後',box.getFloat32(0)],['読み比べた結果',box.getFloat32(0)===value?'同じ高さ':'高さが変わった']];
  },['plain','decode','count'].map(copy=>({copy})));
const roundTransfer=measurement('書き換えるとき、3.75を整数に直す2つの方法を比べます。13.25を細かい目盛りに移すときは、短い帯の端を越えないかも見てね。',
  [['value','写す数',{fraction:'3.75',large:'13.25'}],['method','移し先の決まり',{nearest:'いちばん近い整数に丸める',trunc:'小数部を切り落とす',small:'短い帯の細かい目盛り',wide:'長い帯の細かい目盛り'}]],({value,method})=>{
    const before=value==='fraction'?3.75:13.25;
    if(method==='small'||method==='wide'){
      const width=method==='small'?8:16;
      const stored=Math.round(before*16);
      return [['帯に残す数',stored],['写した結果',stored>=2**(width-1)?'帯の端を越え、書けなかった':stored/16]];
    }
    const after=method==='nearest'?Math.round(before):Math.trunc(before);
    return [['写した結果',after],['元の数との差',decimalText(after-before)]];
  },[{value:'fraction',method:'nearest'},{value:'fraction',method:'trunc'},{value:'large',method:'small'},{value:'large',method:'wide'}]);

const layoutNames={scattered:'印、数、旗',grouped:'数、印、旗'};
const positionRecords=measurement('帳面の一件は、印、数、旗の三つでできています。数の欄は四枠ごとの目印に合わせます。欄を並べ替え、空く枠がいくつになるか比べよう。',
  [['order','欄を置く順',layoutNames]],({order})=>{
    const {offsets,size}=recordLayout(order);
    return [['印・数・旗を置いた位置',[offsets.mark,offsets.count,offsets.flag].join('、')],['一件に使った枠',size],['空いた枠',size-6]];
  },Object.keys(layoutNames).map(order=>({order})));
const fieldNames={count:'数',mark:'印',flag:'旗'};
const arrayRecords=measurement('帳面が100番から並んでいます。二件目を探して、数と印が置いてある場所をそれぞれ読もう。欄の並びを変えると、一件分進む距離も変わります。',
  [['order','欄を置く順',layoutNames],['field','見つけたい欄',fieldNames]],({order,field})=>{
    const {offsets,size}=recordLayout(order);
    return [['次の帳面までの枠',size],['その帳面の中で進む枠',offsets[field]],['二件目で読んだ場所',recordArrayAddress(order,field)+'番']];
  },Object.keys(layoutNames).flatMap(order=>['count','mark'].map(field=>({order,field}))));
const toHex=number=>number.toString(16).toUpperCase().padStart(2,'0');
const words={lantern:'灯',sprout:'🌱',pair:'A灯'};
const textCoding=measurement('名前を送るとき、短い印を並べる書き方と、大きな印を並べる書き方があります。同じ名前を両方で写し、送り札にいくつの印が必要か数えよう。',
  [['name','送り札の名前',words],['writing','写し方',{short:'小さな印で写す',long:'大きな印で写す'}]],({name,writing})=>{
    const word=words[name];
    const stamps=writing==='short'?Array.from(new TextEncoder().encode(word),toHex):Array.from({length:word.length},(_,i)=>toHex(word.charCodeAt(i)).padStart(4,'0'));
    return [['名前の記号の数',[...word].length],['送り札に使った印',stamps.join(' ')],['送り札の印の数',stamps.length]];
  },Object.keys(words).flatMap(name=>['short','long'].map(writing=>({name,writing}))));
function encodeRecord(widthMethod){
  const name='A灯',bytes=new TextEncoder().encode(name);
  const record=new Uint8Array(7+bytes.length);
  new DataView(record.buffer).setUint32(0,0x01020304,true);
  record.set([0x41,0x01,widthMethod==='symbols'?[...name].length:bytes.length],4);
  record.set(bytes,7);
  return record;
}
const passRecord=measurement('受け取り手と欄の幅と順を決めました。名前の長さの欄に、名前の記号の数と送り札に使った印の数をそれぞれ書いて送ります。受け取り手が「A灯」まで読める伝票はどちらか調べよう。',
  [['length','長さの欄に書くもの',{symbols:'名前に見える記号の数',stamps:'送り札に使った印の数'}]],({length})=>{
    const bytes=encodeRecord(length),tally=bytes[6];
    const output=[['届いた印',Array.from(bytes,toHex).join(' ')],['長さの欄',tally],['名前の欄に届いた印',bytes.length-7]];
    if(tally!==bytes.length-7)return [...output,['受け取り手の返事','書いてある長さと届いた名前の長さが違う']];
    const name=new TextDecoder('utf-8',{fatal:true}).decode(bytes.subarray(7));
    return [...output,['受け取り手の返事',name+'と読み取った']];
  },[{length:'symbols'},{length:'stamps'}]);

export const workshopNumberAndLetterRecords={
  'workshop-find-the-right-scale-for-the-gauge':changingConditions([scale,roundMark,endStops,pickScale]),
  'workshop-keep-small-and-large-readings':changingConditions([encodeFloat,floatSpan,specialFloat,chooseBook]),
  'workshop-move-a-value-without-changing-it':changingConditions([baseRead,extraWidths,moveFraction,roundTransfer]),
  'workshop-pack-records-so-another-shop-can-read-them':changingConditions([positionRecords,arrayRecords,textCoding,passRecord]),
};
