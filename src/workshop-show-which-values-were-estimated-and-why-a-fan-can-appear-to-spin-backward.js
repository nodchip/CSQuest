function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const estimateAndAliasingDisclosure={
 missing:step(["測った２点と、欠けた時刻を示す。11を描くなら推定と書き、滑らかにした図の元の値も見られるようにする","空白に11を入れ、測った値と同じ印にする。図が滑らかなら実際に急な変化はなかったとする","７時は測れなかったので0と記し、ほかの点も同じとみなす"],0,["欠けた時刻には測れた値がありません。補完した値や、滑らかに変えた値の作り方を示せば、図から分かる範囲を読めます。","線形に補完した11が本当に起きた値とは限りません。","測定されなかったことは、値が0だったこととは違います。"],{caption:"風の記録を図にして展示する",columns:["時刻","記録の値","扱い"],rows:[["６時","8","測った値"],["７時","値がない","両側を直線でつなぐなら11は推定"],["８時","14","測った値"]]}),
 blades:step(["羽根が３枚なら、画像を一枚見れば回転の速さと方向が決まる","二つの回り方は同じ画像列になる。画像が正しくても、本当の回転方向はこの記録だけでは決められない","正しく撮った画像なら、+80°と−40°は常にちょうど80°違って見える"],1,["静止した画像にはその間の動きがありません。","+80と−40の差は120°なので、その区間で見える羽根の位置が同じです。標本を取る間隔や、羽根に別々の目印を付けると分けられる場合があります。","羽根が同じ形で並んでいるので、空いた角度を一周分ずらしても同じです。"],{caption:"三つの同じ羽根が、画像では120°ごとに同じ形に見える",columns:["回り方の仮定","２枚の間に回る角度","画像で見える向きの変化"],rows:[["正に回る","+80°","+80°を120°ごとに折り返す"],["逆に回る","−40°","−40°を120°ごとに折り返す"],["撮影","毎秒４枚","初めは同じ向き"]]}),
};
import {drawNoticeLogicTable} from "./garden-notice-logic.js";

export function drawSampledFan(container,plot) {
  drawNoticeLogicTable(container,plot);
  const figure=document.createElement("figure");
  figure.className="garden-output-example";
  const caption=document.createElement("figcaption");
  caption.textContent="三つの羽根は同じ形です。標本を一枚進め、二つの回り方の仮定で絵を比べます。";
  const canvas=document.createElement("canvas");
  canvas.width=184;
  canvas.height=140;
  canvas.className="garden-projection-example";
  canvas.setAttribute("aria-hidden","true");
  const context=canvas.getContext("2d");
  const actions=document.createElement("div");
  actions.className="actions";
  const status=document.createElement("p");
  status.setAttribute("role","status");
  let frame=0, step=80;
  const choices=[];
  function show(){
    const physicalAngle=frame*step;
    const angle=((physicalAngle%120)+120)%120;
    if(context) {
      context.setTransform(1,0,0,1,0,0);
      context.fillStyle="#f6edd3";
      context.fillRect(0,0,184,140);
      context.translate(92,70);
      context.rotate(-angle*Math.PI/180);
      context.fillStyle="#496e60";
      for(let i=0;i<3;i++){
        context.beginPath();
        context.ellipse(25,0,27,8,0,0,2*Math.PI);
        context.fill();
        context.rotate(2*Math.PI/3);
      }
      context.fillStyle="#754d32";
      context.beginPath();
      context.arc(0,0,6,0,2*Math.PI);
      context.fill();
    }
    status.textContent=frame+"番目の標本。仮定した変化は1回 "+step+"度。画像で区別できる向きは120度ごとに同じで、今の向きは "+angle+"度。";
    choices.forEach((button,i)=>button.setAttribute("aria-pressed",String(step===[80,-40][i])));
  }
  for(const [stepSize,label] of [[80,"一回で80度進むと仮定"],[-40,"一回で40度戻ると仮定"]]){
    const button=document.createElement("button");
    button.type="button";
    button.textContent=label;
    button.addEventListener("click",()=>{step=stepSize;show();});
    choices.push(button);
    actions.append(button);
  }
  const next=document.createElement("button");
  next.type="button";
  next.textContent="次の標本を見る";
  next.addEventListener("click",()=>{frame=(frame+1)%4;show();});
  actions.append(next);
  figure.append(caption);
  if(context)figure.append(canvas);
  figure.append(actions,status);
  container.append(figure);
  show();
}
