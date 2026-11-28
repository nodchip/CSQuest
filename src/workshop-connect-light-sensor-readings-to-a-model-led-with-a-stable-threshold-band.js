function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const embeddedSensorActuatorLantern={
 observe:step(["点く、点いたまま、消える。400のときは直前の状態を保つ","点く、消える、点く。毎回の値が前と違えば灯りを変える","三回とも消える。初めの状態はどの入力でも変わらない"],0,["点ける境目と消す境目を分けると、境目の近くでわずかに値が変わっても点灯を繰り返しにくくなります。","境目を越えたかを見るので、値が変わっただけで反転しません。","300で点きます。"],{caption:"この灯りの二つの境目",columns:["範囲","動き"],rows:[["350より小さい","暗いので点ける"],["350から450まで","前の状態を保つ"],["450より大きい","十分明るいので消す"]]}),
 review:step(["出力の指示を出したので、灯りが実際に点いたかいつでも確認する必要がない","範囲外を未確認にし、出力しようとした状態と実際の灯りも分けて点検する","数が小さいので、範囲外も必ず正常な暗さとして使う"],1,["部品が働くかどうかは別の観測で確認します。","無効な値の状態を別に扱い、観測、判断、出力の結果を確かめます。","負の値はこの観測の有効範囲にありません。"],{caption:"値と実際の出力",columns:["場所","扱い"],rows:[["測る部品","規定の範囲、単位、今の値かを確かめる"],["無効な値 −1","この模型では未確認へ移り、制御できたと扱わない"],["表示の部品","灯りへの出力と、実際に点灯したかの観測は別に確かめる"]]}),
};
import {drawNoticeLogicTable} from './garden-notice-logic.js';

export function lanternSampleStatus(raw,previous){
 if(raw<0||raw>1023)return 'unknown';
 if(raw<350)return 'on';
 if(raw>450)return 'off';
 return previous==='on'?'on':'off';
}

export function drawEmbeddedLanternSamples(container,plot){
 drawNoticeLogicTable(container,plot);
 const figure=document.createElement('figure');
 figure.className='garden-output-example';
 const caption=document.createElement('figcaption');
 caption.textContent='観測した値を模型に渡し、直前の状態が残るか確かめます。';
 const actions=document.createElement('div');
 actions.className='actions';
 const output=document.createElement('p');
 output.setAttribute('role','status');
 output.textContent='最初は消灯です。';
 let state='off';
 const viewNames={on:'点灯',off:'消灯',unknown:'未確認'};
 for(const [label,value] of [['観測300を渡す',300],['観測400を渡す',400],['観測460を渡す',460],['無効な観測を渡す',-1]]){
  const button=document.createElement('button');
  button.type='button';
  button.textContent=label;
  button.addEventListener('click',()=>{
   const before=viewNames[state];
   state=lanternSampleStatus(value,state);
   output.textContent='観測 '+value+'。'+before+' → '+viewNames[state]+'。';
  });
  actions.append(button);
 }
 figure.append(caption,actions,output);
 container.append(figure);
}
