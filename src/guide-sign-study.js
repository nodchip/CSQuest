const signs={
 original:{title:'案Ａ「今の案内」',labels:['進む','道を選ぶ','案内を見る']},
 revised:{title:'案Ｂ「行き先のある案内」',labels:['花の庭園への道','水辺の村への道','案内所の開く時間']},
};
const destinations=['花の庭園への道','水辺の村への道','案内所の開く時間'];
const records={
 original:[['alone',40],['alone',65],['assisted',75],['unfinished',120]],
 revised:[['alone',33],['alone',47],['alone',55],['assisted',70]],
};
export function summarizeSignTrials(attempts){
 const independent=attempts.filter(([result,seconds])=>result==='alone'&&seconds<=120);
 const assisted=attempts.filter(([result,seconds])=>result==='assisted'&&seconds<=120);
 return {
  attempts:attempts.length,independent:independent.length,assisted:assisted.length,
  unfinished:attempts.length-independent.length-assisted.length,
  times:independent.map(([,seconds])=>seconds),
 };
}
function summaryLines(){
 return Object.keys(records).map((key,i)=>{
  const result=summarizeSignTrials(records[key]);
  return `案${['Ａ','Ｂ'][i]}は、開始${result.attempts}人のうち、助けなしで到着${result.independent}人、助けありで到着${result.assisted}人、時間切れ${result.unfinished}人です。`;
 });
}
const measured=summaryLines();
const tryDesign={caption:'試作品に触れる見本。水辺の村への道を開いてみましょう。'};
function trial(choices,answer,lines,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['比較する方法を一つ選びましょう。']};
  const index=selected[0];
  return {ok:index===answer,lines:lines[index],plot};
 }};
}
export const signStudyTrials={
 task:trial([
  '「水辺の村に薬草を届けます。ここから村へ行く道を調べてください」と頼む',
  '「二つ目の札を押して、水辺の村への道を開いてください」と頼む',
  '「この案内板を自由に眺めてください」とだけ頼む',
 ],0,[
  ['届け物の目的と行き先を渡しました。どの札を選び、目的の道を開けるかが観察できます。'],
  ['押す札を先に教えたので、自力で行き先を見つけられるかは分かりません。'],
  ['行き先を指定していないので、水辺の村への道を開けたかを共通の基準で比べられません。'],
 ],tryDesign),
 measures:trial([
  '到着した人の時間と、案内板の好きな色だけを集める',
  '目的の情報があるか、最初に自力で開けたか、到達時間、別の道での再試行、使った人の感想を分ける',
  '正しい道を教えてから、全員が同じ場所に着くかだけを比べる',
 ],1,[
  ['到着できなかった人が集計から外れます。好きな色だけでは使ったときの納得感も分かりません。'],
  ['必要な道が載っているかは有用性です。助けなしで開けたかは達成、所要時間は効率、同じ操作で別の道を調べられるかは学習しやすさの手がかりです。満足度や不安・安心は使った本人に尋ねます。'],
  ['行き先を教えると、自力で道を探せた人の数は分かりません。満足度や、迷ったときの不安・安心も本人に尋ねます。'],
 ]),
 plan:trial([
  '先に全員に案Ａ、次に全員に案Ｂを見せ、二度目の結果だけで判断する',
  '案内所の職員は案Ａ、初めて来た人は案Ｂを使い、だれが早いか比べる',
  '初めて来た人をくじで二組に振り分け、一人一案。同じ届け物の課題で、助けなしの到着を比べる',
 ],2,[
  ['二度目の成績には、最初の試行で覚えた道や操作も影響します。同じ人に両方を試してもらう場合には、Ａから始める組とＢから始める組を設け、順番の影響を調べます。'],
  ['案の違いと、道を知っているかどうかの違いが重なります。'],
  ['指標は２分以内の助けなし到着。行き先を書く案Ｂで、その割合が上がるという予想を、記録を見る前に決めます。'],
 ]),
 observe:trial([
  '迷ったところで「今、何を探していますか」と尋ね、押した札と本人の言葉を別々に記録する',
  '「『進む』は分かりにくいですね」と伝え、うなずいた回数を記録する',
  '迷い始めたら行き先を教え、その時間を助けなしの到着として記録する',
 ],0,[
  ['案Ａで最初に「案内を見る」を押した旅人が「ここから道が見られると思った」と話しました。別の旅人は「進むの先に何があるか分からなかった」と話しました。押した札と発言を分けて記録します。','声に出すことが所要時間に影響するため、この調査では時間を測る回と分けます。'],
  ['先に「分かりにくい」と言うと、その評価に話を誘導します。課題の後なら「最初の札をどんな意味に取りましたか」と聞けます。'],
  ['道を教えた場合は、助けありと記録します。迷った箇所と助けの内容を残しましょう。'],
 ]),
 count:trial([
  '到着した人に限って数え、Ａは３人、Ｂは４人を分母にする',
  '始めた全員を分母にし、助けなしの到着だけを分子にする',
  '助けありの到着も成功に入れ、Ａは３件、Ｂは４件とする',
 ],1,[
  [...measured,'始めたが到着しなかった人を外すと、最初に立てた「助けなし」の基準で比較できません。'],
  [...measured,'助けなしの到着はＡが２／４、Ｂが３／４。到着できた人だけの時間はＡが40・65秒、Ｂが33・47・55秒です。時間切れの人を含んだ全員の時間とは区別します。'],
  [...measured,'助けありと助けなしを一緒にすると、最初に立てた基準から変わります。'],
 ]),
 interpret:trial([
  '案Ｂで到着が多いので、これから来る旅人は全員迷わないと報告する',
  '感想を聞いた旅人が一人でも迷ったので、数えた結果は使わない',
  'この試行では案Ｂの助けなし到着が１人多いと報告する。札の意味についての発言を手がかりにし、条件の違う旅人にも試す',
 ],2,[
  ['少人数の架空の試行では、違いがどの旅人や状況でも再現するとは言えません。'],
  ['発言からは迷った理由の候補が得られます。到着の記録からは、この試行でどれだけ観察したかを言えます。両方が使えます。'],
  ['「進む」が何を開くか伝わりにくい、という改善案が得られました。次は、初めて来た人の中でも、普段使う案内や操作方法が違う人に試します。'],
 ]),
};

export function drawSignStudy(report,plot){
 if(!plot)return;
 const figure=document.createElement('figure');
 figure.className='quest-trial-figure';
 const caption=document.createElement('figcaption');
 caption.textContent=plot.caption;
 figure.append(caption);
 for(const design of Object.values(signs)){
  const heading=document.createElement('p');
  heading.textContent=design.title;
  const actions=document.createElement('div');
  actions.className='actions';
  const status=document.createElement('p');
  status.setAttribute('role','status');
  status.textContent='まだ札を選んでいません。';
  design.labels.forEach((label,index)=>{
   const button=document.createElement('button');
   button.type='button';
   button.textContent=label;
   button.onclick=()=>{status.textContent=design.title+'で「'+destinations[index]+'」を開きました。';};
   actions.append(button);
  });
  figure.append(heading,actions,status);
 }
 report.append(figure);
}
