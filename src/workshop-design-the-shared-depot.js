import {warehouseCases,warehouseEvaluate} from './warehouse-architecture.js';

const quality={
 caption:'同じ受付に必要な、異なる設計の基準',
 columns:['基準','守りたいこと','調べる例'],
 rows:[
  ['安全性','あってはいけない結果を出さない','在庫の最後の一つを二人に渡さない'],
  ['活性','前提がそろえば、待っている処理が先へ進む','受理した依頼に成功か失敗の返事が来る'],
  ['堅牢性','不正な入力や中断を扱って、状態を壊さない','数の読めない依頼を拒み、再開後も確認する'],
  ['スケーラビリティ','仕事が増えたとき、資源を増やして対応できる範囲','受付を増やした場合の件数と記録庫の上限'],
  ['セキュリティ','許可の範囲でしか操作できない','権限がない依頼で在庫も台帳も変わらない'],
 ],
};
const routes=['在庫と台帳をひとまとめに更新し、確定する','受付で本人と対象の権限を確かめ、入力を確認する','確定した結果を依頼した人に知らせる'];
const routeOrder=[1,0,2];
const design={
 caption:'工房の高水準の設計を並べる',
 columns:['順番','担当','行うこと'],
 rows:[
  ['1','受付','本人の権限を確認し、個数と対象の範囲を確かめる'],
  ['2','在庫を扱う記録庫','同じ在庫は順序を決め、在庫と台帳を一緒に確定する'],
  ['3','返事の担当','記録を保ち、確定後に返事を返す。残りがなければその結果を知らせる'],
 ],
};
const config={storage:'disk',concurrency:'serial',commit:'atomic',access:'checked'};
const weaker={storage:'memory',concurrency:'unsafe',commit:'partial',access:'open'};
const tests={
 caption:'一つの仕事を、条件を変えて確認する',
 columns:['試したこと','以前の設計で合うか','選んだ設計で合うか','選んだ設計での結果'],
 rows:Object.entries(warehouseCases).map(([id,{name}])=>{
  const before=warehouseEvaluate(weaker,id),after=warehouseEvaluate(config,id);
  return [name,before.pass?'合う':'違う',after.pass?'合う':'違う',after.result];
 }),
};
const capacity={
 caption:'受付は一つあたり3件、在庫を確定する記録庫は全体で7件の模型',
 columns:['受付の数','受付が扱える件数','記録庫で確定できる件数','両方を通る件数の上限'],
 rows:[1,2,4].map(fronts=>[String(fronts),String(fronts*3),'7',String(Math.min(fronts*3,7))]),
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopDesignTheSharedDepotTrials={
 quality:step([
  '二人に一つの在庫を渡さない決まりと、待っている仕事が進む決まりはまったく同じです。',
  '最後の一つを二人には渡さず、待っている人には結果を返します。中断、負荷、権限もそれぞれ確かめます。',
  '誰が操作できるか決めれば、処理が進むことと仕事が増えても使えることは自動で確認できます。',
 ],1,[
  'あってはいけない事態を防ぐことと、仕事が先へ進むことは別の基準です。',
  '起きてはいけない結果と、起こる必要のある結果を分け、ほかの条件も選べました。',
  '権限を決めた後も、待ち、容量、停止から戻れるかを試します。',
 ],quality),
 design:{
  choices:routes,
  answer:routeOrder,
  run(selected){
   const ok=selected.length===routeOrder.length&&routeOrder.every((option,index)=>option===selected[index]);
   return {ok,lines:[ok?'受付、記録、確定を結果へつないで設計を組みました。':'依頼を許すか確かめ、記録をそろえてから結果を返します。'],plot:design};
  },
 },
 tests:step([
  '普通の受取りが通れば、同時依頼、中断、権限を見直さず使います。',
  '再起動の後で在庫が読めれば、台帳が食い違っても全部合格です。',
  '通常に加え同時、中断、再起動、権限なしも試し、期待する結果と比べます。',
 ],2,[
  '普通の受取りだけでは、同時の更新や権限の違いは分かりません。',
  '更新した在庫と、それが記録された台帳の両方を照合します。',
  '設計で選んだ仕組みごとに、条件の違う結果を確かめました。',
 ],tests),
 capacity:step([
  '四つの受付で12件届いても、記録庫が7件なので全体は一拍7件が上限です。',
  '受付が四つなら、その先の記録庫に関係なく常に12件確定します。',
  '最後に在庫を確定する担当は、受付が一つでも必ず7件を確定します。',
 ],0,[
  'どこに負荷が集中するかを見て、次に改善する部分を選べました。',
  '受け付けるだけでなく、記録庫が同じ拍に確定できる数も見ます。',
  '受付が一つなら入口が3件なので、記録庫に届く数にも上限があります。',
 ],capacity),
};
