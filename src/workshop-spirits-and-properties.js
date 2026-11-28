import {predicateMask,predicatePeople} from './predicate-quantifiers.js';

const spirits=Object.values(predicatePeople);
const blue=spirit=>spirit===spirits[0];
const permit=spirit=>spirits.includes(spirit);
const serves=(spirit,person)=>spirit===person;
const label=value=>value?'真':'偽';
const witnesses=matches=>matches.join('、')||'なし';
const quantifiers={
 caption:'固定の性質に対して、個体を量化する',
 columns:['問い','条件が当てはまる精霊','真偽'],
 rows:['少なくとも一人は青い','全員が青い','全員が許可証を持つ'].map((name,i)=>{
  const matches=spirits.filter(i===2?permit:blue);
  return [name,witnesses(matches),label(i===0?matches.length>0:matches.length===spirits.length)];
 }),
};
const values=[0,1,2,3].map(predicateMask);
const properties={
 caption:'二人に当てはまる単項性質の四つの候補',
 columns:['アオに当てはまる','ビオに当てはまる','アオだけに当てはまる'],
 rows:values.map(item=>[item.a,item.b,item.separate].map(label)),
};
const compound={
 caption:'二つの性質と、その組合せが当てはまる精霊',
 columns:['精霊','青い','許可証あり','青い AND 許可証あり','青い OR 許可証あり','NOT 青い'],
 rows:spirits.map(spirit=>{
  const a=blue(spirit),b=permit(spirit);
  return [spirit,...[a,b,a&&b,a||b,!a].map(label)];
 }),
};
const allHaveHelp=spirits.every(spirit=>spirits.some(person=>serves(spirit,person)));
const oneHelpsAll=spirits.some(person=>spirits.every(spirit=>serves(spirit,person)));
const scope={
 caption:'量化の順番によって、案内する相手を変えられるかが異なる',
 columns:['問い','例','真偽'],
 rows:[
  ['各精霊に、その精霊を案内する係がいる','アオにアオの係、ビオにビオの係',label(allHaveHelp)],
  ['一人の係が、全ての精霊を案内する','手持ちの係を一人に絞って試す',label(oneHelpsAll)],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopSpiritsAndPropertiesTrials={
 individual:step([
  '全員が青い灯りを持ちます。',
  '青い灯りを持つ精霊は少なくとも一人います。全員が青いわけではありません。',
  '一人に当てはまらなければ、青い灯りを持つ精霊はいません。',
 ],1,[
  'ビオには青い灯りがありません。',
  'アオは存在することの根拠で、ビオは全員には当てはまらない例です。',
  'アオが条件を満たすので、存在の問いは真です。',
 ],quantifiers),
 higher:step([
  'アオだけに当てはまる性質を探すので、性質の四つの候補を検査します。',
  '性質があるという問いも、青い灯りを固定したまま精霊だけを選びます。',
  'どんな性質も、二人に必ず同じように当てはまります。',
 ],0,[
  '条件を固定して個体を探す問いと、性質自体を探す問いを分けられました。',
  '性質を探す問いでは、どの個体の組に当てはまるかを変えて調べます。',
  'アオだけに当てはまる候補があります。',
 ],properties),
 connect:step([
  '色も許可証も確かめると二人に当てはまります。',
  '青いか許可証を持つかを確かめると、二つの条件を満たすアオを除きます。',
  '色と許可証の両方ならアオです。少なくとも片方なら二人です。青くないのはビオだけです。',
 ],2,[
  'AND では許可証と青い灯りがどちらも必要です。',
  'ここでの OR は片方だけでも両方でも通ります。',
  '二つの条件を組み合わせ、個体ごとに真偽を調べられました。',
 ],compound),
 scope:step([
  'どちらも同じ問いで、二人で案内しても同じ係だと見なせます。',
  '精霊ごとに係を選ぶ条件は真です。同じ係が二人を案内する条件は偽です。',
  '一人で二人を担当できないので、精霊ごとに選ぶ条件も偽です。',
 ],1,[
  '先に一人の係を決める問いでは、精霊ごとに係を変えられません。',
  '全称と存在を並べる順で、個体ごとに証拠を選べるかが変わります。',
  '個体ごとに異なる係を選べます。',
 ],scope),
};
