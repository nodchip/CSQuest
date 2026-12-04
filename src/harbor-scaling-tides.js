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
  '荷物を6個のままにする。二人なら、一人で行う準備2刻と、3個ずつ数える3刻',
  '準備の2刻も二人で割る。二人なら全てで4刻',
  '一人が毎回6個になるように荷物を増やしてから、二人と比べる',
 ],0,index=>({
  lines:[
   ['仕事量を変えず、人数を増やしてどこまで時間を縮められるかを調べます。二人の時間は5刻です。',
    '準備は全員の作業が始まる前に、一人が2刻かけて行います。このままでは二人にしても1刻になりません。',
    '荷物を増やす比較もできますが、それぞれで6個を数える時間の比較とは目的が違います。'][index],
   '6個を一人で数えると8刻、二人で5刻。速さは8÷5＝1.6倍です。二人なら2倍という目安の80％になります。',
  ],plot:{caption:'荷物を6個に固定した場合',rows:fixed},
 })),
 limit:trial([
  '人を増やすと、6個のままでも時間は0刻に近づく',
  '数える仕事を自由に細かくできる理想では、2刻の準備が残り速度向上は4倍が上限。この港では一人が一個を数える時間も要る',
  '一人の時間が8刻なので、8人なら準備を含めて必ず1刻になる',
 ],1,index=>({
  lines:[
   index===1?'準備2刻は一人の8刻の4分の1です。数える時間を理想的に限りなく小さくできても、速度向上の上限は8÷2＝4倍です。':
    '人数が増えても、数える前の準備2刻はなくなりません。',
   '実際のこの模型では一個を分割できないので、6人以上でも準備2刻＋数える1刻＝3刻より短くなりません。',
   '人数を増やして数える時間を短くしても、一人で行う準備は2刻残ります。',
  ],
 })),
 scaled:trial([
  '二人でも荷物は6個のまま。6人のときの3刻を、荷物が36個のときにも使う',
  '二人なら荷物は12個。6個を一人で数えるときと比べ、8刻で倍の量を処理できれば時間は半分になったと報告する',
  '一人あたり6個のまま、二人に12個、六人に36個と増やし、全員が終わる時刻を比べる',
 ],2,index=>({
  lines:[
   ['同じ6個の所要時間と、36個に増えた所要時間は別々に計算します。',
    '荷物の量は倍になりますが、6個を一人で数えた8刻と、12個を二人で数えた8刻は同じです。','一人あたり6個なので、共通の準備2刻と数える6刻で、どの人数でも8刻です。'][index],
   '同じ六個を数える時と、人が増えた分だけ荷物を増やした時では、比べている仕事が違います。',
  ],plot:{caption:'一人あたり6個に固定した場合',rows:scaled},
 })),
 efficiency:trial([
  '一人あたり6個の比較では8刻のままなので、弱スケーリング効率は100％。12個を一人と二人で比べると14÷8＝1.75倍で、並列効率は87.5％',
  '二人になると仕事量が倍なので、どの効率も200％になる',
  '12個でも、一人で6個の時間8刻を基準に速度向上を計算し、結果を1倍とする',
 ],0,index=>({
  lines:[
   index===0?'一人が6個を数える時と、二人で12個を数える時は、どちらも8刻です。掛かった時間の比は100％です。':
    '一人あたり6個の場合は、掛かった時間を比べます。荷物を倍にしても8刻のままでした。',
   '同じ12個なら、一人は '+scaled[1].serial+' 刻、二人は '+scaled[1].elapsed+' 刻なので、二人の速さは '+scaled[1].speedup+' 倍です。人数を倍にして速さが2倍になるとした時の '+percent(scaled[1].efficiency)+' です。',
  ],
 })),
 improve:trial([
  '準備はもとの2刻のまま、人を増やせば六人の3刻より短くなる',
  '準備を二つの独立した作業に分ける。二人以上は別々に1刻で終え、両方ができたら荷物を数える',
  '準備が一つ終わればもう一つの確認を省き、先に荷物を数える',
 ],1,index=>({
  lines:[
   ['六人で一人一個を数えており、その先は準備も一個を数える時間も減りません。',
    '準備を独立にした結果、三人なら4刻から3刻、六人なら3刻から2刻に短くなります。一人の時間は引き続き8刻です。',
    '片方が終わる前に数え始めると、準備を二つ済ませてから始める約束を守れません。以前と同じ仕事をした比較になりません。'][index],
   '必要な確認は残し、内容が独立な準備を並べます。人数を増やすのと、分けられない時間を減らすのでは、時間が縮む条件が異なります。',
  ],plot:{caption:index===1?'二つの準備を並行できる場合':'以前の準備のままの場合',rows:index===1?changed:fixed},
 })),
 estimate:trial([
  '人数が6人なら十刻ほど。600人なら準備も含めて一刻以内になる',
  '共通の準備が2刻なので、人数を増やしてもどちらも二刻で終わる',
  '6人で一万刻ほど、600人なら百刻ほど。いずれも準備2刻を足す',
 ],2,index=>{
  const smallCrew=scalingCase(60000,6),largeCrew=scalingCase(60000,600);
  return {lines:[
   index===2?'全体の仕事を人数で割ると、時間のおおよその桁が分かります。':'6万件の仕事を人数で割り、減らない準備2刻を足します。',
   '6人は '+smallCrew.elapsed+' 刻で一万刻ほど。600人は '+largeCrew.elapsed+' 刻で百刻ほどです。人を100倍にしても、準備の時間はそのままです。',
   '実際の桟橋では、報告や移動、混雑の時間も加わります。ここでは、それらがほぼないとしたときの見積りです。',
  ],plot:{caption:'6万件の所要時間の見積り',rows:[smallCrew,largeCrew]}};
 }),
};

export function drawHarborScaling(report,plot){
 if(!plot)return;
 report.insertAdjacentHTML('beforeend',`<table class="quest-study-table"><caption>${plot.caption}</caption><thead><tr><th scope="col">人数</th><th scope="col">荷物</th><th scope="col">時間</th></tr></thead><tbody>${plot.rows.map(({people,load,elapsed})=>`<tr><th scope="row">${people}人</th><td>${load}個</td><td>${elapsed}刻</td></tr>`).join('')}</tbody></table>`);
}
