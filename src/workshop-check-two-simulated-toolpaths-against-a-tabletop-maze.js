function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const mazeCadCamPathCheck={
 pathMode:step(["溝に沿う甲を選ぶ。乙は短いが、工具の形が溝の外へ出る","同じ始点と終点なので乙を選ぶ。途中で溝から外れない","工具が溝からはみ出すかは先端の位置だけで決まり、太さは使わない"],0,["工具が通った立体と溝の形を比べます。甲では外へ出た体積0、直線の乙では約168.73 mm³を予定外に削る計算でした。","途中の経路が違うと、取り除く場所が変わります。","工具の通る全体を計算するため、半径も使います。"],{caption:"60×40×6 mmの台。上面から深さ２mmの溝を作る模型",columns:["経路の案","台の中の通り方","CADで溝の外に出た切削の量"],rows:[["甲","(4,4)→(28,4)→(28,20)→(50,20)→(50,34)","0 mm³"],["乙","(4,4)→(50,34) の直線","約168.73 mm³"],["前提","溝の幅4 mm、工具の半径1 mmの模型","曲がる順と工具の全体を比較"]]}),
 commands:step(["位置の基準、上へ離れる動き、溝をたどる指令、終了を順に検査する","G90を増分の指定と見なす。座標は前の位置にすべて足す","最初にM2を置き、残りの指令は終了後に動くようにする"],0,["指令の種類と順を分け、工具を上げる移動、深さを変える移動、溝に沿う移動、終了が設計と合うか比較します。","この指令列は原点を基準にします。前の位置からの増分ではありません。","終了の指令が先に来ると、後の動きがそのプログラムで実行されません。"],{caption:"計算機で検査した経路の一部を読む",columns:["指令","固定模型での役割","確認すること"],rows:[["G90","原点からの位置で指す","移動の増分と混同しない"],["G0","この模型では上面より上へ上げ、移動する","仮定したz=8で台の上のz=6と離れる"],["G1","指定した速さで直線を進む","加工する深さと各曲がり角の座標"],["M2","プログラムの終了","最後に上へ上げて終わる"]]}),
 verify:step(["読み直すと指令が一個少ないので、加工の曲がり角が必ず一つ消えたと判断する","CADで台が作れたので、実際にもすべて安全に動くと決める","名前や件数だけでなく、単位、座標、順、工具の通る範囲を再度照合する"],2,["件数だけでは、単位指定か作業の移動か区別できません。","実際の工具、固定、機械での確認は、この形と指令の照合の外にあります。","保存後も動きに関係する座標や順と、設計する形が合うかを確認します。この模型では単位の扱いが変わり、動く指令は残りました。"],{caption:"FreeCADの記録を保存して読み直す",columns:["記録","読み取れたもの","確かめること"],rows:[["保存前","単位の指定を含む11指令","原点、座標、深さ、終了"],["読込後","座標はmmで維持、単位指定を除く10指令","位置、送り、終了は一致"],["形と経路を照合","台の形が有効、甲の溝外は0","固定や実機との干渉は別の条件"]]}),
};
import {drawNoticeLogicTable} from "./garden-notice-logic.js";

const channelRoute=[[4,4],[28,4],[28,20],[50,20],[50,34]];

export function drawMazePlan(container,plot){
  drawNoticeLogicTable(container,plot);
  const figure=document.createElement("figure");
  figure.className="garden-output-example";
  const caption=document.createElement("figcaption");
  caption.textContent="溝の上面図。折れ曲がった実線が設計の溝です。二つの工具の進み方を切り替えます。";
  const canvas=document.createElement("canvas");
  canvas.width=278;
  canvas.height=194;
  canvas.className="garden-projection-example";
  canvas.setAttribute("aria-hidden","true");
  const context=canvas.getContext("2d");
  const status=document.createElement("p");
  status.setAttribute("role","status");
  const actions=document.createElement("div");
  actions.className="actions";
  const plans=[
    {label:"溝に沿って進む",points:channelRoute,excess:"0",dash:[]},
    {label:"始点から終点へまっすぐ進む",points:[channelRoute[0],channelRoute.at(-1)],excess:"168.73",dash:[7,4]},
  ];
  const buttons=[];
  function trace(points){
    context.beginPath();
    for(const [index,[x,y]] of points.entries()){
      const px=19+4*x,py=175-4*y;
      if(index===0)context.moveTo(px,py);
      else context.lineTo(px,py);
    }
    context.stroke();
  }
  function show(i){
    const {label,points,excess,dash}=plans[i];
    if(context){
      context.fillStyle="#fcf0d6";
      context.fillRect(0,0,278,194);
      context.strokeStyle="#8e6b49";
      context.lineWidth=1.5;
      context.strokeRect(19,15,240,160);
      context.lineJoin="round";
      context.lineCap="round";
      context.setLineDash([]);
      context.lineWidth=16;
      context.strokeStyle="#c7b290";
      trace(channelRoute);
      context.setLineDash(dash);
      context.lineWidth=4;
      context.strokeStyle=i===0?"#385e4f":"#a64531";
      trace(points);
    }
    status.textContent=label+"。溝からはみ出して削る量は "+excess+" mm³。";
    buttons.forEach((button,j)=>button.setAttribute("aria-pressed",String(j===i)));
  }
  for(const [i,{label}] of plans.entries()){
    const button=document.createElement("button");
    button.type="button";
    button.textContent=label;
    button.addEventListener("click",()=>show(i));
    buttons.push(button);
    actions.append(button);
  }
  figure.append(caption);
  if(context)figure.append(canvas);
  figure.append(actions,status);
  container.append(figure);
  show(0);
}
