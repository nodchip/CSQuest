function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const WorkshopBufferShaderPipeline={
 pipeline:step(["頂点を変換し、三角形が覆う位置を求め、色や深さを処理する","先に画像を塗り終え、その後に頂点を変換する","奥行きが必要なので、シェーダーは使わず全点を同じ色にする"],0,["ラスタ化パイプラインは、頂点から画面を覆う部分へ進みます。その位置で色を計算し、深さを使えば隠れた部分を除けます。","頂点の場所が決まってから、どこを描くか決めます。","シェーダーは頂点や色を処理する役割があり、深さにも別の処理があります。"],{caption:"３次元の形が画面の点になるまで",columns:["段階","処理するもの","決めること"],rows:[["頂点の処理","位置、色、向きの値","画面へ向かう座標へ変換"],["ラスタ化","三つの頂点と画面の位置","三角形のどの部分が画面をおおうか"],["各部分の色と深さ","補間した色や深さ","色の計算と、見える面を残す"]]}),
 assets:step(["８個だけ位置を渡し、索引と各面の色を使わず同じ模型を描画する","索引36個を位置と色の代わりに渡す","位置と色、三角形の索引、二つのシェーダーをつなぎ、索引で描画する"],2,["角の位置が同じでも面ごとに別の色を割り当てています。","索引はどの頂点か指定します。座標や色の値を置き換えるものではありません。","この立方体では面ごとの色を保つため、同じ場所でも面ごとに頂点を持ちます。シェーダーが変換と色を処理し、索引がつなぐ点を指定します。"],{caption:"立方体の描画に渡す物を用意する",columns:["部品","入っている量","使うこと"],rows:[["頂点バッファ","面ごとに４点、６面で24頂点","座標と各面の色を保持"],["索引バッファ","12三角形、計36索引","各三角形で三つの頂点を指す"],["シェーダー","頂点用と各部分の色用","位置を変え、補間された色で描く"]]}),
 live:step(["見えている面が変わったので、同じ立方体の幾何が変わったと判断する","変わった向きや深さの設定を渡して再描画する。形のバッファはそのまま使う","回すたびに頂点をすべて最初から作り直す以外に方法はない"],1,["見える面は向きや深さテストによって変わります。","向きを変える入力や描画状態だけを更新して描けます。図の下のボタンで設定を変えたときの違いも確かめられます。","同じ形を回す例なので、頂点や索引を再利用できます。"],{caption:"模型を回したときに、情報を再利用する",columns:["利用者の操作","更新する値","再び使うもの"],rows:[["立方体を回す","向きを示すシェーダーの入力","同じ頂点と索引をもう一度描く"],["深さの比較を変える","描画の状態","同じ形の手前と奥を比較する"]]}),
};
import {drawNoticeLogicTable} from "./garden-notice-logic.js";
import {drawWebglCube} from "./webgl-cube-render.js";

export function drawWorkshopWebgl(container, plot) {
  drawNoticeLogicTable(container, plot);
  if (!plot) return;
  const figure = document.createElement("figure");
  figure.className = "garden-output-example";
  const caption = document.createElement("figcaption");
  caption.textContent = "座標と色のバッファ、索引、二つのシェーダーを使って立方体を表示します。";
  const canvas = document.createElement("canvas");
  canvas.className = "garden-projection-example";
  canvas.width = 320;
  canvas.height = 240;
  canvas.setAttribute("aria-hidden","true");
  const actions = document.createElement("div");
  actions.className = "actions";
  const turn = document.createElement("button");
  turn.type = "button";
  turn.textContent = "立方体の向きを変える";
  const depthButton = document.createElement("button");
  depthButton.type = "button";
  depthButton.textContent = "奥行きの比較を切り替える";
  const observation = document.createElement("p");
  observation.setAttribute("role","status");
  actions.append(turn,depthButton);
  figure.append(caption,canvas,actions,observation);
  container.append(figure);
  let angle=0, depth=true;
  function render() {
    const result = drawWebglCube(canvas,{shape:"solid",angle,depth});
    if (result.ok && !canvas.isConnected) figure.insertBefore(canvas,actions);
    if (!result.ok) canvas.remove();
    const visibility = depth ?
      "手前の面を残すために、描く点の深さを比較します。" :
      "深さで比較しないので、後から描いた面が先の面をおおうことがあります。";
    observation.textContent = "向きは"+angle+"度。"+visibility+(result.ok?"":" "+result.message);
  }
  turn.addEventListener("click",()=>{angle=angle===0?45:0;render();});
  depthButton.addEventListener("click",()=>{depth=!depth;render();});
  render();
}
