function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const WorkshopVisualizationPipeline={
 maps:step(["観測は位置を互いに保った地図、荷物は場所の近さを使わず受け取り所ごとに比べる棒にする","観測は値の順にだけ並べ、元の場所を捨てる。荷物も位置を決めず地図に置く","どちらも値があるので、その場所やまとまりが違うかを調べる必要はない"],0,["科学データでは、現象の位置関係を保つと近い場所を比較できます。抽象的な集計では、名前ごとの値を見比べる表示が役立ちます。","観測を大きさ順にすると、どこが近いかや、地図の形が失われます。","同じ数字でも、空間の位置が必要か、分類別に比べたいかで表示が変わります。"],{caption:"観測点と受け取り所にある二つのデータ",columns:["種類","場所または名前","値"],rows:[["観測","左上 (0,1)","4"],["観測","右上 (1,1)","2"],["観測","左下 (0,0)","6"],["観測","右下 (1,0)","9"],["荷物の数","A、B、C","8、3、5"]]}),
 structure:step(["元の記録を用途に合う単位にそろえ、場所や未測定の違いを保持してから表示する","何も分からない値はすべて０にし、重複は荷物や観測が多かった証拠とする","並べ方を変えるだけにして、値の単位や記録の重複は調べない"],0,["資料の一行が何を表すかを決め、正しい単位に分けます。次に、表示で必要な場所や集計を作れます。","未測定は０とは異なり、重複は観測が増えたことを意味しません。","正しい値に整えてから視覚表現へ対応づけます。"],{caption:"観測の記録を、表示に使う形にそろえる",columns:["元の行","情報","扱い"],rows:[["同じ観測点の同じ時刻を二重送信","地点・時刻が一致","同じ測定の複製なら一つにする"],["数値がない観測","地点・時刻は分かる","未測定の印を残す"],["荷物の記録","受け取り所と荷物の番号","受け取り所ごとに同じ荷物を一度数える"]]}),
 scale:step(["どの値も異なる色だけで示し、順番や未測定の印は付けない","図の縦と横を決める前に、場所の座標を取り除く","位置、濃さ、長さを用途に割り当て、未測定と０を別に示す"],2,["色だけでは、順番や違いが読み取れない人もいます。数値なども使えます。","空間上の分布を見せたい場合、場所の座標が必要です。","値と位置、形、色、長さなどを対応づけます。尺度や単位を明示すると、どの変化が図に現れるか分かります。"],{caption:"手元の値を、図の何に結び付けるか",columns:["データ","視覚表現の例","注意点"],rows:[["観測の場所","図の横と縦の位置","地図の座標を保つ"],["観測の値","一方向に変わる濃さと数値","未測定を最小値と混同しない"],["荷物の数","共通の０から伸びる棒","受け取り所の名前を添える"]]}),
 view:step(["月の絞り込みを、元の全記録の削除として実行する","移動・拡大と、データの絞り込み、対象の選択を区別し、どこを表示しているかを示す","拡大した場所の値だけが元の記録として残ると判断する"],1,["元の記録を残したまま、表示範囲を切り替えられます。","表示の拡大や移動では元の値を変えません。絞り込みと選択では、どの対象を図や表に出すかを変更します。","拡大は見方の変化で、元の測定値の選り分けではありません。"],{caption:"画面に何を見せるかを変える",columns:["行いたいこと","操作","データへの影響"],rows:[["別の場所を見たい","地図を横へ移動","見える範囲を変える"],["一部を詳しく見たい","拡大","視点の大きさを変える"],["一つの月の記録だけを見たい","絞り込み","表示する対象を選ぶ"],["一つの観測点を照合したい","その点を選択","関連する表の行を示す"]]}),
};
import {drawNoticeLogicTable} from "./garden-notice-logic.js";

export function drawVisualizationSamples(container, plot) {
  drawNoticeLogicTable(container, plot);
  if (!plot) return;
  const figure = document.createElement("figure");
  figure.className = "garden-output-example";
  const caption = document.createElement("figcaption");
  caption.textContent = "測定値（左）は場所の並びに、荷物の数（右）は受け取り所ごとに表示。";
  const canvas = document.createElement("canvas");
  canvas.className = "garden-projection-example";
  canvas.width = 360;
  canvas.height = 185;
  canvas.setAttribute("aria-hidden", "true");
  figure.append(caption, canvas);
  const context = canvas.getContext("2d");
  if (!context) return;
  container.append(figure);
  context.fillStyle = "#fff7e5";
  context.fillRect(0, 0, 360, 185);
  context.fillStyle = "#302617";
  context.font = "15px sans-serif";
  context.fillText("観測点", 30, 28);
  context.fillText("受け取り所の荷物", 201, 28);
  const sites = plot.rows.slice(0, 4).map(([, , value], index) => ({
    column: index % 2,
    row: Math.floor(index / 2),
    value,
  }));
  for (const {column, row, value} of sites) {
    const x = 30 + column * 61, y = 41 + row * 59;
    context.fillStyle = "#f0d5a0";
    context.fillRect(x, y, 54, 52);
    context.fillStyle = "#302617";
    context.fillText(String(value), x + 22, y + 31);
  }
  const [, categories, totals] = plot.rows[4];
  const labels = categories.split("、");
  totals.split("、").map(Number).forEach((value, index) => {
    const y = 42 + index * 40;
    context.fillStyle = "#895522";
    context.fillRect(220, y, 10 * value, 22);
    context.fillStyle = "#302617";
    context.fillText(labels[index], 201, y + 16);
    context.fillText(String(value), 226 + 10 * value, y + 16);
  });
}
