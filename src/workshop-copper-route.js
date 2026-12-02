export const edges=[
 ['mill','bridge',2],['bridge','gate',3],
 ['mill','forest',4],['forest','gate',2],
];
export const names={mill:'水車',bridge:'橋',forest:'森',gate:'門'};

export function* routes(from,to){
 for(const [start,next,weight] of edges){
  if(start!==from)continue;
  if(next===to)yield {path:[from,to],weights:[weight],cost:weight};
  else for(const tail of routes(next,to)){
   yield {path:[from,...tail.path],weights:[weight,...tail.weights],cost:weight+tail.cost};
  }
 }
}
const weights=[...routes('mill','gate')];
const marks=new Set();
export const expression={left:2,operator:'+',right:3};
const quoted=[expression.left,expression.operator,expression.right].join(' ');
const evaluated=expression.left+expression.right;
const first=marks.has('bridge');
marks.add('bridge');
const arithmetic={
 caption:'項の一致、算術の評価、事実の追加を分ける',
 columns:['操作','値または記録','操作後の状態'],
 rows:[
  ['T = 2 + 3',quoted,'T は + を持つ項'],
  ['T is 2 + 3',String(evaluated),'T は数'],
  ['assertz(mark(bridge))','橋を事実として追加',first===marks.has('bridge')?'変化なし':'追加後に mark(bridge) が成立'],
 ],
};
const bindings={
 caption:'頭部への単一化と、次の目標へ伝わる値',
 columns:['いま調べる目標','ここで決まること','次に調べること'],
 rows:[
  ['route(mill, gate, Path, W)','X = mill、Y = gate','step(mill, Z, D)'],
  ['step(mill, Z, D)','Z = bridge、D = 2','route(bridge, gate, Tail, Rest)'],
  ['route(bridge, gate, Tail, Rest)','Tail = [bridge,gate]、Rest = 3','W is 2 + 3'],
  ['W is 2 + 3','W = 5、Path = [mill,bridge,gate]','最初の答え'],
 ],
};
const solve={
 caption:'一つの問いで同じ規則を何度も使い、手前へ戻って別の記録を選ぶ',
 columns:['試す順','経由地','末端から受け取る値を足す','合計'],
 rows:weights.map(({path,weights,cost},i)=>[String(i+1),names[path[1]],weights.join(' + '),String(cost)]),
};
const constrained={
 caption:'最後の重さを合わせた問い合わせ',
 columns:['求める重量','条件に合う経路','答えの数'],
 rows:[4,5,6].map(expected=>{
  const choices=weights.filter(r=>r.cost===expected);
  return [String(expected),choices.map(r=>r.path.map(p=>names[p]).join(' → ')).join('、')||'なし',String(choices.length)];
 }),
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopCopperRouteTrials={
 arithmetic:step([
  'T = 2 + 3 も T is 2 + 3 も、必ず計算された数の5を入れます。',
  'T = 2 + 3 は項の形を合わせます。T is 2 + 3 は右を計算します。assertz は事実を記録に足します。',
  'T is 2 + 3 は値を入れずに事実を足し、assertz は使うたび算術を行います。',
 ],1,[
  'Prolog の = は右辺を算術評価しません。',
  '名前にそのまま値を結びつける仕事、計算してから答えを結びつける仕事、記録を増やす仕事を見分けられました。',
  '右辺の算術を評価する操作と、新しい節を追加する操作は異なります。',
 ],arithmetic),
 bindings:step([
  'route に渡した出発と到着を頭部に合わせます。step で決めた中継点は、次に調べる route の出発になります。',
  '副目標ごとに変数が全部独立し、最初に決まった橋は次の目標では使えません。',
  '最初の渡す値を決めたら、残りの渡す値は確かめずに合計を返します。',
 ],0,[
  '一つの決まりで名前に結びつけた値を、その中の別の小さな問いでも使えました。',
  '同じ節内で中継点 Z を共有しています。',
  '道の前半と再帰で得た後半を解いてから、重さを計算します。',
 ],bindings),
 solve:step([
  '再帰が一度でも終わると、他の前半の事実に戻って答えを探せません。',
  '二つの枝の重さをまとめて足し、同じ経路の一つの答えとします。',
  '橋を経る答えの後に戻って森を選び、別の答えを得ます。再帰が値を返すたびに、残りと今の重さを足します。',
 ],2,[
  '次の答えを求めると、選ばなかった事実へ戻れます。',
  '重さを合計するのは枝ごとです。二つの道の合計は別に持ちます。',
  '再帰から戻った値を使って算術を行い、別の枝でも結果を得られました。',
 ],solve),
 constrained:step([
  '合計5を先に渡すと、別の経路にも同じ合計を割り当てます。',
  '最後の合計も合わせるので、5なら橋だけ、6なら森だけで、4には答えがありません。',
  '合計の変数は答えとして受け取る専用で、問い合わせでは値を与えられません。',
 ],1,[
  '計算した合計と、問い合わせで与えた値が一致する必要があります。',
  '重さを答えとして受け取る場合と、条件として渡して解を絞る場合を試しました。',
  'この例は合計を計算してから合わせるので、渡した値で最後に判定できます。',
 ],constrained),
};
