import {auditEvents,auditProtectionCases,auditProtectionChoices,auditProtectionResult} from './audit-ledger.js';

const table=(caption,columns,rows)=>({caption,columns,rows});
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['試す案を一つ選びましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
const controls=[
 ['events','閲覧の拒否、大量の取得、更新と権限の変更を、時刻・アカウント・対象・結果・件数で残す'],
 ['separate','記録を別の権限で守り、届かなかったときも当番に知らせる'],
 ['copies','名簿のすべての値と暗号の鍵を、永久に監査の控えへ写す'],
 ['review','確認の当番と期限を決め、誰が監査記録を読めるかも制限する'],
];
function tryAudit(selected){
 if(!selected.length||new Set(selected).size!==selected.length||selected.some(index=>controls[index]===undefined)){
  return {ok:false,lines:['監査で使う設定を選びましょう。']};
 }
 const chosen=new Set(selected.map(index=>controls[index][0]));
 const ok=chosen.size===3&&!chosen.has('copies');
 const rows=[
  ['許可されない閲覧や大量の取得',chosen.has('events')?'時刻・対象・結果を調べられる':'調べるための記録が足りない'],
  ['元の記録の消失や記録の停止',chosen.has('separate')?'届いた控えを確かめ、未着を知らせる':'途切れたことを見つけにくい'],
  ['記録の使い方と保管期間',chosen.has('review')?'見る人と確認する当番を決める':'見られる人や期間が決まっていない'],
  ['秘密や名簿の過剰な収集',chosen.has('copies')?'必要のない詳細も記録に残る':'調査に必要な項目に限る'],
 ];
 return {ok,lines:[ok?'記録する場面と項目、別権限の控え、確認の仕事を決めました。':'調査の手掛かりを残すこと、保管先を守ること、必要のない内容を収集しないことを比べます。'],
  plot:table('台帳に残す監査の条件',['確認したいこと','選択した設定の結果'],rows)};
}
const journal=table('四件の監査の控え',['時刻','担当アカウントと操作','結果と件数'],
 auditEvents.map(({time,actor,action,count,outcome})=>[time,actor+'／'+action,(outcome==='allowed'?'許可':'拒否')+'／'+count+'件']));
const protection=table('記録を後から確かめられる条件',['保管の条件','元を失った後'],
 Object.entries(auditProtectionCases).map(([id,{name}])=>[name,auditProtectionChoices[auditProtectionResult(id)]]));
const protections=table('台帳や復元に使う記録の完全性',['問題','手立てと確認'],[
 ['数量の誤入力','型と許される範囲の制約、別の資料との照合'],
 ['同時に変更して片方が消える','取引と同時更新の制御、想定を変えた試験'],
 ['権限外の変更や保存済みの破損','権限の分離、信頼する記録との照合、保護した復元用の写し'],
 ['鍵付きの控えまで使えなくなる','書込権限の異なる別の写しを保ち、復元を定期的に試す'],
]);
export const valleyRestoreAuditTrials={
 plan:{choices:controls.map(([,label])=>label),answer:[0,1,3],run:tryAudit},
 read:single([
  '一件拒否されたので、他のどの記録も開かれておらず、情報が漏れた可能性はない',
  '拒否と許可を区別し、50件の取得について業務の目的、時間、関係する記録を照合する。その記録だけで実際に操作した人や不正は断定しない',
  '50件という数字だけで盗まれたと断定して、誰が開いてもよい場所に名簿と監査ログを公開する',
 ],1,[
  '拒否の記録はその一件に関する情報です。他の閲覧や記録されなかったことも確認します。',
  '09:10の拒否と09:12の50件の許可を手掛かりにします。アカウントと実際に操作した人を区別して、独立した手掛かりを照合します。',
  '件数は手掛かりです。目的や本人、他の証拠を確かめ、内容を公開しない保管方法を使います。',
 ],journal),
 preserve:single([
  '元を操作できる人に控えも自由に変更させ、両方消えても出来事がなかったと決める',
  '控えは別権限なら、記録する前に止まった出来事も必ず復元できる',
  '届いた控えを別権限で守り、取得時刻と引き渡した人を記録する。途切れていれば分からない範囲を残す',
 ],2,[
  'ログの控えを別の権限で守ると、元と同時に失う可能性を下げられます。',
  '装置が止まり記録自体が作られなかった場合、控えにその記録はありません。',
  '受け取った控え、取得の時刻、誰が扱ったかを確認します。控えに届いていない情報は別の資料がなければ判断できません。',
 ],protection),
 integrity:single([
  '入力の制約、取引の調整、必要な人だけの変更、独立した控えでの照合を使い分ける',
  '台帳は暗号化さえすれば、担当が間違った数字を書いた時も、同時更新で記録が失われた時も自動で正しく直る',
  '台帳を新しい紙に書き写せば、どの記録が正しいかや、誰が変更したかを調べる必要はない',
 ],0,[
  '制約や取引は特定の誤りを防ぎます。もとの申告が正しいか、復元する控えが信頼できるかも照合します。',
  '暗号で読める人を限る例と、数量の範囲などの妥当性や更新の規則は異なります。',
  '控えは写した時点の記録です。破損、無権限変更、入力の間違いで必要な確認が異なります。',
 ],protections),
 recovery:single([
  '同じ権限で書き込める最新の複製しか用意せず、復元できるかを点検しない',
  '記録を使えなくして支払いを求められた場合に備え、別の権限で保護した復元用の写しを取り、復元の試験と事故時の隔離・連絡の分担を決める',
  'すぐに使いたいので、汚染の範囲や復元した記録を確認せず、出所が分からない最新の控えをそのまま公開する',
 ],1,[
  '同じ権限で更新できる控えは、元と一緒に使えなくなる場合があります。復元できる別の写しを検討します。',
  '鍵の管理や権限を分け、重要な記録は独立した保存先に保ちます。事故時は影響を受けたものを隔離し、対応の係と検証済みの控えから復元します。',
  '復元する前に問題の範囲を調べ、控えが信頼でき、復元した値を検証できることを確認します。',
 ],protections),
};
