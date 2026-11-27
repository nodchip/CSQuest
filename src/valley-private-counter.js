const table=(caption,columns,rows)=>({caption,columns,rows});
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['試す案を一つ選びましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
const fields=table('荷の引渡しで使う情報と理由',['情報','必要性','扱い'],[
 ['受取番号と引渡しの状態','受け取りの照合に使う','窓口の係に必要な範囲だけ見せる'],
 ['受取人の氏名と連絡先','予約の確認や連絡に使う場合がある','目的を伝え、必要な係・期間に限る'],
 ['小さな村・時刻・世帯の特徴','公開すると組合せから本人が分かるおそれ','個人に結びつく範囲を確認する'],
 ['本人の遠回りした道順','荷を渡すために使わない','最初から集めない'],
]);
const controlOptions=[
 ['bind','入力を決めてある問い合わせの値としてだけ渡す'],
 ['map','並べ方は窓口が決めた二種類から選ぶ'],
 ['validate','受取番号が許される形式か調べる'],
 ['role','読取り専用で必要な列だけの役割を使う'],
 ['all','扱えるかを急いで調べる間は常に管理の全権を使う'],
];
function reviewCounter(selected){
 if(!selected.length||new Set(selected).size!==selected.length||selected.some(index=>controlOptions[index]===undefined)){
  return {ok:false,lines:['組み合わせる仕組みを選びましょう。']};
 }
 const settings=new Set(selected.map(index=>controlOptions[index][0]));
 const allowedRole=settings.has('role')&&!settings.has('all');
 const checks=[
  ['利用者が入れる値',settings.has('bind')?'決められた条件の値だけに使う':'問合せの形と値が分離されていない'],
  ['利用者が選ぶ並べ方',settings.has('map')?'係が用意した二種類に限る':'係が用意した並び方は確認できない'],
  ['受取番号の形式',settings.has('validate')?'番号の条件を満たさなければ確認へ':'窓口の番号の条件を確認できない'],
  ['窓口で見える情報',allowedRole?'必要な項目の読取りだけ':'この設定では読める範囲を絞れていない'],
 ];
 const count=Number(settings.has('bind'))+Number(settings.has('map'))+Number(settings.has('validate'))+Number(allowedRole);
 const ok=count===checks.length;
 return {
  ok,lines:[`四つのうち ${count} つの条件を満たしました。`,ok?'入力の値、並べ方、形式、権限を別々に守っています。':'どの種類の入力や権限をまだ扱えていないかを調べましょう。'],
  plot:table('窓口の照会を守る設定',['調べる場所','結果'],checks),
 };
}
const scenarios=table('安全性とプライバシーを確かめる場面',['困りごと','何を確かめるか','窓口の対応'],[
 ['担当でない人が名簿を開ける','誰が閲覧できるか','許可を絞り、役割と記録を確認する'],
 ['担当だけが開ける台帳に不要な家族情報がある','何を何の目的で扱うか','不要な情報は集めず、すでにある情報は扱いを見直す'],
 ['必要な連絡先が漏れる','保護と本人への影響の両方','閲覧を止め、範囲と必要な対応を調べる'],
]);
export const valleyPrivateCounterTrials={
 purpose:single([
  '権限のない人による読取りや誤った変更を防ぐことと、許可された係でも必要な範囲でだけ情報を使うことを考える',
  '読む人を一人にすれば、何を集め、誰に何を伝えるかもいつでも適切になる',
  '荷が正しく届けば、誰が台帳を変更し、どの情報を保存したかは関係しない',
 ],0,[
  '安全性は閲覧・変更・利用不能から情報と仕組みを守ることに関わります。プライバシーでは許可された情報の扱いでも本人に与える影響を考えます。',
  '見る権限を絞っても、不要な情報を集めることや目的を変えて使うことの問題は残ります。',
  '荷を渡したあとに記録を長く保つ影響や、間違って書き換えられる可能性も調べます。',
 ],scenarios),
 identify:single([
  '氏名を消して小さな村・受け取りの時刻・世帯の特徴を残せば、誰か分かる可能性は常になくなる',
  '氏名や連絡先に加え、他の情報との組合せで人が分かる場合も調べる。荷の引渡しでいらない項目を残さない',
  '直接の識別情報を全部公開して、配達を受け取った人が後から自分で記録を削除する責任を負う',
 ],1,[
  '項目が単独では本人を示さなくても、何と組み合わせられるかで識別のしやすさが変わります。',
  '直接分かる情報と、組み合わせたとき分かり得る情報を確認しました。受取番号から本人を照合できる対応表も公開範囲を絞ります。',
  '回覧してからすべての控えを取り消せるとは限りません。目的に必要な項目を使う相手と期間を先に決めます。',
 ],fields),
 controls:{choices:controlOptions.map(([,label])=>label),answer:[0,1,2,3],run:reviewCounter},
 ethics:single([
  '荷の連絡のために集めた番号を、知らせず商いの案内に使う。店が増える利点だけを比べる',
  '窓口の係の判断だけで配達先を掲載する。本人に訂正や問い合わせの方法を置かない',
  '受取の目的を伝え、別の用途を求められたときは本人への影響と利用できる根拠を確かめる。連絡先の訂正を受ける窓口も決める',
 ],2,[
  '預けた目的とは別の利用では、本人の予想と選べる範囲が変わります。必要性と利用の根拠も適切か再確認します。',
  '公開の前に影響を受ける人を考え、照合と訂正ができる仕組みを用意します。',
  '集める側の都合のほか、本人の選択や訂正、開示による不利益、記録を保つ期間や責任を考えます。',
 ],scenarios),
};
