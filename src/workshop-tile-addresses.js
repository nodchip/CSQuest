const layout=new DataView(new ArrayBuffer(32));
export const base=0,stepWidth=2,width=3;
const positions=[10,11,12,20,21,22];
for(const [i,value] of positions.entries())layout.setUint16(base+i*stepWidth,value,true);
const cell={offset:10};
export const readOffset=offset=>layout.getUint16(offset,true);
const address={
 caption:'三つの指定で、同じ棚から数を読む',
 columns:['指定','どこから番地を求めるか','相対位置','読んだ値'],
 rows:[
  ['直接','既知の棚を指定',10],
  ['間接','札に入っている番地を読む',cell.offset],
  ['添字','先頭から行1、列2',base+(1*width+2)*stepWidth],
 ].map(([kind,method,offset])=>[kind,method,String(offset),String(readOffset(offset))]),
};
const grid={
 caption:'一行は3要素、一つの要素は2バイト',
 columns:['行','列0','列1','列2','各要素の相対位置'],
 rows:[0,1].map(row=>{
  const offsets=[0,1,2].map(col=>base+(row*width+col)*stepWidth);
  return [String(row),...offsets.map(offset=>String(readOffset(offset))),offsets.join('、')];
 }),
};
export const recordSize=8;
export const fields=[['tag','1',0],['power','2',2],['next','4',4]];
const record={
 caption:'整列でできる空きを含む、固定例のレコードの配置',
 columns:['フィールド','バイト数','一件目の相対位置','二件目の相対位置'],
 rows:fields.map(([name,bytes,offset])=>[name,bytes,String(offset),String(recordSize+offset)]),
};
const vector=new Uint16Array([3,5,8]);
const nodes={1:{value:4,next:2},2:{value:9,next:null}};
class Box{
 #value;
 constructor(value){this.#value=value;}
 value(){return this.#value;}
}
const structures={
 caption:'同じ読み取りでも、値を見つける手順が違う',
 columns:['実行時のデータ','指定の方法','得られる値'],
 rows:[
  ['変数','同じ変数に別名で書いた9を元の名前から読む','9'],
  ['長さを変えられる列の札','先頭の位置に要素番号分を足して3番目',String(vector[2])],
  ['次を参照するレコード','先頭の next が指すレコードへ進む',String(nodes[nodes[1].next].value)],
  ['値を持つオブジェクト','個体に対し value を呼ぶ',String(new Box(7).value())],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopTileAddressesTrials={
 address:step([
  '間接指定は、番地が入った札の名前を、そのままレコードの値として読みます。',
  '直接なら既知の番地、間接なら札の中の番地、添字なら先頭に位置を足します。この例では同じ棚に届きます。',
  '配列の全要素が同じ番地にあるので、添字は何を選んでも値22です。',
 ],1,[
  '間接指定の札が持つ値を、次にアクセスする番地として使います。',
  '違う方法で同じ番地を求め、同じ値を読みました。',
  '要素の大きさと添字で、読む棚の位置が変わります。',
 ],address),
 grid:step([
  '一つの行に3要素があり、一要素は2バイトです。行1、列2の位置は先頭から10バイトです。',
  '行1、列2なら添字を足して、そのまま3バイトです。',
  '行を一つ進めると2バイト、列を二つ進めても同じ2バイトです。',
 ],0,[
  '前の行全体を通り、目的の列まで進めました。',
  '行を移るときは一行分の要素数も使います。',
  '行は6バイト、列は一つで2バイトです。',
 ],grid),
 record:step([
  '一件目では全ての項目が先頭0にあり、二件目でも同じ番地を使います。',
  '二件目の先頭へ移るには、空きを含めず1バイトだけ進めます。',
  '一件の全体は8バイトで、power は2バイト目からです。二件目の power は配列の先頭から10バイトです。',
 ],2,[
  '一つのレコードの中でも、フィールドによって位置が違います。',
  '整列による空きを含めたレコード全体の長さを使います。',
  'レコード配列で、一件の大きさと項目内の位置を足しました。',
 ],record),
 structures:step([
  'どのデータ構造でも、隣の要素を読むには数を1加えればよいです。',
  '別名、要素列の添字、next による参照、個体のメソッドは、それぞれ違う方法で値を探します。',
  'next が指すレコードは、先頭のレコードと必ず連続しています。',
 ],1,[
  '参照で次の物へ進む構造と、並んだ要素の位置を計算する構造を分けます。',
  '同じ値を探す場合でも、表現によって値へ行く道を選べました。',
  'リンクで接続する構造は、同じ列に置かなくても扱えます。',
 ],structures),
};
