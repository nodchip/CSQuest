const table=(caption,columns,rows)=>({caption,columns,rows});
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['試す案を一つ選びましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
const coordinates=table('位置を表す座標と距離の単位',['データの例','記録する値','距離を扱うとき'],
 [['緯度・経度','度で記録する位置','球面や楕円体での距離の扱いか、適切な平面座標への変換を選ぶ'],
  ['この谷の平面座標','東向きと北向きのメートル','同じ座標の基準で、直線の距離をメートルで計算する'],
  ['別の座標の基準','数が同じでも基準が違う場合がある','何の座標かを確かめ、基準をそろえる'],
 ]);
const pointRadius=500;
const stations=[['A',300,400],['B',400,400],['C',600,0],['D',0,499]];
const radius=table('集荷所からの距離と候補',['地点','東・北の位置','四角での候補','集荷所から500m以内'],
 stations.map(([name,east,north])=>{
  const box=Math.abs(east)<=pointRadius&&Math.abs(north)<=pointRadius;
  const distance=Math.hypot(east,north);
  return [name,east+'・'+north,box?'候補':'範囲外',distance<=pointRadius?'内（'+distance+'m）':'外（約'+Math.round(distance)+'m）'];
 }));
const fencePoints=[['入口',50,20],['境の棚',100,15],['道の棚',110,15]];
const boundary=table('地面の区画に含まれる点',['地点','東・北の位置','内部にある','境も含む'],
 fencePoints.map(([name,east,north])=>{
  const inside=east>0&&east<100&&north>0&&north<100;
  const covered=east>=0&&east<=100&&north>=0&&north<=100;
  return [name,east+'・'+north,inside?'含む':'含まない',covered?'含む':'含まない'];
 }));
export const valleySpatialShelvesTrials={
 format:single([
  '緯度・経度の違いをそのままメートルとして足して、すべての地点の直線距離を得る',
  '地点は点、倉庫の敷地は多角形、道は線として扱う。緯度・経度と平面座標の基準や単位を確かめる',
  '座標の基準が異なっても番号が同じなら、同じ距離の計算を使える',
 ],1,[
  '緯度・経度の数値は角度です。メートルで扱う場合の距離の定義か、適切に変換した座標が必要です。',
  '見たい物に応じて点・線・多角形を使い、座標を比べる基準と距離の単位を決めます。',
  '座標の意味をそろえる必要があります。違う基準の座標をそのまま引き算しません。',
 ],coordinates),
 nearby:single([
  '500mの円に外側から接する四角でA、B、Dを候補にし、正確な直線距離を調べてAとDを選ぶ',
  '四角に含まれるA、B、Dはすべて500m以内である',
  'ちょうど500mのAは、500m以内という条件でも必ず外す',
 ],0,[
  'Bは四角には入りますが、原点からの直線距離は約566mです。Aはちょうど500m、Dは499mです。',
  '東と北がそれぞれ500m以内でも、斜めの距離が500mより長くなる場合があります。',
  'この条件は「以内」なので、ちょうど500mの点も入ります。',
 ],radius),
 boundary:single([
  '境界上の棚は、内側の点が条件のときも常に同じように入る',
  '地面を多角形にすれば、入口と境の棚と道の棚がすべて含まれる',
  '入口は内部。境の棚は境を含める条件なら入る。道の棚はどちらの条件でも外れる',
 ],2,[
  '内部の点と、境界を含めた点の扱いには違いがあります。',
  '点の位置を範囲と照らして、外側の点を区別します。',
  '条件によって境にある点を扱うか決まります。PostGIS の点と多角形の例では ST_Contains と ST_Covers で違いが出ます。',
 ],boundary),
 index:single([
  '空間索引の候補だけで判定すれば、距離や形がどんな場合でも答えが確定する',
  '空間索引で位置の範囲から候補を減らせる場合がある。実際には距離や面との関係を確かめ、同じ単位と境界の条件も確認する',
  '基準を確かめずに、元の緯度・経度の数をメートルと書き換えれば同じ検索を使える',
 ],1,[
  '候補を減らすことと正しい結果を決めることを分けます。',
  '四角を使った候補と、実際の距離や境の判定を区別します。範囲やデータの置かれ方によって、索引の効果は変わります。',
  '番号や単位を付け替えることと、その基準に座標を変換することは別です。',
 ],radius),
};
