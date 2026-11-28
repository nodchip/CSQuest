function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const ledSwitchCircuit={
 switch:step(["ボタンをつなぎ、低い入力を押した状態にすると点灯。離すと電圧が高くなり消える","高い入力が押した状態なので、離している間だけ点灯させる","LEDを押しボタンの代わりにし、入力をつながなくても反応させる"],0,["プルアップでは離した入力が高く、押すと低くなります。制御部がその状態を判断して、別の出力に点灯を指示します。","ここでは押した時の入力が低くなるつなぎ方です。","状態を読む入力と電気を流す出力の役割は異なります。"],{caption:"試作の入力は、押していないときに高くなるようにする",columns:["状態","入力で読む電圧","制御部で決めること"],rows:[["押していない","高い（プルアップ）","LEDを消す"],["押している","低い（０ V側とつながる）","LEDを点灯"],["入力がつながっていない","正しい押下を読み取れない","動かない理由を表示"]]}),
 drive:step(["LEDの電流は約3.9 mA。負荷の電流が大きければ、出力の範囲と駆動回路を確かめる","LEDの電流は3.3÷330=10 mAと決まる。順電圧は無関係","制御部が高い電圧を返せば、どの大きさの負荷でも直接動く"],0,["抵抗に掛かるのはこの近似では1.3 Vなので、1.3÷330 Aです。出力は信号で、負荷に電力を渡す条件は別に確認します。","LEDにも約2.0 V掛かる仮定です。抵抗だけの電圧は1.3 Vです。","出力が供給できる電流や制御回路は部品によって違います。"],{caption:"出力の先につないだ部品に対して、必要なものを選ぶ",columns:["対象","模型で与えた値","設計の判断"],rows:[["LEDの例","3.3 V出力、順電圧2.0 V、直列の抵抗330 Ω","抵抗の電圧差を使って電流を見積もる"],["出力の範囲を越える負荷","制御信号は小さい","必要な駆動段や電源を別に確認"]]}),
};
import {drawNoticeLogicTable} from "./garden-notice-logic.js";

export function drawVirtualLed(container,plot) {
  drawNoticeLogicTable(container,plot);
  const figure=document.createElement("figure");
  figure.className="garden-output-example";
  const caption=document.createElement("figcaption");
  caption.textContent="ボタンを制御部につなぎ、押した状態と離した状態を比べられます。";
  const canvas=document.createElement("canvas");
  canvas.width=160;
  canvas.height=76;
  canvas.className="garden-projection-example";
  canvas.setAttribute("aria-hidden","true");
  const context=canvas.getContext("2d");
  const controls=document.createElement("div");
  controls.className="actions";
  const wire=document.createElement("button");
  wire.type="button";
  wire.textContent="制御部につなぐ";
  const input=document.createElement("button");
  input.type="button";
  input.textContent="スイッチを押した状態にする";
  const status=document.createElement("p");
  status.setAttribute("role","status");
  let connected=false, pressed=false;
  function show(){
    const lit=connected&&pressed;
    if(context){
      context.fillStyle="#f4e7cc";
      context.fillRect(0,0,160,76);
      context.fillStyle=lit?"#e6951d":"#413f36";
      context.beginPath();
      context.arc(80,37,22,0,2*Math.PI);
      context.fill();
    }
    wire.setAttribute("aria-pressed",String(connected));
    input.setAttribute("aria-disabled",String(!connected));
    input.setAttribute("aria-pressed",String(pressed));
    status.textContent=connected?
      (pressed?"入力は低い電圧。LEDは点灯。":"入力は高い電圧。LEDは消灯。") :
      "配線を選ぶと、入力とLEDを試せます。";
  }
  wire.addEventListener("click",()=>{connected=!connected;pressed=false;show();});
  input.addEventListener("click",()=>{if(connected){pressed=!pressed;show();}});
  controls.append(wire,input);
  figure.append(caption);
  if(context)figure.append(canvas);
  figure.append(controls,status);
  container.append(figure);
  show();
}
