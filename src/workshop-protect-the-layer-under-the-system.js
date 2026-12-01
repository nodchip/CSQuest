import {firmwareLayersState} from './firmware-layers.js';
import {deviceGuardEvaluate} from './device-guards.js';

const bootAgain=['reinstall','boot','inspect'];
const firmware={
 caption:'起動後に確認した状態を、起動を支える層と分ける模型',
 columns:['状態','どこを信頼できる状態へ戻したか','起動後のOSの結果'],
 rows:[
  ['disk',bootAgain,'OSの保存領域だけ'],
  ['firmware',bootAgain,'OSの保存領域だけ'],
  ['firmware',[...bootAgain,'recover',...bootAgain],'起動を支える層と、OSの保存領域'],
 ].map(([id,history,recovery])=>{
  const state=firmwareLayersState(id,history);
  return [id==='disk'?'OSの側だけに問題があった':'起動を支える層にも問題があった',recovery,state.osBad?'問題が残った':'模型の検査を通った'];
 }),
};
const guests={
 caption:'仮想マシンを、CPU、主記憶、装置の境界ごとに分けて考える',
 columns:['境界','守る対象','対策の役割'],
 rows:[
  ['仮想CPUとホスト','誰が特権機能を引き受けるか','ハイパーバイザーがゲストとホストの処理を分ける'],
  ['CPUで参照する記憶','ゲストごとに使える物理メモリ','ゲストの番地を割り当てた場所に対応させる'],
  ['装置からの記憶への直接の操作','ゲストに割り当てた装置と記憶の範囲','装置が読み書きできる番地を、例えば IOMMU の見本の仕掛けで制限する'],
 ],
};
const devices={
 caption:'装置への依頼の許可と、装置が記憶を直接使う範囲',
 columns:['検査','自分に許された操作','別の担当への操作','装置が割当て外の記憶を使うか'],
 rows:[0,1,2,3].map(mask=>{
  const {own,other,rogue}=deviceGuardEvaluate(mask);
  return [['なし','窓口で認可','装置からの参照範囲','両方'][mask],own?'使える':'使えない',
   other?'通ってしまう':'拒否',rogue?'使えてしまう':'拒否'];
 }),
};
const base=1000;
const perBoundary=4;
const costs={
 caption:'境界での確認一回に4周期かかると仮定した性能模型',
 columns:['仕事の種類','保護の処理が起きた回数','増える周期','全体の周期'],
 rows:[['同じ仕事を長く続ける',2],['別の処理へ何度も切り替える',20]].map(([name,checks])=>[
  name,String(checks),String(checks*perBoundary),String(base+checks*perBoundary),
 ]),
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopProtectTheLayerUnderTheSystemTrials={
 firmware:step([
  'OSを入れ直せば、起動前の保護にも問題がなくなったと決めます。',
  '入れ直すたび問題が出ても、起動を支える層は確認しません。',
  '起動する前の層も別に確かめ、信頼できる方法で保護と復旧を行ってからOSの状態を見ます。',
 ],2,[
  'OSより前に動く部品は、OSの再設置では置き換わらない場合があります。',
  '起動する部分とOSの領域を分けて調べます。',
  'OSを入れ直したことと、起動を支える場所が安全かを分けられました。',
 ],firmware),
 guests:step([
  '仮想マシンのCPU、記憶、装置で、それぞれホストや別のゲストを守る範囲を決めます。',
  '仮想マシンを一つ作ったら、実際の装置の読取り範囲は確かめません。',
  'ゲストの中にユーザーを作れば、ゲストからホストまでどの操作も自動で止まります。',
 ],0,[
  'ゲストが使える記憶領域と、別の装置から触れる範囲も考えられました。',
  '装置からの直接の操作はCPUからの操作と別の境界でも調べます。',
  'ホストとゲストをまたぐ処理は、仮想マシンを扱う側でも管理します。',
 ],guests),
 devices:step([
  '窓口で認可すれば、故障した装置が割当て外の記憶を使うことも必ず止められます。',
  '窓口の認可と装置の記憶への参照範囲を両方確認し、自分の仕事だけできるようにします。',
  '装置が使う記憶を制限すれば、窓口は別の担当者の要求も受け付けて構いません。',
 ],1,[
  '認可は依頼の確認です。装置そのものの動作に対する範囲も必要です。',
  '依頼と装置の二つの境界に保護を置けました。',
  '装置が使える範囲だけでは、窓口の操作に依頼者の許可があるか決められません。',
 ],devices),
 costs:step([
  '同じCPUなので、境界で保護のために何度処理しても全体の時間は同じです。',
  '読み取りの許可だけを確かめれば、ハードウェアやファームウェアの弱点への対策は要りません。',
  'ハードウェアへの対策で境界の処理が増える場合があり、何度通るかで費用を比べます。',
 ],2,[
  '境界を通る回数と、保護に使う追加の時間を分けて測ります。',
  'OSより下の仕組みの影響があるため、機器とOSの両方で対策します。',
  '安全を保つ設定のまま、仕事が通る境界によって性能の影響が変わると分かりました。',
 ],costs),
};
