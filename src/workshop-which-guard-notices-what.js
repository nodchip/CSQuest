import {firewallRun,firewallActions} from './firewall-state.js';
import {intrusionEvaluate} from './intrusion-threshold.js';
import {signatureScan} from './signature-lab.js';

const firewall={
 caption:'覚えている依頼に対する返事だけを通す',
 columns:['起きたこと','依頼をすでに覚えていたか','通信を通すか'],
 rows:firewallRun('stateful',['out','reply','stranger','expire','reply']).events.map(event=>[
  firewallActions[event.action],event.before?'はい':'いいえ',event.allow===null?'期限切れ':event.allow?'通す':'止める',
 ]),
};
const intrusion={
 caption:'同じ八つの観察記録で、見張りが警報を出す境界を変える',
 columns:['警報を出す最低の点数','見逃し','無害なのに警報'],
 rows:[3,4,6].map(threshold=>{
  const {fn,fp}=intrusionEvaluate(threshold);
  return [String(threshold),String(fn),String(fp)];
 }),
};
const files={
 caption:'端末の確認表を更新する前後で、札を隔離した結果',
 columns:['札の種類','前の確認表','更新した確認表','扱う時の注意'],
 rows:[
  ['known','見つかったことのある危険な特徴','隔離して必要な調査を行う'],
  ['new','前は知らなかった危険な特徴','更新で検出できる場合がある'],
  ['safe','無害だが同じ特徴がある','確認を受けたら、必要に応じて安全に戻す'],
 ].map(([id,label,note])=>[
  label,...['old','updated'].map(version=>signatureScan(id,version).quarantined?'隔離':'隔離なし'),note,
 ]),
};
const roles={
 caption:'通信を選ぶところ、見張るところ、端末を検査するところ',
 columns:['仕組み','判断に使う情報','主な結果'],
 rows:[
  ['ファイアウォール','接続先や通信の履歴などの規則','通信を通すか止める'],
  ['侵入検知（IDS）','記録された動きや既知の特徴','調査するための警報を出す'],
  ['ウイルス対策','端末のファイルの特徴、検知方法によっては動作','検出、遮断、隔離、担当による確認'],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopWhichGuardNoticesWhatTrials={
 firewall:step([
  '外から来たものは、誰が頼んだ返事でもすべて止めます。',
  '送った依頼を覚えている間だけ、その依頼に合う返事を通します。',
  '相手が誰でも、外から来たすべてのものをずっと通します。',
 ],1,[
  '覚えている依頼に合う返事まで拒むと、正しい依頼が続きません。',
  '通す返事と、覚えている依頼に合わないものを分けられました。',
  '今の依頼の履歴に対応するか、期限が切れていないかを確認します。',
 ],firewall),
 intrusion:step([
  '見逃しをなくしたい条件では境界3で、その代わりに無害な二件も警報に入ります。',
  '境界6なら、無害なケースも危険なケースもすべて警報が出ません。',
  'どの境界でも見逃しと誤警報の数は同じです。',
 ],0,[
  '見逃す件数と、無害なものを調べる負担の両方を数えられました。',
  '境界6では無害な警報はありませんが、見つかった危険な記録もあります。',
  'どの記録で警報が出るか、点数と境界を照合します。',
 ],intrusion),
 files:step([
  '更新した表で隔離された札はすべて、その場で確認せず破棄します。',
  '前の表で隔離されなかった札は、その後も無害だと判断します。',
  '更新で新しい札を隔離できても、無害な札の誤警報も残ります。確認してから扱いを決めます。',
 ],2,[
  '無害な札が同じ特徴を持つ場合があります。隔離は確認のために使えます。',
  'まだ確認表にない特徴は見落とす場合があるので、前の結果だけでは決まりません。',
  '隔離、更新、見逃しと誤警報を分け、担当が確認する必要を見つけました。',
 ],files),
 roles:step([
  'ファイアウォールを通った通信であれば、内容も端末に届く札も必ず安全です。',
  '通信の許可、警報、端末での隔離には違う条件があるので、目的に合わせて組み合わせます。',
  '端末だけを確認すれば、接続の規則や見張りが何を見ているかは考えません。',
 ],1,[
  '通信を通すか決めることと、内容やファイルを確認することは別です。',
  '三つの仕組みの持ち場と、結果の意味を説明できました。',
  '端末と通信の境界は別です。どの場所で何が見られるかを考えます。',
 ],roles),
};
