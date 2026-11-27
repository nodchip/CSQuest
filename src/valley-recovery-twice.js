import {ariesReplay} from './aries-recovery.js';

const table=(caption,columns,rows)=>({caption,columns,rows});
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['試す案を一つ選びましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
const actions=['analysis','redo','redo','redo','undo','crash','analysis','redo','redo','redo','redo','undo','finish'];
const snapshot=length=>ariesReplay(actions.slice(0,length));
const rows=(steps,columns,caption)=>table(caption,columns,steps.map(([label,length])=>{
 const {A,B,last}=snapshot(length);
 return [label,`${A.value}／${A.lsn}`,`${B.value}／${B.lsn}`,last];
}));
const snapshots=rows([['保存済みから開始',0],['分析',1],['REDOが終了',4],['最初のUNDO',5]],
 ['段階','A値／頁LSN','B値／頁LSN','行ったこと'],'初回の復旧で戻る履歴');
const repeats=rows([['二度目の障害',6],['再分析',7],['元の変更を再現',10],['取り消しの履歴も再現',11],['復旧完了',13]],
 ['段階','A値／頁LSN','B値／頁LSN','行ったこと'],'二度目の復旧の値と頁LSN');
const order={
 choices:['ログの履歴を再現し、適用済みの変更は飛ばす','残ったログから、確定した取引やまだ更新があり得る頁を調べる','補償ログを残しながら、確定していない変更を逆にたどる'],
 answer:[1,0,2],
 run(selected){
  const ok=selected.length===3&&selected.every((choice,i)=>choice===order.answer[i]);
  return {ok,lines:[ok?'分析、履歴を再現するREDO、未確定のUNDOの順です。':'どの頁が変更されていたかを調べ、ログの履歴を作り直してから取り消します。'],plot:snapshots};
 },
};
export const valleyRecoveryTwiceTrials={
 start:single([
  '直近で完了して残ったチェックポイントの情報を出発点として、取引の状態と書き出していない頁の候補を調べる',
  '一番新しい頁の値だけを使い、どの取引が確定したかは判断しない',
  '最後に書きかけたチェックポイントが見つかれば、記録がすべてそろったかは調べなくても復旧できる',
 ],0,[
  'チェックポイントの記録と続くログから状態を調べます。頁の保存だけでは、どの取引を取り消すかは分かりません。',
  '頁の値が新しくても、未確定の変更が残る場合があります。取引ごとのログを調べます。',
  '書きかけで途切れた場合は、使える記録を見つけ、途中の更新を追う必要があります。',
 ],snapshots),
 order,
 redo:single([
  '甲が確定しても、Aの変更はログにあるので、頁LSNがすでに10でも同じLSN10を必ず再適用する',
  'AのLSN10はすでに頁にあるので飛ばす。BのLSN20・30は履歴として再現し、その後で未確定の乙の変更を取り消す',
  '乙が未確定なら、履歴の再現にも取り消しにも乙の記録を一切使わない',
 ],1,[
  '頁LSNを調べると、その頁の変更がどこまで入っているかを見分けられます。',
  'ARIESのREDOでは未確定の変更も含めて履歴を再現します。適用済みのログは飛ばし、その後に未確定の変更を取り消します。',
  '履歴を再現してから元に戻すことで、どの変更を取り消すかが一貫します。',
 ],snapshots),
 repeat:single([
  '取り消しの途中で止まった場合、補償ログを消して確定済みの甲を最初から取り消す',
  '補償ログはログにあるだけで頁に保存していなくても、復旧時に再適用する必要はない',
  '残ったCLR50で最初の取り消しを再現し、次に戻すLSN20をたどる。最後は甲のA12を保ち、乙はB20に戻す',
 ],2,[
  '補償ログはどこまで戻したかを記録します。確定した甲の値は守ります。',
  '補償ログに対応する頁が失われた場合は、REDOでその変更を再現できます。',
  '補償ログを再適用し、補償ログ自体はUNDOしません。次に戻す場所を使い、復旧の続きを行います。',
 ],repeats),
};
