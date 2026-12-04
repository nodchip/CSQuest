function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const routeTimeDotPlotAndEffectSizes={
 observe:step(["−23秒の記録を加えると、平均と標準化した差が大きく変わる。点を残し、理由を調べる","中央の多数の点が変わらないので、平均も効果の大きさも元の値のまま","離れた点はすべて誤記だとして、理由を確かめずに消す"],0,["軸を同じにして見ると、離れた点と残りの分布を同時に読めます。平均と標準偏差の変化は標準化効果量にも表れます。","平均は離れた観測値の影響を受けます。","珍しい出来事は記録の誤りか、重要な困りごとかを確かめます。"],{caption:"同じ旅人の『従来 − 変更後』の差",columns:["記録","点で表示する値（秒）","平均 ／ 中央値","標準化した平均差 dz"],rows:[["最初の6組","6、3、4、9、2、7","5.17 ／ 5.00","1.957"],["7組","6、3、4、9、2、7、-23","1.14 ／ 4.00","0.105"]]}),
 review:step(["効果量が小さくなったので、案内は誰にも影響しないと断定する","平均と p 値だけを報告し、図は同じ見た目になるよう軸を毎回調整する","外れた値を記録した条件を調べ、点の図と平均差・中央値・効果量をまとめて示す"],2,["全体の効果の要約だけで個人への影響は決まりません。","尺度を変えると分布の見え方が変わるので、比較条件をそろえます。","視覚分析と効果量を使ってデータを探索すると、単一の平均や検定が隠す違いを調べられます。判断の範囲と除外の根拠が必要です。"],{caption:"別の資料にも残すもの",columns:["項目","手がかり"],rows:[["点の図","範囲をそろえ、単位、0の位置と方向を明記"],["数値","平均差は秒、dz は平均差を差の標本標準偏差で割った値"],["今回の記録","含めた場合と、別の条件の場合を明示して比較"]]}),
};
import {drawNoticeLogicTable} from './garden-notice-logic.js';

const observations=[[6,3,4,9,2,7],[6,3,4,9,2,7,-23],null];

export function drawRouteDifferences(container,plot){
 drawNoticeLogicTable(container,plot);
 const figure=document.createElement('figure');
 figure.className='garden-output-example';
 const caption=document.createElement('figcaption');
 caption.textContent='旅人ごとの時間差（秒）。右ほど変更後に短くなりました。';
 const canvas=document.createElement('canvas');
 canvas.width=190;
 canvas.height=100;
 canvas.className='garden-projection-example';
 canvas.setAttribute('aria-hidden','true');
 const context=canvas.getContext('2d');
 const set=document.createElement('div');
 set.className='actions';
 const status=document.createElement('p');
 status.setAttribute('role','status');
 const choices=[];
 const scale=x=>20+(x+24)*4.4;
 function show(index){
  const values=observations[index];
  if(context){
   context.fillStyle='#f6edd3';
   context.fillRect(0,0,canvas.width,canvas.height);
   context.strokeStyle='#484538';
   context.beginPath();
   context.moveTo(scale(-24),63);
   context.lineTo(scale(12),63);
   context.stroke();
   context.font='10px sans-serif';
   context.textAlign='center';
   context.fillStyle='#302f26';
   for(let x=-24;x<=12;x+=6){
    context.fillRect(scale(x),63,1,4);
    context.fillText(String(x),scale(x),79);
   }
   context.fillStyle='#264f53';
   for(const x of values){
    context.beginPath();
    context.arc(scale(x),44,3.5,0,2*Math.PI);
    context.fill();
   }
  }
  choices.forEach((button,i)=>button.setAttribute('aria-pressed',String(index===i)));
  status.textContent=`${values.length}組。各時間差は ${values.join('、')} 秒。表示範囲は -24 から 12 秒。`;
 }
 for(const [i,text] of ['最初の6組を表示','7組すべてを表示'].entries()){
  const button=document.createElement('button');
  button.type='button';
  button.textContent=text;
  button.addEventListener('click',()=>show(i));
  choices.push(button);
  set.append(button);
 }
 figure.append(caption);
 if(context)figure.append(canvas);
 figure.append(set,status);
 container.append(figure);
 show(0);
}
