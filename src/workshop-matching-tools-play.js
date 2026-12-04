import { changingConditions, measurement } from './workshop-measurements.js';
import { recordComparison } from './record-compatibility.js';
import { bagResult } from './behavioral-bags.js';

const maps={position:'場所の巻物',scout:'見張りの場所と灯の巻物',map:'地図の点の巻物',label:'東の欄に言葉を記した巻物'};
const yes=ok=>ok?'はい':'いいえ';
const selectMap=measurement('地図を読む道具には、東と北の数が必要です。巻物にそろっている欄と、表紙の名前を分けて見よう。',
 [['map','渡す巻物',maps]],
 ({map})=>{
  const {shape,name,structural}=recordComparison(map);
  return [['同じ名前か',yes(name)],['欄はそっくり同じか',yes(shape)],['必要な二つの数はあるか',yes(structural)]];
 },[{map:'position'},{map:'scout'},{map:'map'},{map:'label'}]);
const rules=measurement('地図を回す台には二つの決まりがあります。必要な欄を確かめる台と、巻物の名や印を確かめる台に、同じ巻物を渡してみよう。',
 [['rule','台の決まり',{structural:'必要な二つの欄に数があれば読める',nominal:'同じ名前か、見張りの印があれば受け取る'}],
  ['map','渡す巻物',{map:maps.map,scout:maps.scout,label:maps.label}]],
 ({rule,map})=>[['台の返事',recordComparison(map)[rule]?'受け取る':'受け取らない']],
 [{rule:'structural',map:'map'},{rule:'nominal',map:'map'},{rule:'nominal',map:'scout'},{rule:'structural',map:'label'}]);

const use={
 sameFamily:['元の道具と同じ作り方を継いだ灯','元と同じ手順の約束を受け継いでいるか'],
 declared:['作りは違うが、同じ使い方を受け持つ印を付けた灯','元の道具の作り方とは別に、指定した使い方の約束を確かめる'],
 matching:['同じ文字の目盛りを持つが、約束の印はない灯','同じ目盛りを読めても、印を求める窓口では受け付けない'],
};
const agreement=measurement('違う工房の灯を一つの道具として預かります。同じ作りの灯、同じ使い方を約束した別の灯、目盛りが似ているだけの灯を並べよう。',
 [['lamp','受付に持ってきた灯',Object.fromEntries(Object.entries(use).map(([key,[label]])=>[key,label]))]],
 ({lamp})=>[['同じ使い方ができるか確かめること',use[lamp][1]]],Object.keys(use).map(lamp=>({lamp})));

const bags={steady:'いつもの袋',strict:'一個だけ入る袋',leaky:'穴の開いた袋',wide:'広い袋'};
const counts={empty:'石が入っていない籠',one:'石が1個入った籠',two:'石が2個入った籠'};
const inputs={empty:0,one:1,two:2};
const arrive=measurement('いつもの袋は、石を入れない時と、一個預ける時に受け付けてくれます。新しい袋でも、同じ受け渡しができるか確かめよう。',
 [['bag','使う袋',{steady:bags.steady,strict:bags.strict,wide:bags.wide}],['amount','預ける荷',counts]],
 ({bag,amount})=>{
  const n=inputs[amount],result=bagResult(bag,n);
  return [['受け取ったか',result==='reject'?'受け取らない':'受け取った'],['取り出せた石の数',result==='stored'?n+'個':'0個']];
 },[{bag:'steady',amount:'empty'},{bag:'strict',amount:'empty'},{bag:'wide',amount:'empty'},{bag:'wide',amount:'one'}]);
const retrieve=measurement('預けた石を次の係が受け取ります。初めに石を預けられても、後から取り出せるか別に確かめよう。',
 [['bag','使う袋',{steady:bags.steady,leaky:bags.leaky,wide:bags.wide}]],
 ({bag})=>{
  const result=bagResult(bag,1);
  return [['預ける時の返事',result==='reject'?'受け取らない':'受け取った'],
   ['あとで取り出せた数',result==='stored'?'1個':'0個']];
 },[{bag:'steady'},{bag:'leaky'},{bag:'wide'}]);

export const workshopMatchingToolsPlay={
 'workshop-matching-tools':changingConditions([selectMap,rules,agreement,arrive,retrieve]),
};
