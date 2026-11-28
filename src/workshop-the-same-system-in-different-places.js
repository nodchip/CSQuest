import {bootChainStep,createBootTrial,bootCases,bootExpectation} from './boot-chain.js';
import {createInterruptTrial,interruptStep} from './interrupt.js';
import {deviceBridgeRun} from './device-bridge.js';

const specialized={
 caption:'同じ基本機能に、用途に合わせた処理を組み合わせる',
 columns:['使う場所','よく必要になる仕事','OSや周りの機能'],
 rows:[
  ['庭の組込み制御','小さな装置で決まった時刻に処理','限られた記憶、タイマー、必要な装置の制御'],
  ['ファイルを届ける受付','いくつかの利用者へ記録を返す','保存と読取りの権限、通信、共有'],
  ['Webの受付','多数の要求に繰り返し答える','通信の窓口と、処理を待つ仕事の管理'],
  ['音声や映像','一定の間隔で音や映像を送る','再生の時刻、データを一時的にためる場所、装置'],
 ],
};
function boot(id){
 let state=createBootTrial();
 while(state.result===null){
  state=bootChainStep(id,state,'inspect');
  state=bootChainStep(id,state,bootExpectation(id,state.stage)?'allow':'block');
 }
 return state.result;
}
const startup={
 caption:'OSの機能を使う前に、起動の部品を調べる模型',
 columns:['場面','確かめるもの','結果'],
 rows:[
  ['good','起動係の署名と、動かす中心部、許可した版を確認'],
  ['badLoader','起動係に改変がないか'],
  ['badKernel','読み込む中心部に改変がないか'],
  ['oldBlocked','署名が正しくても使ってよい版か'],
 ].map(([id,detail])=>[bootCases[id].name,detail,boot(id)==='booted'?'起動':'停止']),
};
const efficiency={
 caption:'三刻かかる装置を使う間に、作業を進められるか',
 columns:['方法','別の仕事が進んだ刻','結果を取り込むまでの刻'],
 rows:['poll','interrupt'].map(mode=>{
  let state=createInterruptTrial(mode);
  while(!state.done)state=interruptStep(state,state.time===3?'service':mode==='poll'?'poll':'work');
  return [mode==='poll'?'何度も確認する':'完了の合図で知らせる',String(state.work),String(state.time)];
 }),
};
const devices={
 caption:'共通の「点灯」の頼み方を保って、新しい装置へ広げる',
 columns:['装置の条件','頼む側がすること','起きたこと'],
 rows:[
  ['A',true,false,'装置A'],
  ['B',true,false,'装置B、担当なし'],
  ['B',true,true,'装置B、担当あり'],
 ].map(([device,allowed,driver,label])=>{
  const trial=deviceBridgeRun('portable',device,allowed,driver);
  return [label,'同じ点灯を依頼',trial.lit?'点灯':'装置の担当がない'];
 }),
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopTheSameSystemInDifferentPlacesTrials={
 specialized:step([
  'どの作業も、時間や入力に関係なく、記録を保存する機能だけでよいです。',
  '組込みの制御、ファイルやWebの受付、音声の再生で必要な機能や時間の扱いを変えます。',
  '再生しながら待たされると、音声の装置はOSと無関係にいつでも間に合います。',
 ],1,[
  '制御の間隔、通信、音声データを送る間隔など、用途の違いを見ます。',
  'それぞれの仕事で必要になるOSと付近の機能を区別できました。',
  '再生が間に合うよう、装置を扱う時間やデータの用意も必要です。',
 ],specialized),
 startup:step([
  '中心部が動いてから、さかのぼって起動係を確認します。',
  '署名があるものは、許可した版に関係なく必ず動かします。',
  '起動する前に信頼できる最初の仕組みで起動係を確かめ、動かす中心部と許可した版も見ます。',
 ],2,[
  '動かし始める前に、これから使う部品の確認を行います。',
  '正規の署名があっても、古い版を許可しない条件がある場合を見ます。',
  'OSを使う前にも、信頼が必要な仕組みがあると分かりました。',
 ],startup),
 efficiency:step([
  '完了した合図で受け取る仕組みなら、待つ間に別の仕事を進められます。',
  'どちらの方式でも、装置が仕事をする三刻は、ほかに何もできません。',
  '完了を知らせるようにすると、装置の処理自体も三刻から一刻になります。',
 ],0,[
  '装置が働く時間は同じでも、別のことに使える時間を増やせました。',
  'この例では完了を知らせる方式で、三刻を別の仕事に使えます。',
  '違うのは、その間ずっと装置を確かめていたかどうかです。',
 ],efficiency),
 devices:step([
  '装置Bに替えたら、全部の利用者が違う点灯の頼み方を覚えます。',
  '共通の頼み方を保ち、同じ依頼を装置Bに渡す担当を追加します。',
  '共通の頼み方があれば、装置Bのための担当を用意しなくても必ず点きます。',
 ],1,[
  '同じ頼み方で使えるよう、装置ごとの仕事をOS側の担当へ置きます。',
  '使いやすい窓口を保って、新しい装置に対応できました。',
  '頼み方を受け取った後、装置Bに合う操作へ変える役割も必要です。',
 ],devices),
};
