function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const compareModelCheckingWithConstraintSolving={
 observe:step(["初期状態と規則から到達する状態で性質を確かめ、実際の保存が同じかは別に試す","一枚の割当を求めると、二席の予約のすべての順が正しいと判断する","状態が３つなので、どの予約の実装でも３状態だけと考える"],0,["モデル検査は初期状態と遷移から到達する状態に対し、性質の確認や反例の探索を行います。","条件を満たす一例と、すべての到達状態への性質を区別します。","モデルに含めた情報と実行条件を記録します。"],{caption:"TLCで見た予約の状態",columns:["設定","結果"],rows:[["初め","残り２、予約０"],["可能な変化","空きありで予約、予約がある時に取消"],["検査結果","到達できる３状態で、合計２と両方の範囲を保った"]]}),
 review:step(["条件を満たす組があるか探し、追加条件で無い場合も判定する。順の問題と混ぜない","一つの割当が見つかったので、どの条件を追加しても必ず存在する","二つの割当から、予約の時間や取り消しの順も確かめたと考える"],0,["制約を解く道具は、条件に合うモデルを見つけるか、存在しないと判断できます。時間のある動作はその規則を別に指定します。","条件を変えると答えも変わり得ます。","対象の問いと、指定した規則を区別します。"],{caption:"Z3で解いた割当",columns:["設定","実際に見つかったもの"],rows:[["東と西から０か１、合計１","(東0, 西1) と (東1, 西0)"],["さらに東も西も１と定める","両条件を満たす割当なし"],["比較","決めた値の範囲の問題。時間の順番はこの問題では与えない"]]}),
};
import {drawNoticeLogicTable} from './garden-notice-logic.js';

export function drawTlcAndZ3Evidence(container,plot){
 drawNoticeLogicTable(container,plot);
 const figure=document.createElement('figure');
 figure.className='garden-output-example';
 const title=document.createElement('figcaption');
 title.textContent="二つの検査の問いと、実際に照合した結果を選びます。";
 const actions=document.createElement('div');
 actions.className='actions';
 const status=document.createElement('p');
 status.setAttribute('role','status');
 for(const [name,result] of [["TLCで到達した状態","三状態。（残り2, 予約0）、（残り1, 予約1）、（残り0, 予約2）。合計2、範囲内。"],["Z3で見つけた割当","二つの割当。東0と西1、東1と西0。"],["東と西の両方を1にする","解なし（unsat）。合計1という制約と同時に成り立ちません。"]]){
  const button=document.createElement('button');
  button.type='button';
  button.textContent=name;
  button.addEventListener('click',()=>{status.textContent=result;});
  actions.append(button);
 }
 figure.append(title,actions,status);
 container.append(figure);
}
