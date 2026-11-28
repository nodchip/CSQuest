import {instructionExecute,instructionFullRun,instructionCards} from './instruction-cards.js';

const order=['load','jump','add','store','halt'];
const names={load:'読む',jump:'分岐',add:'足す',store:'書く',halt:'停止'};
const opcodeNames=new Map(Object.entries(instructionCards).map(([key,entry])=>[entry.code,names[key]]));
const machine={
 caption:'入力が0か3のとき、同じ命令列が使う状態と遷移',
 columns:['記憶の初期値','実行した命令','停止した時の記憶'],
 rows:[0,3].map(value=>{
  const end=instructionFullRun(order,value);
  const instructions=Array.from({length:end.steps},(_,index)=>{
   const {last}=instructionExecute(order,value,index+1);
   return opcodeNames.get(last.opcode);
  });
  return [String(value),instructions.join(' → '),String(end.value)];
 }),
};
const alternate={
 caption:'同じ二つの入力に対し、式で出力を表すこともできる',
 columns:['入力','命令列を実行した結果','「0なら0、それ以外は2を足す」の結果'],
 rows:[0,3].map(value=>[String(value),String(instructionFullRun(order,value).value),String(value===0?0:value+2)]),
};
const tcp={
 caption:'一方が先に閉じるTCP接続の状態。送信側と受信側を別々に見る',
 columns:['輸送の経過','先に閉じる側','後から閉じる側'],
 rows:[
  ['接続を始める','SYN-SENT','LISTENからSYN-RECEIVEDへ'],
  ['接続が成立','ESTABLISHED','ESTABLISHED'],
  ['先に送信を閉じて確認を受ける','FIN-WAIT-2','CLOSE-WAIT'],
  ['相手も閉じ、最後の確認を送る','TIME-WAIT','最後の確認でCLOSED'],
  ['待機時間を過ぎる','CLOSED','CLOSED'],
 ],
};
const observed={
 caption:'同じPC内で接続し、OSの一覧で実際に見えた三時点',
 columns:['記録した時点','クライアント','サーバーの接続'],
 rows:[
  ['接続後','ESTABLISHED','ESTABLISHED'],
  ['クライアントの送信を閉じた後','FIN_WAIT_2','CLOSE_WAIT'],
  ['両方が閉じた後','TIME_WAIT','該当する接続なし'],
 ],
};
const sequenceChoices=['後から閉じる側のFINに確認を返す','接続を始める','先に送信を閉じ、相手から確認を受ける','双方が接続を確立する'];
const sequenceAnswer=[1,3,2,0];
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopMachinesKeepingTheirPlaceTrials={
 machine:step([
  'いまの命令の番地と途中の値を保ち、命令を読み、値に合わせて次の番地を決めます。',
  '入力が違っても、停止するまで毎回同じ番地を同じ順に読みます。',
  '分岐では現在の値を捨て、命令の番地をランダムに選びます。',
 ],0,[
  '番地と値も機械の状態に含まれ、命令によって状態が移ると分かりました。',
  '0のときは足す命令へ進まず、停止へ分岐します。',
  '分岐の命令は、計算途中の値が0かどうかを使います。',
 ],machine),
 alternate:step([
  '式で出力を書いたら、機械の停止時の結果と一致する必要はありません。',
  '0なら0、それ以外は2を足すと表せます。この式は結果を示し、命令列は途中の番地や値も示します。',
  '計算が同じなら、式にも必ず命令の番地を一つずつ書きます。',
 ],1,[
  '同じ処理の別の表し方なので、同じ入力で結果が合うことを調べます。',
  '入力と出力の式と、状態を一つずつ追う命令列を比べられました。',
  '目的に応じて、途中を追わず結果の規則を表すこともできます。',
 ],alternate),
 connection:{
  choices:sequenceChoices,
  answer:sequenceAnswer,
  run(selected){
   const ok=selected.length===sequenceAnswer.length&&sequenceAnswer.every((choice,index)=>choice===selected[index]);
   return {ok,lines:[ok?'四つの出来事を並べ、両端でどの状態に進むか追えました。':'最初に接続を開き、両端で確立してから片方ずつ送信を閉じます。'],plot:tcp};
  },
 },
 observed:step([
  '接続の両端は、いつ見ても同じ状態を取ります。',
  '片方が閉じたことを知らせたら、反対側も直ちに接続の一覧から消えます。',
  '片方が先に送信を閉じると、両端で異なる状態になります。そこから残りの閉じる順を追えます。',
 ],2,[
  '送信を閉じた後では、FIN_WAIT_2とCLOSE_WAITが別の側に見えます。',
  '相手がまだ自分の送信を閉じていない間は、CLOSE_WAITが残ります。',
  '接続の両端を別の状態機械として、同時刻の違いを確認しました。',
 ],observed),
};
