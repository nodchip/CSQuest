const labels=['CPU','主記憶','保存領域','通信帯域'];
const capacity=[4,8,12,6];
const allocated=[2,3,5,3];
const requests=[
 {name:'最初の依頼',units:[2,6,4,1]},
 {name:'作業中の控えを減らす',units:[2,5,4,1]},
 {name:'届いた資料を一度に送る',units:[1,1,0,4]},
 {name:'資料を次の拍にも分けて送る',units:[1,1,0,3]},
];
function allocation({units}){
 const total=units.map((amount,index)=>allocated[index]+amount);
 const shortages=labels.filter((label,index)=>total[index]>capacity[index]);
 return {total,shortages};
}
const resources={
 caption:'資源の種類によって、量の数え方と空く時が違う',
 columns:['資源','数えるもの','仕事の例'],
 rows:[
  ['CPU','一拍に使える計算の枠','台帳の数をまとめる'],
  ['主記憶','実行中の記録に使う領域','途中の値を作業の間だけ保つ'],
  ['記憶装置','残しておくファイルが使う領域','電源を切っても台帳を保存する'],
  ['通信帯域','一拍で運べるデータ量','別の工房へ台帳の写しを送る'],
 ],
};
const attempts={
 caption:'すでに使う量がある工房で、新しい仕事の要求を合わせる',
 columns:['試すこと',...labels.map((label,index)=>label+' 上限'+capacity[index]),'上限を超えるもの'],
 rows:requests.map(request=>{
  const {total,shortages}=allocation(request);
  return [request.name,...total.map(String),shortages.join('、')||'なし'];
 }),
};
const schedules={
 caption:'限りがある資源に合わせて、必要な仕事だけを待たせる',
 columns:['要求','いま必要な量','割り当て方'],
 rows:[
  ['作業途中の記録','主記憶6、工房の空き5','先の仕事が終わるまで待つか、途中の記録量を減らす'],
  ['接続先へ送る資料','この拍の帯域4、工房の空き3','一拍に送る量を分け、残りを後で送る'],
  ['保存する完成品','保存領域4、工房の空き7','空きに保存し、終了後も割当てを残す'],
 ],
};
const release={
 caption:'使っていた資源のうち、計算の終了後に何が残るか',
 columns:['工房での操作','CPU','主記憶','保存領域','通信帯域'],
 rows:[
  ['計算して保存した直後','次の仕事へ渡せる','作業が終わり解放','作った台帳の分が残る','送らなければ次の枠は空く'],
  ['使わない台帳を正式に片付けた後','次の仕事へ渡せる','作業が終わり解放','片付けた領域が空く','送らなければ次の枠は空く'],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopGiveEachJobEnoughTrials={
 resources:step([
  '四つの制約はすべて保存領域の広さで測れます。',
  '処理に使う枠、途中で使う領域、保存し続ける領域、一定時間に送れる量に分けます。',
  '主記憶に残したものだけが、作業の終了後も必ず保存され続けます。',
 ],1,[
  '一拍にできる処理や送信の量と、確保した領域の広さは別です。',
  '計算、途中の値、保存、通信に必要な量を別々に数えられました。',
  '主記憶はこの依頼の実行中だけ保持し、完成した台帳は記憶装置へ保存します。',
 ],resources),
 attempts:step([
  'CPUが上限なので、計算の枠だけを空けます。',
  'どの合計も上限に収まるため、最初の依頼をこのまま実行できます。',
  '主記憶が合計9で上限8を超えるので、最初の依頼はそのまま始められません。',
 ],2,[
  'CPUの合計は4で上限に収まります。別の数を比較します。',
  '主記憶はすでに3使い、新たに6必要です。合計が上限を超えます。',
  '空いている量と追加で必要な量を資源ごとに合わせ、足りないものを見つけました。',
 ],attempts),
 schedules:step([
  '足りない資源に合わせ、途中の記録を減らすか待ち、送信は複数の拍に分けます。',
  '主記憶が足りなくても、帯域を空ければ主記憶の空きが増えます。',
  '先に保存した台帳をこっそり消し、どの依頼もその場で通します。',
 ],0,[
  '必要な資源が空くよう、仕事ごとに順や使う量を調整できました。',
  '帯域を空けても、実行中に保持できる記録量は増えません。',
  '既に割り当てた保存領域を守って、新しい仕事の方法を調整します。',
 ],schedules),
 release:step([
  '計算が完了したら、記憶装置に保存した台帳も一緒に消します。',
  '計算後はCPUと作業用の主記憶が空きます。保存領域は台帳を片付けるまで使い続けます。',
  '一回通信で使った帯域は取り戻せず、その工房は二度と送信できません。',
 ],1,[
  'CPUと主記憶を再び使える時点と、ファイルがある期間は違います。',
  '資源ごとの割当てに終わりを決め、残すデータを守れました。',
  '帯域は一定時間に使える量なので、次の時間には再び割り当てられます。',
 ],release),
};
