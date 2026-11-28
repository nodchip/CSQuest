import {createProtection,setProtection,testProtection} from './layered-protection.js';
import {bootExpectation,bootCases} from './boot-chain.js';

const checkpoints={
 caption:'同じ台帳を守るために、どの境界で確認するか',
 columns:['記録を使う道','必要な保護','受付の権限だけで間に合うか'],
 rows:[
  ['オフラインの保存媒体','保存してある内容の暗号化と鍵の管理','受付が動かない場所で読まれる場合がある'],
  ['OSより前の起動','信頼できる仕組みから、使う部品と署名を確認','受付が動き始める前の問題を扱う'],
  ['利用者から依頼を受ける窓口','本人と対象ごとの許可を確認','依頼を代理する側の権限と区別する'],
 ],
};
const boot={
 caption:'起動の部品、中心部、使ってよい版を別々に確かめる',
 columns:['部品の状態','起動係の確認','中心部の確認','版の確認'],
 rows:['good','badLoader','badKernel','oldBlocked'].map(id=>{
  let stopped=false;
  const outcomes=['loader','kernel','version'].map(stage=>{
   if(stopped)return '未到達';
   stopped=!bootExpectation(id,stage);
   return stopped?'停止':'通過';
  });
  return [bootCases[id].name,...outcomes];
 }),
};
const boundary={
 caption:'窓口の処理には台帳を読む権限がある。依頼者の許可は別に確認する',
 columns:['依頼した人','頼んだ対象','その人の許可を調べた結果'],
 rows:[
  ['管理係','担当する記録','許可'],
  ['作業係','自分の担当の記録','許可'],
  ['作業係','ほかの担当者の記録','拒否'],
  ['本人を確認できない人','担当だと名乗った記録','拒否'],
 ],
};
const combinations=[['受付だけ',['api']],['保存と起動だけ',['disk','boot']],['三つの境界すべて',['api','disk','boot']]];
const tests={
 caption:'保護をどこに置くかで、守れる場所が変わる',
 columns:['保護を置いた場所','保存の内容','起動の部品','受付の権限'],
 rows:combinations.map(([label,controls])=>{
  let state=createProtection();
  for(const control of controls)state=setProtection(state,control,true);
  return [label,...['disk','boot','api'].map(id=>testProtection(state,id).results[id]==='blocked'?'防ぐ':'確認が足りない')];
 }),
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopBeforeTheGateStartsWorkingTrials={
 checkpoints:step([
  'OSで読んでよい人を決めたら、保存媒体を電源から離しても内容はいつも同じように守られます。',
  '受付だけでなく、動いていない装置の保存内容や、受付より前に動く部分にも保護を置きます。',
  '起動が終わったかだけを記録し、どの部品を動かしたか考えません。',
 ],1,[
  '停止している装置では、受付が読み取りの可否を確かめられない場合があります。',
  '同じ記録でも、受付の外にある二つの境界を見つけました。',
  '起動の段階で、使おうとしている部品の確認も必要です。',
 ],checkpoints),
 boot:step([
  '起動する前から信頼できる検査を行い、後の部品や使える版へ順に確認を伝えます。',
  'OSが起動した後で最初に動いた仕組みを信頼するか決めます。',
  '中心部が正しい場合は、改変された起動係も検査を飛ばして使います。',
 ],0,[
  '最初から確認したものだけに、次の段階を任せると分かりました。',
  'OSより先に動く部品は、OSの受付だけでは確かめきれません。',
  '先の確認で止まった場合、次の部品を動かさずに調べます。',
 ],boot),
 boundary:step([
  '窓口に全台帳を読む権限があるので、受けた依頼はすべて通します。',
  '本人を確認したら、台帳についての許可は窓口で見ません。',
  '窓口は、自分が読めるかに加えて、依頼者が対象を読んでよいか確かめます。',
 ],2,[
  '代理して実行できることと、依頼者がしてよいことは別です。',
  '本人を確認できても、別の担当者の記録には権限が必要です。',
  '窓口が持つ権限を、頼んだ人の権限として使わずに済みました。',
 ],boundary),
 tests:step([
  '受付に権限の検査を置けば、どの部品を動かすかも自動で確かめられます。',
  '保存、起動、受付の保護をそれぞれ置き、どの境界で拒否するか確かめます。',
  '媒体の保護と起動を確かめれば、窓口から読む人は自由にして構いません。',
 ],1,[
  '起動する部品の確認は、受付が動く前に置く条件です。',
  '一つの境界を確かめても、ほかの境界には別の保護が必要だと分かりました。',
  '記録を依頼した人が何をしてよいかも、窓口で確認します。',
 ],tests),
};
