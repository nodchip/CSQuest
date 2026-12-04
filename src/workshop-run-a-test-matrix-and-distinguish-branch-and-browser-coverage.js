function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const runMatrixAndInterpretCodeAndEnvironmentCoverage={
 observe:step(["一つの試験でも行は100％だった。拒否と入力検証を加えて分岐の実行範囲が増えた","行が100％であれば、全ての分岐とデータを検査したことが分かる","分岐が100％なら、利用者が目的を果たせることを確認した"],0,["行、分岐、条件、入力値は違う範囲を数えます。報告に何が測られたかを確認します。","一行に真偽の違う動作が含まれることがあります。","コードの実行範囲と妥当性確認は別です。"],{caption:"Node.jsが実際に表示した試験の範囲",columns:["入力の組","行","分岐"],rows:[["空きがある1件だけ","100％","50％"],["満員、0、整数でない値を加える","100％","100％"],["どちらも","この短い関数だけ","すべての入力や組合せを示さない"]]}),
 review:step(["二つの幅で画面を開いたことだけで、新規と再開の状態も検査したとする","値を入れて操作し、表示や結果を調べる。画面の幅、使った閲覧の道具、試した操作を記録し、まだ試していない組み合わせも残す","同じ閲覧の道具の二つの幅なので、他すべての閲覧の道具も試したとみなす"],1,["表示と操作、保存からの結果を検査します。","実行環境の範囲はコードとは別です。どの組を動かし、何を期待して成功としたかを残します。","幅違いと閲覧の道具やOSの違いは別の条件です。"],{caption:"別の実行環境を試す",columns:["環境と操作","結果の扱い"],rows:[["Edgeの狭い表示","新規と再開を確かめる"],["Edgeの広い表示","同じ用件と読み戻しを確かめる"],["別の閲覧の道具、OS、支援技術","ここでは動かしていない"]]}),
};
import {drawNoticeLogicTable} from './garden-notice-logic.js';

export function drawBranchCoverageEvidence(container,plot){
 drawNoticeLogicTable(container,plot);
 const figure=document.createElement('figure');
 figure.className='garden-output-example';
 const title=document.createElement('figcaption');
 title.textContent='実行する試験の組を選び、Node.jsのカバレッジ出力を読みます。';
 const actions=document.createElement('div');
 actions.className='actions';
 const status=document.createElement('p');
 status.setAttribute('role','status');
 const rows=[["100.00","50.00","100.00"],["100.00","100.00","100.00"]];
 for(const [i,caption] of ['通常の一件だけ','拒否の条件も追加'].entries()){
  const button=document.createElement('button');
  button.type='button';
  button.textContent=caption;
  button.addEventListener('click',()=>{
   const [lines,branches,functions]=rows[i];
   status.textContent='行 '+lines+'％、分岐 '+branches+'％、関数 '+functions+'％。';
  });
  actions.append(button);
 }
 figure.append(title,actions,status);
 container.append(figure);
}
