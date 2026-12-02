function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const designAccompaniment={
 observe:step(["0と1.0秒に低い音を短く鳴らし、0.5秒と1.5秒は休む","0と0.5秒を同じ拍として低い音を鳴らし、1.0秒は休む","0秒から2秒まで同じ低音を切れ目なく鳴らす"],0,["１分に120拍なら１拍は0.5秒です。拍の位置とそれぞれの休みを保ちます。","第２拍と第３拍の時刻を確認します。","指定された休みが失われます。"],{caption:"４拍の合図",columns:["拍","始まりと元の節"],rows:[["１","0秒。鐘が鳴る"],["２","0.5秒。鐘が鳴る"],["３","1.0秒。鐘が鳴る"],["４","1.5秒。鐘は休み"]]}),
 review:step(["低い音を一番大きくし、値が最大を超えたらそのまま鳴らす","伴奏の強さを下げ、拍と休みが保たれ、重なる音が強すぎないことを確かめる","鐘の音を消し、伴奏だけが同じ時刻に鳴るようにする"],1,["重なった結果が出力範囲を超えないようにします。","拍の合わせ方と重ねる音の強さを別に確かめます。","元の節も同時に聞こえる設計です。"],{caption:"二つの音が重なるとき",columns:["部品","調べること"],rows:[["元の鐘","音の高さ、鳴り始めと休みを保つ"],["伴奏","低い音を短く鳴らし、強さを小さくする"],["重なる音","出力の最大値、拍の位置、休みを合わせて確認する"]]}),
};
import {drawNoticeLogicTable} from './garden-notice-logic.js';

const beatLength=0.5;
const melody=[660,550,740,0];
const accompaniment=[330,0,220,0];

function scheduleBellParts(audio,origin,withAccompaniment,notes=accompaniment,volume=0.05,scale=1){
 function addNotes(notes,volume){
  notes.forEach((frequency,index)=>{
   if(!frequency)return;
   const start=origin+index*beatLength;
   const tone=audio.createOscillator();
   tone.frequency.value=frequency;
   const envelope=audio.createGain();
   envelope.gain.setValueAtTime(0,start);
   envelope.gain.linearRampToValueAtTime(volume*scale,start+0.02);
   envelope.gain.linearRampToValueAtTime(0,start+0.26);
   tone.connect(envelope).connect(audio.destination);
   tone.start(start);
   tone.stop(start+0.27);
  });
 }
 addNotes(melody,0.09);
 if(withAccompaniment)addNotes(notes,volume);
}

let activeBellPreview;
export async function playBellPhrase(beats,volume){
 const previous=activeBellPreview;
 const audio=new AudioContext();
 activeBellPreview=audio;
 try{
  if(previous&&previous.state!=='closed')previous.close().catch(()=>{});
  await audio.resume();
  const notes=melody.map((_,index)=>beats.includes(index+1)?(index<2?330:220):0);
  scheduleBellParts(audio,audio.currentTime+0.03,true,notes,volume,Math.min(1,0.20/(0.09+volume)));
  await new Promise(resolve=>setTimeout(resolve,2030));
 }finally{
  if(activeBellPreview===audio)activeBellPreview=undefined;
  if(audio.state!=='closed')await audio.close();
 }
}

export async function measureBellAccompaniment(){
 const sampleRate=48000;
 const render=async withAccompaniment=>{
  const audio=new OfflineAudioContext(1,2*sampleRate,sampleRate);
  scheduleBellParts(audio,0,withAccompaniment);
  return (await audio.startRendering()).getChannelData(0);
 };
 const [lead,mixed]=await Promise.all([render(false),render(true)]);
 const altered=[];
 let peak=0;
 for(let index=0;index<mixed.length;index++){
  peak=Math.max(peak,Math.abs(mixed[index]));
  if(Math.abs(lead[index]-mixed[index])>0.001)altered[Math.floor(index/(sampleRate*beatLength))]=true;
 }
 return {beats:melody.flatMap((_,i)=>altered[i]?[i+1]:[]),peak};
}

export function drawBellAccompaniment(container,plot){
 drawNoticeLogicTable(container,plot);
 const figure=document.createElement('figure');
 figure.className='garden-output-example';
 const caption=document.createElement('figcaption');
 caption.textContent='音を重ねた結果を測るか、小さな音で約２秒聞けます。';
 const actions=document.createElement('div');
 actions.className='actions';
 const status=document.createElement('p');
 status.setAttribute('role','status');
 status.textContent='伴奏を入れる予定は第１拍と第３拍です。';
 const check=document.createElement('button');
 check.type='button';
 check.textContent='伴奏の拍と大きさを測る';
 check.addEventListener('click',async()=>{
  try{
   const {beats,peak}=await measureBellAccompaniment();
   status.textContent='伴奏がある拍は '+beats.join('・')+'。全体の振幅の最大は '+peak.toFixed(3)+'。';
  }catch{
   status.textContent='この環境では音を測れません。上の表で拍を確かめられます。';
  }
 });
 const listen=document.createElement('button');
 listen.type='button';
 listen.textContent='鐘と伴奏を聞く';
 listen.addEventListener('click',async()=>{
  listen.disabled=true;
  try{
   await playBellPhrase([1,3],0.05);
  }catch{
   status.textContent='この環境では音を聞けません。上の表で拍を確かめられます。';
  }finally{
   listen.disabled=false;
  }
 });
 actions.append(check,listen);
 figure.append(caption,actions,status);
 container.append(figure);
}
