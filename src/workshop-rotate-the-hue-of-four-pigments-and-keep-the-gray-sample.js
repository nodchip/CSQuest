function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const rotateGlazedPigments={
 hue:step(["１は緑、２はマゼンタ、３は緑の系統、４は同じ灰色","１も２も青。色相はいつも120°に置き換える。４も青になる","１と２は暗くするだけ。４は彩度1になる"],0,["元の色相に120°を足します。0→120、180→300、30→150。彩度0の灰色は、色相を回しても同じ画素値です。","同じ値に置く処理と、元の色相に角度を足す処理は違います。","彩度とVを変えないので、灰色のままです。"],{caption:"四色の見本。色相H、彩度S、明るさの値V",columns:["見本","もとのH/S/V","操作"],rows:[["１ 赤","0° / 1 / 1","色相を+120°"],["２ 水色","180° / 1 / 1","色相を+120°"],["３ 橙","30° / 0.5 / 0.8","色相を+120°"],["４ 灰","色相なし / 0 / 0.45","他の見本と同じ処理"]]}),
 measure:step(["色相を変えたら、全画素の見える明るさが必ず同じだと判断する","360°を越える色相はすべて0°にし、灰色だけ彩度を上げる","角度が360°を越えれば一周して戻る。SとVは同じか確かめ、見える明るさは別に調べる"],2,["HSVのVをそろえるだけでは、色による明るさの差は残ります。","360°の余りを取れば色相の間隔を保てます。","色相は一周する角度です。HSVのVはこの色空間での値で、目に見える明るさの測定とは異なります。"],{caption:"色を変えた前後を確認する",columns:["確認する値","値の扱い","見え方で気を付けること"],rows:[["H（色相）","0°から360°で一周","元の色相から角度を足す"],["S（彩度）とV（値）","この操作では固定","同じVでも違う色は同じ明るさに感じるとは限らない"],["RGB","色の出力で使う","灰色は R=G=B"]]}),
};
import {drawNoticeLogicTable} from "./garden-notice-logic.js";
import {hsvRgb} from "./image-hue.js";

const pigmentSamples=[
  {label:"見本１",h:0,s:1,v:1},
  {label:"見本２",h:180,s:1,v:1},
  {label:"見本３",h:30,s:0.5,v:0.8},
  {label:"見本４",h:0,s:0,v:0.45},
];

export function drawPigmentHue(container,plot) {
  drawNoticeLogicTable(container,plot);
  const figure=document.createElement("figure");
  figure.className="garden-output-example";
  const caption=document.createElement("figcaption");
  caption.textContent="四色の見本を左から１〜４の順に並べます。色相だけを回せます。";
  const canvas=document.createElement("canvas");
  canvas.width=224;
  canvas.height=58;
  canvas.className="garden-projection-example";
  canvas.setAttribute("aria-hidden","true");
  const context=canvas.getContext("2d");
  const controls=document.createElement("div");
  controls.className="actions";
  const values=document.createElement("p");
  values.setAttribute("role","status");
  const buttons=[];
  const options=[[0,"元の色"],[120,"色相を120度進める"],[-120,"色相を120度戻す"]];
  function apply(shift) {
    const mapped=pigmentSamples.map(({h,s,v})=>hsvRgb(h+shift,s,v));
    if(context) {
      context.fillStyle="#f8f2de";
      context.fillRect(0,0,224,58);
      for(const [index,rgb] of mapped.entries()) {
        context.fillStyle="rgb("+rgb.join(" ")+")";
        context.fillRect(4+56*index,6,48,46);
      }
    }
    values.textContent="色相の変化 "+shift+"度。"+mapped.map((rgb,i)=>pigmentSamples[i].label+"のRGBは "+rgb.join("、")).join("。")+"。";
    buttons.forEach((button,i)=>button.setAttribute("aria-pressed",String(shift===options[i][0])));
  }
  for(const [shift,name] of options){
    const button=document.createElement("button");
    button.type="button";
    button.textContent=name;
    button.addEventListener("click",()=>apply(shift));
    buttons.push(button);
    controls.append(button);
  }
  figure.append(caption);
  if(context)figure.append(canvas);
  figure.append(controls,values);
  container.append(figure);
  apply(0);
}
