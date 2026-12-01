function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const modernIdeFacilitiesForReservationWork={
 observe:step(["呼び出された場所で３、５、falseを読み、この記録では拒否の枝へ進んだと確認する","ソースの説明に『予約できる』と書いてあれば、実行で使った数を見なくてよい","変数を検索できれば、どの順で何が実行されたかはいつも分かる"],0,["ブレークポイントは実行を止め、現在の変数、呼び出し、次に進む場所を調べます。検索や型・参照の一覧と使い分けます。","コメントはそのとき入った値の証拠ではありません。","静的な参照と、止まった時点の実行値を区別します。"],{caption:"道具を途中で止めた例",columns:["見た値","予想する意味","値"],rows:[["available","いまの在庫","3"],["requested","旅人が希望した数","5"],["enough","希望が在庫以内か","false"]]}),
 review:step(["検索で変更範囲を見つけ、提案を読んで直し、同じ入力・関連の試験と共有結果を確かめる","提案された修正が書けた時点で、関連する場所も自動で正しくなったとする","調べた変数が正しかったので、名前を変えたあとの参照、試験と記録を省く"],0,["IDEの調査、検索、名前の変更、提案は工程の一部です。変更の影響、試験、版の識別と他の人が確認できる記録は残します。","支援の出力に誤りがないかをレビューします。","実行前後と、影響を受ける場所で確認します。"],{caption:"チームの道具の中で使う機能",columns:["機能","使う目的と確認"],rows:[["検索と索引","仕事を頼んだ場所・関連する試験を探す"],["同じ動きを保ったまま手順を整える","名前や構造を直し、意味が変わっていないか確認"],["コード支援と試験","提案を読み、要件・権限とテストに照らし、変更を承認"]]}),
};
import {drawNoticeLogicTable} from './garden-notice-logic.js';

const inspectedValues={"available":3,"requested":5,"enough":false};

export function drawDebuggerReservationSnapshot(container,plot){
 drawNoticeLogicTable(container,plot);
 const figure=document.createElement('figure');
 figure.className='garden-output-example';
 const title=document.createElement('figcaption');
 title.textContent='実際の停止時の値と再開後の記録を、この模型で順に確認します。';
 const controls=document.createElement('div');
 controls.className='actions';
 const output=document.createElement('p');
 output.setAttribute('role','status');
 output.textContent='実行前。停止時の変数はまだ表示していません。';
 let paused=false;
 for(const label of ['停止した値を見る','再開後を見る']){
  const button=document.createElement('button');
  button.type='button';
  button.textContent=label;
  button.addEventListener('click',()=>{
   if(label==='停止した値を見る'){
    paused=true;
    output.textContent='停止時。在庫 '+inspectedValues.available+'、希望 '+inspectedValues.requested+'、在庫以内か '+(inspectedValues.enough?'はい':'いいえ')+'。';
   }else{
    output.textContent=paused?'再開後。結果：拒否。':'先に停止時の値を確認します。';
   }
  });
  controls.append(button);
 }
 figure.append(title,controls,output);
 container.append(figure);
}
