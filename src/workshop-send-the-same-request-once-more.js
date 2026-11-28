import {endToEndReplay,endToEndCases} from './end-to-end.js';
import {replayRetryEffect} from './endgame-retry-effect.js';

const routes=[
 ['data',['send','hop','hop','hop']],
 ['ack',['send','hop','hop','hop','hop','hop','hop']],
];
const retry=['timeout','send','hop','hop','hop','hop','hop','hop'];
const uncertainty={
 caption:'送った側が返事を受け取れないとき、向こうで起きたこと',
 columns:['消えたもの','送り手が受け取ったもの','受け手で届いた回数'],
 rows:routes.map(([kind,actions])=>{
  const result=endToEndReplay(kind,actions);
  return [endToEndCases[kind].name,result.acknowledged?'確認あり':'確認なし',String(result.delivered)];
 }),
};
const recovered={
 caption:'同じ番号を付けて送り直した結果',
 columns:['最初に消えたもの','送った回数','受け手に着いた回数','実際に渡した回数','送り手の確認'],
 rows:routes.map(([kind,actions])=>{
  const result=endToEndReplay(kind,[...actions,...retry]);
  return [endToEndCases[kind].name,String(result.attempt),String(result.arrivals),String(result.delivered),result.acknowledged?'受信':'なし'];
 }),
};
const effects={
 caption:'最初の処理後に返事が消え、同じ要求を再度受け取った',
 columns:['頼む操作','最終結果','重複への対応'],
 rows:[['set','灯りを点ける'],['increment','残数を1増やす'],['key','同じ番号の追加は一回だけ行う']].map(([kind,label])=>{
  const result=replayRetryEffect(kind,['send','lose','retry']);
  return [label,result.lamp?'点いた':String(result.number),kind==='key'?'以前の番号を覚える':kind==='set'?'もう一度点けても点いたまま':'実行するたびに増える'];
 }),
};
const steps={
 caption:'検出、処理、復旧を、それぞれの判断に分ける',
 columns:['段階','経過を見て行うこと','できること'],
 rows:[
  ['検出','確認が期限までに来ないことに気づく','届かなかったのか、返事だけ失われたかは不明'],
  ['処理','待ちや再試行の上限を決め、同じ番号で送り直す','重複するかどうかは受け手の記録で確かめる'],
  ['復旧','未処理なら届け、処理済みなら繰り返さず確認を返す','同じ依頼を実行した回数を1に保つ'],
  ['それでも失敗','上限後は未確認と伝えて調査する','成功と決めつけず、利用者が次に判断できる'],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopSendTheSameRequestOnceMoreTrials={
 uncertainty:step([
  '受け手がいつも二回受け取っていると分かります。',
  '確認が来ていないことは分かりますが、手紙と返事のどちらが失われたかは分かりません。',
  '返事がなければ、受け手には一度も届いていないと分かります。',
 ],1,[
  '確認のないとき、実際に処理したかは送り手だけの情報では決まりません。',
  '確認できなかったことと、受け手で実際に起きたことを分けました。',
  '手紙を処理した後に返事だけ失われる場合を確認します。',
 ],uncertainty),
 recovered:step([
  '同じ番号で再送します。受け手はすでに渡した手紙を渡し直さず、再度確認を返します。',
  '何回目かを分けるため、必ず新しい番号に替えてからもう一度渡します。',
  '同じ番号が来たら、何を聞かれても確認を返しません。',
 ],0,[
  '手紙が消えた場合も返事が消えた場合も、実際には一回だけ届けられました。',
  '新しい番号なら、受け手は別の依頼として扱う可能性があります。',
  '届け直す必要がなくても、送り手が完了と判断できるよう再度確認を返します。',
 ],recovered),
 effects:step([
  '同じ要求を何回行っても、残数を1増やす結果は一回と同じです。',
  '灯りを点ける要求は、二回受けると必ず灯りを消します。',
  '増やす処理は繰り返すと二回分になります。同じ番号を記録していれば一回にできます。',
 ],2,[
  '加算の処理は同じ入力を二回適用すると、結果も二回分変わります。',
  '今回の操作は点灯するよう設定するので、すでに点いていても点いたままです。',
  '再試行してよい操作か、重複の記録が必要かを確かめました。',
 ],effects),
 steps:step([
  '何が起きたか調べず、確認が来るまで同じ処理を無期限に繰り返します。',
  '確認がない異常に気づき、再試行を限り、以前の結果も確かめます。戻せないときは未確認と伝えます。',
  '復旧という言葉でまとめ、検出した時点で完了を通知します。',
 ],1,[
  '時間や回数を決め、処理したか未確認の状態を扱います。',
  '失敗に気づく、影響を抑える、正しい状態へ戻す手順を選びました。',
  '異常に気づいても、利用する人が期待した結果に戻ったかは別に確認します。',
 ],steps),
};
