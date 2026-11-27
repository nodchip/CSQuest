const table=(caption,columns,rows)=>({caption,columns,rows});
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['試す案を一つ選びましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
const socialIssues=[
 ['信頼','必要以上に集めると、相談や受取のサービスを避ける人が出る可能性','用途・閲覧範囲を伝え、訂正・相談の方法を置く'],
 ['参加','記録を残さない人の事情が見えにくくなり、支援の配分が偏る可能性','記録に入らない人を調べ、別の方法で意見を集める'],
 ['影響する人数','結び付けた資料が広がると、本人が知らせを受けないまま不利益が増える可能性','使う範囲と提供先、影響が及ぶ人を調べる'],
 ['数の多さ','大きな台帳に含まれていれば、どの人にも同じだけ役立つと決めつける','数だけで効果や偏りは分からない'],
];
const legalIssues=[
 ['透明性','どんな目的で、誰が何の情報を使うかを知らせる条件','処理を説明する方法と相手を確認する'],
 ['量だけの判断','一万件以上ならどんな目的でも必ず適法だとみなす','件数だけで適法性は決まらない'],
 ['目的の限定','最初に決めた目的と、別の用途に回すときの条件','目的を記録し、新しい用途の根拠を調べる'],
 ['データ最小化','目的に必要な情報かを判断する条件','持つ項目・対象を目的ごとに確かめる'],
];
const caseIssues=[
 ['回答者の識別','特定できる情報は集めない旨の説明に反して、識別に使える Facebook の ID が集められた','回答者は、識別される可能性を説明から正しく判断できなかった'],
 ['友人への広がり','アプリを使わなかった友人にもプロフィール資料の収集が広がった','自分がアプリを使うかの選択だけでは、資料が渡るのを避けられなかった'],
 ['証拠の範囲','この資料だけで投票結果が変わったと全員について確かめられた','調べた資料は収集と利用の仕組みを示す。選挙結果の変化はこの資料から確定しない'],
 ['用途の変化','集まった資料が選挙の有権者分析に使われた','性格調査のアプリの利用を超え、投票者の分析や広告の送付対象の選び方に利用された'],
];
function selectThree(caption,columns,options,rejected){
 return {
  choices:options.map(([,problem])=>problem),answer:options.map((_,i)=>i).filter(i=>i!==rejected),
  run(selected){
   if(!selected.length||new Set(selected).size!==selected.length||selected.some(index=>options[index]===undefined)){
    return {ok:false,lines:['説明する項目を選びましょう。']};
   }
   const rows=selected.map(index=>options[index]);
   return {ok:selected.length===3&&!selected.includes(rejected),lines:rows.map(row=>row[2]),plot:table(caption,columns,rows)};
  },
 };
}
export const valleyCollectionEffectsTrials={
 scale:single([
  '記録が増えれば、全員の事情が必ず分かり、別の目的に利用する必要は一切なくなる',
  '大勢の記録がそろえば調べられることが増える。資料の結合や新たな利用、影響する人の数、記録に入らない人も確認する',
  '件数が増えれば、どの人に関する情報か分からなくなるため、扱う範囲を調べる必要はない',
 ],1,[
  '大勢の資料にも、記録が残りにくい人や抜ける項目があります。',
  '規模は調べられることと、別の用途に使われた場合の影響を広げます。誰が含まれ、目的と関係するかも確かめます。',
  '数が多くても、他の資料と組み合わせて本人に結びつくことがあります。',
 ]),
 social:selectThree('大勢の記録を集めるときの社会上の課題',['視点','懸念','考える対応'],socialIssues,3),
 legal:selectThree('EU の規則が適用される場合の法的な論点',['視点','確認する条件','考える対応'],legalIssues,1),
 caseStudy:selectThree('米FTC の判断に基づく Facebook データの利用例',['起きたこと','資料にある内容','本人にとって違ったこと'],caseIssues,2),
};
