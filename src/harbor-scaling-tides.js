const workers=[1,2,3,6];
const fixedLoad=6;

export function scalingCase(load,people,parallelPreparation=false){
 const preparation=parallelPreparation?Math.ceil(2/people):2;
 const elapsed=preparation+Math.ceil(load/people);
 const serial=load+2;
 return {load,people,preparation,elapsed,serial,speedup:serial/elapsed,efficiency:serial/(elapsed*people)};
}
const fixed=workers.map(people=>scalingCase(fixedLoad,people));
const scaled=workers.map(people=>scalingCase(fixedLoad*people,people));
const changed=workers.map(people=>scalingCase(fixedLoad,people,true));
const percent=value=>Math.round(value*1000)/10+'％';

function trial(choices,answer,describe){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['見積りを一つ選びましょう。']};
  return {ok:selected[0]===answer,...describe(selected[0])};
 }};
}

export const harborScalingTrials={
 fixed:trial([
  '荷物を６個のままにする。二人なら、一人で行う準備２刻と、３個ずつ数える３刻',
  '準備の２刻も二人で割る。二人なら全てで４刻',
  '一人が毎回６個になるように荷物を増やしてから、二人と比べる',
 ],0,index=>({
  lines:[
   ['仕事量を変えず、人数を増やしてどこまで時間を縮められるかを調べます。二人の時間は５刻です。',
    '準備は全員の作業が始まる前に、一人が２刻かけて行います。このままでは二人にしても１刻になりません。',
    '荷物を増やす比較もできますが、それぞれで６個を数える時間の比較とは目的が違います。'][index],
   '６個を一人で数えると８刻、二人で５刻。二人の速度向上は８÷５＝1.6倍、並列効率はさらに２で割って80％です。',
  ],plot:{caption:'荷物を６個に固定した場合',rows:fixed},
 })),
 limit:trial([
  '人を増やすと、６個のままでも時間は０刻に近づく',
  '数える仕事を自由に細かくできる理想では、２刻の準備が残り速度向上は４倍が上限。この港では一人が一個を数える時間も要る',
  '一人の時間が８刻なので、８人なら準備を含めて必ず１刻になる',
 ],1,index=>({
  lines:[
   index===1?'準備２刻は一人の８刻の４分の１です。数える時間を理想的に限りなく小さくできても、速度向上の上限は８÷２＝４倍です。':
    '人数が増えても、数える前の準備２刻はなくなりません。',
   '実際のこの模型では一個を分割できないので、６人以上でも準備２刻＋数える１刻＝３刻より短くなりません。',
   '同じ仕事量で分担できない部分から限界を見積もるのが、アムダールの法則の考え方です。',
  ],
 })),
 scaled:trial([
  '二人でも荷物は６個のまま。６人のときの３刻を、荷物が36個のときにも使う',
  '二人なら荷物は12個。６個を一人で数えるときと比べ、８刻で倍の量を処理できれば時間は半分になったと報告する',
  '一人あたり６個のまま、二人に12個、六人に36個と増やし、全員が終わる時刻を比べる',
 ],2,index=>({
  lines:[
   ['同じ６個の所要時間と、36個に増えた所要時間は別々に計算します。',
    '荷物の量は倍になりますが、６個を一人で数えた８刻と、12個を二人で数えた８刻は同じです。','一人あたり６個なので、共通の準備２刻と数える６刻で、どの人数でも８刻です。'][index],
   '同じ量を速く終える比較は強スケーリング、一人あたり同じ量を保って全体の量を増やす比較は弱スケーリングです。',
  ],plot:{caption:'一人あたり６個に固定した場合',rows:scaled},
 })),
 efficiency:trial([
  '一人あたり６個の比較では８刻のままなので、弱スケーリング効率は100％。12個を一人と二人で比べると14÷８＝1.75倍で、並列効率は87.5％',
  '二人になると仕事量が倍なので、どの効率も200％になる',
  '12個でも、一人で６個の時間８刻を基準に速度向上を計算し、結果を１倍とする',
 ],0,index=>({
  lines:[
   index===0?'弱スケーリングでは基準の８刻を、同じ一人あたりの仕事量での８刻と比べます。弱スケーリング効率は100％です。':
    '弱スケーリング効率は一人あたり同じ仕事量で何刻かを比べます。処理した荷物の数の比ではありません。',
   '12個の速度向上は、同じ12個を一人で数える '+scaled[1].serial+' 刻と、二人で数える '+scaled[1].elapsed+' 刻を比べて '+scaled[1].speedup+' 倍。人数２で割る並列効率は '+percent(scaled[1].efficiency)+' です。',
  ],
 })),
 improve:trial([
  '準備はもとの２刻のまま、人を増やせば六人の３刻より短くなる',
  '準備を二つの独立した作業に分ける。二人以上は別々に１刻で終え、両方ができたら荷物を数える',
  '準備が一つ終わればもう一つの確認を省き、先に荷物を数える',
 ],1,index=>({
  lines:[
   ['六人で一人一個を数えており、その先は準備も一個を数える時間も減りません。',
    '準備を独立にした結果、三人なら４刻から３刻、六人なら３刻から２刻に短くなります。一人の時間は引き続き８刻です。',
    '二つの準備が終わるという前提を保ちます。片方を飛ばすと以前と同じ仕事をした比較になりません。'][index],
   '必要な確認は残し、内容が独立な準備を並べます。人数を増やすのと、分けられない時間を減らすのでは、時間が縮む条件が異なります。',
  ],plot:{caption:index===1?'二つの準備を並行できる場合':'以前の準備のままの場合',rows:index===1?changed:fixed},
 })),
 estimate:trial([
  '人数が６人なら十刻ほど。600人なら準備も含めて一刻以内になる',
  '共通の準備が２刻なので、人数を増やしてもどちらも二刻で終わる',
  '６人で一万刻ほど、600人なら百刻ほど。いずれも準備２刻を足す',
 ],2,index=>{
  const smallCrew=scalingCase(60000,6),largeCrew=scalingCase(60000,600);
  return {lines:[
   index===2?'全体の仕事を人数で割ると、時間のおおよその桁が分かります。':'６万件の仕事を人数で割り、減らない準備２刻を足します。',
   '６人は '+smallCrew.elapsed+' 刻で一万刻ほど。600人は '+largeCrew.elapsed+' 刻で百刻ほどです。人を100倍にしても、準備の時間はそのままです。',
   '実際の桟橋では、報告や移動、混雑の時間も加わります。ここでは、それらがほぼないとしたときの見積りです。',
  ],plot:{caption:'６万件の所要時間の見積り',rows:[smallCrew,largeCrew]}};
 }),
};

export function drawHarborScaling(report,plot){
 if(!plot)return;
 report.insertAdjacentHTML('beforeend',`<table class="quest-study-table"><caption>${plot.caption}</caption><thead><tr><th scope="col">人数</th><th scope="col">荷物</th><th scope="col">時間</th></tr></thead><tbody>${plot.rows.map(({people,load,elapsed})=>`<tr><th scope="row">${people}人</th><td>${load}個</td><td>${elapsed}刻</td></tr>`).join('')}</tbody></table>`);
}
