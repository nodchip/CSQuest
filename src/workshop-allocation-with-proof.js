export function allocate(capacity,wanted){
 const sent=Math.min(capacity,wanted);
 return [sent,capacity-sent];
}
export function meets(capacity,wanted,[sent,remaining]){
 return Number.isInteger(sent)&&Number.isInteger(remaining)&&sent>=0&&remaining>=0&&
  sent+remaining===capacity&&sent<=wanted&&(sent===wanted||remaining===0);
}
const results={
 caption:'使える個数と希望した個数から、渡す分と残す分を決める',
 columns:['使える個数','希望','渡す','残す','条件に合うか'],
 rows:[[4,7],[7,4],[0,2],[4,4]].map(([capacity,wanted])=>{
  const pair=allocate(capacity,wanted);
  return [String(capacity),String(wanted),...pair.map(String),meets(capacity,wanted,pair)?'合う':'合わない'];
 }),
};
const specification={
 caption:'配分の結果に必要な、三つの約束',
 columns:['確認する性質','意味'],
 rows:[
  ['数を保つ','渡した数と残した数を足すと、最初に使えた数'],
  ['希望を超えない','渡す数は希望以下'],
  ['渡せる分を渡す','希望を満たすか、使える数を全て渡す'],
 ],
};
const proof={
 caption:'入力の関係で場合を分け、それぞれで仕様を示す',
 columns:['条件','渡す','残す','確かめる理由'],
 rows:[
  ['希望が使える数以下','希望した数','使える数−希望','希望を満たし、二つの和は変わらない'],
  ['希望が使える数より多い','使える数をすべて','0','数を保ち、渡せるものを全て渡す'],
 ],
};
const quantifiers={
 caption:'どの入力に対しても、正しい結果と根拠が得られる型',
 columns:['指定','この道具で示すこと'],
 rows:[
  ['すべての使える数と希望に対して','入力の二つの自然数を受け取る'],
  ['仕様に合う結果がある','渡す数と残す数を結果として作る'],
  ['値と根拠を一緒に返す','その具体的な結果が仕様に合う証拠を添える'],
 ],
};
const failures={
 caption:'誤った道具でも、たまたま約束に合う例と合わない例',
 columns:['使える数','希望','全部を渡した結果','仕様に合うか'],
 rows:[[4,7],[7,4],[4,4]].map(([capacity,wanted])=>[
  String(capacity),String(wanted),String(capacity),meets(capacity,wanted,[capacity,0])?'合う':'希望を超えた',
 ]),
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopAllocationWithProofTrials={
 specification:step([
  '頼まれた数にかかわらず、毎回使える全てを渡します。',
  '全体の数を保ち、希望を超えず、渡せる分だけ渡します。',
  '渡す数は0に決め、希望を満たすかは調べません。',
 ],1,[
  '守るべき仕様の中に、希望を超えないという条件があります。',
  '結果の二つの値が満たす、三つの約束を選べました。',
  '渡せるものがある場合、希望を満たすか使い切る必要があります。',
 ],specification),
 proof:step([
  '使える数が希望以上なら希望分を、足りない場合は使える分を渡します。それぞれで三つの条件を示します。',
  'いつでも希望した分を渡します。足りなくても同じとします。',
  '例が二つ合っていれば、それ以外の条件は調べません。',
 ],0,[
  '入力に応じて場合を分け、どちらでも約束が成立すると説明できました。',
  '使える数が少ない場合は、希望の数を渡せません。',
  '例の照合に加え、入力の大小関係の両方で根拠を示します。',
 ],proof),
 results:step([
  '使える数が足りない場合でも、常に希望した数を渡します。',
  '使える数が0の場合、希望が2なら二つを渡します。',
  '使える数4で希望7なら4と0、使える数7で希望4なら4と3を返します。',
 ],2,[
  '実際に使える数と、希望した数の小さい方を調べます。',
  '使える数が0なら、渡せるものはありません。',
  '証明に使った二つの場合を実際に動かし、結果を確かめられました。',
 ],results),
 quantifiers:step([
  '初めの一つの入力について正しければ、別の入力の結果にも証拠を付けられます。',
  'どの入力でも、実際に値を作って、その結果が約束に合う根拠を一緒に返します。',
  '正しい結果があると知らせるだけで、どの結果かは返しません。',
 ],1,[
  'すべての入力の条件を調べ、入力ごとに結果と根拠を作ります。',
  'すべての入力について言うことと、一つの結果の証拠を返すことを区別できました。',
  'この型は、具体的な結果も、その結果が適合する根拠も持ちます。',
 ],quantifiers),
 failures:step([
  '数を保っていても、結果が希望を超える入力があるので、この案は約束に合いません。',
  'いつも使い切れるので、この案もすべての約束を満たします。',
  '足りない例で合っていれば、足りる場合も調べなくてよいです。',
 ],0,[
  '一つの約束を満たすだけでは足りない例を見つけられました。',
  '全部を渡すと、希望を超える場合があります。',
  '入力の大小が変わる場合に、他の条件が崩れないかを確かめます。',
 ],failures),
};
