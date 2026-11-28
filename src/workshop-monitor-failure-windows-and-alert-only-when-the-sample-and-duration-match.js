function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const measureAndAlertOnFailureWindows={
 observe:step(["100回以上で失敗率が1％を越す窓が続けて二つのとき、窓3で知らせる","少数の窓1が高いので、分母に関係なく窓1で規則上の警報を出す","失敗の回数はどの窓も近いので、すべて同じ割合だと扱う"],0,["監視は、何を測り何件あれば判断に使い、どれだけ続いたら知らせるかを決めます。試行数と失敗を分けて記録します。","割合の大きさと判断に必要な記録数は別です。","回数を全体で割ると割合が出ます。"],{caption:"架空の測定窓と警報の方針",columns:["窓","失敗／試行","判断に使う値"],rows:[["1","3／40","7.5％だが試行100未満"],["2","2／100","2％で閾値超過の１窓"],["3","3／100","3％で閾値超過の２窓目"]]}),
 review:step(["通知で原因を決めつけず、実行とログを照合し、回復した条件と未観測を記録する","記録が欠ければ、失敗がなかったものとして警報を解除する","通知を出せば、利用者の影響や代わりの案内は確認しない"],0,["警報は決めた量の変化を知らせます。どの処理のどんな影響かを調べ、直した後にも測ります。","データが欠けたことは成功とは異なります。","通知と対応、回復と利用者への結果をつなげます。"],{caption:"警報が出た後に確認すること",columns:["観点","内容"],rows:[["監視の対象","通信、入力、処理、不明な結果のどれかを確認"],["通知と担当","何の時刻・指標・期間かを知らせ、誰が調べるか決める"],["回復","異常が終わったか、記録が欠けて判定できないかを分ける"]]}),
};
import {drawNoticeLogicTable} from './garden-notice-logic.js';

export function drawConsecutiveFailureMonitor(container,plot){
 drawNoticeLogicTable(container,plot);
 const figure=document.createElement('figure');
 figure.className='garden-output-example';
 const caption=document.createElement('figcaption');
 caption.textContent='同じ長さの集計を順に見ます。試行100件以上で失敗率が1％を超える窓が二つ続くと警報になります。';
 const next=document.createElement('button');
 next.type='button';
 next.textContent='次の窓を読む';
 const status=document.createElement('p');
 status.setAttribute('role','status');
 const windows=[[3,40],[2,100],[3,100],[0,120]];
 let position=0;
 let consecutive=0;
 next.addEventListener('click',()=>{
  if(position===windows.length){position=0;consecutive=0;}
  const [failures,attempts]=windows[position++];
  const rate=failures/attempts;
  const sufficient=attempts>=100;
  consecutive=sufficient&&rate>0.01?consecutive+1:0;
  const result=consecutive>=2?'警報を出す':sufficient?'警報の条件未達':'試行数が足りない';
  status.textContent='窓'+position+'。'+failures+'／'+attempts+'、失敗率 '+(100*rate).toFixed(1)+'％。'+result+'。';
 });
 figure.append(caption,next,status);
 container.append(figure);
}
