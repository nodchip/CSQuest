function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const bodyGestureCommand={
 recognize:step(["450msで１回合図。上げたままでは繰り返さず、下げてから次の合図を待つ","0msと200msで１回ずつ。目立つ位置に上がるとすぐ合図する","700msで２回目も合図し、確信度の低い1150msの記録もすぐ使う"],0,["0msで候補となり、400msを越えた最初の450msで一回合図します。この例では手が肩から0.1m未満まで下がると次の合図を待ちます。","一瞬の高さで合図すると、通り過ぎた動きでも間違って発火します。","手を上げたままでは繰り返しません。記録が不確かなら継続時間を数えません。"],{caption:"手が肩より0.2m以上高い記録を400ms以上続けたら合図する",columns:["時刻","肩からの高さ","確信度"],rows:[["0ms","0.25m","0.92"],["200ms","0.24m","0.90"],["450ms","0.26m","0.91"],["700ms","0.27m","0.93"],["900ms","0.06m","0.94"],["1150ms","0.24m","0.45（使わない）"]]}),
 measure:step(["出した合図は全部正しい。取りこぼしと誤発火は成功に足す","正解が８件あるので、どの人でも同じ動きができるとみなす","実際の合図の８／10を拾い、出した合図の８／10が正しい。姿勢や隠れ方を変え、押しボタンも用意する"],2,["意図しない合図が２件出ています。","相手や状況が変わると、結果も変わることがあります。","取りこぼしと誤発火は別の問題です。位置、動かしやすさ、見え方を変えて試し、撮影を使わなくても同じ操作ができるようにします。"],{caption:"別の一組の試験で合図の正しさを確認する",columns:["記録","件数","次に比較するもの"],rows:[["意図した合図で動いた","8件","信号を正しく出せた回数"],["意図した合図で動かなかった","2件","取りこぼし"],["合図のつもりがないのに動いた","2件","誤って動いた回数"]]}),
};
import {drawNoticeLogicTable} from "./garden-notice-logic.js";

const waveRecords=[
  {time:0,offset:0.25,confidence:0.92},
  {time:200,offset:0.24,confidence:0.90},
  {time:450,offset:0.26,confidence:0.91},
  {time:700,offset:0.27,confidence:0.93},
  {time:900,offset:0.06,confidence:0.94},
  {time:1150,offset:0.24,confidence:0.45},
];

function processSample(state,sample) {
  if(sample.confidence<0.8)return {...state,since:null};
  if(sample.offset<0.1)return {...state,since:null,held:false};
  if(state.held)return state;
  if(sample.offset<0.2)return {...state,since:null};
  const since=state.since??sample.time;
  if(sample.time-since<400)return {...state,since};
  return {since:null,held:true,count:state.count+1};
}

export function drawGesturePlayback(container,plot) {
  drawNoticeLogicTable(container,plot);
  const controls=document.createElement("div");
  controls.className="actions";
  const label=document.createElement("p");
  label.setAttribute("role","status");
  const next=document.createElement("button");
  next.type="button";
  next.textContent="次の記録を読む";
  const direct=document.createElement("button");
  direct.type="button";
  direct.textContent="手を上げず合図する";
  const reset=document.createElement("button");
  reset.type="button";
  reset.textContent="最初の記録に戻す";
  const initial={since:null,held:false,count:0};
  let position=0,state=initial;
  function show(message){
    label.textContent=message+" 合図した回数 "+state.count+"。";
    next.setAttribute("aria-disabled",String(position===waveRecords.length));
  }
  next.addEventListener("click",()=>{
    if(position===waveRecords.length)return;
    const sample=waveRecords[position++];
    state=processSample(state,sample);
    show(sample.time+" ms。手の高さ "+sample.offset.toFixed(2)+" m、確信度 "+sample.confidence.toFixed(2)+"。");
  });
  direct.addEventListener("click",()=>{
    state={...state,count:state.count+1};
    show("ボタンで合図しました。");
  });
  reset.addEventListener("click",()=>{position=0;state=initial;show("最初の記録を待っています。");});
  controls.append(next,direct,reset);
  container.append(controls,label);
  show("最初の記録を待っています。");
}
