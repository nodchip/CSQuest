function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const testDrivenManifestTotal={
 observe:step(["空なら0とする試験を先に用意し、失敗の理由が想定どおりか見てから小さく修正する","先に予想でプログラムを作り、できた出力に合わせて期待する値を変える","通常の荷物の試験だけを残し、空の条件を外す"],0,["テスト駆動では、欲しい動作を表す試験を先に決めます。理由を見て失敗を確認し、必要な修正を行います。","試験が実装の結果の写しになると、仕様の誤りを見付けにくくなります。","境界を明示すると、初期状態の誤りを調べられます。"],{caption:"試験を先に決めるとき",columns:["荷物","期待すること","試す理由"],rows:[["空の荷物表","合計は0","足す前に必要な初期値を確かめる"],["重さ3と4","合計は7","すでに使える通常の動作を保つ"],["変更前","空の荷物表で試験が失敗","実際にこの条件を区別できるか確かめる"]]}),
 review:step(["二つの試験が通ったので、他の入力と品質も正しいと結論にする","必要な変更で二つを通し、処理の意味を変えずに整理した後も同じ試験を通す","最初に失敗したので試験を消し、動作を見ずに修正を終える"],1,["決めた例と、すべての動作を確認したことは異なります。","失敗する試験、必要な修正、再試験した整理の順に確認します。代表と境界を選んで堅牢性を確かめ、検査の範囲を伝えます。","失敗はどの動作がまだ実現できていないかを示します。"],{caption:"同じ試験を実際に走らせた記録",columns:["段階","合格","失敗"],rows:[["最初の実装","1","1"],["初期値を0にする","2","0"],["計算の書き方だけ整理","2","0"]]}),
};
import {drawNoticeLogicTable} from './garden-notice-logic.js';

const checks=[{"exit":1,"pass":1,"fail":1},{"exit":0,"pass":2,"fail":0},{"exit":0,"pass":2,"fail":0}];
export function drawTestDrivenManifestOutcomes(container,plot){
 drawNoticeLogicTable(container,plot);
 const figure=document.createElement('figure');
 figure.className='garden-output-example';
 const caption=document.createElement('figcaption');
 caption.textContent='二つの試験を、実装の三段階で動かした記録です。';
 const actions=document.createElement('div');
 actions.className='actions';
 const status=document.createElement('p');
 status.setAttribute('role','status');
 for(const [i,name] of ['修正前','修正後','整理後'].entries()){
  const button=document.createElement('button');
  button.type='button';
  button.textContent=name+'の試験結果を見る';
  button.addEventListener('click',()=>{
   const {pass,fail}=checks[i];
   status.textContent=name+'。'+pass+'件合格、'+fail+'件失敗。'+(fail?'空の荷物表を扱えませんでした。':'両方の期待した合計を返しました。');
  });
  actions.append(button);
 }
 figure.append(caption,actions,status);
 container.append(figure);
}
