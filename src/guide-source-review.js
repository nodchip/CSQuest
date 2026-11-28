import {creditCases} from './credit-scrolls.js';
import {similarityCases,similarityResult} from './similarity-review.js';

const table=(caption,columns,rows)=>({caption,columns,rows});
export const sourceReviewCounts=[2,4].map(threshold=>{
 let falseMarks=0,missed=0;
 for(const [id,item] of Object.entries(similarityCases)){
  const {flagged}=similarityResult(id,threshold);
  if(flagged&&item.answer==='acceptable')falseMarks++;
  if(!flagged&&item.answer==='source')missed++;
 }
 return {threshold,falseMarks,missed};
});
const counts=table('四枚の資料を調べた架空の仕組み',['印が付く最低の一致語数','問題のない資料に印','出典の確認が必要なのに印がない'],
 sourceReviewCounts.map(({threshold,falseMarks,missed})=>[String(threshold),String(falseMarks),String(missed)]));
const contributions=table('報告で何を伝えるか比べる',['資料','調べること'],[
 [creditCases.direct.name,'引用を見分けられるようにし、元の著者と資料を示す'],
 [creditCases.paraphrase.name,'自分の言葉にしても、考えがどこから来たかを示す'],
 [creditCases.team.name,'合意した執筆者と違う表示にする理由があるか、本人たちに確かめる'],
 ['関係のない資料を出典にした記録','考えを実際に得た資料を調べ、その著者が分かる出典に直す'],
]);
function trial(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['確かめる札を一つ選びましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
function order(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  const ok=selected.length===answer.length&&answer.every((card,i)=>selected[i]===card);
  return {ok,lines:[ok?feedback:'借りた言葉と考え、実際の出典、誰の仕事かを分けて考えます。'],plot};
 }};
}

export const guideSourceReviewTrials={
 attribution:order([
  '共に書いた人を抜いたり、書いていない人の仕事にしたりした理由を調べる',
  'そのまま使った文が引用と分かり、元の資料と著者が分かるよう直す',
  '似た文章でも元の資料と違うものが挙がっていれば、実際に利用した出典を示す',
  '考えを別の言い方で説明しても、元の人の考えなら出典を示す',
 ],[1,3,0,2],
 '他の人の言葉や考え、仕事の貢献を、自分のものや別の人のもののように扱うことが問題になります。同じ文だけでなく、言い換え、作者の偽り、出典の違いも調べます。',contributions),
 thresholds:trial([
  'この模型では、しきい値を上げると、引用と題文の二つの印は残り、出典を確かめたい資料の見逃しは一件から二件に増える',
  'しきい値を上げれば、印が付いたものはこの四件でも必ず出典がないと分かる',
  '言い換えの資料には印が付かないので、使った考えの出典も全部書いてあると見なしてよい',
 ],0,[
  '同じ文が指定された題文や出典を示した引用は、問題なしという設定です。この模型では、しきい値を変えても二件の印が残り、見落としは増えます。実際の検出の性能は別に測ります。',
  '引用や題文であれば多くの語が一致しても、出典や課題の条件を満たすことがあります。',
  '言い換えや出典を誤った例は、使う語だけを調べても見えない場合があります。',
 ],counts),
 methods:trial([
  '意味の似た文章を調べる道具なら、異なる言葉でも著者と意図、許諾の有無をいつも正しく決められる',
  '単語が一致した数と、文章の意味が似ているという推定を区別し、共通の課題文、翻訳、使う資料の範囲で誤りや見逃しを調べる',
  '一つの道具で多くの印が付くなら、どの言葉を使う人に多く印が付くかを調べる必要はない',
 ],1,[
  '意味の類似の推定も一つの手がかりです。元の資料を確かめ、引用、違う言葉と本人の説明を検討します。',
  '手法によって見つかりやすいものが違います。人や文章の条件ごとに誤って印を付けることと、見落とすことを調べます。',
  '言葉、課題、参照する資料の範囲などで結果が変わることを考えます。',
 ],counts),
 dueProcess:trial([
  '使った人に尋ねず、仕組みが印を付けた時点で作者や盗用の責任を決め、町に公表する',
  '署名された稿であれば、元の資料が何か、使う条件や共著者の話を聞かなくてよい',
  '印が付いた部分と元の資料、課題と許諾を人が確かめ、関係者の説明、理由の通知と見直しの機会を残す',
 ],2,[
  '印が付くことは、許諾や意図、責任が確認されたことではありません。説明を聞いて事実を調べます。',
  '署名した人の名前だけでどんな貢献をしたかを決めず、資料と参加した人の記録を確認します。',
  '自動の結果で判断を終えず、必要な情報を調べ、本人が答えたり判断を見直してもらったりできるようにします。',
 ],contributions),
 records:trial([
  '照合に必要な資料だけを使い、誰に渡し、何のために置き、いつ削除するか示す。別の目的で保存したり学習に使ったりする場合の条件も確かめる',
  '将来何かに使えるので、提出された全ての文と氏名を期限なく保存し、別の係からも自由に検索できるようにする',
  '本人へ何も知らせず、調べた資料はすべて外の仕組みへ送り、どう使われるかは考えない',
 ],0,[
  '表現と出典を調べる目的、預かる情報、使える人、保存の期間を決めます。外部で扱うときは、権利と運用を確かめます。',
  '扱う情報を増やすと、未発表の作品や個人の事情が必要のないところで使われることがあります。',
  '誰が記録を扱い、目的と保存がどう決まるかを確かめます。',
 ]),
 assure:trial([
  '出典があれば、すべての写しを配ることもそれだけで許諾されたとする',
  '実際に借りた箇所と貢献を表示し、作品の利用許諾は別に確かめ、見つけにくい誤りも試して扱い方を見直す',
  '出典の記録と、誰が作ったかの資料を、判断の後すべて公にする',
 ],1,[
  '出典の表示と著作物の利用を認める条件は、別の理由で必要になります。',
  '貢献と出典を分かるようにし、使うことが許される根拠も確認します。検出の誤りを調べ、結果について相談できるようにします。',
  '判断を確かめる人に必要な範囲と、個人や未発表作品の情報を守る範囲を考えます。',
 ],contributions),
};
