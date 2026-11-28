import {createMirrorTrial,stepMirror} from './mirror-recovery.js';
import {createReplica,replicaStep} from './replica-lag.js';

function echo(value){return value===null?'読めない':String(value);}
const mirroring={
 caption:'読み取れない装置と、間違った値が広がった場合を比べる',
 columns:['困りごと','本倉庫','同じ更新を受ける複製','別に保存した控え','戻った値'],
 rows:[['failure','装置が止まる','promote'],['mistake','間違って0を記録','restore']].map(([kind,event,action])=>{
  const affected=stepMirror(createMirrorTrial(kind),'event');
  const restored=stepMirror(stepMirror(affected,'inspect'),action);
  return [event,echo(affected.primary),echo(affected.replica),echo(affected.backup),echo(restored.primary)];
 }),
};
const version={
 caption:'毎日の控えを残していても、取り直せる作業に限りがある',
 columns:['時刻','本番の二つの記録','期限で別に保管した控え'],
 rows:[
  ['日が始まる','4','4'],
  ['正しい記録を加える','8','4のまま'],
  ['誤った更新が複製にも届く','0','4のまま'],
  ['控えから戻す','4','加えた作業は、別の確かな記録があれば再適用できる'],
 ],
};
const operations=[['write','本館で値を3に書く'],['readReplica','届く前に分館で読む'],['heal','伝令を戻す'],['deliver','分館に更新を届ける']];
const pending={
 caption:'離れた分館で本館の役割を引き継ぐ前に、更新を確認する',
 columns:['状態','本館','分館'],
 rows:operations.reduce(({state,rows},[action,label])=>{
  const next=replicaStep(state,action);
  return {state:next,rows:[...rows,[label,String(next.primary),String(next.replica)]]};
 },{state:createReplica(),rows:[]}).rows,
};
const independent=1-(1-.9)**2;
const domains={
 caption:'少なくとも一台が動く、二台のための単純な模型',
 columns:['故障の関わり','一台が使える確率','少なくとも一台が使える確率'],
 rows:[
  ['独立して止まると仮定','90%',Math.round(independent*100)+'%'],
  ['同じ電源でいつも一緒に止まる場合','90%','90%'],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopKeepASpareLedgerTrials={
 mirroring:step([
  '装置が故障しても、本倉庫から同じ値を読み直し続けます。',
  '本倉庫の装置が止まったら読める複製へ切り替え、誤った値が両方に届いたら別の控えを使います。',
  'いずれの場合も新しい複製に役割を移せば、以前の値まで自然に復元されます。',
 ],1,[
  '本倉庫が読めない場合、まだ正しい値を持つ複製へ切り替えられます。',
  '故障した装置の代わりと、誤った更新より前の記録は別の役割です。',
  '同じ更新を受ける複製には、本倉庫と同じ誤りが広がる場合があります。',
 ],mirroring),
 version:step([
  '別の控えで4まで戻ります。その後の正しい追加は、残した記録を調べて戻します。',
  '控えは最新の正しい8を必ず自動で持っているので、作業記録は要りません。',
  '誤った0まで記録が同じになるよう、控えにもすべての更新を反映します。',
 ],0,[
  '控えを作った時点と、そこから後に正しく行った仕事を分けられました。',
  'この控えの最後の記録は4です。別の記録がなければ追加分は戻せません。',
  '更新が届かない別の場所に控えを保てば、誤りが広がる前に戻れます。',
 ],version),
 pending:step([
  '分館がまだ4のままでも、最後に書いた3が必ず見えると旅人へ報告します。',
  '両方をこれまで通り書込み先にして、どちらの連絡が後に来てもそのまま使います。',
  '複製へ更新が届いたか確認し、切り替えるときは前の本館でも書き続けられないようにします。',
 ],2,[
  '新しい記録が届く前に分館を使うと、以前の4が見える場合があります。',
  '切り替えの間に両方へ別の値を書くと、どちらが新しいか決められない場合があります。',
  '離れた複製の更新の遅れと、役割を切り替える時に必要な確認を見つけました。',
 ],pending),
 domains:step([
  '二台あれば同じ電源でも、違う電源でも、必ず同じ確率で使えます。',
  '独立なら二台とも止まる確率を掛け算できます。同じ電源が原因なら、二台あっても一緒に止まります。',
  '二台とも動いていなければ一台も使えないので、独立なら一台よりいつも低い確率です。',
 ],1,[
  '一緒に止まる条件があると、台数を増やすだけでは同じ効果にはなりません。',
  '複製を置く場所や電源が同じだと、同じ原因で両方を失う場合があると分かりました。',
  'この設計は、どちらか一台が動けば利用できます。',
 ],domains),
};
