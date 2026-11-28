const original=100;
const fixed=20;
const repeats=[1,2,4,8,Infinity];
function improvement(serial,workers){
 const shared=(original-serial)/workers;
 const time=serial+shared;
 return {shared,time,speedup:original/time};
}
const bound={
 caption:'同じ100拍の仕事。20拍は分けられず、残りの80拍だけを分ける',
 columns:['働き手','分けた作業','全部の時間','一人を基準にした速さ'],
 rows:repeats.map(workers=>{
  const {shared,time,speedup}=improvement(fixed,workers);
  return [Number.isFinite(workers)?workers+'人':'理想の上限',shared+'拍',time+'拍',speedup.toFixed(2)+'倍'];
 }),
};
const serial={
 caption:'分けられない部分が20拍か5拍かで、上限が変わる',
 columns:['100拍のうち分けられない部分','四人で必要な時間','四人での速さ','理想の上限'],
 rows:[20,5].map(amount=>[
  amount+'拍',improvement(amount,4).time+'拍',improvement(amount,4).speedup.toFixed(2)+'倍',improvement(amount,Infinity).speedup.toFixed(0)+'倍',
 ]),
};
const practical={
 caption:'四人に分担し、変えられない部分や連絡の方法を見直す',
 columns:['方法','分けられない仕事','分けた仕事','準備と連絡の追加','合計'],
 rows:[
  ['理想と同じ分担','20拍','20拍','0拍','40拍'],
  ['四人で連絡しながら進める','20拍','20拍','8拍','48拍'],
  ['分けられない作業を10拍に改善','10拍','20拍','8拍','38拍'],
 ],
};
const limits={
 caption:'同じ仕事量を前提にした模型で比べられる範囲',
 columns:['場面','確認すること'],
 rows:[
  ['同じ仕事を、人数を増やして早くしたい','分けられない時間と分ける時間を使う'],
  ['人数とともに注文を増やす','仕事量も変わるので、増えた条件で評価する'],
  ['連絡や待ち合わせが増える','理想の計算とは別に、分担の費用を測る'],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopTheWorkThatCannotBeSharedTrials={
 bound:step([
  '四人では100拍すべてを分けるので25拍です。',
  '四人では20拍が残り、80拍を4で分けた20拍を足して40拍です。',
  '働き手を増やすと全員が20拍を順番に行い、必ず遅くなります。',
 ],1,[
  '同時にできるのは80拍の部分です。残る20拍を足します。',
  '分けられない時間を残し、四人で速さが2.50倍になると確認しました。',
  '分けられない仕事は共通で一度行う前提です。',
 ],bound),
 serial:step([
  '20拍がどうしても残る場合の上限は5倍。5拍の場合は20倍です。',
  '人数を増やすと20拍も5拍も0へ近づくので、速さに上限はありません。',
  '100拍の総量が同じなら、分けられない割合が変わっても上限は5倍です。',
 ],0,[
  '残る時間が全体の何割かによって、理想でも達する速さが変わります。',
  '分けられない部分は人数を増やしても時間が残ります。',
  '上限は、100拍を分けられない部分の時間で割って求めます。',
 ],serial),
 practical:step([
  '連絡に8拍かかっても、四人なら理想の40拍で終わります。',
  '連絡がある方式では、分けられない作業を短くしても合計は変わりません。',
  '連絡も数えると48拍。分けられない作業を10拍へ減らすと38拍です。',
 ],2,[
  '同じ40拍の作業に、連絡の8拍が加わります。',
  '分けられない仕事が10拍減れば、他の条件が同じなら合計も10拍減ります。',
  '人数を増やす以外に、残り続ける作業を改善する効果を確かめました。',
 ],practical),
 limits:step([
  '注文も人数も増えた場合も、昔の100拍の記録だけで総時間が決まります。',
  '理想の見積りは同じ仕事量に使い、規模や連絡の費用が変わったら別に調べます。',
  '働き手の数が分かれば、仕事の内訳や持ち場への割当ては見ません。',
 ],1,[
  '新しい注文がどれだけ増え、何を分けられるかを確認します。',
  'どの条件で計算を使えるか、結果から判断できました。',
  '分担できる部分、追加する費用、使う人数を合わせて考えます。',
 ],limits),
};
