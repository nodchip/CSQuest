export const basic={build:20,run:14};
export const tuned={build:40,run:6};
export const cost=(plan,repeats)=>plan.build+plan.run*repeats;
const totals={
 caption:'翻訳を一度行い、同じ処理を1回または10回使った場合',
 columns:['実行回数','軽い翻訳の合計','時間を掛けて翻訳する合計'],
 rows:[1,10].map(repeats=>[String(repeats),cost(basic,repeats)+' J',cost(tuned,repeats)+' J']),
};
const efficiency={
 caption:'結果を同じに保ち、処理や翻訳の重複を減らす',
 columns:['方法','考えること'],
 rows:[
  ['作った部品を使い回す','入力や対象が変わっていないか確かめる'],
  ['処理に不要な動きを省く','同じ結果に保ち、実行と準備を含む費用を比べる'],
  ['測る条件をそろえる','入力、実行回数、電力と時間、含める装置を決める'],
 ],
};
export const emitted=(energy,gramsPerKwh)=>(energy/3600000*gramsPerKwh).toFixed(4)+' g';
const carbon={
 caption:'同じ100 Jを使っても、電力の供給の違いで推定する排出量は変わる',
 columns:['電力1 kWh当たりの排出量','使うエネルギー','運転中の推定排出量'],
 rows:[360,90].map(intensity=>[intensity+' g','100 J',emitted(100,intensity)]),
};
const boundary={
 caption:'どこまで測ったかを記録してから比較する',
 columns:['区分','記録に入れる例'],
 rows:[
  ['翻訳と実行','各時間と、その間に電力を使った範囲'],
  ['装置や配布','対象なら待機、記憶装置、データ転送の電力'],
  ['製造・更新','装置を製造、更新する分を入れる場合は別のデータが必要'],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopEnergyAcrossALanguageToolTrials={
 totals:step([
  '実行1回でも10回でも、軽い翻訳の合計が小さいです。',
  '1回なら軽い翻訳の34 J、10回なら準備をする方の100 Jが小さくなります。',
  '翻訳の電力は無関係なので、実行1回分だけを比べます。',
 ],1,[
  '実行回数が多いときは、毎回かかる費用の差が大きくなります。',
  '翻訳に使うエネルギーと繰り返す実行を分け、合計を選べました。',
  '準備と使う回数を同じ範囲に含めて比べます。',
 ],totals),
 efficiency:step([
  '同じ結果を保ち、作った部品の再利用や不要な処理の省略を試します。',
  '速く終わるように、求める値を少し変えます。',
  '同じ部品に見えれば、入力や対象が変わっても古いものを使います。',
 ],0,[
  '動作を保って重複する作業を減らす条件を選べました。',
  '実行の目的に必要な値を保って費用を比べます。',
  '対象や入力の前提が変わったら、部品の再利用が可能か確かめます。',
 ],efficiency),
 carbon:step([
  '同じエネルギーなら、供給する電気によらず排出量も同じです。',
  '90 g/kWhの方が360 g/kWhより推定排出量が多いです。',
  '同じ100 Jでも、電力の排出量が違えば、推定排出量は0.0100 gと0.0025 gになります。',
 ],2,[
  '使用した量に、電力の供給に応じた排出量を掛けます。',
  '供給する電力1 kWh当たりの排出量を、使った量に対して当てはめます。',
  '電力の供給によって、同じ使用量でも推定結果が変わると分かりました。',
 ],carbon),
 boundary:step([
  '結果が同じで短時間なら、翻訳や配布も含む全ての電力が必ず少なくなります。',
  '何を測ったかをそろえ、含めていない待機、装置、製造などを必要に応じて別に確認します。',
  '小さな例の推定だけで、言語全体の環境への影響が分かります。',
 ],1,[
  '時間だけではエネルギーは決まらず、電力と対象の範囲が必要です。',
  '測った範囲と、比較に必要な他の資料を確認できました。',
  '仕事、使う機械、電力の出所などで結果が変わる場合があります。',
 ],boundary),
};
