import {inclusiveObserve,inclusiveTeamMembers} from './inclusive-team-design.js';

const table=(caption,columns,rows)=>({caption,columns,rows});
const designs=[
 {label:'ノノだけに頼む',mask:1,access:false,async:false,hours:6},
 {label:'三人を招き、参加する方法は同じ',mask:7,access:false,async:false,hours:7},
 {label:'三人を招き、操作と時間の選択肢を用意',mask:7,access:true,async:true,hours:9},
];
const rework={offline:8,keyboard:5,time:7};
export const teamReviewCosts=designs.map(design=>{
 const found=inclusiveObserve(design);
 const missed=Object.keys(rework).filter(id=>!found.includes(id));
 const extra=missed.reduce((hours,id)=>hours+rework[id],0);
 return {found,missed,extra,total:design.hours+extra};
});
const examples=table('設計の相談に持ち寄れる経験',['開発の仲間','本人が伝えた経験','試したいこと'],Object.values(inclusiveTeamMembers).map(member=>[
 member.name,member.experience,member.finding,
]));
const costs=table('町で試した三つの相談方法（架空）',['相談方法','見つけられた問題','後から直す時間','相談と後から直す時間の合計'],
 designs.map((design,i)=>[design.label,String(teamReviewCosts[i].found.length),`${teamReviewCosts[i].extra} 時間`,`${teamReviewCosts[i].total} 時間`]));
function trial(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['確かめる案を一つ選びましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const guideTeamReviewTrials={
 perspectives:trial([
  '見た目や出身地で担当を割り当て、本人が何を経験したかは尋ねない',
  '三人が話した通信、キーボード、時刻表の経験から、どんな条件の受付を試せるか比べ、本人に分担を相談する',
  '同じ工房の職人なら、起きる問題を誰もが同じように想像できるとする',
 ],1,[
  '見た目や出身地から、本人の能力や経験を決めつけないようにします。',
  '通信が止まった経験、キーボードで操作した経験、別の時間に働く経験は、違う条件で受付を試す手がかりです。役割は希望や時間も聞いて決めます。',
  '同じ工房でも使う道具や時間、仕事に就くまでの経験は違います。何に気づいたかを皆で共有します。',
 ],examples),
 compare:trial([
  '三人を招いた場合も、キーボードで相談の記録を使えず別の時間にも書けない場合は、ノノだけの時と同じ一つしか見つからない。この例では参加方法を増やすと三つになる',
  '三人に同じ招待状を出したら、働く時間、使える道具、意見を出す方法に関係なく、いつも三つの問題が報告される',
  '一人でも三人でも作業の時間は同じなので、参加の仕方を調べる必要はない',
 ],0,[
  '試して見つけたことを伝えられる条件で結果が変わります。招くだけの案は一つ、使う道具と参加する時間を選べる案は三つの発見があります。',
  '招待状が届く場合と、その後に記録を使えて意見が届く場合を分けて調べます。',
  '誰が意見を出せるかと、公開前に問題を見つける手間、公開後に直す手間は別々に測ります。',
 ],costs),
 cost:trial([
  '相談に九時間かかる案は六時間の案より、後から直す時間を含んでも常に三時間多い',
  '三人でいつも同じ結果が出ると仮定し、表の時間から実際のすべてのチームの費用を予測する',
  '相談に六・七・九時間を使う例で、直す時間も足すと十八・十九・九時間になる。これは三つの問題とかける時間を決めた模型で、実際には測り直す',
 ],2,[
  '前もって使う時間だけを比べると、公開してから問題が分かって直す時間が入りません。',
  '優れた成果が自動的に得られると決めず、仕事の方法、指摘を取り入れたか、運用して見つかったことを測ります。',
  '公開前に試す時間と、公開後に直す時間を合わせて比べると、前もって異なる経験を活かす理由を調べられます。表は実際の見積りとは異なります。',
 ],costs),
 response:trial([
  '名乗り方や使いたい方法を本人に聞く。記録を使える方法を選び、発言を止められた人へ話す機会を返し、本人が了承した形で貢献を記録する',
  '使う道具に希望のある仲間に、会議中に詳しい身の上を全員に説明するよう求めてから見直す',
  '声の大きい仲間の案に先に賛成し、他の意見は判断が終わってから受け取る',
 ],0,[
  '使う名前や参加方法を相手と確かめ、会議の進み方と記録の方法で貢献を取り入れます。本人の個人的な事情を話させずに整えられることがあります。',
  '話す必要のない個人の事情を求めず、誰もが参加できる一般の方法と、本人が希望する対応を相談できます。',
  '一人ずつ意見を聞く間を置き、会議の前後の記録でも提案や反対を取り上げます。',
 ]),
 decide:trial([
  '何人が席に着いたかだけで判断し、誰の意見が検討されたかを記録しない',
  '使えた参加方法と、指摘をどう確かめて設計に入れたかを記録する。保留の意見にも理由を書き、別の仲間や利用者と次の試験を考える',
  '発見を偶然見つけたことにして、誰に相談し、何を一緒に試したかは後の担当に渡さない',
 ],1,[
  '出席と、判断を変えられることは別です。どの意見に対応できたかを見ます。',
  '異なる経験を活かすには、伝えられる手段や互いの敬意に加え、その意見を実際の試験や判断で使う過程が必要です。',
  '根拠を記録すると、誰が指摘したかを尊重しながら、後から別の条件でも確認できます。',
 ]),
};
