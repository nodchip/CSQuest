import {performanceModes,performanceState} from './latency-throughput.js';

const reception={
 caption:'四件が同時に着いたときの一件ずつの完了時刻',
 columns:['受付方式','各依頼の遅延','平均遅延','すべて終わる時刻'],
 rows:Object.entries(performanceModes).map(([key,{name,times}])=>{
  const end=Math.max(...times);
  const result=performanceState(key,end);
  return [name,times.join('・'),result.mean.toFixed(1)+'拍',end+'拍'];
 }),
};
const timeSamples=[
 ['受付A',[...Array(19).fill(2),50]],
 ['受付B',[...Array(19).fill(4),12]],
];
function percentile(values,ratio){
 const ordered=values.toSorted((a,b)=>a-b);
 return ordered[Math.ceil(ordered.length*ratio)-1];
}
const distribution={
 caption:'二つの受付で、それぞれ20件の応答を測った例',
 columns:['受付','平均遅延','95%が終わる時刻','99%が終わる時刻'],
 rows:timeSamples.map(([name,values])=>[
  name,(values.reduce((sum,value)=>sum+value,0)/values.length).toFixed(1)+'拍',
  percentile(values,.95)+'拍',percentile(values,.99)+'拍',
 ]),
};
const throughput={
 caption:'同じ10拍の間に返事を出した件数と成功数',
 columns:['受付','返事をした件数','失敗','成功 / 1拍','失敗の割合'],
 rows:[['受付A',50,2],['受付B',60,12]].map(([name,replies,errors])=>[
  name,String(replies),errors+'件',((replies-errors)/10).toFixed(1)+'件',(errors/replies*100).toFixed(0)+'%',
 ]),
};
const metrics={
 caption:'調べたいことに合わせて、使う指標を選ぶ',
 columns:['調べたいこと','比較する指標','何を一緒に確認するか'],
 rows:[
  ['ほとんどの旅人はどれだけ待つか','遅延の分布','同じ種類の依頼と待ちが長い例'],
  ['この時間に何件を運べるか','成功した件数 / 時間','同じ期間と到着の速さ、失敗数'],
  ['注文を増やすと列が積もるか','枠を使う割合と列の長さ','注文の増え方と終えた件数'],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopMeasuresThatAnswerTheQuestionTrials={
 reception:step([
  '全員が受け取る時刻だけで、全員の遅延を同じとします。',
  '一件ずつの受付は平均2.5拍、まとめる受付は平均3拍。一方、全部終わるのはまとめる受付の方が早いです。',
  '全部終えるのが早い受付なら、どの旅人も早く帰れます。',
 ],1,[
  '一件ずつの受付では、1拍で終わる人も4拍かかる人もいます。',
  '一件あたりの待ちと、全部を終える時刻の差を確認しました。',
  '全部終える時刻と個々の待つ時刻は、別々に比べます。',
 ],reception),
 distribution:step([
  '平均が4.4拍で等しくても、99%が終わる時刻は受付Aが50拍、Bが12拍です。',
  '平均が同じなので、長く待った人も同じ拍数で帰れます。',
  '95%が早い方なら、残りの長い待ちも短いと分かります。',
 ],0,[
  '平均と、遅い応答を確認する指標では、答える問いが違うと分かりました。',
  '平均が等しくても、多くが短く一部が長く待つ場合があります。',
  '95%より後の人の待ちも知りたいなら、別の割合や最長も見ます。',
 ],distribution),
 throughput:step([
  '受付Bは60件の返事を出したので、失敗を含めても成功した仕事が多いです。',
  '受付AとBは成功数が等しいので、失敗の割合も同じです。',
  'どちらも一拍に4.8件成功しましたが、失敗の割合は受付Aが4%、Bが20%です。',
 ],2,[
  '返事の件数に失敗が含まれるので、成功分だけを分けて数えます。',
  '成功数が同じでも、全件に占める失敗数の割合は変わります。',
  '使える結果の件数と、失敗した割合を別々に説明できました。',
 ],throughput),
 metrics:step([
  '列が積もるかを見るときは、最も速い一件の時間だけを残します。',
  '目的に応じて待ち方、成功した件数、枠の使用と列の長さを選びます。',
  '使った枠の割合が高いほど、注文がどれだけ増えても問題ありません。',
 ],1,[
  '待ち行列では依頼の到着、処理の速さ、使っている枠の数を比べます。',
  'どんな質問ならどの指標が役に立つかを選べました。',
  '枠がすでに埋まっていると、さらに注文が来た時に列が増える場合があります。',
 ],metrics),
};
