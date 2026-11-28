function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const WorkshopHighDimensionalViews={
 features:step(["上の二つの方向で分散の70%を表せる。警告を探すなら小さい軸も調べる","上の二軸で完全に説明でき、他の軸の情報はすべて残る","分散が小さい軸は、どんな目的でも無関係なので削ってよい"],0,["この例の主成分は分散が大きい方から選べます。4＋3は全10のうち７です。目的によって変化の小さい特徴も重要です。","表示に使わなかった分散30%が残っています。","珍しい変化が警告に役立つなら、分散の大きさだけでは捨てられません。"],{caption:"四つの特徴をどこまで残すか",columns:["互いに相関しない四つの軸","分散","見たいこと"],rows:[["第１軸","4","大きい違い"],["第２軸","3","次に大きい違い"],["第３軸","2","小さめの変化"],["第４軸","1","まれな警告の手掛かり"]]}),
 parallel:step(["明るさが全部４なので、四つの値は全地点で同じと読む","温度が高いBは、調べずに音も一番高いとする","軸ごとに各地点の値を結ぶ。温度と風でA・Bの線が交差し、音はCが高い"],2,["明るさが同じでも他の軸は異なります。","温度と音は別の軸です。音が一番大きいのはCです。","平行座標は、一つの記録の複数の属性を線でつなぎます。交差や並びから、軸ごとに順位がどう変わるか分かります。"],{caption:"四つの値を一列ずつの軸に置く",columns:["地点","温度","風","明るさ","音"],rows:[["A","2","8","4","2"],["B","8","2","4","2"],["C","5","5","4","9"]]}),
 small:step(["各図の軸を自由に引き伸ばし、同じ長さを同じ値と説明する","少数の図を比べるときは条件を分け、軸の単位と尺度をそろえる。全体へ戻れるようにする","全ての記録を一か所に重ね、どれがどの時期か分からなくてもよい"],1,["軸をそれぞれ変えると、見かけの長さが等しいことは同じ値を表さなくなります。","小さな図に分けても、同じ値が同じ場所に来ると比べやすくなります。違う尺度を使う場合は分かるようにします。","重なっていれば、条件ごとの違いがかえって読みにくくなります。"],{caption:"線が重なって見にくい図を分ける",columns:["問い","手元の情報","図の候補"],rows:[["朝と夕方を比べる","同じ単位で記録","共通の尺度の小さな図を二つ並べる"],["多くの属性の関係を見る","数が多く線が重なる","表示する軸や地点の選択、関心のある線を強調"]]}),
};
import {drawNoticeLogicTable} from "./garden-notice-logic.js";

export function drawParallelMeasurements(container, plot) {
  drawNoticeLogicTable(container, plot);
  if (!plot) return;
  const figure = document.createElement("figure");
  figure.className = "garden-output-example";
  const caption = document.createElement("figcaption");
  caption.textContent = "各縦軸は０〜10です。Aは実線、Bは長い破線、Cは短い破線で、左から温度・風・明るさ・音を結びます。";
  const canvas = document.createElement("canvas");
  canvas.className = "garden-projection-example";
  canvas.width = 360;
  canvas.height = 182;
  canvas.setAttribute("aria-hidden", "true");
  const context = canvas.getContext("2d");
  if (!context) return;
  figure.append(caption, canvas);
  container.append(figure);
  context.fillStyle = "#fff7e5";
  context.fillRect(0, 0, canvas.width, canvas.height);
  const xAt = index => 46 + index * 89;
  const yAt = value => 145 - value * 12;
  context.font = "15px sans-serif";
  context.fillStyle = "#302617";
  context.strokeStyle = "#765c41";
  for (const [index, label] of plot.columns.slice(1).entries()) {
    const x = xAt(index);
    context.beginPath();
    context.moveTo(x, yAt(0));
    context.lineTo(x, yAt(10));
    context.stroke();
    context.fillText(label, x - 17, 173);
  }
  for (const [row, [, ...values]] of plot.rows.entries()) {
    context.strokeStyle = ["#125d46", "#80510a", "#573f70"][row];
    context.setLineDash([[], [10, 6], [3, 4]][row]);
    context.lineWidth = 3;
    context.beginPath();
    values.forEach((value, index) => {
      if (index === 0) context.moveTo(xAt(index), yAt(Number(value)));
      else context.lineTo(xAt(index), yAt(Number(value)));
    });
    context.stroke();
  }
}
