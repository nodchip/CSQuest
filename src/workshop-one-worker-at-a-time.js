const workers=['北','南'];
export const stateName=active=>active.length?active.join('、'):'空き';
export function successor(active,allowOverlap){
 const transitions=[];
 for(const who of workers){
  if(!active.includes(who)&&(allowOverlap||active.length===0)){
   transitions.push({event:who+'が入る',state:workers.filter(person=>person===who||active.includes(person))});
  }
  if(active.includes(who))transitions.push({event:who+'が出る',state:active.filter(person=>person!==who)});
 }
 return transitions;
}
export function explore(allowOverlap){
 const states=new Map([['空き',[]]]),queue=[[]];
 for(const current of queue){
  for(const {event,state} of successor(current,allowOverlap)){
   const name=stateName(state);
   if(states.has(name))continue;
   const trace=[...states.get(stateName(current)),[event,name]];
   states.set(name,trace);
   queue.push(state);
   if(state.length>1)return {size:states.size,trace};
  }
 }
 return {size:states.size,trace:null};
}
const safe=explore(false),bad=explore(true);
const specification={
 caption:'作業台に関して、形式モデルで決めるもの',
 columns:['項目','この例で決めること'],
 rows:[
  ['最初の状態','作業台は空き'],
  ['入る・出る決まり','空きのときだけ一人が入り、中にいる本人だけが出られる'],
  ['保つ性質','中で作業する人は同時に高々一人'],
 ],
};
const states={
 caption:'最初から到達できる状態を、決まりを適用して調べる',
 columns:['入れる条件','到達した異なる状態の数','保つ性質'],
 rows:[
  ['空きのときだけ',String(safe.size),'高々一人'],
  ['空きでなくても別の人が入れる',String(bad.size),'二人が中に入り、性質が崩れる'],
 ],
};
const counterexample={
 caption:'性質が成り立たなくなるまでの短い経路',
 columns:['操作','操作後の作業台'],
 rows:[['最初','空き'],...bad.trace],
};
function compareRefinement(){
 let abstract=[],owner=null;
 const rows=[['最初','空き','なし']];
 const events=[
  ['北が入る','北','入る'],
  ['南の申請を待たせる','南','入る'],
  ['北が出る','北','出る'],
  ['南が入る','南','入る'],
 ];
 for(const [label,who,verb] of events){
  const transition=successor(abstract,false).find(candidate=>candidate.event===who+'が'+verb);
  if(transition)abstract=transition.state;
  if(verb==='入る'&&owner===null)owner=who;
  if(verb==='出る'&&owner===who)owner=null;
  rows.push([label,stateName(abstract),owner??'なし']);
 }
 return rows;
}
const refinement={
 caption:'担当を一人だけ記録する実装に写した場合',
 columns:['操作','モデル上の作業者','実装で持つ担当'],
 rows:compareRefinement(),
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopOneWorkerAtATimeTrials={
 specification:step([
  '最初の状態と操作の名前だけを決め、何を守るかは書きません。',
  '最初の空き、出入りできる条件、同時に高々一人という性質を別々に決めます。',
  '二人が中で作業する状態を最初から許し、後で起きないと仮定します。',
 ],1,[
  '操作の決まりだけでなく、検査したい性質を決めます。',
  '最初の状態、次の状態への決まり、保つ性質を選べました。',
  '最初の状態でも、検査したい性質が成り立つか確認します。',
 ],specification),
 states:step([
  '空きを条件にした案では三つの状態です。空きでなくても許すと、二人が入る状態へ進めます。',
  '空きを条件にしてもしなくても、到達できる状態は同じです。',
  '一度だけ北の担当を動かせば、南も含む全ての経路を確認できます。',
 ],0,[
  '到達できる状態を順に探し、性質に反するものがあるか判断できました。',
  '空きでないときの操作を増やすと、新しい状態へ到達します。',
  '片方の操作だけでは、もう一人が続けて入る経路を調べられません。',
 ],states),
 counterexample:step([
  '二人が来ても、片方が出るまで必ず待ったので異常はありません。',
  '二人が同時に動かない限り、違反する状態にはなりません。',
  '北が入った後、北が出る前に南も入ると違反します。',
 ],2,[
  '待つ条件がなくなると、先に入った人がいても次の人が入れます。',
  '順に起こった二つの操作でも、後で二人が同時に中にいることがあります。',
  '性質を破る操作の列を再現できました。',
 ],counterexample),
 refinement:step([
  '実装が担当を持つなら、作業を申し込んだ人の順番を確認しなくても全ての要求が満たされます。',
  '担当なしと担当ありをモデルの状態に対応付け、拒否や解放を含む同じ操作を試します。',
  '変数の名前が同じなら、状態の意味と操作の結果は確かめなくてよいです。',
 ],1,[
  '同時に一人という性質と、待つ順やいつ入れるかは別です。',
  '抽象的な仕様の状態と、実装で使う値の対応を確認できました。',
  '名前だけでは、いつ入れるかと、作業者の状態は決まりません。',
 ],refinement),
};
