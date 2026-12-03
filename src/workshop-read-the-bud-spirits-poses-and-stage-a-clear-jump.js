function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const budMotionPrinciples={
 anticipate:step(["かがんで跳躍を予告する。形を伸ばしたり縮めたりして力を伝える","支度を消し、浮く前も着地後も同じ形と高さにする","縦の長さだけ変え、どちらに進むか明かさずに跳ばせる"],0,["予備動作は次の動きを予告します。つぶしと伸ばしは柔らかさや衝撃を示し、幅も調整して量感を残します。","同じ形と高さでは柔らかさや地面から受けた力を伝えにくくなります。","進む向きも予備動作や構図で見せられます。"],{caption:"芽の精霊の跳躍を作った原画と姿勢",columns:["コマ","見える変化","示したいこと"],rows:[["5","胴が少し後ろへ下がり、縦に縮む","跳ぶ支度"],["9","床を離れ、胴が縦長になる","跳び出す勢い"],["19","床に戻り、胴が横へ広がる","着地の衝撃"]]}),
 pacing:step(["足元を結ぶ曲線で跳躍を示す。移動の間隔とコマ数を変え、途中を速く、着地で緩める","足元を水平な直線に載せる。各コマの距離と使うコマ数は変えない","コマ間隔が同じなら、横移動が0.18でも0.70でも速さは同じ"],0,["弧を使うと跳躍の道が読み取れます。タイミングは動作に使う時間で、緩急は連続するコマ間の移動量でも作れます。","高さは上昇してから下がり、横方向は着地前に減速します。","同じ時間に進む距離が違えば速さも違います。"],{caption:"横方向の位置を同じ4コマ間隔で測った記録",columns:["区間","胴の根元の横移動","高さの変化"],rows:[["1から5","−0.15","0から0"],["5から9","+0.70","0から0.85"],["9から13","+0.70","0.85から1.22"],["13から17","+0.70","1.22から0.48"],["17から21","+0.18","0.48から0"]]}),
 follow:step(["根元が止まったコマで葉も固定する。部位の動きが重なる必要はない","葉が先に止まり、胴が25コマ目まで右に進む","根元が止まった後も葉が振れる。部位ごとの動く時期を少しずらす"],2,["表では根元の横位置が同じになった後も葉の先が動いています。","19コマ目から根元の横位置は変わりません。","つながった部位でも停止の時刻をずらせます。葉の振れが根元の停止後まで残るため、力が伝わるように見えます。"],{caption:"接地後に胴と葉が落ち着く時刻",columns:["コマ","胴の根元の横位置","葉の先の横位置"],rows:[["19","2.13","2.421"],["21","2.13","1.965"],["25","2.13","2.130"]]}),
 make:step(["すべて同じ姿勢を複写する。一番大げさな動きならこの精霊の魅力も保証できる","着地は主要姿勢を先に、葉は連続して一枚ずつ描く。輪郭を背景から離し、特徴を少し強調する","着地の位置が大事なので原画を最後に決める。背景の模様に胴を重ねて見づらくする"],1,["魅力は動きの大きさだけで決まりません。姿勢の読みやすさも考えます。","主要姿勢から組む方法は計画しやすく、順に描く方法は即興を生かせます。構図は見たい動作に注意を集め、誇張や姿勢の個性がキャラクターの魅力を支えます。","着地点を先に押さえると、その前後の動きを整えやすくなります。"],{caption:"工房で使える二つの原画の描き方",columns:["場面","先に決めたいこと","演出"],rows:[["きっちり舞台へ着地","大事な原画と着地点","明るい位置に胴と葉の輪郭を入れる"],["自由に揺れる葉","次の形を一枚ずつ試す","特徴的な振れでこの精霊だと分かる"]]}),
};
import {drawNoticeLogicTable} from "./garden-notice-logic.js";

// Original Bud model pose samples released under CC0-1.0. Evaluated in Blender 5.3.
const budPoses={"1":{"body":[[-0.15,0.08],[-0.48,0.26],[-0.55,0.6],[-0.46,0.89],[-0.19,1.19],[0.19,1.19],[0.46,0.89],[0.55,0.6],[0.48,0.26],[0.15,0.08]],"leaf":[[0,1.27],[-0.17,1.55],[-0.09,1.87],[0.12,2.05],[0.23,1.74],[0.13,1.46]],"joints":[[0,0],[0,1.3],[0,2.05]]},"5":{"body":[[-0.301,0.096],[-0.634,0.31],[-0.655,0.586],[-0.51,0.786],[-0.165,0.952],[0.251,0.864],[0.498,0.572],[0.55,0.33],[0.418,0.087],[0.027,0.026]],"leaf":[[0.061,0.968],[-0.125,1.21],[-0.034,1.452],[0.2,1.568],[0.319,1.31],[0.206,1.102]],"joints":[[-0.15,0],[0.061,0.992],[0.067,1.583]]},"7":{"body":[[-0.06,0.393],[-0.39,0.579],[-0.453,0.916],[-0.354,1.199],[-0.072,1.487],[0.313,1.477],[0.58,1.175],[0.664,0.887],[0.584,0.554],[0.244,0.385]],"leaf":[[0.121,1.561],[-0.026,1.851],[0.083,2.158],[0.311,2.316],[0.395,2.002],[0.269,1.736]],"joints":[[0.09,0.311],[0.124,1.591],[0.189,2.327]]},"9":{"body":[[0.4,0.923],[0.07,1.087],[-0.056,1.477],[-0.029,1.831],[0.158,2.222],[0.499,2.276],[0.798,1.962],[0.933,1.634],[0.933,1.224],[0.67,0.965]],"leaf":[[0.306,2.343],[0.165,2.699],[0.256,3.061],[0.458,3.237],[0.542,2.855],[0.436,2.544]],"joints":[[0.55,0.85],[0.308,2.378],[0.348,3.257]]},"13":{"body":[[1.092,1.284],[0.745,1.428],[0.64,1.759],[0.699,2.057],[0.937,2.384],[1.315,2.423],[1.614,2.153],[1.734,1.874],[1.7,1.529],[1.391,1.315]],"leaf":[[1.113,2.483],[0.953,2.769],[1.044,3.086],[1.26,3.258],[1.359,2.945],[1.25,2.668]],"joints":[[1.25,1.22],[1.114,2.513],[1.14,3.262]]},"17":{"body":[[1.823,0.588],[1.543,0.829],[1.531,1.211],[1.659,1.518],[1.957,1.813],[2.311,1.763],[2.516,1.398],[2.555,1.068],[2.437,0.703],[2.102,0.548]],"leaf":[[2.149,1.876],[2.009,2.191],[2.108,2.543],[2.318,2.735],[2.399,2.388],[2.285,2.081]],"joints":[[1.95,0.48],[2.151,1.909],[2.205,2.739]]},"19":{"body":[[1.952,0.055],[1.559,0.179],[1.476,0.414],[1.583,0.614],[1.904,0.821],[2.356,0.821],[2.677,0.614],[2.785,0.414],[2.701,0.179],[2.309,0.055]],"leaf":[[2.118,0.877],[2.036,1.098],[2.25,1.289],[2.556,1.359],[2.559,1.132],[2.338,0.972]],"joints":[[2.13,0],[2.13,0.897],[2.421,1.386]]},"21":{"body":[[1.983,0.083],[1.66,0.27],[1.591,0.624],[1.679,0.926],[1.944,1.238],[2.316,1.238],[2.581,0.926],[2.669,0.624],[2.6,0.27],[2.277,0.083]],"leaf":[[2.137,1.322],[1.913,1.566],[1.918,1.909],[2.079,2.14],[2.253,1.852],[2.219,1.545]],"joints":[[2.13,0],[2.13,1.352],[1.965,2.112]]},"25":{"body":[[1.98,0.08],[1.65,0.26],[1.58,0.6],[1.67,0.89],[1.94,1.19],[2.32,1.19],[2.59,0.89],[2.68,0.6],[2.61,0.26],[2.28,0.08]],"leaf":[[2.13,1.27],[1.96,1.55],[2.04,1.87],[2.25,2.05],[2.36,1.74],[2.26,1.46]],"joints":[[2.13,0],[2.13,1.3],[2.13,2.05]]}};

const poseNames={
  1:"支度",5:"身をかがめる",7:"跳び始め",9:"上昇",13:"跳躍の頂点",17:"下降",19:"着地",21:"葉が戻る途中",25:"静止",
};

export function budPoseAt(frame) {
  return budPoses[frame];
}

export function paintBud(context,pose) {
  context.fillStyle="#fcf1da";
  context.fillRect(0,0,276,212);
  const view=([x,z])=>[83+54*x,194-54*z];
  context.strokeStyle="#81694c";
  context.beginPath();
  context.moveTo(10,194);
  context.lineTo(266,194);
  context.stroke();
  for (const [name,color] of [["body","#b7673e"],["leaf","#53805c"]]) {
    const [first,...rest]=pose[name].map(view);
    context.beginPath();
    context.moveTo(...first);
    for (const point of rest) context.lineTo(...point);
    context.closePath();
    context.fillStyle=color;
    context.fill();
  }
  context.strokeStyle="#fff4c9";
  context.lineWidth=2.5;
  const [root,body,tip]=pose.joints.map(view);
  context.beginPath();
  context.moveTo(...root);
  context.lineTo(...body);
  context.lineTo(...tip);
  context.stroke();
}

export function drawBudPoses(container,plot) {
  drawNoticeLogicTable(container,plot);
  const figure=document.createElement("figure");
  figure.className="garden-output-example";
  const caption=document.createElement("figcaption");
  caption.textContent="芽の精霊の跳躍。時間を選ぶと胴と葉の姿勢を一枚ずつ見られます。";
  const canvas=document.createElement("canvas");
  canvas.width=276;
  canvas.height=212;
  canvas.className="garden-projection-example";
  canvas.setAttribute("aria-hidden","true");
  const context=canvas.getContext("2d");
  const status=document.createElement("p");
  status.setAttribute("role","status");
  const buttons=document.createElement("div");
  buttons.className="actions";
  const frames=Object.keys(budPoses).map(Number);
  let index=0;
  function show(next) {
    index=Math.max(0,Math.min(frames.length-1,next));
    const frame=frames[index];
    const pose=budPoses[frame];
    if(context) paintBud(context,pose);
    const [x,z]=pose.joints[0];
    status.textContent=poseNames[frame]+"（"+frame+"コマ目）。胴の根元は横"+x+"、高さ"+z+"。";
    back.disabled=index===0;
    forward.disabled=index===frames.length-1;
  }
  const back=document.createElement("button");
  back.type="button";
  back.textContent="前の姿勢";
  back.addEventListener("click",()=>show(index-1));
  const forward=document.createElement("button");
  forward.type="button";
  forward.textContent="次の姿勢";
  forward.addEventListener("click",()=>show(index+1));
  figure.append(caption);
  if(context) figure.append(canvas);
  buttons.append(back,forward);
  figure.append(buttons,status);
  container.append(figure);
  show(0);
}
