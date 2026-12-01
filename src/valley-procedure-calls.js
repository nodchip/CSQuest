import {procedureAnswers,procedureAmounts,procedureOutcome,procedureRoles} from './stored-procedure.js';

const outcomes={
 caption:'手続きに渡す数と呼び出す人を変える',
 columns:['呼び出す人','渡した数','結果'],
 rows:Object.entries(procedureRoles).flatMap(([role,name])=>Object.entries(procedureAmounts).map(([amount,value])=>[
  name,value,procedureAnswers[procedureOutcome(role,amount)],
 ])),
};
const calling={
 caption:'台帳側に置いた手続きを使う',
 columns:['仕事','札の例','調べること'],
 rows:[
  ['定義','CREATE PROCEDURE reserve_herbs(IN bundles integer)','渡す値と台帳側で行う処理を決める'],
  ['使用','CALL reserve_herbs(2)','台帳に以前からある手順に、使う値を届ける'],
  ['呼出し権限','EXECUTE','誰がその手続きを呼べるか確かめる'],
 ],
};
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const valleyProcedureCallsTrials={
 call:single([
  'CALL reserve_herbs(2)',
  'SELECT reserve_herbs(2)',
  'CREATE PROCEDURE reserve_herbs(IN bundles integer)',
 ],0,[
  'CALL は既に台帳側に用意した手続きを呼び出し、数を渡します。',
  'この PostgreSQL の例では SELECT は関数を式で使うときの命令です。手続きの呼出しには CALL を使います。',
  'これは手続きの定義を始める札です。すでにある手続きは CALL で使います。',
 ],calling),
 allowed:single([
  '2束でも7束でも、手続きを呼ぶと常に在庫を減らせます',
  '在庫5束の独立した試行で、2束なら在庫3束、7束なら在庫不足で5束のままです',
  '7束の依頼は、用意できる5束だけを渡します',
 ],1,[
  '台帳側の手続きが渡す値を確認し、在庫が足りるときだけ減らす設定です。',
  '呼び出せた場合も、渡した数が在庫に収まるかを手続きが判定します。',
  'この手続きは必要数を全て取り置ける場合にだけ、取り置きを行います。',
 ],outcomes),
 denied:single([
  '2束なら足りるので実行し、在庫は3束です',
  '役割に関係なく、7束だけを在庫不足として返します',
  'どちらの数でも呼び出せず、手続きで台帳を変えません',
 ],2,[
  '在庫を調べる前に、手続きを呼ぶ権限があるかを確かめます。',
  'この旅人には呼出し権限がありません。在庫にかかわらず処理は始まりません。',
  'EXECUTE が許可されていない例では、手続きの中の在庫確認や更新に進みません。',
 ],outcomes),
 shared:single([
  '手続きが台帳にあれば、同時注文でも最後の在庫が守られることが自動で決まります',
  '受付の窓口が増えても、同じ台帳側の手続きに数を渡せます。同時実行で在庫を守る設定は別に確かめます',
  '共通の手続きを使うために、全員が台帳を直接書き換えられる権限を持ちます',
 ],1,[
  '共通の手続きがあっても、処理の内容と、取引や同時実行への対策は確認が必要です。',
  'ここでは共通の処理を台帳側で維持できます。並行性があるときの正しさは取引や更新をどう組むかにもよります。',
  '呼出し権限と手続きの実行権限の設定を確かめます。どの仕事を頼んだ場所にも無条件に更新権限を与える必要はありません。',
 ],calling),
};
