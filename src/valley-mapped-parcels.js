import {mortonCases,mortonKey,mortonSearch} from './morton-index.js';

const digits=n=>n.toString(2).padStart(2,'0');
const keys={
 caption:'二つの座標から作るZ順の番号',
 columns:['座標 (x, y)','xの2ビット','yの2ビット','交互に並べた4ビット','番号'],
 rows:[[0,0],[1,1],[1,2],[2,1],[3,3]].map(([x,y])=>{
  const key=mortonKey(x,y);
  return ['('+x+', '+y+')',digits(x),digits(y),key.toString(2).padStart(4,'0'),key];
 }),
};
const rangeText=intervals=>intervals.map(([min,max])=>min===max?String(min):(min+'〜'+max)).join('・');
const spans={
 caption:'矩形の中を二つの読み方で探す',
 columns:['矩形','読み方','番号の区間','読む札','範囲外の札'],
 rows:Object.values(mortonCases).flatMap(({name,box})=>['span','exact'].map(mode=>{
  const r=mortonSearch(box,mode);
  return [name,mode==='span'?'一つに広げる':'区間を分ける',rangeText(r.intervals),r.scanned.length,r.falsePositives.length];
 })),
};
const selected=mortonCases.middle.box;
const combined={
 caption:'場所を調べてから分類を確かめる',
 columns:['読み方','地図の候補の数','矩形の中の番号','結晶の記録の番号'],
 rows:['span','exact'].map(mode=>{
  const {scanned,hits}=mortonSearch(selected,mode);
  return [mode==='span'?'一つに広げる':'区間を分ける',scanned.length,hits.map(p=>p.key).join('・'),hits.filter(p=>p.tag==='結晶').map(p=>p.key).join('・')];
 }),
};
const cost={
 caption:'区間を開く手間と札を読む手間',
 columns:['区間を開く手間','広げた場合','分けた場合'],
 rows:[1,3].map(seek=>[seek,...['span','exact'].map(mode=>{
  const r=mortonSearch(selected,mode);
  return r.intervals.length*seek+r.scanned.length;
 })]),
};
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const valleyMappedParcelsTrials={
 key:single([
  'xの二桁の後にyの二桁を付けます。(1, 1)の番号は0101、つまり5です',
  '上位からxとyを交互に並べます。(1, 2)は0110で番号は6、(2, 1)は1001で番号は9です',
  'xとyの値を足します。どちらも番号3です',
 ],1,[
  '(1, 1)の番号は0011、つまり3です。Z順では x の上位、y の上位、x の下位、y の下位を使います。',
  'このZ順では、平面の小さい区画を一つの番号の並びで扱います。軸が入れ替わると番号も変わります。',
  '和だけでは違う場所を区別できません。両方の座標のビットを使います。',
 ],keys),
 ranges:single([
  '中央の番号3から12を読むと10札で、うち6札は範囲外。区間を四つに分けると該当の4札だけ読みます',
  '最初と最後の番号が矩形にあれば、間にある番号もすべて矩形に含まれます',
  '地図の矩形はどの大きさでも番号の区間を一つに決められます',
 ],0,[
  'Z順の番号が続いていても、地図の中央にあるとは限りません。区間の分け方で余分な候補が減ります。',
  '番号の区間には、矩形に入らない札も含まれます。位置を見直します。',
  '左下の四地点では一つにまとまりますが、中央の四地点では離れた番号になります。',
 ],spans),
 field:single([
  'Z順の番号に結晶の分類も含まれるので、分類の欄は調べません',
  '矩形の中であれば、分類がなくても結晶として返します',
  '番号で場所の候補を取り、座標が矩形にあり入れ子の目印が結晶の札だけを返します',
 ],2,[
  'ここで番号にしたのは位置だけです。配達文書の目印は別の条件で確認します。',
  '場所に合う札のうち、目印の欄が条件に合うものを使います。',
  '中央で結晶の札は番号3と6です。どちらの読み方でも同じ結果が得られます。',
 ],combined),
 cost:single([
  '読む札が少ない四区間の方が、区間を開く手間がいくつでも必ず短く済みます',
  '札を読む手間が1なら、区間を開く手間が1のときは分割が小さく、3のときは広い一つの方が小さくなります',
  '一つの区間を読めば座標を調べる手間もなくなるので、常に一つの方が有利です',
 ],1,[
  '四つの区間を開く手間も足します。開く手間が3なら、分割は16、一つなら13です。',
  '余分に読む札と、区間を多く開く手間の両方を数えます。固定した手間の仮定で比べた結果です。',
  '広い区間では余分な候補が残ります。調べる札が少ない方式の方が手間を減らせる場合もあります。',
 ],cost),
};
