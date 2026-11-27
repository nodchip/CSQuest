const table=(caption,columns,rows)=>({caption,columns,rows});
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['試す案を一つ選びましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
const shipments=[
 ['L1','西',2],['L2','西',3],['L3','西',null],['L4','西',3],
 ['L5','東',2],['L6','東',4],['L7','東',5],['L8','東',20],
];
const source=table('谷で保管する荷の記録',['整理番号','村','束数'],shipments.map(([id,village,count])=>[id,village,count??'未記録']));
const receiptSummary=table('記録されている束数のまとめ',['範囲','有効件数／全件','中央値','平均'],
 ['全体','西','東'].map(village=>{
  const data=shipments.filter(([,name])=>village==='全体'||village===name);
  const counts=data.flatMap(([, ,count])=>count===null?[]:[count]).sort((a,b)=>a-b);
  const mid=Math.floor(counts.length/2);
  const median=counts.length%2?counts[mid]:(counts[mid-1]+counts[mid])/2;
  const mean=counts.reduce((sum,value)=>sum+value,0)/counts.length;
  return [village,counts.length+'／'+data.length,median,Number(mean.toFixed(2))];
 }));
const diagnostics=[
 ['未記録の件数と、そろっていない村を確かめる','西のL3は未記録です。0束とは扱いません。'],
 ['全体と村ごとに、有効な値の平均と中央値を比べる','東の平均7.75と中央値4.5は違います。'],
 ['20束はとびぬけて大きいので、元の控えを見ずに0束に変える','極端な値でも、確かめる前に訂正すると根拠が失われます。'],
 ['小さい値と大きい値の位置を確かめ、元の控えや測り方を調べる','L8が20束なので元の控えを確認します。'],
];
function explore(selected){
 if(!selected.length||new Set(selected).size!==selected.length||selected.some(index=>diagnostics[index]===undefined)){
  return {ok:false,lines:['調べる方法を選びましょう。']};
 }
 return {ok:selected.length===3&&!selected.includes(2),lines:selected.map(index=>diagnostics[index][1]),plot:receiptSummary};
}
const releases=table('谷で考える公開方法',['公開の仕方','分かる情報','注意点'],[
 ['重なる細かな集計を随時公開','細かい変化を追いやすい','組み合わせると、ある家の値の範囲が狭まることがある'],
 ['目的に必要な広い範囲だけ定期公開','村や期間の大まかな様子','少数の範囲や別の公開資料と合わせた影響を点検する'],
 ['名簿を担当者に限り、承認された報告だけ公開','担当者は訂正や照合ができる','公開する報告と内部で保護する記録を分ける'],
]);
export const valleySafeSummaryTrials={
 inspect:single([
  '一件の空白を0にし、残りの値を足して全体の調子を決める',
  '値を見ずに全件を公開し、掲示板を見る人にどの値が正しいかを決めてもらう',
  'まず件数と欠けた欄、値の幅を調べ、意味や単位を元の控えで確かめる',
 ],2,[
  '空欄と0束は異なります。足す前に記録の欠けた理由や単位を確かめます。',
  '元の記録には内部でしか使わない情報もあります。許された範囲でデータを確かめます。',
  '八件のうち値が入っているのは七件です。束数が特に多い記録も別に確かめます。',
 ],source),
 explore:{choices:diagnostics.map(([label])=>label),answer:[0,1,3],run:explore},
 compare:single([
  '東の有効な件数は4、西は3。東の平均は中央値より大きく、20束が影響するので、元の控えを調べたうえで変化の解釈を伝える',
  '村ごとの平均が異なれば、何件かや数字に影響した事情を調べなくても東の客は全員多く買ったと言える',
  '中央値があれば記録の抜けや極端な値の理由を確認せず、その数字を村ごとの確定値と見なせる',
 ],0,[
  '両方の集計値を使うと分布の偏りを調べられます。小さい集団なので、件数と不足をつけて説明します。',
  '平均は一人ずつの値を示しません。極端な値や欠損、件数を示して比較します。',
  '集計方法を変えても、空欄の意味や記録の問題が解決するわけではありません。',
 ],receiptSummary),
 release:single([
  '氏名を消せば、重なる範囲の小さな集計を何度でも公開してよい',
  '公開する範囲を目的に合わせて粗くし、少数の範囲や過去の公開との組み合わせを調べる。詳細は閲覧の権限を限って扱う',
  '一回の集計だけ最小件数を確認すれば、別の範囲との重なりや期間の変化を今後確認する必要はない',
 ],1,[
  '氏名がなくても他の掲示や小さな範囲との組合せから、個人や世帯に結びつく可能性があります。',
  '必要な範囲を決め、報告の公開を審査します。人数を制限するだけで再識別や推測を一律に防げるわけではありません。',
  '一件ずつ安全に見えても、集計を組み合わせることで分かる情報が増える場合があります。',
 ],releases),
};
