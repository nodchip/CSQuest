export const workloads=[
 {name:'一定の仕事A',watts:50,seconds:12,grid:100},
 {name:'速い仕事B',watts:80,seconds:6,grid:300},
 {name:'速い仕事C',watts:120,seconds:6,grid:100},
];
export const energy=entry=>entry.watts*entry.seconds;
const power={
 caption:'同じ結果を作る三方式の電力、時間、エネルギー',
 columns:['方式','平均電力 (W)','時間 (秒)','エネルギー (J)'],
 rows:workloads.map(entry=>[entry.name,...[entry.watts,entry.seconds,energy(entry)].map(String)]),
};
const carbon={
 caption:'運転時のエネルギーと、電力の排出原単位を使う',
 columns:['方式','エネルギー (J)','電力の原単位 (gCO₂e/kWh)','運転時の排出 (gCO₂e)'],
 rows:workloads.map(entry=>[
  entry.name,String(energy(entry)),String(entry.grid),(energy(entry)*entry.grid/3_600_000).toFixed(3),
 ]),
};
const inventory=Array.from({length:1000},(_,id)=>[id,id*3]);
const requests=Array.from({length:50},(_,i)=>900+i);
let comparisons=0;
const scanned=requests.map(id=>inventory.find(([key])=>{
 comparisons++;
 return key===id;
})[1]);
const index=new Map(inventory);
const found=requests.map(id=>index.get(id));
const match=scanned.every((value,i)=>value===found[i]);
const work={
 caption:'同じ50件の結果を探すとき、何回どの作業をするか',
 columns:['方法','事前の記録','50件を探す処理','結果'],
 rows:[
  ['毎回先頭から探す','追加なし',comparisons+'回の比較','50件'],
  ['番号で調べられる索引を使う',index.size+'件を登録',found.length+'回の検索',match?'同じ50件':'異なる'],
 ],
};
const choose={
 caption:'効率を比べる前に、同じ成果を満たすか確かめる',
 columns:['確認すること','必要な理由'],
 rows:[
  ['同じ入力で同じ結果','必要な仕事を終えた上で比べる'],
  ['時間と電力を同じ範囲で測る','平均電力だけでは電力量が出ない'],
  ['運転時の原単位と機器の製造・廃棄','エネルギーと環境への負荷の範囲を区別'],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopEnergyBalanceTrials={
 power:step([
  '一番速いBとCは、同じ時間なので必ず同じエネルギーになります。',
  '平均電力と時間の積はAが600、Bが480、Cが720です。時間が短いだけで小さいとは限りません。',
  '平均電力の小さいAは、時間を掛けても必ず一番小さいです。',
 ],1,[
  '時間が同じでも平均電力が異なります。',
  '同じ成果で、電力と時間の両方を比べられました。',
  '長い時間にわたって使う場合も、電力量を積み上げます。',
 ],power),
 carbon:step([
  'Bはエネルギーが最小でも、電力の排出原単位が違うため、この条件ではAより運転時の排出が大きくなります。',
  'エネルギーが最小の方式は、どこで動かしても必ず排出が最小です。',
  'この表から機器の製造・廃棄も含む環境負荷全体が分かります。',
 ],0,[
  '使ったエネルギーと、その電力による排出の割合を分けました。',
  '同じ電力量でも使う時間・場所の電力で原単位が変わる場合があります。',
  'この数は運転の電力分を表します。製造などの情報は別に必要です。',
 ],carbon),
 work:step([
  '50件を探す処理の回数が変われば、検索結果は異なっても効率が上がったと扱えます。',
  '索引を一度作っても、50件を調べる間に必ず同じ1000件の登録を毎回行います。',
  '同じ50件を返す方法で、先頭から探す比較と索引の準備・検索を区別して数えます。',
 ],2,[
  '必要な結果を保っていることを先に確認します。',
  'この例では一つの索引を作ってから、同じ索引を50回使います。',
  'やり方を変えると、何の手間が減り、どんな準備が増えるか分かりました。',
 ],work),
 choose:step([
  '機械を速くするだけで、入力や結果を確認する必要はありません。',
  '同じ入力と結果を確認し、時間と電力を測ります。運転時の排出と機器を作る負荷は別の情報で検査します。',
  '作業回数を数えれば、どの計算機で何ジュールかをそのまま知ることができます。',
 ],1,[
  '先に行う仕事をそろえてから、別の処理を比較します。',
  '処理回数、エネルギー、排出の指標を別々に選べました。',
  '作業の数だけで、異なる装置で使うエネルギーが決まるわけではありません。',
 ],choose),
};
