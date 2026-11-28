import {influenceFrames} from './os-influences.js';
import {osCompatibilityRun,osCompatibilityVersions} from './os-compatibility.js';
import {endToEndReplay} from './end-to-end.js';

const uses={
 caption:'OSの設計が扱うことを、使う目的ごとに選ぶ',
 columns:['用途','必要になる働き','負担や注意'],
 rows:[
  ['秘密の記録','依頼者と権限の照合','許可しない相手にも処理が届く境界を調べる'],
  ['多数の通信','準備の整った通信口の通知','通信口が増えても、毎回全部を見る必要を減らす'],
  ['音の再生','一定の時刻でデータを装置へ渡す','先にためる量と、再生の始まりの待ちを考える'],
  ['並列で行う記録の更新','同じ値の読み取りと更新をまとめる','処理を並べられる範囲と正しさを比べる'],
  ['別の機械に分けた仕事','待ち時間、再試行、結果を確認する仕組み','通信と、向こうの処理は別に止まることがある'],
 ],
};
const responses={
 caption:'用途で選んだ仕組みを、同じ条件で比べる',
 columns:['状況','はじめの方法の結果','使う条件に合わせた結果'],
 rows:[
  ['秘密の保管',influenceFrames('security',0).at(-1),influenceFrames('security',1).at(-1)],
  ['通信の受付',influenceFrames('network',0).length+'口を確認','準備済みの1口を確認'],
  ['音を最初に1個または3個ためる',influenceFrames('audio',0).at(-1),influenceFrames('audio',1).at(-1)],
  ['二回の更新',influenceFrames('parallel',0).at(-1),influenceFrames('parallel',1).at(-1)],
 ],
};
const lost=['send','hop','hop','hop','hop','hop','hop'];
const before=endToEndReplay('ack',lost);
const after=endToEndReplay('ack',[...lost,'timeout','send','hop','hop','hop','hop','hop','hop']);
const distributed={
 caption:'別の場所の処理は終わっていても、返事だけが消える場合',
 columns:['時点','受け手が渡した回数','送り手の確認'],
 rows:[
  ['返事が失われる',String(before.delivered),before.acknowledged?'あり':'なし'],
  ['同じ番号で送り直す',String(after.delivered),after.acknowledged?'あり':'なし'],
 ],
};
const names={ok:'使える',unsupported:'窓口なし',rejected:'検査で拒否',corrupt:'約束の範囲を保てない'};
const evolution={
 caption:'古い道具の使い方を保ちながら、記録の扱いを改良する',
 columns:['用意した窓口','古い正常な依頼','古い範囲外の依頼','新しい正常な依頼'],
 rows:Object.entries(osCompatibilityVersions).map(([version,label])=>[
  label,...['oldSafe','oldUnsafe','newSafe'].map(app=>names[osCompatibilityRun(version,app).status]),
 ]),
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopKeepAnOldToolWorkingInANewShopTrials={
 uses:step([
  'どの用途も、同じようにファイルを多く保存すれば解決します。',
  '安全、通信、再生、並列の更新、別の機械の処理に、それぞれの必要に合う仕組みを用意します。',
  '速いCPUがあれば、権限、通信、時刻を扱う機能は必要なくなります。',
 ],1,[
  '必要なのは保存だけではなく、いつ動かすか、誰が使うか、通信をどう待つかも含みます。',
  '利用する仕事によって、OSが提供する機能に違いが出ると分かりました。',
  '処理の速さと、正しい人だけが使ったり複数の仕事が待ったりすることは別に扱います。',
 ],uses),
 responses:step([
  '準備した口の通知や音の蓄え、共有の値を更新する方法を、使う目的に合わせて選びます。',
  '音切れがあれば、音をためずに始めるほどいつでも安定します。',
  '同じ値を二人で増やすときは、どちらも古い値を読んでも常に2になります。',
 ],0,[
  '通信、再生、更新ごとに、仕組みを変えた結果を追えました。',
  'ためた音で一時的な遅れを補える場合があります。始める時刻も比べます。',
  '同じ数を読み直さず書くと、先に増やした分が失われる場合があります。',
 ],responses),
 distributed:step([
  '送り手に返事がなければ、受け手では必ず何も処理していません。',
  '別の機械に仕事を分けると、二つの機械は常に同時に停止します。',
  '受け手と返事は別に動くため、送り直す仕組みでは同じ仕事を二重にしないよう確認します。',
 ],2,[
  '受け手が処理を終えた後、返事だけが届かない例を見ます。',
  '別の場所へ分けた処理では、どちらが動いているかを別に調べます。',
  '分散した仕事で、通信と実際の処理の状態を別々に見られました。',
 ],distributed),
 evolution:step([
  '昔の不正な操作も継続し、新しい検査を使いません。',
  '古い正常な操作は残し、範囲外は検査して断ります。新旧の正常な操作を試し、変更したことも知らせます。',
  '古い窓口をすぐ消せば、新しい検査と古い道具がいつでも同じように使えます。',
 ],1,[
  '以前の動きのうち、安全に扱える操作を保つ方法を調べます。',
  '古い道具を使い続ける利点と、必要な改善で動きが変わるところを確認しました。',
  '古い窓口に同じ頼み方をする道具では、窓口を消すだけで使えなくなります。',
 ],evolution),
};
