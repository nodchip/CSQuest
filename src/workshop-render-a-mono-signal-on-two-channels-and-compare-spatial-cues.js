function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const stereoPanningAndSpatialCues={
 observe:step(["左寄りでは左、右寄りでは右が大きく、中央では両方が同じになる","音源が一つなら、左寄りと右寄りのチャンネルはいつも同じ","中央を表すには、どちらか片方をゼロにする"],0,["この等電力パンの例では、左右が相補的に変わります。中央では同じ大きさ、左右の端へ近づくほど片方が強くなります。","一つの音でも左右の配分を変えられます。","中央の二つの振幅は同じです。"],{caption:"一定のモノラルの試験信号を振ったときのピーク",columns:["位置","左チャンネル","右チャンネル"],rows:[["左寄り：−0.75","約0.981","約0.195"],["中央：0","約0.707","約0.707"],["右寄り：0.75","約0.195","約0.981"]]}),
 review:step(["イヤホンを用意したので、聴覚に頼らない案内は不要とする","左右のパンで表すことと、距離や上下・前後などの手がかりを増やす設計を分けて試す","左右の出力の大きさだけで、音源の距離と高さを常に正しく決められると考える"],1,["合図の意味は聴覚に頼らず確認できるようにします。","空間音響は左右の大きさに加え、時間差、方向依存の周波数、反射などを扱います。模型で確認した範囲を分け、同じ用件を文字等でも扱います。","同じ左右の配分で距離や高さが違う音を区別できるとは限りません。"],{caption:"配分だけで分からないこと",columns:["手がかり","別の設計で使われること"],rows:[["左右の大きさ","２チャンネルの配分を変える"],["到達の時間と周波数","耳の位置や頭の形により手がかりが変わる"],["反射や遮蔽","距離や前後・高さの判断に必要な場合がある"]]}),
};
import {drawNoticeLogicTable} from './garden-notice-logic.js';

export async function spatialStereoPeaks(pan){
 const audio=new OfflineAudioContext(2,128,44100);
 const mono=audio.createBuffer(1,128,44100);
 mono.getChannelData(0)[16]=1;
 const source=audio.createBufferSource();
 source.buffer=mono;
 const panner=audio.createStereoPanner();
 panner.pan.setValueAtTime(pan,0);
 source.connect(panner);
 panner.connect(audio.destination);
 source.start();
 const buffer=await audio.startRendering();
 return [0,1].map(channel=>buffer.getChannelData(channel).reduce((max,x)=>Math.max(max,Math.abs(x)),0));
}

export function drawSpatialStereoTrial(container,plot){
 drawNoticeLogicTable(container,plot);
 const figure=document.createElement('figure');
 figure.className='garden-output-example';
 const caption=document.createElement('figcaption');
 caption.textContent='音を鳴らさず、一つの試験信号を左右へ分けて大きさを測ります。';
 const actions=document.createElement('div');
 actions.className='actions';
 const status=document.createElement('p');
 status.setAttribute('role','status');
 status.textContent='向きを選ぶと、左右のチャンネルを計算します。';
 let revision=0;
 for(const [position,pan] of [['左寄り',-.75],['中央',0],['右寄り',.75]]){
  const button=document.createElement('button');
  button.type='button';
  button.textContent=position+'へ振る';
  button.addEventListener('click',async()=>{
   const request=++revision;
   try{
    const [left,right]=await spatialStereoPeaks(pan);
    if(request===revision)status.textContent=`${position}。左 ${left.toFixed(3)}、右 ${right.toFixed(3)}。`;
   }catch{
    if(request===revision)status.textContent='この端末では音の計算を実行できません。上の表で確認できます。';
   }
  });
  actions.append(button);
 }
 figure.append(caption,actions,status);
 container.append(figure);
}
