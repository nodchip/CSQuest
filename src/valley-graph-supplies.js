import {graphExpectedPaths} from './graph-records.js';

const table=(caption,columns,rows)=>({caption,columns,rows});
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['試す案を一つ選びましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
const names={A:'アオ',B:'ビオ',M:'月草',G:'星草',C:'冬の棚',S:'夏の棚'};
const model=table('見本の関係を表す部品',['部品','例','使う情報'],[
 ['頂点','採取の人、草の見本、見本棚','人の名前、見本の種類、棚の名前'],
 ['向きのある辺','人が見本を集める、見本を棚に載せる','関係の種類、載せた日時のような属性'],
 ['経路','採取者から集めた見本を経由して棚に着く','どちらの向きに、どの種類の辺を通るか'],
]);
const winter=graphExpectedPaths('cold');
const summer=graphExpectedPaths('stomach');
const attempts=[
 ['A','M','C'],['B','G','C'],['A','G','C'],['B','M','C'],
];
const labelPath=path=>path.map(id=>names[id]).join(' → ');
function choosePaths(selected){
 if(!selected.length||new Set(selected).size!==selected.length||selected.some(index=>attempts[index]===undefined)){
  return {ok:false,lines:['調べるつながりを選びましょう。']};
 }
 const valid=selected.map(index=>{
  const path=attempts[index];
  return [labelPath(path),winter.some(match=>match.join(',')===path.join(','))];
 });
 const found=valid.filter(([,exists])=>exists).length;
 const ok=found===winter.length&&found===valid.length;
 return {ok,lines:[`選んだうち冬の棚までたどれたのは ${found} 経路です。`,ok?'採取者から順に、二つの辺があることを確かめました。':'辺の向き、採取者が集める見本と棚に載る見本の組を確かめます。'],
  plot:table('冬の棚までの二つの関係',['経路','二つの辺があるか'],valid.map(([label,exists])=>[label,exists?'たどれる':'たどれない']))};
}
const results=table('経路と重複を除いた採取者',['棚','見つかった経路','採取者'],
 [['冬',winter],['夏',summer]].map(([name,paths])=>[name,paths.length,[...new Set(paths.map(([start])=>names[start]))].join('、')]));
const uses=table('必要な仕事ごとの保存と検索',['仕事','仕組みの例','比べる条件'],[
 ['地図をそのまま鍵で指定して読む','S3 などのオブジェクト保存','ファイル全体を使う。台帳の行を結合する問い合わせとは違う'],
 ['採取者・見本・棚の辺を数段たどる','Neo4j などのグラフ DB','頂点の種類、辺の向き・種類、同じ人に着く複数の経路を扱う'],
 ['注文と出荷を複数の表で照合し、残数をまとめて確定','関係 DB を候補にする','結合、取引、制約が要件。比較する各製品の機能や運用を確認'],
]);
export const valleyGraphSuppliesTrials={
 model:single([
  'すべての名前を一つの行に並べると、どれが採取者で、どの棚へどう着くか失われても経路をたどれる',
  '採取者、見本、棚を頂点に分け、集める・棚に載せるという向きと種類のある関係を使う。必要なら辺に日時を持たせる',
  '採取者と見本の名前だけを集め、種類が違う関係でも常に逆向きにたどれると見なす',
 ],1,[
  'どの人がどの見本を集め、どの見本がどの棚にあるかを保ちます。',
  'グラフ DB では、頂点・関係に属性を持たせ、関係の向きや種類を指定してたどれる場合があります。',
  'この例では方向と関係を区別します。誰も集めなかった見本への辺はありません。',
 ],model),
 paths:{choices:attempts.map(labelPath),answer:[0,2,3],run:choosePaths},
 distinct:single([
  '冬は3経路で人はアオ・ビオの2人。夏は1経路で人はアオだけ。出発点の人を並べるときは同じ人を一度にする',
  '冬に3経路あれば、途中の見本が違うので必ず3人いる',
  'どの棚も経路の数とは関係なく、すべての採取者を表示する',
 ],0,[
  '同じアオから冬の棚へ二つの経路があります。経路と、重複を取り除いた人を別に数えます。',
  '同じ採取者が違う見本を集めています。それぞれの出発点を確認します。',
  '指定した棚まで条件どおりにたどれる経路の採取者だけを使います。',
 ],results),
 select:single([
  '地図を読む倉庫でも複数の表の制約が必要な台帳でも、グラフの道をたどる方法に決める',
  'オブジェクト保存と関係 DB はどちらも鍵があるので、何件の取引を同時に確定するか調べない',
  '鍵で地図全体を読む、辺をたどる、複数の表の制約と取引を保つ、という要件を比べ、製品が使える条件を調べる',
 ],2,[
  '何を保存するかに加え、どう取り出し、どの更新が一度に必要かを確認します。',
  'できる読取りや更新の単位は用途により異なります。',
  'NoSQL にも複数の種類と製品があります。表の照会と取引を中心に要件を満たせる関係 DB が適する場合もあり、機能・負荷・運用を比べます。',
 ],uses),
};
