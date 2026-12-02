const towers=['A','B','C'];
const majority=2;
export function network(){
 return Object.fromEntries(towers.map(name=>[name,{promise:0,accepted:null}]));
}
export function prepare(nodes,reachable,ballot){
 return reachable.flatMap(name=>{
  const node=nodes[name];
  if(ballot<=node.promise)return [];
  node.promise=ballot;
  return [{name,accepted:node.accepted}];
 });
}
export function choose(replies,newValue){
 if(replies.length<majority)return null;
 const latest=replies.reduce((best,{accepted})=>
  accepted&&(!best||accepted.ballot>best.ballot)?accepted:best,null);
 return latest?.value??newValue;
}
export function accept(nodes,reachable,ballot,value){
 return reachable.filter(name=>{
  const node=nodes[name];
  if(ballot<node.promise)return false;
  node.promise=ballot;
  node.accepted={ballot,value};
  return true;
 });
}
export const completed=count=>count>=majority?'合意できた':'合意を確定できない';
const nodes=network();
const first=choose(prepare(nodes,['A','B'],1),'琥珀');
const signed=accept(nodes,['A','B'],1,first);
const later=prepare(nodes,['B','C'],2);
const proposed=choose(later,'青');
const older=accept(nodes,['B','C'],1,'琥珀');
const accepted=accept(nodes,['B','C'],2,proposed);
const votes={
 caption:'三つの塔のうち二つ以上が同じ提案を受け入れる必要がある',
 columns:['受け入れた塔','塔の数','判定'],
 rows:[['A'],signed].map(names=>[names.join('、'),String(names.length),completed(names.length)]),
};
const promote={
 caption:'より大きい番号を先に約束して、前の受理を調べる',
 columns:['返した塔','前に受理した提案','新しい番号で使える値'],
 rows:[...later.map(({name,accepted})=>[
  name,accepted===null?'なし':'番号'+accepted.ballot+'、'+accepted.value,'',
 ]),['選び直す値','受理の中で番号が最大','琥珀']],
};
const postponed=network();
const fewer=prepare(postponed,['C'],2);
const retries={
 caption:'古い提案に戻らず、十分な返事が来てから進む',
 columns:['操作','返事・受理','結果'],
 rows:[
  ['番号2を約束した後に番号1を再送','受理した塔 '+older.length,'番号1を拒否'],
  ['Aが応答しない間に番号2の値を提案','受理した塔 '+accepted.join('、'),proposed+'を合意'],
  ['一つの塔だけから新しい番号への返事','返事 '+fewer.length,choose(fewer,'青')??'提案を決めず待つ'],
 ],
};
const highest={
 caption:'返事に異なる番号の受理があれば、最大の番号を採用する',
 columns:['返事の組','新しく出したい値','実際に選ぶ値'],
 rows:[
  ['番号1の琥珀と、まだ受理なし','青',choose([{accepted:{ballot:1,value:'琥珀'}},{accepted:null}],'青')],
  ['番号1の琥珀と、番号3の赤','青',choose([{accepted:{ballot:1,value:'琥珀'}},{accepted:{ballot:3,value:'赤'}}],'青')],
  ['両方とも以前の受理なし','青',choose([{accepted:null},{accepted:null}],'青')],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopTwoTowerAccordTrials={
 votes:step([
  '提案を送れたら、どの塔からも返事がなくても合意とします。',
  '二つ以上の塔が同じ番号と値を受理すると、この提案は合意になります。一つの受理では足りません。',
  '三つ全てが応答しないと、合意を確定できません。',
 ],1,[
  '送信したことと、十分な塔が受理したことを分けます。',
  '三つの塔で過半数を数え、一つの受理と二つの受理を比較しました。',
  'この仕組みは三つのうち二つが応答できれば進められます。',
 ],votes),
 promote:step([
  '番号2で返事を集めたBが番号1の琥珀を受理しています。この場合、番号2でも琥珀を提案します。',
  '番号2は新しいので、番号1の受理を無視して青を提案します。',
  '番号2の返事が二つあれば、BとCは別々の値を提案できます。',
 ],0,[
  '二つの過半数がBで重なり、以前に受理した値を新しい提案へつなぎます。',
  '新しい番号の前に、返事にある受理済みの値を確認します。',
  '同じ番号の提案は一つの値にし、その値を過半数で受け入れます。',
 ],promote),
 retries:step([
  '過半数が欠けても、時間が過ぎれば一つの返事で青を確定できます。',
  '番号2を約束した塔も、古い番号1をいつでも受け入れます。',
  '番号2を約束した塔は番号1を拒否します。二つの塔がいれば進められ、一つだけなら待ちます。',
 ],2,[
  '返事の数が足りない間は値を確定できません。',
  '新しい番号を約束したら、それより古い番号の受理を拒みます。',
  '古い提案を拒み、過半数がある場合とない場合を区別できました。',
 ],retries),
 highest:step([
  '以前の受理が複数あれば、番号が最小のものを選びます。',
  '以前の受理があれば最大の番号の値を採用します。返事の中に一つもなければ新しい値を出せます。',
  '返事がそろったあと、番号によらず最初に届いた値を使います。',
 ],1,[
  '返事の中で最新の受理を選べば、以前の合意を守れます。',
  '返事の有無と番号を比べ、採用する一つの値を選べました。',
  '通信順だけでは番号の大小は分かりません。',
 ],highest),
};
