import {traversalOrder,traversalTrees} from './tree-traversal.js';

export const gardenPaths={A:['B','C'],B:['D'],C:['E'],D:['A','E'],E:['B'],F:[]};
const start='A';
const goal='E';

export function gardenPathSearch(method){
 const parents=new Map([[start,null]]);
 const visits=[];
 if(method==='breadth'){
  const queue=[start];
  for(let head=0;head<queue.length;head++){
   const node=queue[head];
   visits.push(node);
   for(const next of gardenPaths[node]){
    if(parents.has(next))continue;
    parents.set(next,node);
    queue.push(next);
   }
  }
 }else if(method==='depth'){
  function visit(node){
   visits.push(node);
   for(const next of gardenPaths[node]){
    if(parents.has(next))continue;
    parents.set(next,node);
    visit(next);
   }
  }
  visit(start);
 }else{
  throw new RangeError('探索方法が不正です。');
 }
 const path=[];
 for(let node=goal;parents.has(node);node=parents.get(node))path.unshift(node);
 return {visits,path};
}

const nodes=Object.keys(gardenPaths);
const breadth=gardenPathSearch('breadth');
const depth=gardenPathSearch('depth');
const tree=traversalTrees.branch;
const showOrder=nodes=>nodes.join(' → ');
const table=(caption,columns,rows)=>({caption,columns,rows});
const pathTable=table('片道の直接の行き先',['地点','行き先'],Object.entries(gardenPaths).map(([node,targets])=>[node,targets.join('、')||'なし']));
const searchTable=table('探索の結果',['探索','訪問順','E への道'],[
 ['近い場所から訪ねる',showOrder(breadth.visits),showOrder(breadth.path)],
 ['枝の奥までたどる',showOrder(depth.visits),showOrder(depth.path)],
]);
const treeTable=table('枝分かれした二分木',['地点','左の子','右の子'],Object.entries(tree.nodes).map(([node,[left,right]])=>[node,left??'なし',right??'なし']));
const walkRows=tree.nodes.A.map(node=>[node,['A',...tree.nodes[node].filter(Boolean)].join('、')]);

function trial(choices,answer,hints,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['札を一つ選びましょう。']};
  return {ok:selected[0]===answer,lines:[hints[selected[0]]],plot};
 }};
}

function order(choices,answer,review,plot){
 return {choices,answer,run(selected){
  const ok=selected.length===answer.length&&answer.every((card,index)=>selected[index]===card);
  return {ok,lines:ok?[review]:['表と順番を見直しましょう。'],plot};
 }};
}

export const gardenGraphTrials={
 terms:trial([
  '片道 B → D があるので、D → B も直接ある。F からは A へ直接行ける',
  'A、B、D は閉路をつくる。A から E へは途中を通って着く。F は孤立している',
  '道を一本でも通った場所にもう一度戻れたら、その地図は木と呼べる',
 ],1,[
  '矢印のある有向グラフでは逆向きの辺は別です。D の直接の行き先は A、E です。F を結ぶ辺はありません。',
  '地点は頂点、片道は有向辺です。A → B → D → A は途中で同じ地点を繰り返さない閉路です。A → C → E は E までの道です。F は孤立しています。道に時間を付けたら重み付き、同じ端点の対を結ぶ別々の道を許すと多重辺も表せます。',
  '戻ってくる歩き方と閉路は区別します。無向の木は全頂点がつながり、閉路を持ちません。道を往復するだけなら木にもできます。',
 ],pathTable),
 breadth:order(nodes,breadth.visits.map(node=>nodes.indexOf(node)),'先に見つけた地点から調べると、出発点から通る道が 0、1、2 本の順になります。見つけた時点で印を付けると、輪や合流があっても同じ地点は一度しか並びません。',pathTable),
 depth:order(nodes,depth.visits.map(node=>nodes.indexOf(node)),'行き先を見つけたらその枝へすぐ進みます。新しく進める道がなければ、最後の分かれ道へ戻ります。この例では A の次の候補 C は最後に訪れます。',pathTable),
 routes:trial([
  '幅優先の道は、辺の本数が最少。道ごとの時間が違うなら最短時間は別に調べる',
  '深さ優先で最初にたどった道が、辺の本数でも必ず最少',
  'どちらも必ず同じ道を返す。どちらも F を最後に訪れる',
 ],0,[
  '近い場所から調べるには、先に見つけた場所を列の先頭から調べます。E から、見つけたときに記した一つ前の地点をたどると、最も少ない本数の道が分かります。枝を奥までたどるときは、最後の足あとから戻ります。',
  'この地図の E への道は、枝を奥まで調べると3本、近い場所から調べると2本でした。探し方によって見つかる道が変わります。',
  '出発点を A に決めた探索です。A から F に行く道はなく、E までにたどった道も違います。',
 ],searchTable),
 trees:order(['先行順','中間順','後行順'],[2,0,1],
  '先行順ではその地点を左右の子の前に、中間順では左と右の間に、後行順では左右の子の後に記録します。根 A の位置は順に最初、左の木の後、最後です。',treeTable),
 models:order([
  '無向グラフ。人を頂点、互いが承認した友だち関係を無向の辺とする',
  '有向の重み付きグラフ。機器を頂点、片方向の送信とその所要時間を辺と重みにする',
  '根付き木。フォルダーやファイルを頂点、親フォルダーから直下の項目をたどる',
  '全てに輪のない木。どの問題でも、同じ場所へ戻れる道は消す',
 ],[1,2,0],
  '通信では向きと時間、ファイルでは根からの親子関係、相互承認では対称な関係を残します。ファイルはリンクを含まない階層を想定します。片側のフォローを表すなら有向辺に変わります。'),
 proof:order([
  '根を一つ加えて頂点は 1 + 各部分木の頂点数の和。空でない部分木ごとに根から 1 本を足す',
  '子のない根は頂点 1 個、辺 0 本。「辺の数は頂点の数 − 1」が成り立つ',
  '部分木の辺数の合計に、どんな場合も根から 2 本を足す',
  'それぞれの空でない部分木で「辺の数は頂点の数 − 1」が成り立つと仮定する',
 ],[1,3,0],
  '部分木が k 個なら、それぞれで引いた 1 の合計 k を根からの k 本で補います。全体の辺は部分木の頂点数の和、つまり全体の頂点数より 1 少なくなります。木の構造に沿って証明する構造的帰納法です。',treeTable),
 counting:trial([
  '3 通り。二歩目に根へ戻る歩き方は歩数に入らない',
  '6 通り。最初の行き先が二つなので、どちらからも二歩目は三つ',
  '5 通り。最初に B へ行く場合は 3 通り、C へ行く場合は 2 通り',
 ],2,[
  '同じ地点や辺を通ることを許すので、A → B → A と A → C → A も数に入ります。',
  'B の隣と C の隣の数が違います。最初の行き先ごとに数えます。',
  '最初の行き先で分けると重複しません。辺をちょうど 2 本通る歩き方が 5 通り、そのうち根へ戻る歩き方が 2 通りです。頂点を繰り返さない道なら後者を引いて 3 通りです。',
 ],table('根から二歩進む',['一歩目','二歩目'],walkRows)),
};

export const gardenTreeOrderPrompt=['post','pre','in']
 .map(mode=>showOrder(traversalOrder(tree,mode))).join('、');
