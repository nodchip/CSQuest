function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const eventDrivenFlagGame={
 dispatch:step(["右へ２回、下へ１回。同じ移動の処理をボタンとキーから呼ぶ","右ボタンを１回押すだけで、clickとkeydownの両方が発生して２マス進む","下に２回、右に１回。ボタンごとに盤の座標を別々に保存する"],0,["出発は１列目の１行目です。右へ２、下へ１で旗の位置になります。入力が違っても、同じ状態を同じ規則で進めます。","マウスで押してもキーボードのkeydownは発生しません。キーでボタンを操作する仕組みは別にあります。","どの入力から進めても、現在の位置は一つです。"],{caption:"左上のマスから旗のマスへ移動。列と行を左上から1で数える",columns:["操作","受け取るイベント","変更"],rows:[["右へボタンを押す","click","列を1増やす"],["右矢印キー","keydown","列を1増やす"],["下へボタン・下矢印","click または keydown","行を1増やす"],["旗の場所","３列目、２行目","端を越えない"]]}),
 repeat:step(["マウスだけが位置を変えるようにし、キーは押せたという文字だけ出す","キーの繰り返しと端を検査し、Tabで盤を離れられるようにする。押しボタンも同じ位置に進むか調べる","すべてのキーの既定の動きを止める。盤の外でも矢印を奪う"],1,["入力方法が違っても同じ作業をできるようにします。","盤で使う矢印だけを処理し、外ではページの操作を残します。ボタンや矢印で同じ境界と結果を確認できます。","Tabや他の機能まで止める必要はありません。"],{caption:"キーとボタンを混ぜて遊ぶ場面",columns:["状況","起こり得ること","確認すること"],rows:[["矢印キーを長押し","keydownが繰り返される","押すたびに１マスなら繰り返しを区別する"],["右端で右へ","盤を越えようとする","列は４を越えない"],["Tabキーや他の操作","盤の外へ進む","盤の中だけで矢印操作。Tabはそのまま使う"]]}),
};
import {drawNoticeLogicTable} from "./garden-notice-logic.js";

const flagDirections={
  ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1],
};

export function drawFlagGame(container,plot) {
  drawNoticeLogicTable(container,plot);
  const figure=document.createElement("figure");
  figure.className="garden-output-example";
  const caption=document.createElement("figcaption");
  caption.textContent="4列4行の盤で、左上から左から3列目・上から2行目の旗を取りに行きます。操作のボタンに焦点があるときは矢印キーも使えます。";
  const canvas=document.createElement("canvas");
  canvas.width=188;
  canvas.height=188;
  canvas.className="garden-projection-example";
  canvas.setAttribute("aria-hidden","true");
  const context=canvas.getContext("2d");
  const status=document.createElement("p");
  status.setAttribute("role","status");
  const actions=document.createElement("div");
  actions.className="actions";
  let x=0,y=0;
  function show() {
    if(context) {
      for(let row=0;row<4;row++) for(let column=0;column<4;column++) {
        context.fillStyle=(row+column)%2===0?"#e4d4b4":"#f5e8cf";
        context.fillRect(column*47,row*47,46,46);
      }
      context.fillStyle="#49714f";
      context.fillRect(110,57,4,26);
      context.fillRect(114,57,17,13);
      context.fillStyle="#7a3e26";
      context.beginPath();
      context.arc(23+x*47,23+y*47,10,0,Math.PI*2);
      context.fill();
    }
    status.textContent="左から"+(x+1)+"列目、上から"+(y+1)+"行目。"+(x===2&&y===1?"旗の場所に着きました。":"旗は左から3列目、上から2行目。");
  }
  function move(key) {
    const [dx,dy]=flagDirections[key];
    x=Math.max(0,Math.min(3,x+dx));
    y=Math.max(0,Math.min(3,y+dy));
    show();
  }
  for(const [label,key] of [["左へ","ArrowLeft"],["右へ","ArrowRight"],["上へ","ArrowUp"],["下へ","ArrowDown"]]) {
    const button=document.createElement("button");
    button.type="button";
    button.textContent=label;
    button.addEventListener("click",()=>move(key));
    actions.append(button);
  }
  const reset=document.createElement("button");
  reset.type="button";
  reset.textContent="最初のマスへ戻る";
  reset.addEventListener("click",()=>{x=0;y=0;show();});
  actions.append(reset);
  actions.addEventListener("keydown",event=>{
    if(event.altKey||event.ctrlKey||event.metaKey||event.shiftKey||!Object.hasOwn(flagDirections,event.key))return;
    event.preventDefault();
    if(!event.repeat)move(event.key);
  });
  figure.append(caption);
  if(context)figure.append(canvas);
  figure.append(actions,status);
  container.append(figure);
  show();
}
