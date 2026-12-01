function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const pointerCardPressFlow={
 gesture:step(["甲だけ次の札になる。乙はページを送れるようにする","甲と乙の両方で次の札にし、縦の動きもいつも止める","指が触れた最初の時点で札をめくり、離す場所は使わない"],0,["甲は横の移動が32以上で、縦より長いです。縦を主とする操作や指での拡大は閲覧の道具に任せます。","乙は縦の移動が大きく、横の移動が閾値に届いていません。","指を置いたときには、動かす向きがまだ決まっていません。"],{caption:"横へ札をめくり、縦へはページを動かせるようにする",columns:["指を置いた後の記録","横の移動量","縦の移動量"],rows:[["甲、左へ動かして離す","−42 CSS画素","+10 CSS画素"],["乙、下へ動かして離す","−18 CSS画素","+55 CSS画素"],["この試作の札をめくる条件","横の絶対値が32以上","縦の絶対値より横が大きい"]]}),
 cancel:step(["取消しでは札を変えず、開始点を消す。前後のボタンを押して同じ札に切り替えられる","取消しでも必ず次の札にし、終了の座標は前の操作から再利用する","別の指が離れたら最初の指の操作も完了し、ボタンは使えなくする"],0,["触れた指や指し示す道具の番号で、一つの操作の始めと終わりを結びます。操作が取り消されたら最初に戻します。押しボタンでも同じ一覧を使います。","取消しでは最後まで入力を受け取っていません。札は保ちます。","別の指が終わっても、最初の操作が終わったとは限りません。"],{caption:"接触から離すまでに起きること",columns:["イベント","保持している記録","次にすること"],rows:[["pointerdown","指やマウスの識別子、開始の位置","まだ札は変えない"],["同じ指や道具を離した合図 pointerup","開始と終了の差","規則を満たすときだけ札を変える"],["pointercancel","縦スクロールを始めるなどで途切れた","触れた状態を片付ける"]]}),
};
import {drawNoticeLogicTable} from "./garden-notice-logic.js";

const routeCards=[
  ["海の道","波に沿う道。次は森の札を見られます。"],
  ["森の道","広葉樹に沿う道。次は工房の札を見られます。"],
  ["工房の道","石畳に沿う道。次の札はありません。"],
];

export function drawPointerCards(container,plot) {
  drawNoticeLogicTable(container,plot);
  const figure=document.createElement("figure");
  const caption=document.createElement("figcaption");
  caption.textContent="地図の札を左右に動かして切り替えます。前後のボタンでも同じ札を選べます。";
  const card=document.createElement("p");
  card.className="garden-output-example";
  card.style.touchAction="pan-y pinch-zoom";
  card.style.userSelect="none";
  const actions=document.createElement("div");
  actions.className="actions";
  const status=document.createElement("p");
  status.setAttribute("role","status");
  let activePointer=null,index=0;
  function change(delta) {
    const candidate=Math.max(0,Math.min(routeCards.length-1,index+delta));
    if(delta!==0&&candidate===index)return;
    index=candidate;
    const [name,description]=routeCards[index];
    card.textContent=name+"。"+description;
    status.textContent=name+"を表示中（"+(index+1)+" / "+routeCards.length+"）。";
    previous.setAttribute("aria-disabled",String(index===0));
    next.setAttribute("aria-disabled",String(index===routeCards.length-1));
  }
  const previous=document.createElement("button");
  previous.type="button";
  previous.textContent="前の札を表示";
  previous.addEventListener("click",()=>change(-1));
  const next=document.createElement("button");
  next.type="button";
  next.textContent="次の札を表示";
  next.addEventListener("click",()=>change(1));
  card.addEventListener("pointerdown",event=>{
    if(!event.isPrimary||event.button!==0)return;
    activePointer={id:event.pointerId,x:event.clientX,y:event.clientY};
    card.setPointerCapture(event.pointerId);
  });
  card.addEventListener("pointerup",event=>{
    if(activePointer?.id!==event.pointerId)return;
    const dx=event.clientX-activePointer.x;
    const dy=event.clientY-activePointer.y;
    activePointer=null;
    if(Math.abs(dx)>=32 && Math.abs(dx)>Math.abs(dy))change(dx<0?1:-1);
  });
  const cancel=event=>{
    if(activePointer?.id===event.pointerId)activePointer=null;
  };
  card.addEventListener("pointercancel",cancel);
  card.addEventListener("lostpointercapture",cancel);
  actions.append(previous,next);
  figure.append(caption,card,actions,status);
  container.append(figure);
  change(0);
}
