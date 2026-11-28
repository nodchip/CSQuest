function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const designClimateSciencePlay={
 observe:step(["短い期間と長い平均を見比べ、条件を一つずつ変えて模型が応答する理由を考える","一番寒い年だけを選んで、長い変化と原因が分かったことにする","短い年の揺れをすべて消し、現実の次の年の気温もこの模型で予報できるとする"],0,["長い変化の上に短い変動が重なります。どの期間と条件を比べたかを示します。","一つの年の値だけで長い変化を決められません。","単純な模型で説明できる範囲と現実の予報を分けます。"],{caption:"観測の長さ",columns:["記録","見えること"],rows:[["一つの日や年","天気や短い揺れ"],["異なる数十年の平均","温度の長い動き。同じ場所・条件や観測法を確認する"],["模型で調べる条件","入るエネルギーと宇宙へ出るエネルギー。温室効果ガスの量を変えたときの反応"]]}),
 review:step(["画面を開いた回数に点を与え、気候の記録を読めるかは調べない","一つの選択に点を出すが、他の年や条件で理由を確かめない","予想して模型を試し、別の観測記録で理由を選べるか確かめる。遊んだ時間は別に記録する"],2,["遊び続けたことは理解の確認と区別します。","別の条件でも使える考え方を調べます。","点を得たことだけでなく、別の記録でも科学的な理由を選べるか確かめます。"],{caption:"遊びと学びを確かめる",columns:["段階","課題"],rows:[["予想","同じ温度で出ていくエネルギーが減ると、最初の収支はどうなるか"],["試す","入る量を変えず、出る量の違いで収支と長い平均の傾向を比べる"],["説明","短い寒い年が起きても、温室効果ガスと長期の温暖化の説明と両立することを選ぶ"]]}),
};
import {drawNoticeLogicTable} from './garden-notice-logic.js';

export function valleyEnergyBalance(moreGreenhouseGas){
 const incoming=240;
 const outgoing=moreGreenhouseGas?234:240;
 return {incoming,outgoing,difference:incoming-outgoing};
}

export function drawValleyEnergyBalance(container,plot){
 drawNoticeLogicTable(container,plot);
 const figure=document.createElement('figure');
 figure.className='garden-output-example';
 const caption=document.createElement('figcaption');
 caption.textContent='気温をまだ同じにした単純な模型。値の単位は W/m² です。';
 const actions=document.createElement('div');
 actions.className='actions';
 const status=document.createElement('p');
 status.setAttribute('role','status');
 const buttons=['もとの大気で比べる','温室効果ガスが増えた大気で比べる'].map((label,index)=>{
  const button=document.createElement('button');
  button.type='button';
  button.textContent=label;
  button.addEventListener('click',()=>showBalance(index));
  return button;
 });
 function showBalance(index){
  const {incoming,outgoing,difference}=valleyEnergyBalance(index===1);
  buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
  status.textContent='入る '+incoming+'、出る '+outgoing+'、差 '+(difference?'＋':'')+difference+' W/m²。';
 }
 actions.append(...buttons);
 figure.append(caption,actions,status);
 container.append(figure);
 showBalance(0);
}
