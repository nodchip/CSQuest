const results={size:6,old:1,revised:5};

function combinations(n,k){
 let ways=1;
 for(let i=1;i<=k;i++)ways=ways*(n-i+1)/i;
 return ways;
}

export function reassignSignResults({size,old,revised}){
 const successes=old+revised,failures=2*size-successes;
 const min=Math.max(0,successes-size),max=Math.min(size,successes);
 const distribution=[];
 const observed=revised-old;
 let twoSided=0,improvement=0,total=0;
 for(let count=min;count<=max;count++){
  const ways=combinations(successes,count)*combinations(failures,size-count);
  const difference=2*count-successes;
  const atLeastAsFar=Math.abs(difference)>=Math.abs(observed);
  distribution.push({count,ways,atLeastAsFar});
  total+=ways;
  if(atLeastAsFar)twoSided+=ways;
  if(difference>=observed)improvement+=ways;
 }
 return {distribution,twoSided,improvement,total};
}

const assignments=reassignSignResults(results);
const percent=(count,total)=>(count/total*100).toFixed(2)+'％';
const twoSided=percent(assignments.twoSided,assignments.total);
const improvement=percent(assignments.improvement,assignments.total);

function trial(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['預ける内容を一つ選びましょう。']};
  const index=selected[0];
  return {ok:index===answer,lines:feedback[index],plot:index===answer?plot:undefined};
 }};
}

export const signPlanTrials={
 plan:trial([
  '参加者は案ごとに６人。２分以内に助けなしで到着した割合を、良くなる場合と悪くなる場合の両側で、５％を基準に比べる',
  '結果が５％を下回るまで、参加者を２人ずつ追加する',
  '助けなしの到着と感想を調べ、結果の差が一番大きかった項目を最初の目的として登録する',
 ],0,[
  ['調べる問い、人数、達成条件、両側の検定、５％の基準を、記録を開く前に窓口へ預けました。','初めての旅人を、一人一案になるようにくじで振り分けます。開封した記録とともに、先に預けた計画を確認できます。'],
  ['結果を見ながら人数を増やすと、最初の一度だけ５％と比べる計画と同じ基準では判断できません。'],
  ['結果を見てから評価項目を選ぶと、どれが先に立てた問いか追えなくなります。'],
 ]),
 count:trial([
  '案Ａと案Ｂをまとめて12人と数え、成功の合計だけ残す',
  '助けを受けた人を外し、助けなしの到着人数だけ残す',
  'それぞれ６人を分母にし、時間内で助けなしの到着と、それ以外を分けて記録する',
 ],2,[
  ['両方をまとめると、どちらの案で達成したか比較できません。'],
  ['助けを受けた人や時間切れの人も、各案を試した６人に入ります。'],
  [`助けなしの達成はＡが${results.old}／${results.size}、Ｂが${results.revised}／${results.size}。残りはＡが${results.size-results.old}人、Ｂが${results.size-results.revised}人です。`],
 ]),
 test:trial([
  '同じ人が二つの案を試したとみなし、一人ごとの差を計算する',
  '差がないと仮定し、結果は動かさず、６人ずつへの割当だけを入れ替える。今回と同じか大きな差を両方向で数える',
  '案Ｂが良い方向だけを数え、案Ｂが悪かった割当は除く',
 ],1,[
  ['一人一案なので、本人の別の案での成績はありません。'],
  ['この検定では、案を変えても各人の達成・未達が変わらない場合に、どんな差が出るかを調べます。',
   'Ｂに６人を割り当てる方法は '+assignments.total+' 通り。残る６人はＡです。今回の達成数の差４人以上が出る割当は、両側で '+assignments.twoSided+' 通り、約 '+twoSided+' です。'],
  ['研究で預けたのは両側の検定です。Ｂの達成が増える場合と減る場合を数えます。'],
 ],assignments.distribution),
 conclude:trial([
  'Ｂで４人多く達成し、両側の値は５％を下回らなかった。差があると判断するには、この調査だけでは根拠が足りない',
  'Ｂの達成が４人多いので、最初に決めた検定でも差があると判断する',
  '５％を下回らないので、この二つの案に差がないことが証明された',
 ],0,[
  ['今回の人数では１人と５人の違いが観察されました。事前に決めた方法で得た割合は約 '+twoSided+' で、５％を下回りません。','ここから差がないと証明することもできません。人数や調査条件を明記して伝えます。'],
  ['観察した差の大きさと、差がないと仮定した場合にその差がどれくらい出るかを分けて判断します。'],
  ['差があると判断できなかった場合でも、差がどれくらいあり得るかは残ります。'],
 ]),
 disclose:trial([
  '案Ｂが良い方向だけを数えた結果を、初めから登録していた検定の結果として書く',
  '後から追加した分析は、どんな問いを考えるためであっても書かない',
  '登録済みの両側の結果を残す。良くなる方向だけを後から数えた結果は、追加の探索として明記する',
 ],2,[
  ['記録を見た後で数え方を替えています。最初の両側検定を書き換えず、別に報告します。'],
  ['何を後から変えたかを公開すれば、その分析から次の問いを立てられます。'],
  ['両側は '+assignments.twoSided+'／'+assignments.total+'（約 '+twoSided+'）。後からＢが良くなる側だけ数えると '+assignments.improvement+'／'+assignments.total+'（約 '+improvement+'）。',
   '最初からその方向に注目した結果としては扱えません。次の調査でその問いと分析方法を登録し、別の記録で確かめます。'],
 ]),
};

export function signPlanTallyMarkup(){
 return `<details class="quest-study-plan"><summary>先に預けた計画を見る</summary><p>${signPlanTrials.plan.choices[signPlanTrials.plan.answer]}。</p></details><table class="quest-study-table"><caption>封を開いた調査の記録</caption><thead><tr><th scope="col">案内板</th><th scope="col">助けなし</th><th scope="col">それ以外</th></tr></thead><tbody><tr><th scope="row">Ａ</th><td>${results.old}</td><td>${results.size-results.old}</td></tr><tr><th scope="row">Ｂ</th><td>${results.revised}</td><td>${results.size-results.revised}</td></tr></tbody></table>`;
}

export function drawSignAssignments(report,distribution){
 if(!distribution)return;
 report.insertAdjacentHTML('beforeend',`<table class="quest-study-table"><caption>差がないと仮定した割当の内訳</caption><thead><tr><th scope="col">Ｂの達成</th><th scope="col">割当数</th><th scope="col">両側に含む</th></tr></thead><tbody>${distribution.map(({count,ways,atLeastAsFar})=>`<tr><th scope="row">${count}人</th><td>${ways}</td><td>${atLeastAsFar?'含む':'―'}</td></tr>`).join('')}</tbody></table>`);
}
