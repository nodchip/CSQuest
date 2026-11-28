function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const ideSymbolRenameAndStaticDiagnostics={
 observe:step(["定義との結びつきを使うエディターの名前変更で候補を選び、差分と契約を確認する","すべての同じ文字を置き換え、意味の違う関数と説明も必ず変える","エディターの候補が出れば、呼び出す側と既存の契約は関係ない"],0,["IDEは参照を解析して一つの定義への参照を変更できます。同じ文字でも別の定義や文字列を区別します。","文字の一致とプログラム中で同じ対象を指すことは異なります。","公開する名前なら使う側と互換性の根拠も要ります。"],{caption:"名前を変更する時に見る場所",columns:["場所","調べること"],rows:[["変えたい関数","定義と、実際にその定義を呼ぶ場所"],["別の内側の関数","同じ綴りでも別の定義なら変更しない"],["文書の言葉","自動で変えず、使い方や公開契約として確認"]]}),
 review:step(["名前が似た定義は同じものにまとめ、目的と入力の違いは見ない","定義、参照、型の診断を手がかりにし、差分と実行で意味を保ったか調べる","型の診断が消えれば、料金や表示の結果を試さなくてよい"],1,["関係があるという根拠を役割と参照で確かめます。","静的な手掛かりを使って改善箇所を見つけ、実行の動作と役割の境目を検査します。","実行される条件と結果は別に比べます。"],{caption:"静的な解析と変更後の試験",columns:["検査","例"],rows:[["型の検査","数が必要な操作に文字を渡すと指摘される"],["参照の候補","定義と関係する使用を確認"],["実行で調べる","内容が同じ結果を返すことと、関連する古い操作を試す"]]}),
};
import {drawNoticeLogicTable} from './garden-notice-logic.js';

export function drawRenameAndDiagnosticProof(container,plot){
 drawNoticeLogicTable(container,plot);
 const figure=document.createElement('figure');
 figure.className='garden-output-example';
 const title=document.createElement('figcaption');
 title.textContent="TypeScriptで調べた変更候補と型診断を比較します。";
 const actions=document.createElement('div');
 actions.className='actions';
 const status=document.createElement('p');
 status.setAttribute('role','status');
 for(const [name,result] of [["意味で結びつく参照を表示","名前を変える候補は1・2・5行です。同名の文字列と別の定義は残します。"],["型の診断を表示","診断2345。数値を受け取る関数に、５行目で文字列を渡しています。"]]){
  const button=document.createElement('button');
  button.type='button';
  button.textContent=name;
  button.addEventListener('click',()=>{status.textContent=result;});
  actions.append(button);
 }
 figure.append(title,actions,status);
 container.append(figure);
}
