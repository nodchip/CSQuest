const table=(caption,columns,rows)=>({caption,columns,rows});
const regions=[
 {name:'川の地域',eligible:120,applied:72,joined:48},
 {name:'丘の地域',eligible:30,applied:9,joined:6},
];
const totals=regions.reduce((sum,{eligible,applied,joined})=>({
 eligible:sum.eligible+eligible,applied:sum.applied+applied,joined:sum.joined+joined,
}),{eligible:0,applied:0,joined:0});
const percent=(numerator,denominator)=>`${Math.round(100*numerator/denominator)}％`;
const counts=table('同じ年の学び舎と地域の記録（架空）',['地域','対象者','申込者','参加者'],[
 ...regions.map(({name,eligible,applied,joined})=>[name,String(eligible),String(applied),String(joined)]),
 ['合計',String(totals.eligible),String(totals.applied),String(totals.joined)],
]);
const stages=table('構成の割合と、段階ごとの割合',['地域','対象者全体に占める割合','参加者全体に占める割合','対象者が申し込んだ割合','申込者が参加した割合'],regions.map(({name,eligible,applied,joined})=>[
 name,percent(eligible,totals.eligible),percent(joined,totals.joined),percent(applied,eligible),percent(joined,applied),
]));
function trial(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['確かめる案を一つ選びましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const guideLearningRoutesTrials={
 population:trial([
  '丘の参加者は六人なので、丘の対象者がどれだけいたかを考えずに、参加の割合は6％と読む',
  '丘の人は学び舎が対象にした二つの地域では150人中30人で20％。学び舎の参加者では54人中6人で約11％。地域と学び舎の構成を区別する',
  '川に比べて丘の人が少ないので、同じ年代、同じ期間の記録かどうかも、参加者全体に占める割合も確かめない',
 ],1,[
  '構成は、どの集まりの中でその人たちが何人を占めるかを考えます。学び舎の参加者全体の数は54人です。',
  '丘の人は対象の150人のうち30人で20％、参加した54人のうち6人で約11％です。比べる対象地域、年、対象にした条件をそろえて読みます。',
  '対象とする年代、期間、地域、記録が抜けていないかが、比較できるかどうかに関わります。',
 ],counts),
 steps:trial([
  '申し込んだ割合は川が72／120で60％、丘が9／30で30％。申込者が参加する割合は両方で約67％なので、この集計では差が出た申込みまでをまず調べる',
  '参加者全体に占める丘の割合が約11％なので、丘の申込者のうち約11％だけが参加したとする',
  '申込者が参加した割合が同じなら、対象者が申し込めた割合も同じと結論づける',
 ],0,[
  '申込みまでと、その後に参加するまでを分けます。この例では申込者の参加率は近く、対象者の申込率は30ポイント違います。',
  '学び舎に来た人の中で丘の出身者が占める割合と、丘で申し込んだ人を分母にした割合は違います。',
  '申込者が参加した割合は約67％です。その前の段階で、対象の人が申込みをした割合に差があります。',
 ],stages),
 cause:trial([
  '人数の差から、丘で参加しなかった全員は交通手段がなかったと言い切る',
  '聞けた一人の経験を全地域の理由として記録し、途中で申込みをやめた人や別の事情は調べない',
  '交通、料金、時間、言葉、申込画面の使い方、過去の参加条件を調べる。申し込まなかった人も含め、本人が希望する方法で話を聞く',
 ],2,[
  '差がどの段階で現れたかを知っても、なぜ差があるかは別の資料や本人の経験で確かめます。',
  '一人の声は調べるきっかけです。申込みを知らなかった人、途中でやめた人、別の方法を選んだ人も調べます。',
  '理由を複数考え、数字と関係者の声を合わせます。個人を見分けられるような少人数の集計を公開することにも注意します。',
 ],stages),
 professionals:trial([
  '職人は受付や分類の前提、選考の方法、使いやすさを見直せる。指導者として学べる機会や発言・評価の制度を整え、誰と決定するかも考える',
  '計算の道具を作る人は作業量だけを決めるので、学ぶ人が入口を使えるか、研究や雇用に参加できるかには影響しない',
  '公開する画面の印だけを変え、申込方法や、選ぶ人の決まりは職人には何もできないとする',
 ],0,[
  '設計、試験、予算、選考、研修などに関わる専門家は、障壁を減らすことも、前の条件を残してしまうこともあります。担当に応じた見直し方を考えます。',
  '入力、使う道具、残す情報や確認方法の選択でも、人がどんな機会を得られるかが変わります。',
  '開発時に確認を頼む人や、運用後の苦情と修正を受け取る人を決めることで、参加できる条件に影響します。',
 ]),
 evaluate:trial([
  '参加が増えたかを測るため、少人数の名簿を地域ごとに公開し、公開前の同意や目的を確認しない',
  '申込みを支える方法を試し、同じ対象・期間や定義で再び割合と困りごとを調べる。差が残る場合や数字に出ない意見も検討する',
  '申し込む人数が全体で前より多ければ、どの地域や条件の人も同じように参加できることが確かになったとする',
 ],1,[
  '必要なことを知るために、集計の単位、記録の公開範囲、本人の保護も決めます。',
  '割合、実際に使えた手段、負担や希望を分けて記録します。取り組みだけで理由や効果が完全に分かるとは限らないので、条件を確かめて見直します。',
  '合計の人数と、どの段階で誰が参加できなかったかを切り分けて見ます。',
 ],stages),
};
