import {auditChecks,auditCreate,auditToggle,auditCheck} from './accessibility-audit.js';

const table=(caption,columns,rows)=>({caption,columns,rows});
const spaces=table('使えるか調べる三つの場所',['場所','はじめに見つかったこと','何をして確かめるか'],[
 ['教室','資料が板書だけ、前の席からしか見えない','見え方と聞こえ方が違う席を試す。読める形式の資料、説明が届くこと、質問の経路を確認する'],
 ['実習室','入口から作業台に届きにくく、失敗は音でしか分からない','入口から道具に届き、結果を受け取って課題をやり直せるまでの動きを試す'],
 ['Web の受付','絵の印を押すと欄が変わるが、操作名がなくキーボードでは押せない','Tab と Enter で選び、操作の名前・役割、進む時に伝わる状態、終了までの経路を確かめる'],
]);
function trial(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['確かめる案を一つ選びましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

const fixes=[
 {id:'keyboard',label:'操作できるボタンに替える'},
 {id:null,label:'印を目立つ色にするだけで、操作名やお知らせはそのままにする'},
 {id:'name',label:'印を押したときに何が起こるか名前で伝える'},
 {id:'status',label:'受け付けた結果を、読み上げでも伝わる状態通知にする'},
];
function runPrototype(selected){
 if(!selected.length||new Set(selected).size!==selected.length||selected.some(index=>fixes[index]===undefined)){
  return {ok:false,lines:['試作品で確かめる変更を選びましょう。']};
 }
 if(selected.includes(1)&&selected.length>1){
  return {ok:false,lines:['印の色だけを変える方法と、受付の機能を変える方法は別々に試しましょう。']};
 }
 const prototype=auditCreate();
 for(const index of selected){
  const id=fixes[index].id;
  if(id)auditToggle(prototype,id);
 }
 const results=Object.keys(auditChecks).map(id=>{
  const result=auditCheck(prototype,id);
  return {name:auditChecks[id].name,...result};
 });
 const ok=results.every(result=>result.ok);
 return {
  ok,
  lines:[
   ok?'キーボードで操作でき、操作名、押した後の状態を伝える設定になりました。試作品の三条件を満たしました。':
    '印が目立つだけでは確かめられない条件があります。失敗した検査を調べます。',
  ],
  plot:table('受付の試作品を変更した後の検査',['検査','結果','検査の内容'],
   results.map(result=>[result.name,result.ok?'成功':'障壁あり',result.message])),
 };
}
export const guideAccessWorkshopTrials={
 classroom:trial([
  '見やすい席に立って教室の全員から同じように内容が見え聞こえると考える',
  '部屋の扉が大きければ、講義の内容や配った資料が誰にでも届くとする',
  '席や人により受け取り方が異なるので、照明と見え方、聞こえ方、資料を自分に合う形式で読めるか、質問の経路を実際の授業に近い条件で試す',
 ],2,[
  '席によって見え方と聞こえ方が変わります。説明の資料と会話の経路を別に確かめます。',
  '建物に入れることのほか、内容を受け取り、意見や質問を出せるかを調べます。',
  '入り口、席、聞こえ方、文字や読み上げで使える資料、質問をする手段を授業の流れに沿って確かめます。',
 ],spaces),
 laboratory:trial([
  '道具まで移動して予定の姿勢で操作でき、光や音のどちらかだけに頼らず結果が分かるか、練習に参加する人と試す',
  '入口を通れる人が多ければ、置かれた機械と作業台の高さ、操作後の結果は確認しなくてよい',
  '道具に音だけの警告があっても、音に気付けない人にだけ一人で練習するよう頼む',
 ],0,[
  '道具を手に取って操作し、結果・危険・エラーが分かり、やり直せるところまでを調べます。代替の合図でも同じ課題を終えられるか確かめます。',
  '入口が広くても、中の道、台の高さ、操作の使い方に障壁が残る場合があります。',
  '利用する人に負担を寄せる前に、音と同等の情報を文字や光などで伝えられるか、一緒に試します。',
 ],spaces),
 prototype:{choices:fixes.map(fix=>fix.label),answer:[0,2,3],run:runPrototype},
 evidence:trial([
  '一つのソフトが機械的に検査して合格したら、すべての人が実地の教室、実習室、Web を使えると記録する',
  'どこまで試し、どの条件で障壁が残ったか記録する。人が実際に使う流れと支援の道具、満たすべき基準を照合する',
  '一人の旅人が一度使えたので、すべての人、機器、経路が使えるとはっきり報告する',
 ],1,[
  '自動の検査で確認できる条件には範囲があります。内容が伝わるか、どう操作するかも実際に試します。',
  '結果を比べるには、作業のどこまで、誰と、どんな設備・補助道具や環境で調べたかを記録します。固有の障壁や他の条件は続けて調べます。',
  '使う条件も必要とする機能も人によって違います。どの条件で確かめたかを報告します。',
 ],spaces),
 process:trial([
  '設計を始める前に利用する人と条件を調べ、試作品、変更後、運用後で見直す。直せるように、誰が相談を受け、再確認するか決める',
  '公開した後はじめて参加者に見てもらい、直す時間は取らずに困った人に別の場所へ行くよう頼む',
  '資料と Web の一方だけに工夫すれば、授業・実習と他の掲示には同じ障壁が出ないと考える',
 ],0,[
  '企画、設計、開発、公開後に、使う人と調べて改善する時間を取ります。変更で前に使えたものが使えなくならないかも確かめます。',
  '短い間隔で使う人に試してもらうと、公開前にも障壁を見つけられます。後で報告や訂正を頼める手段も用意します。',
  '場や作業ごとに、利用する人と条件を確認します。他の道具や入口に同じ問題が残っていないかも調べます。',
 ],spaces),
};
