function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const reviewInventoryBoundaryInAChange={
 observe:step(["予約が在庫より多い条件を確認し、断って在庫を更新しないよう変更を求める","少ない予約が通るので、５枚のときの結果は別の好みとして扱う","在庫と同じ３枚は必ず断るべきなので、許容する要件を変える"],0,["レビューでは変更の目的、実際に起きる結果、変更してほしい条件を具体的に伝えます。境界では同じ数と超えた数を区別します。","通常の処理が通っても、許されない操作が通ることがあります。","仕様上許可している境界の動作は保持します。"],{caption:"在庫が３枚あるときの試験",columns:["予約数","必要な結果","変更前に出た結果"],rows:[["1枚","承認、残り2","承認、残り2"],["3枚","承認、残り0","承認、残り0"],["5枚","断り、残り3","承認、残り−2"]]}),
 review:step(["再試験で両方の承認経路と断る経路を確認し、指摘を解決した根拠を残す","問題だった５枚だけを見て、もとの動作が壊れたかは判断しない","担当者の実力を評価するコメントだけ残し、変更の意図は確認しない"],0,["通常、境界、拒否の経路を再試験します。指摘は人ではなく問題の場所、根拠と修正後の結果に向けます。","修正が以前の動作に影響する場合もあります。","変更の目的に沿って、確認できる指摘を残します。"],{caption:"修正後に見る結果",columns:["確認","実行した結果"],rows:[["１枚と３枚","承認して、残り２枚と０枚"],["５枚","断り、残り３枚"],["レビューの返信","問題の条件と直した意図を確認し、結果を共有"]]}),
};
import {drawNoticeLogicTable} from './garden-notice-logic.js';

export function reservationTrial(stock,count,withCheck){
 const accepted=!withCheck||count<=stock;
 return {accepted,left:accepted?stock-count:stock};
}

export function drawReservationCodeReview(container,plot){
 drawNoticeLogicTable(container,plot);
 const figure=document.createElement('figure');
 figure.className='garden-output-example';
 const title=document.createElement('figcaption');
 title.textContent='木札3枚から引き当てる動作を、修正の前後で試します。';
 const controls=document.createElement('div');
 controls.className='actions';
 const label=document.createElement('label');
 label.textContent='予約する木札の枚数 ';
 const select=document.createElement('select');
 for(const n of [1,3,5]){
  const option=document.createElement('option');
  option.value=String(n);
  option.textContent=n+'枚';
  select.append(option);
 }
 label.append(select);
 controls.append(label);
 const status=document.createElement('p');
 status.setAttribute('role','status');
 for(const [label,withCheck] of [['修正前を試す',false],['修正後を試す',true]]){
  const button=document.createElement('button');
  button.type='button';
  button.textContent=label;
  button.addEventListener('click',()=>{
   const {accepted,left}=reservationTrial(3,Number(select.value),withCheck);
   status.textContent=label.slice(0,3)+'。'+(accepted?'承認':'拒否')+'。残り '+left+' 枚。';
  });
  controls.append(button);
 }
 figure.append(title,controls,status);
 container.append(figure);
}
