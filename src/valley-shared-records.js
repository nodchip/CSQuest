import {changingConditions,measurement} from './workshop-measurements.js';

const village=[
 {name:'イオ',field:'西',bundle:2},
 {name:'スズ',field:'西',bundle:5},
 {name:'ミナ',field:'東',bundle:2},
 {name:'トウ',field:'東',bundle:4},
];
const scale=measurement('西と東に、荷を受け取った人の札があります。名前をそろえる必要がある仕事と、村ごとの荷の数だけ知りたい仕事を分けよう。',
 [['scope','台帳に入れる村',{west:'西の村だけ',both:'西と東の村'}],
  ['record','持ち寄る控え',{all:'名前と荷の数の札',total:'村ごとの荷の合計だけ'}]],({scope,record})=>{
   const rows=village.filter(entry=>scope==='both'||entry.field==='西');
   return [['集まった荷の数',rows.reduce((sum,entry)=>sum+entry.bundle,0)],
    ['控えに名前が載った人',record==='total'?'名前の札は持ち寄らない':rows.map(entry=>entry.name).join('、')],
    ['確かめていない人','荷を受け取っていない人の事情は、どちらの控えにもない']];
 },[{scope:'west',record:'all'},{scope:'both',record:'all'},{scope:'both',record:'total'}]);

const voices=measurement('札を出せない人の話も聞きたいそうです。荷の受け取り帳を役に立てながら、どこで誰に相談するかを変えてみよう。',
 [['method','話を聞く方法',{listed:'荷を受け取った札の名前から呼ぶ',open:'村の話を聞く机も開く'}],
  ['record','来た人に頼むこと',{name:'名前と話を控える',topic:'話に必要なことだけを控える'}]],({method,record})=>[
   ['荷を受け取っていない人',method==='open'?'話を持って来られる':'名前の札がないため呼ばれない'],
   ['相談した人の控え',record==='name'?'話した人の名前と用件が残る':'相談した人を示す名前は残らない'],
  ],[{method:'listed',record:'name'},{method:'open',record:'name'},{method:'open',record:'topic'}]);

const use=measurement('受け取り帳には荷を渡すために住所が書かれています。店の知らせを届けたいという人が来たら、どこまで同じ帳面を使ってよいか、村の約束と合わせよう。',
 [['task','新しく頼まれた仕事',{deliver:'残っている荷を届ける',ads:'店の知らせを持って行く'}],
  ['share','住所を読む前にすること',{give:'受け取り帳を開く',check:'集めた目的と、新しい仕事に必要な情報を調べる'}]],({task,share})=>{
   const original=task==='deliver';
   return [['集めたわけ',original?'この荷を渡すことに使う':'この帳面の知らせは荷の受け取りのため'],
    ['新しい仕事での扱い',original?'配達に必要な住所を係が読む':share==='check'?'いったん預かり、知らせに使える理由と本人への案内を確かめる':
      '荷のために預かった住所が、別の案内にそのまま使われた']];
 },[{task:'deliver',share:'check'},{task:'ads',share:'give'},{task:'ads',share:'check'}]);

const records={
  guests:['書き方を試した三人','名乗らなくてよいと言われていたが、あとから本人に結びつく札が残っていた'],
  friends:['試した三人の知り合い','本人が札を試さなくても、知り合いの控えから名前が渡っていた'],
  use:['広場の呼びかけの控え','集まった札で、誰に呼びかけるかを決めた'],
  result:['広場の投票箱','どの札を読んだ人が票を変えたか、控えからは分からない'],
};
const trace=measurement('谷の別の村から、札がどこまで渡ったかを記録した帳面が届きました。四つの控えを開き、集まった札の用途と、その結果から言えないことを見分けよう。',
 [['record','開く控え',Object.fromEntries(Object.entries(records).map(([id,[name]])=>[id,name]))]],({record})=>[
  ['帳面で確かめられたこと',records[record][1]],
 ],Object.keys(records).map(record=>({record})));

export const valleySharedRecords={
 'valley-collection-effects':changingConditions([scale,voices,use,trace]),
};
