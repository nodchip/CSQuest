import {createProtection,setProtection,testProtection} from './layered-protection.js';

const roles={
 visitor:['readPublic'],
 clerk:['readPublic','readAssigned'],
 keeper:['readPublic','readAssigned','approve'],
};
const actions=[
 ['readPublic','掲示を読む'],
 ['readAssigned','担当の台帳を読む'],
 ['approve','台帳の変更を確定する'],
 ['exportAll','全台帳を持ち出す'],
];
const access={
 caption:'工房で必要な操作だけに権限を割り当てる',
 columns:['操作','旅人','作業係','管理係'],
 rows:actions.map(([action,label])=>[
  label,...Object.values(roles).map(grants=>grants.includes(action)?'許可':'拒否'),
 ]),
};
function result(id,enabled){
 let state=createProtection();
 for(const control of enabled)state=setProtection(state,control,true);
 return testProtection(state,id).results[id]==='blocked'?'防ぐ':'この道は残る';
}
const layers={
 caption:'同じ記録に別の経路から触れるときの守り方',
 columns:['確認する場面','対象ごとの権限のみ','媒体・起動・受付の保護'],
 rows:[
  ['disk','媒体の保存内容を守る'],
  ['boot','許可した起動部品だけを使う'],
  ['api','担当でない人の台帳を拒む'],
 ].map(([id,label])=>[label,result(id,['api']),result(id,['disk','boot','api'])]),
};
const boundary={
 caption:'本人か確認し、次にその人ができることを調べる',
 columns:['受付の状態','台帳を読む要求','受付の判断'],
 rows:[
  ['作業係と確認した','担当内の台帳','許可して読取りを記録'],
  ['作業係と確認した','担当外の台帳','拒否して拒否の記録を残す'],
  ['本人と確認できない','担当内と名乗った','拒否して確認を求める'],
  ['操作の定義がない','全台帳を持ち出す','明示した許可がないので拒否'],
 ],
};
const operations={
 caption:'対応を一つにまとめず、持ち場ごとに確認する',
 columns:['守る仕組み','ここで行うこと'],
 rows:[
  ['秘密を守る','保存や通信の内容に暗号を使い、鍵や相手を確認する'],
  ['実行の完全性','許可した起動部品を確かめ、更新元と署名を検証する'],
  ['アクセスを絞る','受付で本人と対象の権限を別々に確認する'],
  ['不具合や混雑に気づく','秘密を記録せずに成功・失敗や受付の量を見守る'],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopDifferentLocksForDifferentDoorsTrials={
 access:step([
  '台帳を一つでも読める人には、保管庫のすべてと書込みも許します。',
  '公開の掲示、担当への読取り、変更の確定を分け、必要な役割だけに許します。',
  'いつか使うかもしれないので、新しく来た人全員に管理係の権限を渡します。',
 ],1,[
  '読むことと変更すること、担当する場所の範囲を分けます。',
  '役割で使う操作だけを残し、すべての台帳を出す許可は含めませんでした。',
  '必要なときに役割を与え、それ以外の操作は許可しない方針です。',
 ],access),
 layers:step([
  '受付で権限を確かめれば、持ち出された閉じた媒体も起動部品も守れます。',
  '媒体の暗号化だけを使い、誰がどの台帳を読めるかは決めません。',
  '媒体には暗号、起動には検証、受付では権限を確認し、別の道にも対応します。',
 ],2,[
  '媒体や起動部品は受付と別の場所で扱うので、それぞれにも仕組みが必要です。',
  '保管の仕組みだけでは、受付で別の人に知らせを見せないか判断できません。',
  'いくつかの境界で、違う問題を防ぐ仕組みを組み合わせられました。',
 ],layers),
 boundary:step([
  '本人を確認した後も、受付でその操作と対象の権限を確かめ、許可していなければ拒否します。',
  '本人だと分かったら、担当外の記録や未定義の操作も受け付けます。',
  '画面でボタンを隠せば、受付で誰の要求かを確かめなくて構いません。',
 ],0,[
  '本人の確認と、操作を許す判断を別々に行えました。',
  '本人の役割だけでなく、何を誰のために行うかを見ます。',
  '受付で処理する時点に、操作を許す判断が必要です。',
 ],boundary),
 operations:step([
  '通知に失敗した理由を調べられるよう、鍵と台帳の中身もすべて記録します。',
  '鍵と中身を守り、検証の結果を記録し、必要な時に使えるよう受付の量と失敗を確かめます。',
  'いくつかの仕組みを使ったら、失敗した場合の記録も監視もやめます。',
 ],1,[
  '秘密をログに入れると読める人が増えます。理由と件数など必要な記録に絞ります。',
  '日々の運用も考え、守るために確かめることを決められました。',
  '導入後も、どんな要求や失敗が増えたか確認することが役に立ちます。',
 ],operations),
};
