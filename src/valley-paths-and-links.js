import {rdfGraph,rdfIri,rdfJoin} from './rdf-join.js';

const delivery=[
 {village:'east',name:'月草',stock:2},
 {village:'east',name:'星草',stock:1},
 {village:'west',name:'月草',stock:4},
];
const xml={
 caption:'XMLの経路と条件で探す',
 columns:['XPathの札','見つけた名札','件数'],
 rows:[
  ['/depot/village[@id="east"]/parcel/name',delivery.filter(p=>p.village==='east')],
  ['/depot/village/parcel[@count >= 2]/name',delivery.filter(p=>p.stock>=2)],
  ['//name',delivery],
 ].map(([query,rows])=>[query,rows.map(p=>p.name).join('、'),rows.length]),
};
const rdf={
 caption:'SPARQLの二つの三つ組をつなぐ',
 columns:['書庫の条件','採集した草の識別子','産地を記した草の識別子','見つけた産地'],
 rows:['shared','distinct'].map(mode=>{
  const graph=rdfGraph(mode);
  const place=rdfJoin(graph).map(result=>result.place===rdfIri.forest?'北の森':result.place);
  return [
   mode==='shared'?'同じ識別子':'別の識別子',
   '谷の図鑑の月草',
   mode==='shared'?'谷の図鑑の月草':'隣の図鑑の月草',
   place.join('、')||'該当する行なし',
  ];
 }),
};
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const valleyPathsAndLinksTrials={
 branch:single([
  '//name',
  '/depot/village[@id="east"]/parcel/name',
  '/depot/village/parcel[@count >= 2]/name',
 ],1,[
  'どこにある名前も探す式です。西の村の月草も含めて三つ見つかります。',
  '倉庫の下にある東の村から、各荷の名前を取り出します。月草と星草が見つかります。',
  '村を限らず二束以上の荷を探す式です。東と西の月草が見つかります。',
 ],xml),
 predicate:single([
  '同じ名札が出るので、結果にある月草は一つの節にまとまります',
  '名前が月草なら束数に関係なく出ます',
  '束数が2以上の荷から名前を選ぶので、東と西の月草の二つの節が出ます',
 ],2,[
  '値が同じでも、別々の荷にある二つの名前の節は別です。',
  'この式は草の名前を条件にしていません。荷の束数を見ます。',
  '条件は荷に掛かり、返すのは条件を満たした荷それぞれの名前の節です。',
 ],xml),
 shared:single([
  '採集の札の草と、産地の札の草に同じ変数を使います。同じ識別子なら結び、産地を返します',
  '同じ読み方の名前が付いた札を全て結びます',
  '採集した人の札と森の札に同じ変数を使います',
 ],0,[
  '採集と産地を表す二つの三つ組で草の変数を共有します。この二つの札が同じ草を指すと北の森が出ます。',
  '名前が同じでも別の識別子なら、固定したグラフパターンでは値が一致しません。',
  '植生を探すときは、採集した人や森ではなく、二つの関係の間にある草を対応させます。',
 ],rdf),
 absent:single([
  'どこにも生えないことが確定します',
  '二つのパターンを同時に満たす札が、このグラフの記録にはありません',
  '記録にあるどの草でも北の森に生えることになります',
 ],1,[
  'グラフに書かれていないことを、現実で成り立たないとまでは言えません。',
  'この問いで行が返らないのは、指定された条件に合う組が記録にないためです。',
  '互いに異なる草について、産地の関係を共有できるわけではありません。',
 ],rdf),
};
