import {gcCases,gcReachable} from './garbage-collection.js';
import {createRefTrial,refCounts,refStep} from './reference-counting.js';

const {edges,roots}=gcCases.cycle;
const reached=gcReachable('cycle');
const heap=Object.keys(edges);
const trace={
 caption:'根から強い参照をたどる',
 columns:['箱','その箱から出る参照','元の根から届くか','回収'],
 rows:heap.map(box=>[
  box,edges[box].join('、')||'なし',reached.includes(box)?'届く':'届かない',reached.includes(box)?'残す':'候補',
 ]),
};

let cycle=createRefTrial('cycle');
for(const operation of ['release','A','finish'])cycle=refStep(cycle,operation);
const counts=refCounts(cycle);
const strategies={
 caption:'入口がなくなった輪の扱い',
 columns:['方式','何を調べるか','輪の扱い'],
 rows:[
  ['参照の数だけを追う','この輪の '+Object.entries(counts).map(([name,n])=>name+' は '+n).join('、'),'数が0にならず、このままでは残る'],
  ['根からたどる','根 '+roots.join('、')+' からのしるしは '+reached.join('、'),'根から届かない輪を回収できる'],
 ],
};
const work=reached.length+heap.length;
const chunks=[];
for(let remaining=work;remaining>0;remaining-=2)chunks.push(Math.min(2,remaining));
const costs={
 caption:'印と棚の確認でかかる作業を分ける',
 columns:['やり方','同じ棚の作業量','一度に止まる量','別に考えること'],
 rows:[
  ['一度に片付ける',String(work),String(work),'片付ける間は、一時的に元の作業を止める'],
  ['いくつかに分けて片付ける',String(work),chunks.join(' ／ '),'途中の状態を記録し、参照が変わったら追跡する'],
 ],
};
const limits={
 caption:'自動で片付ける範囲と、片付けを頼む時点',
 columns:['残っているもの','何が分かるか','扱い'],
 rows:[
  ['Aから届くBを、仕事では今後使わない','強い参照があり、集める機械には今後の使い道は分からない','参照を外すなど、保持の仕方を変える'],
  ['参照を外して不要になった箱','根から届かなくなった','回収は可能。いつ行うかは回収の方式に従う'],
  ['前の仕事の作業台を次の人が今使いたい','外の物の利用を特定の時点で終える必要がある','仕事の終わりに明示して閉じる'],
 ],
};
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopCollectionTradeoffsTrials={
 trace:single([
  '根のAから矢印の向きに進んで届くAとBを残します。CとDの輪と、Aから届かないEは回収候補です。',
  'Bから逆に矢印をたどれそうなので、Eも根から届きます。',
  'CとDは互いに届くので、Aから届かなくても必ず残します。',
 ],0,[
  'どこかを指せるだけでは残りません。根から参照の向きにたどれた箱を残します。',
  '回収を決めるときは、箱から出る矢印の向きに根からたどります。',
  '輪の中で行き来できても、根に道がつながっていません。',
 ],trace),
 strategies:single([
  '輪が根から届かなくなれば、その中の参照の数もすぐ0になります。',
  '参照の数が正でも入口のない輪はあります。根から調べる方法なら、その輪を回収できます。',
  '片付けの方式が違っても、入口を外せば全て同じ時点に回収されます。',
 ],1,[
  '輪の箱は互いに参照を持つので、外から届かなくなっても数が残ります。',
  '数が0のものを外す方法と、根から届かない場所をまとめて見つける方法を比較できました。',
  '回収の時点と条件は、使う仕組みで異なります。',
 ],strategies),
 costs:single([
  '少しずつ片付ければ、調べる棚の数も必ず半分になります。',
  '自動なら、停止や記憶の負担を考える必要はありません。',
  '同じ棚でも、まとめて止める時間と、分けて止める時間は違います。作業中の参照を追う負担もあります。',
 ],2,[
  'この模型では印を付ける箱と棚で確かめる箱の数は変わりません。',
  '回収する作業にも時間と記録が要ります。',
  'この模型では作業量7を一度に行うか、2、2、2、1に分けます。実際の時間は処理系と状況で変わります。',
 ],costs),
 limits:single([
  '自動回収でも根から届く不要品は残ります。外の作業台は、使い終えたときに閉じる手順を決めます。',
  '一度も読まない箱は、根から届いても自動でその場で回収します。',
  '自動回収で箱が片付くときだけ、次の人の作業台を閉じるようにします。',
 ],0,[
  'メモリの到達可能性を管理しても、使いたい時点までに外の道具を返すには別の処理が要ります。',
  '根からの参照を残している間は、今後使わない箱も保つ場合があります。',
  '回収の時点を選べるとは限らないため、すぐ閉じたい作業台は仕事の終わりに閉じます。',
 ],limits),
};
