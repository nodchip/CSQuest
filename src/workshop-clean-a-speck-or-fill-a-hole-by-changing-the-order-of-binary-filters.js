function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const emblemOperationOrder={
 order:step(["左に収縮→膨張を使う。右に膨張→収縮を使う","左に膨張だけを使い、右に収縮だけを使う","どちらも収縮→膨張で、中央の穴は必ず埋まる"],0,["収縮してから膨張するオープニングは孤立点を消せます。この構造要素では左の中心の十字が残ります。膨張してから収縮するクロージングでは、右の穴が埋まります。","膨張だけでは孤立点を広げ、収縮だけでは右の部分をさらに減らします。","右の絵に収縮を先に使うと、十字全体が塗られた場所がなく、模様が消えます。"],{caption:"上下左右と自分を使う十字の構造要素。画像の外は0",columns:["絵","目指す歪みの修正","残したいもの"],rows:[["左：端に孤立点のある3×3の紋章","端の点を消す","紋章の中心を残す"],["右：中央に穴のある3×3の紋章","中央の穴を埋める","小さな紋章を残す"]]}),
 structure:step(["端の外は常に1として扱う。十字と四角はすべて同じ結果になる","四角では斜めにも広がり、収縮では合格する条件が厳しくなる。枠が変わると端の結果も確認する","四角の方が膨張で減り、収縮では増える。操作順と端は関係ない"],1,["斜めの点も使うかどうかで結果が変わります。","近隣を増やすと膨張で値を見つけやすく、収縮では全部が1という条件を満たしにくくなります。端を0にする処理では、画像からはみ出す部分も結果に影響します。","膨張と収縮で、値を採る規則が逆です。"],{caption:"構造要素を大きくすると変わること",columns:["構造要素","膨張で調べる条件","収縮で調べる条件"],rows:[["十字の５画素","一つでも1","全部が1"],["四角の９画素","一つでも1","全部が1"],["画像の端","この実装では範囲外0","途中の結果も同じ画像範囲"]]}),
};
import {drawNoticeLogicTable} from "./garden-notice-logic.js";
import {morphCurrent} from "./morph-sequence.js";

export function drawMorphComparison(container,plot){
  drawNoticeLogicTable(container,plot);
  const figure=document.createElement("figure");
  figure.className="garden-output-example";
  const caption=document.createElement("figcaption");
  caption.textContent="左は端に点のある紋章、右は中央に穴のある紋章です。元の絵と処理後を切り替えられます。";
  const canvas=document.createElement("canvas");
  canvas.width=216;
  canvas.height=104;
  canvas.className="garden-projection-example";
  canvas.setAttribute("aria-hidden","true");
  const ctx=canvas.getContext("2d");
  const actions=document.createElement("div");
  actions.className="actions";
  const status=document.createElement("p");
  status.setAttribute("role","status");
  const modes=[
    ["元の絵",[]],
    ["収縮してから膨張",["erode","dilate"]],
    ["膨張してから収縮",["dilate","erode"]],
  ];
  const controls=[];
  function show(mode){
    const [name,operations]=modes[mode];
    const samples=["noise","hole"].map(id=>morphCurrent(id,operations));
    if(ctx){
      ctx.fillStyle="#fbf1d8";
      ctx.fillRect(0,0,216,104);
      for(const [index,mask] of samples.entries()){
        for(let y=0;y<7;y++)for(let x=0;x<7;x++){
          ctx.fillStyle=mask[y][x]?"#376352":"#f7e8c9";
          ctx.fillRect(5+111*index+x*14,4+y*14,13,13);
        }
      }
    }
    const [noise,hole]=samples;
    const counts=samples.map(mask=>mask.flat().filter(Boolean).length);
    status.textContent=name+"。左 "+counts[0]+"画素、右 "+counts[1]+"画素。左上の点は"+
      (noise[0][0]?"残っています。":"消えています。")+" 右の中央は"+(hole[3][3]?"埋まっています。":"空白です。");
    controls.forEach((button,i)=>button.setAttribute("aria-pressed",String(i===mode)));
  }
  for(let i=0;i<modes.length;i++){
    const button=document.createElement("button");
    button.type="button";
    button.textContent=modes[i][0];
    button.addEventListener("click",()=>show(i));
    controls.push(button);
    actions.append(button);
  }
  figure.append(caption);
  if(ctx)figure.append(canvas);
  figure.append(actions,status);
  container.append(figure);
  show(0);
}
