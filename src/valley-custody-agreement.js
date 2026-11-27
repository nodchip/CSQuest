import {stewardshipCases,stewardshipResult} from './data-stewardship.js';

const table=(caption,columns,rows)=>({caption,columns,rows});
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['試す案を一つ選びましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
const people=table('台帳に関わる人と使いたいもの',['人','目的や希望','確かめること'],[
 ['村人','品を受け取る。間違いの訂正や他の用途を断る方法を知りたい','連絡先が誰に見え、どの目的で使われるか'],
 ['台帳を預かる係','受取記録を正しく残し、相談に応じたい','約束と根拠に従う。預かる責任と自由に使う権利を区別する'],
 ['配達係','荷を取り違えず届けたい','受取番号で目的に足りるか'],
 ['調査員','全体で何袋かを知りたい','個別の氏名を含まない集計で目的に足りるか'],
 ['商人','次の商品の知らせを送りたい','受取とは別の目的。利用できる根拠や影響があるか'],
]);
const requests=[
 ['marketing','limited','商人に連絡できる値だけを渡す'],
 ['delivery','limited','配達係に受取番号を渡す'],
 ['marketing','hold','約束にない宣伝への提供を保留する'],
 ['research','limited','調査員に約束された全体の合計を渡す'],
];
function reviewRequests(selected){
 if(!selected.length||new Set(selected).size!==selected.length||selected.some(index=>requests[index]===undefined)){
  return {ok:false,lines:['渡し方を選びましょう。']};
 }
 const trials=selected.map(i=>{
  const [id,choice,label]=requests[i];
  return {id,label,...stewardshipResult(id,choice)};
 });
 return {
  ok:trials.length===3&&trials.every(trial=>trial.success),
  lines:trials.map(trial=>trial.detail),
  plot:table('受取・集計・案内の依頼を仕分ける',['依頼','渡し方','守れたか'],
    trials.map(trial=>[stewardshipCases[trial.id].name,trial.label,trial.success?'この場面の約束を守った':'この場面の約束を超える'])),
 };
}
const privacy=table('公開・内部で保つ範囲を見分ける',['記録','本人と結びつく条件','次の判断'],[
 ['氏名と個別の荷の記録','氏名から本人が分かる','公開する必要があるか調べる'],
 ['番号と個別の荷の記録','別の対応表と照合できる','対応表も守り、番号が推測を許さないか点検する'],
 ['村全体の集計','少数や重なる範囲では他の情報と合わせて分かる場合がある','公開する範囲と組合せを審査する'],
]);
export const valleyCustodyAgreementTrials={
 parties:single([
  '台帳の管理を任された係が全部の値を所有するので、本人、配達係や調査員からの求めを調べなくてよい',
  '配達・調査・商いで求める項目と村人の希望が違う。台帳を預かる係は、目的に足りる範囲と、訂正や相談を受ける責任を確認する',
  '荷に関する情報はすべて商いの資料なので、商人が希望すれば誰にでも氏名や連絡先を渡す',
 ],1,[
  '保管や管理の責任と、どんな目的にでも使う権利を区別します。',
  '人ごとに必要な情報が異なります。預かった側は、どの人のどの目的に利用できるかを確かめ、本人の関心も考えます。',
  '保管されていることだけでは、用途や相手への提供が許されているかは決まりません。',
 ],people),
 sharing:{choices:requests.map(([, ,label])=>label),answer:[1,2,3],run:reviewRequests},
 anonymity:single([
  '氏名を番号に変えたので、対応表と個別の記録を誰でも見られる場所へ置いてよい',
  '同じ番号を他の仕事でも使えば、対応表を読めない人からは決して個人に結びつかない',
  '対応表で本人を照合できる番号は、氏名を外しても個人に結びつき得る。公開用の集計も他の情報と混ぜた場合を調べる',
 ],2,[
  '番号と氏名を結ぶ表があれば、番号から本人にたどり着けます。',
  '別の仕事の記録と結びつく場合があり、番号にするだけでは匿名性を保証できません。',
  '識別できる値を外した効果は組み合わせられる資料で変わります。公開に使う範囲と、内部で照合する仕組みを分けます。',
 ],privacy),
 design:single([
  '目的と適用される規則を調べ、初めから受取に必要な欄だけを集め、限られた役割だけが見られる初期設定にする。保持と廃止の目安を決める',
  '便利そうな欄を最初は全部集め、本人が希望した場合だけ、どの値が他の人に見えるか考える',
  '書き込んだ後で名前欄を隠せば、法令の条件や関連のない用途に使えるかは調べなくてよい',
 ],0,[
  'プライバシーに配慮した設計では、使う目的に必要な欄、期間、閲覧する役割を先に決めます。GDPR が適用される場合は第5条・第25条も調べます。',
  '初めから誰に何が見え、どれだけ保管するかを決め、必要のない欄や公開を減らします。',
  '一つの変更だけで当てはまる法令や用途への適合は決まりません。',
 ],people),
 benefit:single([
  '受取をして荷が届けば、後から別の仕事で連絡先が広く使われても本人には影響しない',
  '住所や身近な人を必要以上に知られず、相談や訂正ができれば、荷を受け取る人が事情に合わせて情報の扱いを決めやすい',
  'すべての記録を永久に見る権利を誰も持たない方が、誤配送の確認や相談も含めどんな場面でもよい',
 ],1,[
  '思いがけない利用への不安があると、必要なサービスまで使いにくくなることがあります。',
  '個人が自分の情報をどう扱うかに関われるようにして、必要なサービスを使いながら不利益を減らせます。',
  '本人が情報の扱いを確かめる方法と、安全に仕事を続けるために残す範囲を考えます。',
 ]),
};
