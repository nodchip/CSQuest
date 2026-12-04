import {fsJournalDisk,fsJournalRecover,fsJournalModes} from './fs-journal.js';

const stateNames={old:'更新前の状態',partial:'空き表と番号が食い違う',new:'更新後の状態'};
const plain={
 caption:'更新記録なしで、棚の管理情報を別々に変える',
 columns:['止まった直前','空き表では使っている','巻物から棚をたどれる','起動後に見えること'],
 rows:['変更前',...fsJournalModes.plain.steps].map((name,index)=>{
  const disk=fsJournalDisk('plain',index);
  return [name,disk.used?'はい':'いいえ',disk.linked?'はい':'いいえ',stateNames[fsJournalRecover('plain',index).outcome]];
 }),
};
const choices=[
 '台帳の空き表と巻物の棚を更新する',
 'これから変える管理情報を先に記録する',
 '更新を最後まで使うと決めた印を保存する',
 '管理情報がそろってから、更新記録を片づける',
];
const order=[1,2,0,3];
const journal={
 caption:'確定の印と、途中で止まった時に使う記録',
 columns:['止まった直前','再起動で記録を適用するか','起動後の状態'],
 rows:['変更前',...fsJournalModes.journal.steps].map((name,index)=>{
  const result=fsJournalRecover('journal',index);
  return [name,result.replayed?'適用する':'適用しない',stateNames[result.outcome]];
 }),
};
const actual={
 caption:'ローカルSQLiteのロールバック記録。子プロセスだけを途中で終了した',
 columns:['終了した時点','直前の記録ファイル','開き直した残り / 予約','整合性の検査'],
 rows:[
  ['二つを書いたがまだ確定していない','あり','4 / 0','OK'],
  ['二つを書いて確定したあと','なし','1 / 3','OK'],
 ],
};
const storage={
 caption:'守りたいものと、止まった後に必要な仕組みを選ぶ',
 columns:['状況','今回使った仕組み','別に必要になること'],
 rows:[
  ['棚の管理を途中で止める','確定済みの管理情報を再適用','どの内容まで記録するかの設定を確かめる'],
  ['台帳の二つの値は常に組で更新したい','データベースが同じ処理単位を確定・復旧','プログラムでも二つを同じ処理に入れる'],
  ['保存装置そのものや台帳の過去版を失う','更新記録だけでは失ったものを持てない','別装置の控えや複製から戻す手順'],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopRecordBeforeMovingTheShelfTrials={
 plain:step([
  '空き表を更新してから止まっても、巻物の番号には必ず正しい棚が残ります。',
  '先に空き表だけ変えて止まると、使っている扱いでも巻物からはたどれない棚ができます。',
  '管理情報を何か一つでも変えたら、残りも自動で変わります。',
 ],1,[
  '管理の二つの部分を編集し、片方だけ終わった時点を確認します。',
  '更新を二回に分けると、途中で食い違う状態があり得ると分かりました。',
  '何を書いたかと、更新の順番は別なので、途中で止まる場合を調べます。',
 ],plain),
 journal:{
  choices,
  answer:order,
  run(selected){
   const ok=selected.length===order.length&&order.every((option,index)=>selected[index]===option);
   return {ok,lines:[ok?'先に記録し、確定してから実物に反映する順で、途中でも起動後の状態をそろえられました。':'実物を変える前に更新を記録し、全部を使うと決めた印を確かめます。'],plot:journal};
  },
 },
 actual:step([
  '確定前に止まれば残り4・予約0が、確定後に止まれば残り1・予約3が開き直したときに出ました。',
  '確定していない変更も、二つのうち一つだけは必ず残りました。',
  'SQLiteの実験でも、巻物の棚の管理情報を同じやり方で更新しています。',
 ],0,[
  '前に戻す場合と、確定した二つの変更を保つ場合を実際の記録で確認しました。',
  '確定前の処理は、開き直したときに二値とも変更前でした。',
  'ファイルの管理を戻す模型とは別に、実験では台帳の二値が一組になるかを見ました。',
 ],actual),
 storage:step([
  '更新記録がある限り、装置を全部壊してもどの版の台帳も復元します。',
  '台帳の二つを別の処理として確定しても、必ずどちらもそろって残ります。',
  '記録に含めるものと、確定する単位を決めます。以前の版や装置の喪失には別の控えも必要です。',
 ],2,[
  '記録も読めなくなった場合は、別の場所などに保った控えが必要です。',
  '一組で守りたい変更は、同じ処理の中に入れます。',
  '更新をそろえるための記録と、過去の記録を保つ控えの役割を分けました。',
 ],storage),
};
