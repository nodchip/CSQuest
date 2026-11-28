function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const WorkshopVisualizationAccuracy={
 which:step(["時刻は折れ線、二つの数量は散布図、値の区間はヒストグラム、名前の比較は棒を使う","全てを同じ折れ線にして、場所の名前にも時間順を付ける","二つの数量のすべてを割合の円に入れ、原因を決める"],0,["時刻、二つの数、値の範囲、名前では、見るべき違いが異なります。関係を見せる軸と形を選びます。","名前の順は時刻の順と同じ意味ではありません。","別々の観測の値は全体に占める部分とは限りません。図だけで因果も決まりません。"],{caption:"資料の質問に合わせて図を選ぶ",columns:["知りたいこと","記録","図の候補"],rows:[["水位は時間でどう変わるか","時刻と水位","折れ線で時間順を保つ"],["雨と水位の関係","同じ時刻の雨量と水位","散布図で二つの数を位置に置く"],["増水した回数","水位が入る範囲ごとの件数","ヒストグラムで値の幅ごとに数える"],["番所ごとの連絡件数","名前ごとの件数","棒の長さを比較する"]]}),
 buckets:step(["値４を両方に数え、６件より多くなるままにする","両方の棒に、件数でなく手元の数の合計を書く","二つの棒を件数３と３にする。区間の端と、最後の８を含める規則を示す"],2,["二つの区間にはまたがらないようにします。ここでは４は二つ目です。","この場面では値の合計でなく、観測の件数を示します。","ヒストグラムは、決めた境目に沿って、一つの値を一つの区間に数えます。端の扱いを先に決めます。"],{caption:"記録を二つの範囲に数える",columns:["記録","水位の範囲","入れる値"],rows:[["2、2、3、4、5、8","0以上4未満","2、2、3"],["同じ６つの値","4以上8以下","4、5、8"]]}),
 sample:step(["見える点が少なければ、どんな方法でも山の高さは変わらない","１点おきにすると４点だが、８の山が消える。山が大切なら区間の最大も残す","１点おきで山の８が残るので、全点と変わらない"],1,["省く点をどう選ぶかで山を保てるかが変わります。","読む点数が減ると表示は軽くできますが、この標本では第４刻の山を見逃します。区間の最小・最大を取るなら全点を調べる代わりに山を保てます。","第４刻の値は省略されています。"],{caption:"８刻の水位を表示する",columns:["時刻","水位","第１・３・５・７刻だけ表示"],rows:[["1","3","表示"],["2","3","省略"],["3","3","表示"],["4","8","省略"],["5","3","表示"],["6","3","省略"],["7","3","表示"],["8","3","省略"]]}),
};
import {drawNoticeLogicTable} from "./garden-notice-logic.js";

export function drawWaterSeries(container, plot) {
  drawNoticeLogicTable(container, plot);
  if (!plot) return;
  const values = plot.rows.map(([, value]) => Number(value));
  const figure = document.createElement("figure");
  figure.className = "garden-output-example";
  const caption = document.createElement("figcaption");
  caption.textContent = "実線は全時刻、破線は第１・３・５・７刻のみ。表にも各時刻の値を示します。";
  const canvas = document.createElement("canvas");
  canvas.className = "garden-projection-example";
  canvas.width = 330;
  canvas.height = 160;
  canvas.setAttribute("aria-hidden", "true");
  const context = canvas.getContext("2d");
  if (!context) return;
  figure.append(caption, canvas);
  container.append(figure);
  context.fillStyle = "#fff7e5";
  context.fillRect(0, 0, canvas.width, canvas.height);
  const xAt = index => 33 + index * 38;
  const yAt = value => 129 - value * 12;
  context.fillStyle = "#302617";
  context.font = "15px sans-serif";
  for (const height of [0, 4, 8]) context.fillText(String(height), 12, yAt(height) + 4);
  values.forEach((_, index) => context.fillText(String(index + 1), xAt(index) - 3, 150));
  function drawLine(points, color, dashes) {
    context.strokeStyle = color;
    context.lineWidth = 3;
    context.setLineDash(dashes);
    context.beginPath();
    points.forEach(([index, value], offset) => {
      if (offset === 0) context.moveTo(xAt(index), yAt(value));
      else context.lineTo(xAt(index), yAt(value));
    });
    context.stroke();
  }
  const readings = values.map((value, index) => [index, value]);
  drawLine(readings, "#16584a", []);
  drawLine(readings.filter(([index]) => index % 2 === 0), "#784421", [7, 5]);
}
