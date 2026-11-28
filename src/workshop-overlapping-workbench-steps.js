import {createInstructionTrial,tickInstruction} from './instruction-pipeline.js';

const panels=['青','緑','赤','白'];
const tileAt=index=>panels[index]??'—';
const timeline={
 caption:'三つの工程に、別の板を重ねて流す',
 columns:['時刻','取り出す','検査する','仕上げる'],
 rows:Array.from({length:panels.length+2},(_,index)=>[
  String(index+1),tileAt(index),tileAt(index-1),tileAt(index-2),
 ]),
};
const performance={
 caption:'各工程が1拍、ほかの板との依存がないとき',
 columns:['板の枚数','一枚ずつ終えてから次へ','工程を重ねる','最初の一枚が終わるまで'],
 rows:[1,2,4,8].map(count=>[String(count),String(3*count)+'拍',String(count+2)+'拍','3拍']),
};
const modes=[['unsafe','対策なし'],['stall','待つ'],['forward','新しい値を転送']];
function complete(mode){
 let state=createInstructionTrial(mode);
 while(!state.done)state=tickInstruction(state);
 return state;
}
const hazards={
 caption:'赤へ2を書いてから、赤に1を足して青を書く',
 columns:['方式','終了時の青','全部の命令が終わるまで','何が起きたか'],
 rows:modes.map(([mode,label])=>{
  const state=complete(mode);
  return [label,String(state.blue),String(state.cycle)+'拍',state.forwarded?'計算した値2をすぐ渡す':state.stalls?'正しい値がそろうまで待つ':'古い値0を使う'];
 }),
};
const slow={
 caption:'中央の検査を一人で担当し、検査だけ2拍かかるとき',
 columns:['工程','一枚に必要な時間','十分な枚数を流した後の上限'],
 rows:[['取り出す','1拍','1拍に1枚'],['検査する','2拍','2拍に1枚'],['仕上げる','1拍','1拍に1枚']],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopOverlappingWorkbenchStepsTrials={
 timeline:step([
  'いつも同じ一枚が、同時に三つの工程に入ります。',
  '一枚目の仕上げ、二枚目の検査、三枚目の取り出しを同じ拍に進めます。',
  'すべての板の取り出しを済ませるまで、検査には進めません。',
 ],1,[
  '一枚目が次の工程へ進むと、空いた工程に別の板を入れられます。',
  '異なる板の工程を同じ拍に進められました。',
  '一枚目は後の板の取り出しより先に検査へ進めます。',
 ],timeline),
 performance:step([
  '4枚を6拍で終えます。最初の一枚にかかる時間は3拍のままです。',
  '最初の一枚が1拍で終わり、4枚とも4拍で終わります。',
  '工程を重ねても4枚を終えるには12拍かかります。',
 ],0,[
  '一枚に3拍かかっても、入口から続けて入れると全体では早く終わります。',
  '一枚目にも、取り出す、検査、仕上げの三工程が必要です。',
  '後の板を先の板の検査中に取り出すぶん、全体でかかる時間は短くなります。',
 ],performance),
 hazards:step([
  '早く終わる方式を優先し、青が1でも正しい完了とします。',
  '新しい値を次の命令へ渡す方法でも、青はずっと1のままです。',
  '古い値を使わないよう待つか、新しい2を渡します。どちらも青は3になります。',
 ],2,[
  '青は赤に入れた新しい2に1を足した値です。',
  '用意できた2を次の命令へ渡すと、青は3になります。',
  '時間だけでなく、依存する命令が正しい値を受け取るかも確かめました。',
 ],hazards),
 slow:step([
  '前後が1拍なら、検査も1拍に1枚の割合で終わります。',
  '検査が2拍に1枚なので、流れ全体も定常時は2拍に1枚を超えられません。',
  '各工程が別でも、板が1枚仕上がるごとに必ず4拍休みます。',
 ],1,[
  '前後の工程だけを速くしても、一人の検査係が終える間隔は変わりません。',
  '最もゆっくり板を出す工程が全体の上限を決めると分かりました。',
  '最初の一枚を仕上げる時間と、次が仕上がる間隔を分けて見ます。',
 ],slow),
};
