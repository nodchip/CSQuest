import {createTwoPhaseTrial,twoPhaseStep} from './two-phase-commit.js';
import {createReplica,replicaStep} from './replica-lag.js';
import {createQuorumTrial,quorumStep} from './quorum.js';

const table=(caption,columns,rows)=>({caption,columns,rows});
const prepare=['prepareA','prepareB'];
const notify=['deliverA','deliverB'];
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['試す案を一つ選びましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
function decisionTrace(kind,actions){
 let state=createTwoPhaseTrial(kind);
 return actions.map(([label,steps])=>{
  state=steps.reduce(twoPhaseStep,state);
  return [label,state.participants.A,state.participants.B,state.decision??'未決定'];
 });
}
const commit=table('調整役が停止してから決定が届くまで',['段階','西','東','保存された決定'],
 decisionTrace('crash',[
  ['双方が準備',prepare],['停止して待つ',['crash','wait']],['復旧して確定',['recover','decide']],
  ['西へ通知',[notify[0]]],['東にも通知',[notify[1]]],
 ]));
const reject=table('東の村が準備を拒む場合',['段階','西','東','保存された決定'],
 decisionTrace('reject',[
  ['準備の返事',prepare],['取消を記録',['decide']],['両方へ通知',notify],
 ]));
const steps=['write','readReplica','deliver','heal','deliver','readReplica'];
const replicaOrder={
 choices:['分館で古い値を読む','本館の在庫を3に変更する','通り道を直す','更新を分館へ届ける','分館で新しい値を読む'],
 answer:[1,0,2,3,4],
 run(selected){
  const ok=selected.length===replicaOrder.answer.length&&selected.every((index,i)=>index===replicaOrder.answer[i]);
  let state=createReplica();
  const rows=steps.map(action=>{
   state=replicaStep(state,action);
   return [state.message,state.primary,state.replica];
  });
  return {
   ok,lines:[ok?'本館は3、分館は届くまで4で、更新が届くと両方が3になりました。':'分館がいつ古い値を返し、いつ新しい値を返すかを確かめて並べましょう。'],
   plot:table('本館の更新が分館に届くまで',['行ったこと','本館','分館'],rows),
  };
 },
};
const quorumScenarios=[['single',['A'],['B'],4],['single',['A'],['A'],3],['overlap',['A','B'],['B','C'],3]];
const quorum=table('書き換えた記録を読める条件',['書いた場所','読んだ場所','重なる写し','読めた値'],
 quorumScenarios.map(([mode,writes,reads,expected])=>{
  const trial=quorumStep(quorumStep(createQuorumTrial(mode),['write',writes]),['read',reads,expected]);
  return [writes.join('・'),reads.join('・'),reads.filter(id=>writes.includes(id)).join('・')||'なし',trial.observed];
 }));
export const valleyAgreedLedgersTrials={
 wait:single([
  '調整役が止まったら、準備済みの西が独断で確定にして、東は時間を決めて取り消す',
  '準備済みの係は自分で決めず待つ。復旧した調整役は二つの準備の記録を確認し、決定を保存して両方に知らせる',
  '準備したと答えた時点で、確定した値を二つの村の全員が同時に読める',
 ],1,[
  '決定が共有されていないのに別々に選ぶと、確定と取消を混ぜてしまいます。',
  '二相コミットの準備と決定を区別します。返事がそろっても決定が届かない間、準備済みの係が止まって待つ場合があります。',
  '準備の返事と確定の通知の間があります。各係が通知を受ける時刻も異なり得ます。',
 ],commit),
 reject:single([
  '東の拒否があれば調整役は取消を記録し、準備済みの西にも同じ取消を届ける',
  '二人のうち一人が準備できれば、西だけで取引を成立させる',
  '拒否された記録を削除し、すべてが準備できたとみなす',
 ],0,[
  '拒否が一つでもあればこの取引を取り消します。西と東で片方だけ変更を残さないよう、両方が決定を確認します。',
  '二つの村を一つの取引として扱うため、一方だけ確定する条件にしません。',
  '準備の拒否は記録して判断に用います。',
 ],reject),
 arrive:replicaOrder,
 overlap:single([
  '三つの写しで、一か所から読む場合は、どの場所からでも必ず最新の値が返る',
  '読む集合と書いた集合が重ならない場合、古い記録が存在しなくなる',
  '完了した一回の更新で、書いた二か所と読む二か所は必ず一か所以上重なる。読んだ中の最新の版を選べる場合は新しい値を返せる',
 ],2,[
  'Aだけに新しい値を書き、Bだけから読めば古い値のままです。',
  '更新は一部だけに届く場合があります。Bを読むと古い値を返す条件を確かめます。',
  '三つから二つずつ選ぶと集合は重なります。一回の更新の後で、読んだ写しの正しい版番号を比較できると仮定しています。',
 ],quorum),
 limits:single([
  '更新がいずれ届く場合は、別の分館へ行き直しても直前の読みより古い値を見ることはない',
  '新しい更新がなく配送が進めば写しがそろう条件と、その途中に古い値を返し得る条件を区別する。複数の書き手や障害では別の検討をする',
  '書く場所と読む場所が一つでも重なれば、同時更新や障害を含むあらゆる使い方で必ず同じ結果を返す',
 ],1,[
  '分館ごとに配送が遅れる場合、先に新しい値を読んだあと移動して古い値に出会うこともあります。',
  '更新が途切れて配達が完了するなら最終的に同じ値になる模型です。その途中の新しさや、実装の競合解決は別の性質です。',
  '一つの条件で版が読めることから、同時書込み、障害時の待ちや複数の版の決定までは判断できません。',
 ]),
};
