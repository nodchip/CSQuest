const tasks={
 heat:{reads:['raw'],writes:['hot'],perform:state=>state.hot=state.raw+2},
 cool:{reads:['hot'],writes:['cool'],perform:state=>state.cool=state.hot-1},
 hook:{reads:['wire'],writes:['hook'],perform:state=>state.hook=state.wire},
};
const names={heat:'加熱',cool:'冷却',hook:'留め具'};
export function arrange(order){
 const state={raw:2,wire:1};
 return order.map(id=>{
  const task=tasks[id];
  const needed=task.reads.find(key=>!Object.hasOwn(state,key));
  if(needed)return [names[id],needed,'待つ','—'];
  const value=task.perform(state);
  return [names[id],task.reads.join('、'),'実行',String(value)];
 });
}
const access={
 caption:'結果を書く仕事と、後でそこから読む仕事',
 columns:['試した順','仕事','読む記録','動作','書いた値'],
 rows:[
  ...arrange(['cool','heat','cool']).map(row=>['冷却を先に試す',...row]),
  ...arrange(['hook','heat','cool']).map(row=>['留め具を先に作る',...row]),
 ],
};
const dependency={
 caption:'同じ記録を使うかを、読み書きの札から判定する',
 columns:['仕事','読む記録','書く記録','先に必要な仕事'],
 rows:Object.entries(tasks).map(([id,{reads,writes}])=>[
  names[id],reads.join('、'),writes.join('、'),
  Object.entries(tasks).filter(([,task])=>task.writes.some(key=>reads.includes(key))).map(([name])=>names[name]).join('、')||'なし',
 ]),
};
const effects={
 caption:'順を替えて最後の値を比べる',
 columns:['対象','二つの操作','一つ目の順の値','入れ替えた順の値','同じ結果か'],
 rows:[
  ['共有の数','2を加える、3を加える',String(0+2+3),String(0+3+2),'同じ'],
  ['共有の数','4に置く、2倍にする',String(4*2),'4','異なる'],
  ['別々の記録','留め具と加熱を作る',arrange(['hook','heat']).map(r=>r[3]).join(' と '),
   arrange(['heat','hook']).toReversed().map(r=>r[3]).join(' と '),'同じ'],
 ],
};
export function inspect(pieces){
 const checked=[];
 for(const [index,pass] of pieces.entries()){
  checked.push(String(index+1));
  if(!pass)return [checked.join('、'),'届けない'];
 }
 return [checked.join('、'),'届ける'];
}
const control={
 caption:'一つ目が失敗なら検査の繰返しを中止する',
 columns:['一つ目','二つ目','実行した検査','そのあとの仕事'],
 rows:[[false,true],[true,false],[true,true]].map(input=>[
  ...input.map(passed=>passed?'合格':'不合格'),...inspect(input),
 ]),
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopOrderedCraftsTrials={
 access:step([
  '冷却の操作が先に来たら、まだない値を0として進めます。',
  '冷却は加熱の記録を書いた後に実行します。留め具は別の記録だけを使うので先にできます。',
  '冷却がないと、別の留め具を作ることもできません。',
 ],1,[
  '冷却で読む値は、加熱の作業で決まります。',
  '仕事の前提を読み書きに対応づけられました。',
  '留め具が読む wire と書く hook は、冷却の記録と別です。',
 ],access),
 dependency:step([
  '加熱は hot を書き、冷却は hot を読みます。留め具は wire を読み hook を書き、どちらにも依存しません。',
  'どれも違う仕事の名前なので、同じ記録を使うことはありません。',
  '同じ工房の仕事なら、読む・書く場所に関わらず全部が加熱に依存します。',
 ],0,[
  '読む・書く記録を追うと、先に必要な仕事を見つけられました。',
  '名前が違っても、加熱で書いた hot を冷却で読みます。',
  '同じ場所で働くことと、同じ記録に依存することは別です。',
 ],dependency),
 effects:step([
  '同じ数に2と3を加える二つの操作は、順を替えると最後の値が変わります。',
  '4に置く操作と2倍にする操作は、順を替えても常に8です。',
  '2と3の加算は最後の値について可換ですが、同じ数を使います。留め具と加熱は使う記録も別で独立します。',
 ],2,[
  '加算の結果は5でそろいます。',
  '先に2倍にして最後に4と書く場合は、最後の値が4です。',
  '最後の結果が変わらないことと、記録を独立して扱えることを分けました。',
 ],effects),
 control:step([
  '一つ目の検査が失敗しても、二つ目と納品の両方を実行します。',
  '一つ目が合格なら二つ目を検査します。失敗したら繰返しを止め、全部が合格した場合だけ届けます。',
  '共有する記録が別なら、検査の結果を待たずに必ず届けられます。',
 ],1,[
  '失敗したときに検査を続けるかを、条件で決めます。',
  '分岐と繰返しが、後に実行される仕事を変えることを追えました。',
  '納品は、全ての検査に合格したことを前提にします。',
 ],control),
};
