const records=[
 {name:'尾根',total:12,rained:3,sampled:4,sampleRain:1},
 {name:'谷',total:4,rained:3,sampled:4,sampleRain:3},
];

export function stratifiedRain(rows){
 const total=rows.reduce((sum,row)=>sum+row.total,0);
 const sampled=rows.reduce((sum,row)=>sum+row.sampled,0);
 return {
  weighted:rows.reduce((sum,row)=>sum+row.total/total*row.sampleRain/row.sampled,0),
  unweighted:rows.reduce((sum,row)=>sum+row.sampleRain,0)/sampled,
  population:rows.reduce((sum,row)=>sum+row.rained,0)/total,
 };
}

export function betaAfterRecords(alpha,beta,success,failure){
 const posterior=[alpha+success,beta+failure],n=posterior[0]+posterior[1]-1;
 // The probability above 1/2 is a binomial lower tail for integer beta shapes.
 let coefficient=1,total=0;
 for(let k=0;k<posterior[0];k++){
  total+=coefficient;
  coefficient=coefficient*(n-k)/(k+1);
 }
 return {posterior,mean:posterior[0]/(n+1),aboveHalf:total/2**n};
}

const sample=stratifiedRain(records);
const regular=betaAfterRecords(2,2,6,2);
const uniform=betaAfterRecords(1,1,6,2);
const percent=value=>(100*value).toFixed(2)+'％';

function trial(choices,answer,describe){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['試す札を一つ選びましょう。']};
  return {ok:selected[0]===answer,...describe(selected[0])};
 }};
}

export const samplePlanTrials={
 design:trial([
  '各地の対象日を一覧にし、尾根と谷それぞれから無作為に４日選ぶ。全体の値は、元の日数の比を使って求める',
  '観測しやすい谷の４日分だけを使う。尾根の記録も同じだと見なす',
  '雨が降ったと聞いた日だけを測る',
 ],0,index=>({
  lines:[
   ['区域ごとに分けて抽出すると、尾根と谷の両方の記録を集められます。','尾根の天気の仕組みが谷と同じか分かりません。谷だけを測ると尾根の違いが反映されません。','雨の日だけを集めると、母集団に晴れの日があることを記録に反映できません。'][index],
   '対象の記録を尾根と谷に分ける方法を層化抽出と呼びます。対象は尾根12日分と谷４日分。両方から４日ずつ取る標本は、元の比率と異なります。',
  ],
 })),
 weights:trial([
  '八日分に雨が四日なら 1/2。区域の大きさは考えない',
  '谷は４日分中３日が雨なので、山全体の割合は 3/4',
  '尾根の 1/4 に全体に占める 3/4 を掛け、谷の 3/4 に全体に占める 1/4 を掛けて足す。全体は 3/8',
 ],2,index=>({
  lines:[
   ['標本では、尾根と谷を同じ数だけ選びました。全体では尾根が四分の三を占めます。','谷だけでは、全体の四分の三を占める尾根の天気が入っていません。','区域の割合に、全体に占める各区域の日数の比を掛けて合わせます。'][index],
   '標本の単純な割合は '+sample.unweighted+'。元の区域の比で重みを付けると '+sample.weighted+' です。この模型で全16日を数えた割合は '+sample.population+' です。',
   '区域内で選ぶ日も無作為にします。別の標本を取ると結果は変わるので、この例のように母集団の値と毎回一致するとは限りません。',
  ],
  plot:records,
 })),
 adequacy:trial([
  '谷の三つの記録を30回ずつ写して件数を増やせばよい',
  '尾根と谷のどちらも対象に含め、同じ記録の写しを除き、欲しい精度に応じて別の日を無作為に選ぶ',
  '最初に都合よく取れた記録だけを使い、標本を増やしたら代表性も自動で良くなる',
 ],1,index=>({
  lines:[
   ['写した行は別の日ではありません。件数の見かけを増やしても、山全体を知る情報は増えません。','地域の取りこぼし、重複や依存、推定の幅をそれぞれ確かめます。','同じ選びやすい日だけを多く集めても、選ばれにくい日が代表されません。'][index],
   '標本が十分かは件数のほか、対象を覆っているか、観測が依存していないか、答えたい問いに必要な精度があるかで判断します。',
  ],
 })),
 posterior:trial([
  '事前分布 Beta(2,2) に雨６日と雨なし２日を足して Beta(8,4)。平均は 8/12',
  'Beta(2,2) の平均は 1/2 なので、新しい記録でも事後分布は変わらない',
  '雨が６日なので Beta(6,2)。事前分布の形は考えない',
 ],0,index=>({
  lines:[
   ['雨なら最初の形の値に１、雨なしなら二番目の形の値に１が加わります。','事前分布は観測を始める前の分布です。雨６日と雨なし２日の尤度を掛けます。','この計算では事前分布にも二つずつの形の値があります。'][index],
   '事前密度は p×(1−p) に比例し、観測の尤度は p⁶×(1−p)² に比例します。積は p⁷×(1−p)³ に比例するので事後分布は Beta'+pair(regular.posterior)+'。平均は約 '+percent(regular.mean)+' です。',
   '事前分布を一様な Beta(1,1) にすると、同じ記録で Beta'+pair(uniform.posterior)+'、事後平均は '+percent(uniform.mean)+' です。',
  ],
 })),
 interpretation:trial([
  '頻度主義の95％信頼区間では、固定の雨の確率が一つの区間内に入る確率が95％になる',
  'ベイズでも頻度主義でも、確率は観測の記録だけで決まり、事前分布で変わらない',
  '頻度主義の信頼区間は繰り返したときの被覆率。ベイズでは仮定した事前分布と観測のもとで、雨の確率自体が半分を超える事後確率を求められる',
 ],2,index=>({
  lines:[
   ['頻度主義の区間で変わるのは標本と区間です。真の確率は固定して考えます。','同じ記録を見ても、初めに考えていた雨の見込みが違うと、記録を見たあとの見込みも変わります。','区間を作る手順の確率と、仮定した模型での未知の確率の事後分布は、異なる問いに答えます。'][index],
   '確率 p が 1/2 を超える事後確率は、Beta(2,2) から始めたとき約 '+percent(regular.aboveHalf)+'、Beta(1,1) から始めたとき約 '+percent(uniform.aboveHalf)+' です。',
  ],
 })),
};

function pair(values){
 return '('+values.join(', ')+')';
}

export function drawSamplingCounts(report,rows){
 if(!rows)return;
 const contents=rows.map(row=>'<tr><th scope="row">'+row.name+'</th><td>'+row.total+'</td><td>'+row.sampled+'</td><td>'+row.sampleRain+'</td></tr>').join('');
 report.insertAdjacentHTML('beforeend','<table class="quest-study-table"><caption>区域ごとの日数と標本</caption><thead><tr><th scope="col">区域</th><th scope="col">対象</th><th scope="col">測定</th><th scope="col">雨</th></tr></thead><tbody>'+contents+'</tbody></table>');
}
