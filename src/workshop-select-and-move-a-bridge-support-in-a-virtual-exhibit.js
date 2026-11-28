function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const bridgeExhibitInteraction={
 transform:step(["奥へ動かし右へ回したら、奥0.5と向き45°。横と高さは0","奥へ動かすと横が0.5、右へ回すと高さが0.5増える","奥へ動かすと向きが45°だけ変わる。回転は奥の位置の変更"],0,["奥行きと向きの入力は別に適用します。模型の中心を軸に回すと中心の位置は変わりません。","横、上、奥、回転を別々の量として扱います。","奥行きを変える操作は回転を起こしません。"],{caption:"模型をつかんで、位置と向きを調整する",columns:["操作","動く軸または角度","点検すること"],rows:[["右へ動かす","xを0.5増やす","上の高さは同じ"],["上へ動かす","yを0.5増やす","向きは同じ"],["奥へ動かす","zを0.5増やす","右の位置とは別"],["右へ回す","縦軸まわり45°","中心の位置はそのまま"]]}),
 select:step(["両方に光線が当たるので、奥の梁を常に選ぶ","手が届く範囲は関係ないので、直接つかむ方式だけを全員に使う","光線で最初に当たる支持台を選び、持てたことを表示する。手が届かない人にも別の選び方を用意"],2,["手前と奥で見えている物が違います。この例では最初の交差を使います。","離れた物には光線や一覧で選ぶ方法を用意できます。","光線で指す操作は離れた物を選べます。手が触れる範囲と区別し、遮られた物や選んだ物が分かるようにします。"],{caption:"参加者が指す方向に見える、二つの部品",columns:["部品","視点からの距離","方式"],rows:[["手前の支持台","2 m","同じ光線が先に当たる"],["奥の梁","4 m","手前の台に重なっている"],["手で届く範囲","1 mまで","直接つかむ場合の制約"]]}),
 testApp:step(["見た目を揃えるため、選んだ対象や向きは文字に出さない","触る対象、できる操作、終わりとやり直しを決め、図と状態をキーボードで確認する","図が描ければ使えるとみなし、入力ややり直しは確認しない"],1,["文字や別の入力が使えると、同じ作業を別の方法でも確認できます。","VRやARの操作の設計では、処理の前提と、操作した結果が分かる表示を用意します。この模型では座標と状態を確認してから機器でのテストへ進めます。","入力や選択状態に応じた結果を確認します。"],{caption:"展示の操作を作ってから確かめたい場面",columns:["場面","期待する動き","確認方法"],rows:[["操作前","つかむまで模型が動かない","別の手順と誤操作で試す"],["移動と回転","位置３軸と角度を別々に変更","図と状態の文字を比べる"],["やり直し","元の位置、向き、手放した状態","キーボードの順番を確認する"]]}),
};
import {drawNoticeLogicTable} from "./garden-notice-logic.js";

function paintBridgeSupport(context,{x,y,z,angle}) {
  context.fillStyle="#f8edd6";
  context.fillRect(0,0,260,180);
  const radians=angle*Math.PI/180;
  const corners=[[-1,0,-0.5],[1,0,-0.5],[1,0,0.5],[-1,0,0.5],[-1,0.7,-0.5],[1,0.7,-0.5],[1,0.7,0.5],[-1,0.7,0.5]];
  const vertices=corners.map(([ax,ay,az])=>{
    const u=x+ax*Math.cos(radians)+az*Math.sin(radians);
    const v=y+ay;
    const w=z-ax*Math.sin(radians)+az*Math.cos(radians);
    return [109+34*u+23*w,138-34*v-16*w];
  });
  const sides=[[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];
  context.strokeStyle="#397065";
  context.lineWidth=2.5;
  for(const [a,b] of sides) {
    context.beginPath();
    context.moveTo(...vertices[a]);
    context.lineTo(...vertices[b]);
    context.stroke();
  }
}

export function drawMovableSupport(container,plot) {
  drawNoticeLogicTable(container,plot);
  const figure=document.createElement("figure");
  figure.className="garden-output-example";
  const caption=document.createElement("figcaption");
  caption.textContent="橋の模型をつかむと、位置と向きを操作できます。画面の斜め上が奥です。";
  const canvas=document.createElement("canvas");
  canvas.width=260;
  canvas.height=180;
  canvas.className="garden-projection-example";
  canvas.setAttribute("aria-hidden","true");
  const context=canvas.getContext("2d");
  const output=document.createElement("p");
  output.setAttribute("role","status");
  const actions=document.createElement("div");
  actions.className="actions";
  const initial={x:0,y:0,z:0,angle:0};
  let pose={...initial}, held=false;
  const grip=document.createElement("button");
  grip.type="button";
  grip.textContent="模型をつかむ";
  grip.addEventListener("click",()=>{held=!held;show();});
  actions.append(grip);
  const adjustments=[
    ["右へ動かす","x",1,0.5],
    ["上へ動かす","y",1,0.5],
    ["奥へ動かす","z",2,0.5],
    ["右へ回す","angle",90,45],
  ].map(([name,key,maximum,delta])=>{
    const button=document.createElement("button");
    button.type="button";
    button.textContent=name;
    button.addEventListener("click",()=>{pose[key]+=delta;show();});
    actions.append(button);
    return {button,key,maximum};
  });
  const reset=document.createElement("button");
  reset.type="button";
  reset.textContent="元の位置に戻す";
  reset.addEventListener("click",()=>{pose={...initial};held=false;show();});
  actions.append(reset);

  function show() {
    if(context) paintBridgeSupport(context,pose);
    grip.setAttribute("aria-pressed",String(held));
    for(const {button,key,maximum} of adjustments) button.disabled=!held||pose[key]>=maximum;
    output.textContent=(held?"模型を保持中。":"模型を離した状態。")+"右 "+pose.x+"、上 "+pose.y+"、奥 "+pose.z+"、向き "+pose.angle+"度。";
  }
  figure.append(caption);
  if(context) figure.append(canvas);
  figure.append(actions,output);
  container.append(figure);
  show();
}
