import {educationAccessActions,educationAccessResult} from './education-access-plan.js';

const table=(caption,columns,rows)=>({caption,columns,rows});
const cards=Object.entries(educationAccessActions);
const measures=table('仕組みの変更を試したい二つの場',['場','参加しにくくなる決まりや設備','見直せる条件'],[
 ['花の町の学び舎','一つの方法でしか案内せず、一つの時間に教室に来るよう求める','案内を届ける人、授業の時間と場所、予算の決定、学ぶ人が意見を出す方法'],
 ['行ったことのない島の港','渡し船の予約は通信の速い端末でしか使えず、表示する言葉も一つ','遅い回線、使う言葉、現地での受付、決定に参加する運航者と利用者'],
]);
function trial(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['確かめる案を一つ選びましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
function tryPlan(selected){
 if(!selected.length||new Set(selected).size!==selected.length||selected.some(index=>cards[index]===undefined)){
  return {ok:false,lines:['試したい手立てを選びましょう。']};
 }
 const {cost,available,withinBudget}=educationAccessResult(selected.map(index=>cards[index][0]));
 const ok=withinBudget&&available.length===4;
 return {
  ok,
  lines:[
   `費用は ${cost}、条件がそろうのは六人のうち ${available.length} 人です。`,
   withinBudget?(ok?'予算内で四人が利用できる組合せです。残る人に要る支援も次に調べます。':'予算は守れています。別の組合せも考え、どの人の条件がそろうかを調べます。'):'四の予算を超えます。手立ての組合せと、追加の費用を誰が決めるか見直します。',
  ],
  plot:table('手立てを選んだ場合の結果',['調べたこと','結果'],[
   ['費用',String(cost)],['条件がそろう人',available.join('、')||'該当なし'],['予算内か',withinBudget?'予算内':'予算を超える'],
  ]),
 };
}
export const guideStructuralRoutesTrials={
 history:trial([
  'NACA で人によって働く場所や進める職が違っていたなら、設備や選考ではなく、その人の計算の能力だけの差だとする',
  'NACA のラングレー研究所には人種で分かれた仕事場があったと資料が示す。計算を担った人の貢献と、働く場所や進める職を決める権限を分けて考える',
  '過去に設けられた決まりなので、人が資料や職に近づけるかを調べる場合にも現在の制度との関係は考えない',
 ],1,[
  '仕事に必要な技能の証拠と、その仕事に就けるかを決めた環境や制度を分けて読みます。',
  '西地区の計算部門は航空研究などに貢献しました。配置や昇進、共用設備の使い方は、人種による分離を続ける制度の影響を受けました。',
  '過去の条件を記録し、今も同じ決まりや違う形の障壁が残るかは別に調べます。',
 ]),
 power:trial([
  '設計する人、予算と条件を決める人、今の方法で申込める人を区別する。参加しにくい人が理由を伝え、変更の判断に関われるようにする',
  '今申込みやすい人だけに意見を聞けば、これまで来られなかった人に何が必要かも必ず分かる',
  '案内を読む人が多いほど、予算を決める権限も全員に同じように広がると考える',
 ],0,[
  '道具の選択肢を決める人と、その影響を受ける人が異なる場合があります。既に使える人の経験が決まりの基準になっていないか調べます。',
  '利用できる人からは見えない障壁があり、影響を受ける人に会わずに判断すると見落とす可能性があります。',
  '利用者数と、決定に参加したり条件を変えたりできることを分けます。',
 ],measures),
 plan:{choices:cards.map(([,action])=>`${action.name}（費用 ${action.cost}）`),answer:[0,1],run:tryPlan},
 unfamiliar:trial([
  '花の町と違う島の港でも、同じ決まりで同じ時間の授業を開けば、同じ支援が届くと考える',
  '島の外から使える資料だけで、現地のどの人も同じ回線、端末、言葉を使えると判断する',
  '島の人と、乗船に必要な手続き、言葉と回線、予約を決める人を調べる。低速回線でも使える案内と窓口を試し、運用と見直しにも関わってもらう',
 ],2,[
  '初めての場所では、同じ支援が同じように働く条件がそろっているかを改めて調べます。',
  '通信設備、料金、使う言葉や入力方法が選べるか、現地で暮らす人と確かめます。',
  '世界で同じ通信や計算基盤を使えるわけではなく、作る側の言葉や条件が優先される場合があります。現地の人と、別の回線・言葉・窓口で使えるか試します。',
 ],measures),
 followup:trial([
  '選ばれた手立てで四人が利用できる計算になれば、残る二人の声や、実際に参加したかは確認しない',
  '試して使えた人と困るままの人の条件を調べ、分かる範囲で記録する。誰が次の予算や運用を決め、改めて試すかまで相談する',
  '一回だけ特別に受付を代わり、あとで同じ障壁が見つかっても、規則、費用や技術を見直さない',
 ],1,[
  '参加できる条件がそろうことと、実際に参加したことは別です。費用や他の条件も調べます。',
  '規則、技術、資源や決定の方法を継続して見直すと、別の場面でも障壁が残ったか確かめられます。両方の場について改めて評価します。',
  'その場の支援は必要な場合があります。その上で次の人も参加しやすくなる手順や設備を考えます。',
 ],measures),
};
