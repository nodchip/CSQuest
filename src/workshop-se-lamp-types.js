import { changingConditions, measurement } from './workshop-measurements.js';
import { trySpells } from './types.js';

const fields={
 counts:['束数の欄',value=>Number.isInteger(value)&&value>=0&&value<=255],
 temp:['温度の欄',value=>typeof value==='number'],
 state:['灯りの欄',value=>typeof value==='boolean'],
 mark:['一文字の印の欄',value=>typeof value==='string'&&[...value].length===1],
};
const sampleValues={
 two:['束数2',2],heat:['温度3.5',3.5],lit:['点灯の珠',true],word:['「灯」の印','灯'],over:['束数256',256],
};
const inputChoices=Object.fromEntries(Object.entries(sampleValues).map(([key,[label]])=>[key,label]));
const scalar=measurement('灯りを調べる帳面には、束の数、温度、点いたかどうか、一文字の印を別々に置きます。違う欄に札を入れた時も、何を受け取れるか試そう。',
 [['field','帳面の欄',Object.fromEntries(Object.entries(fields).map(([key,[label]])=>[key,label]))],
  ['sample','置く札',inputChoices]],
 ({field,sample})=>[['欄の返事',fields[field][1](sampleValues[sample][1])?'受け取った':'この欄に入れる種類や範囲と合わない']],
 [{field:'counts',sample:'two'},{field:'counts',sample:'over'},{field:'counts',sample:'lit'},
  {field:'temp',sample:'heat'},{field:'state',sample:'lit'},{field:'mark',sample:'word'}]);

const pair={count:2,status:'点灯'};
const records=measurement('灯り一つの束数と、点いたかどうかを両方残したい。数える札がない時や、二つだけ順に置く場合の帳面も開こう。',
 [['record','控えの作り方',{pair:'束数と灯りを別の欄に書く',maybe:'束数を測れた場合と、分からない場合を分ける',
  list:'決めた二つの場所に、数を順に置く'}],
  ['day','控えを取った日',{full:'束を数えられた日',empty:'束数を測れなかった日'}]],
 ({record,day})=>{
  const values={pair:day==='full'?[pair.count,pair.status]:['まだ数はない',pair.status],
   maybe:day==='full'?[2]:['まだ数はない'],list:[0,2]};
  return [['帳面から読める札',values[record].join('、')],['二つとも読めるか',values[record].length===2?'二つ読める':'一つだけの控え']];
 },[{record:'pair',day:'full'},{record:'maybe',day:'full'},{record:'maybe',day:'empty'},{record:'list',day:'full'}]);

const access=measurement('束数の箱から、灯りを決める道具へ札を渡します。束数、点灯の珠、箱の場所を書いた札を渡し、道具がどれを読めるか調べよう。',
 [['input','灯りを決める道具へ渡すもの',{number:'束数を書いた札',state:'点灯を示す珠',pointer:'束数の箱がある場所だけを書いた札'}]],
 ({input})=>{
  const actual={number:2,state:true,pointer:{at:'workbench'}}[input];
  return [['道具が最初に確かめたこと',typeof actual==='number'?'束数を受け取った':input==='state'?'点灯の珠を束数の欄に入れられない':'場所の札の先にある箱から、束数を読む必要がある'],
   ['灯りの答え',typeof actual==='number'?(actual>0?'点灯':'消灯'):'まだ返していない']];
 },[{input:'number'},{input:'state'},{input:'pointer'}]);

const paths={
 correct:['数を二倍にする台、正なら点灯する台',['double','positive']],
 reverse:['正なら点灯する台、点灯と消灯を替える台',['positive','invert']],
 wrong:['点灯と消灯を替える台、正なら点灯する台',['invert','positive']],
};
const pipeline=measurement('3では灯りを点け、−2では消すようにします。三つのつなぎ方を試し、札が入口に合うことと、出てきた灯りが希望どおりかを確かめよう。',
 [['path','台のつなぎ方',Object.fromEntries(Object.entries(paths).map(([key,[label]])=>[key,label]))]],
 ({path})=>{
  const {type,results}=trySpells(paths[path][1]);
  return [['最初の札を受け取れるか',type.ok?'受け取れる':'数を渡す入口がない'],
   ['3と−2の灯り',results?results.map(result=>result.actual?'点灯':'消灯').join('、'):'まだ試せない']];
 },Object.keys(paths).map(path=>({path})));

export const seLampTypes={'workshop-typed-lanterns':changingConditions([scalar,records,access,pipeline])};
