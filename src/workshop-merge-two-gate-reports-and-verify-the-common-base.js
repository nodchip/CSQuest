function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const threeWayMergeForGateReports={
 observe:step(["同じ行の変更が衝突した。共通版と両方の差分を見て、現在の状態と再開の予定を確認する","片方の編集時刻が新しいので、その情報だけが妥当だと確定する","二つとも元の版を変えたので、どのような行の変更でも自動で正しく統合できる"],0,["版管理は共通の祖先と両方の変更を保持します。同じ箇所の矛盾は、人が意図と現場を確かめて統合します。","編集時刻からは現地の状態を判断できません。","重なる変更は自動で解決されない場合があります。"],{caption:"Gitで取り出した route.txt の三つの版",columns:["版","記録の要点"],rows:[["共通の元の版","西門は開いている"],["予定を記した版","日没に開ける予定"],["現場を見た版","点検の後も閉鎖中"]]}),
 review:step(["どちらかの版を削除し、現地の確認と元の変更を追えないようにする","衝突の表示が消えたことだけで、閉鎖の情報が正しいとみなす","確認した案内を記録し直し、未解決の箇所と確定版を調べ、二人に伝える"],2,["元の根拠と差分は協働で確認する材料です。","記録の状態がきれいでも、内容に誤りが残る場合があります。","統合後の記録と、現地で確認した用件の両方を調べます。版管理上の合格と内容の正しさを別々に確かめます。"],{caption:"統合するために確認したこと",columns:["記録","結果"],rows:[["現地の状態","西門閉鎖。再び開く時刻は点検待ち"],["統合された版","二つを親に持ち、確かめた現在の案内がある"],["確認した範囲","未解決のファイルなし。記録の内容と状態を検査"]]}),
};
import {drawNoticeLogicTable} from './garden-notice-logic.js';

const verifiedRecords=[["共通の元の版","west: open"],["日程を記した版","west: scheduled to open at dusk"],["現場を見た版","west: closed after inspection"],["確かめて統合した版","west: closed; reopening time pending inspection"]];

export function drawThreeWayMergeRecords(container,plot){
 drawNoticeLogicTable(container,plot);
 const figure=document.createElement('figure');
 figure.className='garden-output-example';
 const title=document.createElement('figcaption');
 title.textContent='同じファイルを、共通の元の版・二つの変更・統合結果で読み比べます。';
 const controls=document.createElement('div');
 controls.className='actions';
 const output=document.createElement('p');
 output.setAttribute('role','status');
 for(const [label,record] of verifiedRecords){
  const button=document.createElement('button');
  button.type='button';
  button.textContent=label;
  button.addEventListener('click',()=>{
   const value=document.createElement('code');
   value.lang='en';
   value.textContent=record;
   output.replaceChildren(label+'。',value);
  });
  controls.append(button);
 }
 figure.append(title,controls,output);
 container.append(figure);
}
