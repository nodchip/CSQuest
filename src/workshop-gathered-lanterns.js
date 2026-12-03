const orders=[
 ['a','東',2,true],['b','西',3,false],['a','東',9,true],
 ['b','西',3,true],['c','西',1,true],['d','東',0,true],
];
function* uniqueReady(records){
 const seen=new Set();
 for(const [id,place,count,ready] of records){
  if(!ready||seen.has(id))continue;
  seen.add(id);
  yield [id,place,count];
 }
}
function firstOccurrence(records){
 const seen=new Set();
 return records.filter(([id])=>{
  if(seen.has(id))return false;
  seen.add(id);
  return true;
 });
}
const ready=([,,,value])=>value;
const pairs=records=>records.map(([,place,count])=>[place,count]);
function summarize(list){
 return list.reduce((totals,[place,count])=>{
  totals.set(place,(totals.get(place)??0)+count);
  return totals;
 },new Map());
}
const selected=[...uniqueReady(orders)];
function show(totals){return '東 '+(totals.get('東')??0)+' ／ 西 '+(totals.get('西')??0);}
const arrangements={
 caption:'読み取りの順で、準備ができた灯りを集める',
 columns:['段階','データ','この段階の結果'],
 rows:[
  ['filter','準備済みだけを残す',orders.filter(ready).map(item=>item[0]).join('、')],
  ['Set','準備済みの中から各IDの最初を通す',selected.map(([id])=>id).join('、')],
  ['map','場所と数にする',pairs(selected).map(([place,count])=>place+' '+count).join('、')],
  ['reduce','Mapで場所ごとに足す',show(summarize(pairs(selected)))],
 ],
};
const wrong=firstOccurrence(orders).filter(ready);
const sequences={
 caption:'準備の確認と重複を除く順を変える',
 columns:['先にすること','通ったID','場所の合計'],
 rows:[
  ['準備済みを先に選ぶ',selected.map(item=>item[0]).join('、'),show(summarize(pairs(selected)))],
  ['IDの重複を先に除く',wrong.map(item=>item[0]).join('、'),show(summarize(pairs(wrong)))],
 ],
};
function* observed(records,history){
 for(const row of records){
  history.push(row[0]);
  yield row;
 }
}
const history=[];
const iterator=uniqueReady(observed(orders,history));
iterator.next();
const firstOnly=history.length;
[...iterator];
const styles={
 caption:'JavaScript と Python の見本で、一つずつ取り出す方法を選ぶ',
 columns:['言語・方法','自分で順を定める反復子','同じ結果を作る集約','最初の結果を受け取るまで'],
 rows:[
  ['JavaScriptの配列','配列のfilter、mapを順に呼ぶ','reduceでMapへ足す','filterで '+orders.length+' 件を先に調べる'],
  ['JavaScriptのジェネレータ','function* で、条件に合う行だけyield','値を必要な分だけ取り出す','この最初の試行では '+firstOnly+' 件'],
  ['Pythonのジェネレータ','def の中で、条件に合うタプルをyield','filterやmap、reduceと組み合わせられる','実行した最初の試行では1件'],
 ],
};
const containers={
 caption:'重複の確認、合計、入力の順に合う道具',
 columns:['ほしいこと','使う道具','覚えるもの'],
 rows:[
  ['同じIDを二度使わない','Set','a、b、c、dのID'],
  ['場所ごとの数にすぐ足す','Map','東の2、西の4'],
  ['記録を順に取り出す','配列と反復子','次に調べる記録'],
 ],
};
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopGatheredLanternsTrials={
 order:{
  choices:[
   '場所と数の組に写す',
   '準備ができた行を選ぶ',
   '全部の行を先に足し、あとから準備済みか見る',
   'SetにIDを覚え、準備済みの最初の一件だけを通す',
   'Mapで場所ごとに数を足す',
  ],
  answer:[1,3,0,4],
  run(selected){
   const answer=[1,3,0,4],ok=selected.length===answer.length&&answer.every((value,i)=>value===selected[i]);
   return {ok,lines:[ok?'準備済みの最初を残し、同じ場所の数を集められました。':'まず準備済みを選び、その中でIDを調べてから場所ごとに数を足します。'],plot:arrangements};
  },
 },
 sequences:single([
  'どちらを先にしても、西の結果は必ず4です。',
  '準備済みを先に選ばないと、未準備だったbが最初の一件になり、あとから来た準備済みのbを失います。',
  '数の0の行は重複なので必ず捨てます。',
 ],1,[
  'どちらから始めるかで、bの扱いと西の数が変わります。',
  'IDが同じなら最初に選んだ行だけを取るため、準備済みを先に区別します。',
  'dはIDが新しく準備済みです。数が0でも有効な行として扱います。',
 ],sequences),
 styles:single([
  '最初の一件だけでも、ジェネレータは全件を必ず用意してから返します。',
  'Pythonには、条件に合う行だけを一つずつ返す方法がありません。',
  'JavaScriptなら配列の集約やジェネレータ、Pythonならyieldやfilter・mapを使えます。いつ値を求めるかも違います。',
 ],2,[
  'yieldで値を返し、次に取り出すときまで処理を待てます。',
  'Pythonのジェネレータは、呼ばれたときに次の値まで進められます。',
  '全部のデータを使うか、一つずつ使うかに合わせて、よく使う書き方を選びました。',
 ],styles),
 containers:single([
  'IDを覚えるSet、場所ごとの合計を覚えるMap、次の入力を読む反復子を分けて使います。',
  '全ての記録を一つの数字に変え、場所とIDを消してから重複を直します。',
  '場所をSetに入れれば、いくつ足したかの値も場所ごとに自動で残ります。',
 ],0,[
  '覚える情報に合わせて道具を使い、重複の確認と、場所ごとの合計を両方できました。',
  'IDと場所を先に消すと、どこで重複したか確認できません。',
  '場所と数を組にして覚えるには、場所をキーとするMapが使えます。',
 ],containers),
};

export {orders,uniqueReady,firstOccurrence,summarize,pairs,observed};
