function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const webStandardsNoticeReview={
 observe:step(["濃い文字が満たす。薄い文字は4.5:1に届かない","薄い文字の値は３を越すので、普通の大きさの文字の基準も満たす","薄い文字と濃い文字の値を足せば、両方が別々に基準を満たす"],0,["文字と背景の組ごとに測ります。普通の文字の基準と、大きい文字などの条件を区別します。","この見本で求めるのは4.5:1です。","基準は実際に表示する組に適用します。"],{caption:"文字の対比の点検",columns:["見本","文字と背景の対比"],rows:[["薄い文字","#949494 と白、約3.03:1"],["濃い文字","#333333 と白、約12.63:1"],["比べる基準","ここでは普通の大きさの文字を4.5:1以上とする"]]}),
 review:step(["対比・名前・操作を試した結果を基準に照らし、この見本で確認した範囲と未確認の範囲を明記する","色の対比が通ったので、すべてのページのキーボード操作や読み上げも完全だと認定する","キーボードで操作できれば、名前と変化を誰がどう知るかは調べなくてよい"],0,["測定、キーボード操作、意味の確認は別の検査です。試した環境と対象を残します。","一部の確認は、標準全体や他のページの適合を保証しません。","名前や結果の変化も、利用できるかどうかに影響します。"],{caption:"見本を操作して確かめる範囲",columns:["確認","記録"],rows:[["操作の名前と役割","二つのボタンの名前が異なり、その機能の意味を伝えられる"],["キーボード","Tab キーでボタンを順に選べて、押したあとに何が変わったか分かる"],["今回の範囲","この部品と、この表示・操作。実サイト全体は別途点検が必要"]]}),
};
import {drawNoticeLogicTable} from './garden-notice-logic.js';

export function drawNoticeAccessibilityChecks(container,plot){
 drawNoticeLogicTable(container,plot);
 const figure=document.createElement('figure');
 figure.className='garden-output-example';
 const label=document.createElement('figcaption');
 label.textContent='白い背景の見本を選び、普通の文字の基準4.5:1と比べます。';
 const sample=document.createElement('p');
 sample.setAttribute('aria-hidden','true');
 sample.style.backgroundColor='#fff';
 sample.textContent='出航予定 09:10';
 const actions=document.createElement('div');
 actions.className='actions';
 const status=document.createElement('p');
 status.setAttribute('role','status');
 function show(color,channel){
  sample.style.color=color;
  const rgb=channel/255;
  const luminance=rgb<=0.04045?rgb/12.92:((rgb+0.055)/1.055)**2.4;
  const ratio=1.05/(luminance+0.05);
  status.textContent='出航予定 09:10。対比は '+ratio.toFixed(2)+':1。'+(ratio>=4.5?'基準を満たします。':'基準に届きません。');
 }
 for(const [name,color,channel] of [['薄い文字を点検する','#949494',148],['濃い文字を点検する','#333333',51]]){
  const button=document.createElement('button');
  button.type='button';
  button.textContent=name;
  button.addEventListener('click',()=>show(color,channel));
  actions.append(button);
 }
 figure.append(label,actions,sample,status);
 container.append(figure);
 show('#949494',148);
}
