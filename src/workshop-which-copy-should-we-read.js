import {coherentLineTrace} from './forge-smp-scheduling.js';
import {createReplica,replicaStep} from './replica-lag.js';

const shared={
 caption:'二つのコアが同じ場所を読むCPUの一貫性の模型',
 columns:['操作','Aのキャッシュ','Bのキャッシュ','読んだ値'],
 rows:coherentLineTrace([['write','A',6],['read','B'],['write','A',7],['read','B']])
  .map(({kind,core,caches,read})=>[
   core+(kind==='write'?'が書く':'が読む'),
   ...['A','B'].map(key=>caches[key].value===null?'無効':caches[key].state+'・'+caches[key].value),
   read===null?'—':String(read),
  ]),
};
const file={
 caption:'同じWindows上で、同じファイルを二つのハンドルで開いた実験',
 columns:['操作した順','読み手に見えた数','次に確かめること'],
 rows:[
  ['先に一文字読む','6','同じファイルかを確認する'],
  ['別のハンドルで7を書き、その後、同じ位置を読み直す','7','以前に読み取ったコピーまでは書き換わらない'],
 ],
};
const database={
 caption:'SQLiteのWALで、読む処理と更新する処理を別々に実行した実験',
 columns:['読む側の時点','見える値','読む範囲'],
 rows:[
  ['読取りを始めた直後','6','開始時の確定した値'],
  ['別の接続が7を書いて確定した後','6','続けている読取りの同じ版'],
  ['読み直すため、前の読取りを終えた後','7','新しく始める読取りの版'],
 ],
};
const messages=[
 ['write','本館が更新'],
 ['deliver','途切れた伝令で送る'],
 ['heal','伝令が復旧'],
 ['deliver','改めて更新を届ける'],
];
const replicas={
 caption:'更新を運ぶ時期が別の複製の模型',
 columns:['操作','本館の記録','分館の記録'],
 rows:messages.reduce(({state,rows},[action,label])=>{
  const next=replicaStep(state,action);
  return {state:next,rows:[...rows,[label,String(next.primary),String(next.replica)]]};
 },{state:createReplica(),rows:[]}).rows,
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopWhichCopyShouldWeReadTrials={
 shared:step([
  'Aが7を書いたらBの以前の写しを無効にし、Bが次に読むとき新しい7を受け取ります。',
  'Bは一度6を写したら、何が更新されてもずっとその6を使います。',
  'Bが新しい7を読むには、AとBが同じスレッドで動くようにします。',
 ],0,[
  '共有する場所について、以前の6を次に使わない仕組みを確認しました。',
  'Bの以前の写しを無効にし、次の読取りで新しい値を受け取れます。',
  '異なるコアの写しをそろえるために、互いの状態を管理します。',
 ],shared),
 file:step([
  '前に読み取って手元の変数に保存した値も、誰かがファイルに書くと自動で7になります。',
  '同じ場所をOSに読み直しても、ファイルを開いた時の6しか返りません。',
  'OSを通して同じ位置を読み直すと7です。すでに手元へ読み取った6は更新されません。',
 ],2,[
  'ファイルを読み直したときの値と、手元に残した値を分けます。',
  '同じファイルの該当箇所を読み直した後の値を、実験の表で確かめます。',
  'OSから読み直すことと、アプリが保持する古い値を区別できました。',
 ],file),
 database:step([
  '続けている読取りに新しい値と古い値のどちらが出るかは、毎回無関係に変わります。',
  '同じ読取り中は見えている版を保ち、新しい読取りを始めると更新後の値が見えます。',
  '書く側が確定すると、実行中の読む処理も必ずすぐ7へ切り替わります。',
 ],1,[
  'この設定では、一つの読取りが始まった版を保ちます。',
  '同じ版を読み続ける約束と、次の読取りで新しい値になることを分けました。',
  '続けている読取りを終えて次を始めた時点で値が変わります。',
 ],database),
 replicas:step([
  '本館に書くだけで、伝令が途切れていても分館の値はすぐ変わります。',
  '伝令が一度途切れたら、分館はどの方法でも新しい値を持てません。',
  '分館は更新が届くまで以前の値です。伝令が戻り、更新を届けると新しい値になります。',
 ],2,[
  '本館での書込みと、離れた記録に届く時刻を分けて見ます。',
  '伝令の復旧後に更新を届けると、本館の値にそろいます。',
  '誰の写しか、どの約束で新しい値が見えるかを使い分けられました。',
 ],replicas),
};
