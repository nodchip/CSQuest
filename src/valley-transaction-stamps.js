import {optimisticReplay} from './optimistic-stock.js';
import {timestampCases,timestampDecision,timestampState} from './timestamp-order.js';

const common=['readA','readB','commitA:accept'];
const cases=[
 ['版を見ず、在庫2','unchecked','two',['commitB:accept']],
 ['版を確認、在庫2','versioned','two',['commitB:reject','refreshB','retryB:accept']],
 ['版を確認、在庫1','versioned','one',['commitB:reject','refreshB','unavailableB']],
];
const optimistic={
 caption:'同じ在庫を読んだ二人の注文',
 columns:['試し方','Bの最初の判定','Aの記録','Bの最終記録','残り'],
 rows:cases.map(([name,policy,stock,steps])=>{
  const first=optimisticReplay(policy,stock,[...common,steps[0]]);
  const end=optimisticReplay(policy,stock,[...common,...steps]);
  return [name,first.orders.B,end.orders.A,end.orders.B,end.stock];
 }),
};
const timestamp={
 caption:'読み書きの時刻札を比べる',
 columns:['二つの依頼','最後の操作の時刻札','読む・書く','判定','最後の読取り札','最後の書込み札'],
 rows:Object.entries(timestampCases).map(([id,scenario])=>{
  const history=[];
  for(const [stamp,operation] of scenario.ops){
   history.push(timestampDecision(timestampState(id,history),stamp,operation));
  }
  const {trace}=timestampState(id,history);
  const last=trace.at(-1);
  return [scenario.name,last.ts,last.op==='read'?'読む':'書く',last.accepted?'許可':'中止',last.read,last.write];
 }),
};

function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const valleyTransactionStampsTrials={
 verify:single([
  '読むときに同じ版だったので、二人ともその版から直接書きます',
  '読み取った値で変更を準備し、確定前に必要な版を確かめます。古ければ書かずに読み直します',
  '読む前に確かめた版を覚えて、ほかの人が書いた場合も、その版から書きます',
 ],1,[
  '在庫2を二人が1にして確定すると、二束出たはずなのに一束が台帳に残ります。',
  '読む、検証する、書くの順です。この場面は、検証と書込みを一続きに扱います。',
  '読む前の確認だけでは、その後に別の人が変更しても分かりません。',
 ],optimistic),
 retry:single([
  'どちらの在庫でも、Bは古い値から確定します',
  '在庫2でも在庫1でも、Bは読み直さず取り消します',
  'Bが読み直し、在庫2から始めた場合は残る一束を買い、在庫1から始めた場合は在庫不足として終えます',
 ],2,[
  '先に確定した注文の後では、古い在庫をそのまま使えません。',
  '一束残っていれば、読み直した状態からやり直せます。',
  '競合した時点で中止し、読み直しても在庫が不足する場合はそこで終えます。',
 ],optimistic),
 stamp:single([
  '新しい書込みの後に来た古い読取りと、古い書込みを中止します。新しい読取りの後の古い書込みも中止します',
  '古い札は先に発行されたので、どんな順番で届いても先に通します',
  '書込みの時刻札は追いますが、すでに読んだ人の札は、次の書込みに関係しません',
 ],0,[
  '基本時刻順序法では、読取りは最後に書いた札を調べ、書込みは最大の読取り札と最後に書いた札の両方を調べます。',
  '予定の順との矛盾が分かったら、基本の方式ではその取引を中止します。',
  '古い取引が後から書くと、新しい取引が既に読んだ値との順が合わなくなります。',
 ],timestamp),
 compare:single([
  '両方式とも、壁時計が一秒進むまで待てば、先の取引が失われません',
  '版が一致することか、時刻札の規則を満たすことを調べます。確定結果や復旧は別に確認し、競合が多いと再試行の負担も増えます',
  '片方が中止した時点で、別の取引が保存済みかどうかも必ず分かります',
 ],1,[
  '札は取引に順番を付ける目印です。壁時計をそのまま使う必要はありません。',
  '読み書きの順を守る並行性制御と、確定した記録を障害から守る復旧には別の仕組みが必要です。',
  'この時刻札の結果だけでは、確定や停止からの復旧が保証されたかは分かりません。',
 ]),
};
