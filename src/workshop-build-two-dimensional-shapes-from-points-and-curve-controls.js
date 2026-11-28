function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const WorkshopShapeModels={
 geometry:step(["三角形は頂点と辺、曲線は制御点と進み方の値を使う。曲線の中間は (1,1)","二次ベジェ曲線は制御点 (1,2) を必ず通る","頂点が３つあれば、点を線で結ぶ順はどんな図でも関係ない"],0,["ポリゴンは直線の辺でつなぎ、曲線では進み方 t で位置が決まります。t=1/2 の重みは1/4、1/2、1/4です。","曲線を引っぱる制御点は、曲線上にあるとは限りません。","多角形ではどの点を隣として結ぶかが形を決めます。"],{caption:"飾りの輪郭を二通りで描く",columns:["表現","保存するもの","何を描くか"],rows:[["ポリゴン","(1,1)、(3,1)、(1,3) と点を結ぶ順","三つの直線の辺"],["二次ベジェ曲線","始点(0,0)、制御点(1,2)、終点(2,0)","位置が連続して変わる曲線"]]}),
 commands:step(["三つの点の記録だけを作り、輪郭を描く命令は与えない","描く領域を置き、点を順につないで閉じ、指定の色で塗る","画面全部を色で埋めてから頂点を決めずに終わる"],1,["頂点の記録を、線と塗りの処理へ渡す必要があります。","点を結ぶ命令と、輪郭の中を色で満たす命令を組み合わせます。制御点のある曲線も別のパスで表示できます。","全体を埋めても、印の輪郭は表示されません。"],{caption:"画面に三角形の印を出す",columns:["段階","使う値","必要な処理"],rows:[["場所を置く","横と縦の座標","描く領域と原点を決める"],["輪郭を作る","頂点の並び","最初の点から辺をつなぐ"],["内側に色を付ける","輪郭と塗り色","最後と最初を閉じて塗る"]]}),
 detail:step(["曲線をよく近づけたい部分で点を増やし、見える違いと線の数を比べる","点を増やせば、どんな曲線でも実際より早く描ける","始点と終点が同じなら、途中の点も同じなので線２本で十分"],0,["曲線を直線で近づけると、点の間を結んだ形で表示します。誤差と描く量の両方を確認します。","線が増えれば処理や記録が増えることもあります。","途中でどのくらい曲がるかにより、違いの出方が変わります。"],{caption:"曲がった飾りを少ない直線で近づける",columns:["近づけ方","使うもの","見え方"],rows:[["線２本","曲線の始点、中間、終点","角が見えやすい"],["細かく線を増やす","その間の点も使う","なめらかに近づき、描く点が増える"]]}),
};
import {drawNoticeLogicTable} from "./garden-notice-logic.js";

export function drawWorkshopShapes(container, plot) {
  drawNoticeLogicTable(container, plot);
  if (!plot) return;
  const figure = document.createElement("figure");
  figure.className = "garden-output-example";
  const caption = document.createElement("figcaption");
  caption.textContent = "左は３頂点を結んで塗った三角形。右は制御点で弧を作り、底辺で閉じた形。";
  const canvas = document.createElement("canvas");
  canvas.className = "garden-projection-example";
  canvas.width = 330;
  canvas.height = 142;
  canvas.setAttribute("aria-hidden","true");
  const context = canvas.getContext("2d");
  if (!context) return;
  figure.append(caption,canvas);
  container.append(figure);
  context.fillStyle = "#fff7e5";
  context.fillRect(0,0,canvas.width,canvas.height);
  context.fillStyle = "#1b6450";
  context.beginPath();
  context.moveTo(51,103);
  context.lineTo(129,103);
  context.lineTo(51,25);
  context.closePath();
  context.fill();
  context.fillStyle = "#895522";
  context.beginPath();
  context.moveTo(191,103);
  context.quadraticCurveTo(230,25,269,103);
  context.closePath();
  context.fill();
}
