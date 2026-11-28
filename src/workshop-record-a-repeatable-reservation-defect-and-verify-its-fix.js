function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const trackAReproducibleReservationDefect={
 observe:step(["版、初期状態、操作、期待と結果、影響を残して、別の担当も同じ条件で確かめる","『動きません』だけを書き、どの版・記録かは調べない","同じ見た目の報告は条件を読まず、すべて同じ原因にまとめる"],0,["欠陥は再現に必要な条件と、使う人への影響で整理します。症状と原因、起きる頻度と重大さも区別します。","同じ状況で再試験できる情報を残します。","同じ症状でも原因は異なる場合があります。"],{caption:"欠陥の記録に入れるもの",columns:["欄","固定の例"],rows:[["対象","版A。以前の予約に時刻の欄がない"],["期待と実際","以前の予約を読めるはずだが、表示されない"],["確認と影響","新規は成功、旧記録で定期的に起こる。予約を確認できない"]]}),
 review:step(["新規条件で一度成功したため、元の旧記録を調べずに直ったと記録する","修正の記録と、別の確認の結果を区別し、優先度と再発時に読み返す条件を残す","修正したと報告すれば、再現に使った条件を試さず終了する"],1,["最初に報告された条件で確かめます。","追跡では報告、再現、変更、確認の状態を分けます。元の条件と周囲の動作を確認して、どの版で閉じたかを残します。","変更を入れたことと、期待どおり動くことは別です。"],{caption:"対応した後の記録",columns:["状態","証拠"],rows:[["報告・再現済み","旧記録で同じ現象を確認"],["修正した版B","旧記録の扱いを直した。まだ別担当の試験前"],["検証済み","旧保存と新規・満員の関連試験を通した"]]}),
};
import {drawNoticeLogicTable} from './garden-notice-logic.js';

export function drawReservationDefectTracker(container,plot){
 drawNoticeLogicTable(container,plot);
 const figure=document.createElement('figure');
 figure.className='garden-output-example';
 const title=document.createElement('figcaption');
 title.textContent='架空の不具合票で、以前の記録が読めない問題を追います。';
 const controls=document.createElement('div');
 controls.className='actions';
 const output=document.createElement('p');
 output.setAttribute('role','status');
 output.textContent='まだ報告を登録していません。';
 let step=0;
 const phases=[
  ['報告を登録','報告済み。版Aで時刻のない予約を開くと表示されない。'],
  ['旧記録で再現','再現済み。新規の予約は表示でき、時刻のない予約で失敗しました。'],
  ['修正した版を記録','修正済み。版Bの変更を記録しました。これから再試験します。'],
  ['再試験して確認','検証済み。版Bの旧記録・新規・満員の３条件を確認しました。']
 ];
 for(const [i,[label,message]] of phases.entries()){
  const button=document.createElement('button');
  button.type='button';
  button.textContent=label;
  button.addEventListener('click',()=>{
   if(i===step){++step;output.textContent=message;return;}
   output.textContent=i<step?'既に記録した手順です。次の手順を選びます。':'この手順の前に「'+phases[step][0]+'」を行います。';
  });
  controls.append(button);
 }
 figure.append(title,controls,output);
 container.append(figure);
}
