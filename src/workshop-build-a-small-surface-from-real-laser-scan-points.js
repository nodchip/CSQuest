function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const WorkshopLaserReconstruction={
 acquire:step(["複数方向の観測を共通の座標へそろえ、点がなかった所は追加測定や不明と区別する","一方向で測れば、隠れた場所も必ず元の座標が分かる","写真を一枚取ったら、他の画像の対応や撮った位置はすべて不要"],0,["走査や写真測量では、異なる位置の情報を結びつけます。一回の観測だけでは隠れた場所が残ります。","見えていない所は、測った点の記録とは区別します。","写真の奥行きは、複数の視点などから見積もれます。"],{caption:"異なる方向から形の点を測る",columns:["段階","得られるもの","次に必要なこと"],rows:[["レーザー走査","機体から見た表面の位置","見えなかった裏側は別に測る"],["複数の走査を合わせる","同じ部分を含む点群","重なる場所を使って位置と向きをそろえる"],["写真測量","複数の画像の対応する模様","画像を撮った位置と点の奥行きを推定"]]}),
 mesh:step(["投影すると全ての高さを捨てるため、元の奥行きを使わず立体が戻ったとする","12点から三角形を15個作るには、新しい測定点を３点追加で測る","近くの点を横と縦に投影して三角形を求め、元の３次元の点を頂点として残す"],2,["平面でつなぎ方を求めても、立体の頂点には元の値が要ります。","三角形は点を共有します。測定点を増やさずに面を作れます。","同じ点の組に三角形をつなぐ索引を作り、頂点には元の３次元の座標を使えます。面の枚数は点の数と一致する必要はありません。"],{caption:"公開レーザー走査の一部分を三角形で張る",columns:["要素","実測から調べた結果","使い道"],rows:[["元の走査 bun000","40,256点の範囲画像","一角度の測定記録"],["近い12点の投影","違う12点、外周７点","局所の平面でデローニー分割"],["作られた結果","三角形15枚","各三角形に元の奥行きを戻せる"]]}),
 holes:step(["点を全て一度投影し、奥行きが違っても必ず一枚に張る","狭い範囲なら三角形で張り、未観測の穴や別の面は別の走査と奥行きで調べる","局所の形が作れたので、背面も実際に測ったものとして埋める"],1,["異なる面が近くなると、本来つなげない点を結ぶおそれがあります。","小さな部分の近似は、全体の再構成とは別です。走査をそろえ、穴や奥行きでの重なりを点検します。","測っていない場所には情報を追加する必要があります。"],{caption:"一つの走査では足りない部分を見つけた",columns:["観測","今の模型ができること","追加の確認"],rows:[["近い表面の小さな部分","点をつないだ近い形","隣の面とひびがないか"],["角の裏や深い穴","観測が足りない","別方向の走査、面を張ってよい範囲"],["重なって見える別の面","平面に投影すると近づく","奥行きで分け、誤って結ばない"]]}),
};
import {drawNoticeLogicTable} from "./garden-notice-logic.js";

const points = [
  [0,0], [0.25,-0.6931], [0.25,0.766], [-0.25,0.6574],
  [0.5,0.0822], [0,1.4594], [-0.25,-0.8129], [0.5,-1.3857],
  [-0.5,-0.1187], [0,-1.5065], [-0.5,1.3697], [0.75,-0.601],
];
const faces = [
  [1,3,5], [1,4,3], [7,9,1], [1,9,4], [5,2,1],
  [6,12,5], [5,12,2], [11,6,4], [4,6,3], [3,6,5],
  [9,11,4], [2,7,1], [10,7,2], [12,8,2], [8,10,2],
];

export function drawLaserPatch(container, plot) {
  drawNoticeLogicTable(container,plot);
  if (!plot) return;
  const figure=document.createElement("figure");
  figure.className="garden-output-example";
  const caption=document.createElement("figcaption");
  caption.textContent="Stanford の走査点から選んだ12点を、横と縦に投影した局所の図です。外周７点、三角形15枚。";
  const canvas=document.createElement("canvas");
  canvas.className="garden-projection-example";
  canvas.width=230;
  canvas.height=240;
  canvas.setAttribute("aria-hidden","true");
  const context=canvas.getContext("2d");
  if (!context) return;
  figure.append(caption,canvas);
  container.append(figure);
  context.fillStyle="#fff7e5";
  context.fillRect(0,0,canvas.width,canvas.height);
  const screen = ([x,y]) => [104+x*70,119-y*62];
  context.strokeStyle="#3a715e";
  context.lineWidth=1.5;
  for (const face of faces) {
    context.beginPath();
    const [first,...rest]=face.map(index=>screen(points[index-1]));
    context.moveTo(...first);
    for (const point of rest)context.lineTo(...point);
    context.closePath();
    context.stroke();
  }
  context.fillStyle="#302617";
  for (const [x,y] of points.map(screen)) {
    context.beginPath();
    context.arc(x,y,3,0,2*Math.PI);
    context.fill();
  }
}
