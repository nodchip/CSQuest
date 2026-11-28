const jobs=['赤','青','緑','白'];
const workPerJob=4;
const slots=[
 ['受付所1・係1'],
 ['受付所1・係1','受付所2・係1'],
 ['受付所1・係1','受付所1・係2','受付所2・係1','受付所2・係2'],
];
function serve(work,channels){
 return work.map((job,index)=>{
  const channel=channels[index%channels.length];
  const start=Math.floor(index/channels.length)*workPerJob;
  return {job,channel,start,finish:start+workPerJob};
 });
}
const one={
 caption:'一つの受付所の一人が、4件の計算を順に行う',
 columns:['依頼','担当','始める拍','終える拍'],
 rows:serve(jobs,slots[0]).map(({job,channel,start,finish})=>[job,channel,String(start),String(finish)]),
};
const multiple={
 caption:'同じ4件を、違う受付所と係の組で担当する',
 columns:['構成','赤が終わる拍','青が終わる拍','緑が終わる拍','白が終わる拍'],
 rows:slots.map((channels,index)=>[
  ['一か所に係一人','二か所に一人ずつ','二か所に二人ずつ'][index],
  ...serve(jobs,channels).map(result=>String(result.finish)),
 ]),
};
const observed={
 caption:'二つのローカルHTTPサーバー。先に同じ場所へ二件届いてから返事を返した',
 columns:['依頼','返事を作ったスレッド','同じ受付に未完了の依頼はいくつか'],
 rows:[
  ['板1','1','2件'],['板2','1','2件'],['板3','2','2件'],['板4','2','2件'],
 ],
};
const durations=[2,3,1];
const stageLabels=['注文を読む','加工する','返事を渡す'];
const pipeline={
 caption:'受付、加工、返事にそれぞれ担当がいる場合の終了時刻',
 columns:['依頼',...stageLabels],
 rows:jobs.reduce(({previous,rows},job)=>{
  const next=[];
  for(const [index,duration] of durations.entries()){
   next.push(Math.max(previous[index],next.at(-1)??0)+duration);
  }
  return {previous:next,rows:[...rows,[job,...next.map(tick=>tick+'拍')]]};
 },{previous:[0,0,0],rows:[]}).rows,
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopFourOrdersAtTheCountersTrials={
 one:step([
  '一つの係は、計算している間に四つとも同じ拍で加工します。',
  '一つの係は、いまの仕事を終えたら次を始め、4件目は16拍で終えます。',
  'いずれの計算も同じ長さなので、最後まで何拍かは決まりません。',
 ],1,[
  'この例では一つの係が止まらず計算し、一度に一件を処理します。',
  '順に進めたときの、各依頼の始まりと終わりを追えました。',
  '1件に4拍かかるので、順に並べると4、8、12、16拍に終わります。',
 ],one),
 multiple:step([
  '別々の受付所を作っても、すべての依頼がいつも先の係に集まります。',
  '働く係を増やすと、どの構成でもすべての依頼が0拍で終わります。',
  '別々の係が独立した依頼を担当すると、二か所に一人ずつなら8拍、二人ずつなら4拍です。',
 ],2,[
  'この例では、受付所とその中の係へ独立した依頼を割り当てます。',
  '同時に取りかかっても、一つ一つの計算には4拍かかります。',
  'サーバーの数と、各サーバーで計算できる係の数を別々に数えられました。',
 ],multiple),
 observed:step([
  '同じスレッドでも待つ依頼が重なります。別のサーバーでは別々のスレッドが担当しました。',
  '同じスレッドも、待っている二件の命令を同じ瞬間に実行しました。',
  '一つのサーバーは返事を待っている間、二件目の依頼を受け取れません。',
 ],0,[
  '依頼の期間が重なることと、計算を同じ瞬間に処理することを区別できました。',
  '同じスレッドで受け取った依頼なので、二件の計算を同時に実行したという意味ではありません。',
  '一件目の返事を待たせ、先に二件目も受け取れた記録です。',
 ],observed),
 pipeline:step([
  'すべての依頼を同じ一件のように扱うので、最後の返事まで6拍です。',
  '準備した二件目と加工中の一件目を別の係で進めます。4件の返事を渡し終えるまで15拍です。',
  '途中の工程を重ねても、6拍ずつ順に進める場合と同じ24拍になります。',
 ],1,[
  '各依頼に加工の時間が要ります。加工を終える順に返事を返します。',
  '一件ずつ終える場合の24拍から、工程を重ねて15拍に縮まりました。',
  '一件目を加工している間に二件目を読むと、別々の工程が同時に進みます。',
 ],pipeline),
};
