function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const wovenFrequencyBands={
 bands:step(["低域を残すと平均と大きな濃淡が残る。高域だけでは細かい市松が−24と+24になる","低域は細かい市松だけを残し、高域は平均128を残す","高域だけを残すと元の絵と同じ明るさがすべての画素で残る"],0,["符号のある成分を戻すと低域は128を中心に±32、高域は平均0で±24になります。高域の図へ足す128は見えるようにする表示だけの値です。","周波数0は一様な平均です。短い間隔で変わる市松は高域です。","高域だけにすると平均と大きな濃淡は消えます。"],{caption:"周波数を調べた16×16の模様。明度の平均は128",columns:["成分","周波数の位置","元の模様での役割"],rows:[["一様な明るさ","中央の周波数0","全画素へ128"],["ゆるやかな波","横の±1の組、縦0","左右の大きな濃淡、振れ幅32"],["細かい市松","横8、縦8","隣で明暗が交互、振れ幅24"]]}),
 implement:step(["周波数を対になる形で選び、逆変換する。一定の絵が０になり、元の模様が合成で戻るか確かめる","片方の周波数だけを必ず残す。虚部が出てもすぐ捨てれば結果は元と同じ","高域を強めるには平均だけを保存し、逆変換しない"],0,["正と負の周波数を対として扱うと、逆変換が実数になります。一定画像と、低域と高域を分けられる模様で検査します。","片方の周波数だけ残すと、逆変換で虚部を含む場合があります。","一様な平均は周波数０なので、細かい模様は残りません。"],{caption:"実数の絵に両側の波を残して戻す",columns:["調べること","実装に使う規則","確かめること"],rows:[["高域通過","低い周波数と平均を０にする","同じ明るさだけの絵では出力が０"],["離散フーリエ変換","実数の入力は複素共役の対を持つ","対は一緒に残すか一緒に捨てる"],["逆変換","フィルタ後の画素へ戻す","低域と高域を足すと元の濃淡が戻る"]]}),
 evaluate:step(["高域の絵はノイズを常に減らすので、高域だけで最もきれいと決める","低域と高域の画素値に別々の表示倍率を掛け、元の数値は比べない","大きな濃淡と細部を別に評価し、同じ表示で比べる。負の値を表示する変換も記録する"],2,["急な変化を残す処理は、小さなノイズを残す場合もあります。","表示の倍率を変えると、画素値の大小を図だけでは比べにくくなります。","どちらの処理が良いかは、残したい特徴で変わります。図のための明るさの調整と、実際に出た数値を分けて確認します。"],{caption:"同じ領域を見ながら二種類のフィルタを比べる",columns:["知りたい特徴","低域を残す","高域を残す"],rows:[["模様の大きな濃淡","残る","消える"],["細かな市松","消える","残る"],["実際の写真の細部","高域と一緒に弱まる場合がある","境界とノイズが両方残る場合がある"]]}),
};
const clothSide=16;
const clothArea=clothSide**2;
const clothInput=Array.from({length:clothArea},(_,i)=>{
  const x=i%clothSide,y=Math.floor(i/clothSide);
  return 128+32*Math.cos(x*Math.PI/8)+24*(-1)**(x+y);
});

function transformClothGrid(values,sign){
  return Array.from({length:clothArea},(_,k)=>{
    const u=k%clothSide,v=Math.floor(k/clothSide);
    let re=0,im=0;
    for(let i=0;i<clothArea;i++){
      const x=i%clothSide,y=Math.floor(i/clothSide);
      const angle=sign*2*Math.PI*(u*x+v*y)/clothSide;
      const c=Math.cos(angle), s=Math.sin(angle);
      re+=values[i].re*c-values[i].im*s;
      im+=values[i].re*s+values[i].im*c;
    }
    return {re,im};
  });
}

export function clothFrequencyImages(input=clothInput){
  const original=transformClothGrid(input.map(re=>({re,im:0})),-1);
  const zero={re:0,im:0};
  const distance=index=>Math.min(index,clothSide-index);
  const closeToOrigin=k=>Math.hypot(distance(k%clothSide),distance(Math.floor(k/clothSide)))<=2;
  const low=original.map((value,k)=>closeToOrigin(k)?value:zero);
  const high=original.map((value,k)=>closeToOrigin(k)?zero:value);
  const recover=values=>transformClothGrid(values,1).map(value=>value.re/clothArea);
  const unpaired=transformClothGrid(original.map((value,k)=>k===1?value:zero),1);
  return {original:input,low:recover(low),high:recover(high),spectrum:original,
    unpaired:unpaired.map(value=>value.re/clothArea),
    unpairedImaginaryPeak:Math.max(...unpaired.map(value=>Math.abs(value.im/clothArea)))};
}

import {drawNoticeLogicTable} from "./garden-notice-logic.js";

export function drawClothFrequency(container,plot){
  drawNoticeLogicTable(container,plot);
  const samples=clothFrequencyImages();
  const figure=document.createElement("figure");
  figure.className="garden-output-example";
  const caption=document.createElement("figcaption");
  caption.textContent="横方向の大きな明暗の波に、小さな市松模様を重ねた１６×１６の見本です。";
  const canvas=document.createElement("canvas");
  canvas.width=canvas.height=176;
  canvas.className="garden-projection-example";
  canvas.setAttribute("aria-hidden","true");
  const context=canvas.getContext("2d");
  const actions=document.createElement("div");
  actions.className="actions";
  const status=document.createElement("p");
  status.setAttribute("role","status");
  const options=[["original","元の模様"],["low","低い周波数を残す"],["high","高い周波数を残す"]];
  const buttons=[];
  function show(mode){
    const array=samples[mode];
    const offset=mode==="high"?128:0;
    if(context){
      array.forEach((value,i)=>{
        const gray=Math.max(0,Math.min(255,Math.round(value+offset)));
        context.fillStyle="rgb("+gray+" "+gray+" "+gray+")";
        context.fillRect(11*(i%clothSide),11*Math.floor(i/clothSide),11,11);
      });
    }
    const [min,max]=[Math.min(...array),Math.max(...array)].map(Math.round);
    const name=options.find(([key])=>key===mode)[1];
    status.textContent=name+"。計算した画素は "+min+" から "+max+"。"+
      (offset?"負の値も見えるよう、図の表示だけ128を足します。":"図は計算した明るさを使います。");
    buttons.forEach((button,i)=>button.setAttribute("aria-pressed",String(mode===options[i][0])));
  }
  for(const [key,label] of options){
    const button=document.createElement("button");
    button.type="button";
    button.textContent=label;
    button.addEventListener("click",()=>show(key));
    buttons.push(button);
    actions.append(button);
  }
  figure.append(caption);
  if(context)figure.append(canvas);
  figure.append(actions,status);
  container.append(figure);
  show("original");
}
