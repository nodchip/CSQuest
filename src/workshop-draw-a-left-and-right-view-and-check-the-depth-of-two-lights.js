function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const pairedEyeProjection={
 capture:step(["手前は左122と右110で差12画素。奥は左66と右62で差4画素","手前は両方116で差0。奥は両方64で差0なので２枚は同じ","手前は差4画素、奥が差12画素。遠いほど左右で大きく動く"],0,["視点の間隔0.06 mを奥行きで割り、焦点距離を掛けると差が出ます。画面中央を同じ位置にそろえると、手前のほうが視差は大きくなります。","撮影する横位置が違うので、同じ物も違う場所へ写ります。","カメラの間隔が同じとき、距離が小さい物ほど見える位置が変わります。"],{caption:"正面を平行に向く二つのカメラ。焦点距離240画素、画面の中心x=80",columns:["灯り","場所と奥行き（m）","左右のカメラ位置"],rows:[["手前","横0.18、奥行き1.2","左−0.03 m、右+0.03 m"],["奥","横−0.24、奥行き3.6","同じ二つのカメラ"],["投影の式","80＋240×（灯りの横−カメラの横）÷奥行き","左画像と右画像を別に作る"]]}),
 display:step(["眼鏡には同期が要らない。左右を逆にしても同じ奥行きになる","左の絵を左目へ、右の絵を右目へ割り当てる。交互表示なら眼鏡と画面の時刻も合わせる","２枚を重ね、左右どちらの目にも同じものを表示すれば視差が伝わる"],1,["交互式では画面と眼鏡の時刻がずれると、片方の目に他の絵も見えることがあります。","片方の目に他の絵が漏れたり、左右が入れ替わったりすると立体感が変わります。表示方式に合わせて左右の写り方を点検します。","左右を別々に届けることで両眼の位置の違いを使えます。"],{caption:"２枚の絵を別々の目へ届ける装置",columns:["方式","左目へ届ける方法","右目へ届ける方法"],rows:[["頭部装着型","左の表示面または光学系","右の表示面または光学系"],["画面と眼鏡","たとえば左用の偏光、または左のコマだけ通す","右用の偏光、または右のコマだけ通す"]]}),
};
import {drawNoticeLogicTable} from "./garden-notice-logic.js";

function paintEye(context,eye) {
  const center=80;
  const focal=240;
  const horizontal=(x,z)=>center+focal*(x-eye)/z;
  context.fillStyle="#f7efdc";
  context.fillRect(0,0,160,112);
  context.fillStyle="#d1cdb3";
  context.fillRect(0,83,160,29);
  const objects=[
    {x:-0.24,z:3.6,y:49,radius:5,color:"#496d63"},
    {x:0.18,z:1.2,y:60,radius:10,color:"#b86629"},
  ];
  for (const {x,z,y,radius,color} of objects) {
    const screen=horizontal(x,z);
    context.strokeStyle="#624d38";
    context.beginPath();
    context.moveTo(screen,y+radius);
    context.lineTo(screen,y+radius+12);
    context.stroke();
    context.beginPath();
    context.arc(screen,y,radius,0,2*Math.PI);
    context.fillStyle=color;
    context.fill();
  }
}

export function drawStereoPair(container,plot) {
  drawNoticeLogicTable(container,plot);
  for (const [eye,label] of [[-0.03,"左の視点"],[0.03,"右の視点"]]) {
    const canvas=document.createElement("canvas");
    canvas.width=160;
    canvas.height=112;
    canvas.className="garden-projection-example";
    canvas.setAttribute("aria-hidden","true");
    const context=canvas.getContext("2d");
    if (!context) continue;
    const figure=document.createElement("figure");
    const caption=document.createElement("figcaption");
    caption.textContent=label+"から見た灯り。手前の大きな灯りは奥の灯りより位置のずれが大きくなります。";
    figure.append(caption,canvas);
    container.append(figure);
    paintEye(context,eye);
  }
}
