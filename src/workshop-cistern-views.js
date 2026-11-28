const commands={pour:'fill',release:'drain',latch:'seal'};
function transition(state,action){
 if(state.sealed)return state;
 switch(action){
  case 'fill':return {...state,level:Math.min(2,state.level+1)};
  case 'drain':return {...state,level:Math.max(0,state.level-1)};
  case 'seal':return state.level===2?{...state,sealed:true}:state;
  default:return state;
 }
}
const windowView=state=>state.level===0?'空':state.level===1?'半分':'満水';
const roadView=state=>state.sealed?'閉鎖を確認':'作業中';
function trace(actions){
 let state={level:0,sealed:false};
 return actions.map(action=>{
  state=transition(state,commands[action]);
  return [action,String(state.level),state.sealed?'閉鎖':'開放',windowView(state),roadView(state)];
 });
}
const roles={
 caption:'一つの記録から表示を二つ作る',
 columns:['構成','引き受ける役','この場面'],
 rows:[
  ['コントローラー','操作の内容をモデルへの指示に変える','取っ手の pour を fill へ'],
  ['モデル','水位と閉鎖を保持し、操作で次の状態を決める','0、1、2と閉鎖の規則'],
  ['ビュー','同じ状態を用途に合わせて見せる','水位の窓、外の見張り板'],
 ],
};
const stateless={
 caption:'同じ入力を扱うだけの処理と、前の状態に依存する処理',
 columns:['同じ操作','最初の水位','操作を指示へ変換','水位を変える処理の結果'],
 rows:[0,1,2].map(level=>[
  'pour',String(level),commands.pour,String(transition({level,sealed:false},commands.pour).level),
 ]),
};
const order={
 caption:'三つの操作の順が変わると、表示する内容も変わる',
 columns:['操作の順','最終の水位','最終の状態','水位の窓','外の見張り板'],
 rows:[['注ぐ → 閉じる → 注ぐ',['pour','latch','pour']],['注ぐ → 注ぐ → 閉じる',['pour','pour','latch']]].map(([label,actions])=>[
  label,...trace(actions).at(-1).slice(1),
 ]),
};
const consistency={
 caption:'二つのビューに、同じ一つのモデルの結果を渡す',
 columns:['入力','水位','槽の状態','水位の窓','外の見張り板'],
 rows:trace(['release','pour','pour','latch','release']),
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopCisternViewsTrials={
 roles:step([
  '二つの表示で別々に水位を計算し、操作したたびに別々の記録を持ちます。',
  '取っ手はコントローラーへ、指示はモデルへ渡します。二つのビューは同じモデルの状態を表示します。',
  '水槽の状態は表示の字にだけ書き、モデルとコントローラーに分けません。',
 ],1,[
  '複数の表示で同じ状態を別々に更新すると、ずれが生じます。',
  '入力・状態・表示の役割を分けられました。',
  '表示の文を変えても、水位や閉鎖の規則は一か所で扱えます。',
 ],roles),
 stateless:step([
  '取っ手を引く操作を fill に変える処理は、同じ入力なら毎回同じです。モデルは水位によって結果が変わります。',
  '取っ手はいつも同じ入力なので、水位も毎回1になります。',
  '水位を記録していなくても、同じ信号の二回目だけ満水にできます。',
 ],0,[
  '無状態で扱う部分と、前の状態を保持する部分を区別できました。',
  '今の水位が1の場合と0の場合で、注いだ後の水位は異なります。',
  '二回目かどうかで結果を変えるには、以前の情報が必要です。',
 ],stateless),
 order:step([
  '最後はどちらも満水で閉鎖されます。',
  '閉じる操作は水位を見ないので、先に閉じる場合は水位1で閉鎖します。',
  '閉じる時点が半分なら閉鎖できません。二度注いでから閉じると満水で閉鎖できます。',
 ],2,[
  '満水にしてから閉じる必要があります。',
  '閉じる操作の結果は、そのときの水位で決まります。',
  '同じ操作でも順序により状態と表示が違うことを確かめました。',
 ],order),
 views:step([
  '閉鎖した後も、取っ手を動かしたら水位の窓だけを変えます。',
  '閉鎖後の放水はモデルが拒否します。水位の窓と外の板は同じ状態をそれぞれ表示します。',
  '閉鎖を表示したら他の処理を通さず、各ビューの値を別々に保存します。',
 ],1,[
  'モデルが水位を変えなければ、窓に別の水位を出す必要はありません。',
  '同じ状態を水位と閉鎖の二つの表示へ反映できました。',
  '元の状態をモデルに一つ持ち、それぞれの表示は読み取って使います。',
 ],consistency),
};
