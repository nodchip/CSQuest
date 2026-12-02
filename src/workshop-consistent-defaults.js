const actions=['確認だけ','記録する'];
const orders=['受付順','名前順'];
const combinations=actions.flatMap(action=>orders.map(order=>[action,order]));
export function supports(action,order){
 return action!=='確認だけ'||order!=='名前順';
}
const orthogonal={
 caption:'確認・記録と、二つの表示順を独立して選べるか',
 columns:['操作','表示順','組を制限する案','独立して選べる案'],
 rows:combinations.map(([action,order])=>[action,order,supports(action,order)?'使用できる':'使用できない','使用できる']),
};
export function proposed({action='確認だけ',order='受付順'}={}){
 return [action,order];
}
const defaultTests={
 caption:'指定しなかった項目には既定値を入れる',
 columns:['指定した項目','実行する操作','表示順'],
 rows:[
  ['なし',{}],
  ['名前順だけ',{order:'名前順'}],
  ['記録するだけ',{action:'記録する'}],
  ['記録する、名前順',{action:'記録する',order:'名前順'}],
 ].map(([label,options])=>[label,...proposed(options)]),
};
const evidence={
 caption:'工房の要件を、同じ入力で二つの案に照らす',
 columns:['評価する条件','組を制限する案','独立して選べる案'],
 rows:[
  ['必要な四つの組合せを指定できる','3組','4組'],
  ['省略したときに記録を変えない','記録を変更','確認のみ'],
  ['受付順を既定にして、名前順にも変えられる','確認だけでは変更できない','確認でも変更できる'],
 ],
};
const evaluation={
 caption:'設計の根拠を、検査と測っていない性質に分ける',
 columns:['評価','確かめ方'],
 rows:[
  ['一貫性','四つの組の指定と結果を全部試す'],
  ['省略の意味','指定なしと片方だけの指定を試す'],
  ['操作の分かりやすさと速さ','利用者の試験や、同じ仕事量での計測が必要'],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopConsistentDefaultsTrials={
 orthogonal:step([
  '確認と記録のどちらでも、受付順と名前順を独立して選べるようにします。',
  '名前順を使ったら、常に記録を書き換えます。',
  '順番を指定する場合は、どちらの操作も中止します。',
 ],0,[
  '作業の種類と並べ方を独立して選び、四つの組が使えると確認できました。',
  '操作の種類を変えずに、別の表示順だけを試せる必要があります。',
  '並べ方は作業を選ぶことと別に指定できるようにします。',
 ],orthogonal),
 defaultTests:step([
  '何も指定しないときは、名前順に並べ替えて保存します。',
  '何も指定しないときは、受付順で確認します。選んだ項目だけを変えます。',
  '一方だけ指定するときは、もう一方の指定も消して処理を止めます。',
 ],1,[
  '明示した場合にだけ書き換えるという、工房の条件があります。',
  '指定しなかったときに実行する操作と、指定したときの違いを確認できました。',
  '片方は指定した内容を使い、省略した側には初めの設定を使えます。',
 ],defaultTests),
 evidence:step([
  '手順の名前が短い案を選び、組合せと省略時の結果は調べません。',
  'どちらも、使う人の間違いが同じ回数になると決めます。',
  '必要な組と省略時の条件を両方案に同じ入力で試し、結果が合う案を選びます。',
 ],2,[
  '名前の長さだけでは、希望した操作と結果を確認できません。',
  'どこで間違うかは、実際の試験で調べる必要があります。',
  '工房の要求ごとに結果を比べ、どの案がよいか根拠を示せました。',
 ],evidence),
 evaluation:step([
  '必要な組と省略時の動きを確かめたと記録し、分かりやすさや速さは別の試験で調べます。',
  '四つの組を扱えれば、どんな作業でも同じように速くなります。',
  '既定の設定だけ試せば、すべての組と使い方の調査が済みます。',
 ],0,[
  '評価の根拠と、この検査で分かった範囲を説明できました。',
  '必要な操作ができることと、実行時間が短いことは別に測ります。',
  '省略時の動作と、各組合せが使えることを別々に試します。',
 ],evaluation),
};
