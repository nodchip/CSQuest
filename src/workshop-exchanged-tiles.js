const cells=[[1,2,3],[4,5,6]],columns=3,elementWidth=2;
const hex=n=>n.toString(16).padStart(2,'0');
const asLittle=value=>[value&255,value>>>8];
const asBig=value=>[value>>>8,value&255];
const decodeLittle=([first,second])=>second*256+first;
const decodeBig=([first,second])=>first*256+second;
const bytes=values=>values.map(hex).join(' ');
const representation=cells.flat().flatMap(asLittle);
const sum=n=>cells.slice(0,n).flat().reduce((total,value)=>total+value,0);

const agreement={
 caption:'PythonからCに渡す情報をそろえる',
 columns:['約束','Python側','C側で読むもの'],
 rows:[
  ['要素の種類','ctypes.c_uint16','uint16_t（符号なし16ビット）'],
  ['行の並べ方','ctypes.c_uint16 * 3 を行とする','uint16_t の3要素からなる行'],
  ['置き場所と行数','行の先頭への参照と、行数2','行へのポインタと size_t の個数'],
  ['結果','ctypes.c_uint32 を指定','uint32_t の合計 '+sum(2)],
 ],
};
const layout={
 caption:'行を続けて並べたときの位置と値',
 columns:['行と列（0始まり）','先頭からのバイト数','値','小さな印を並べた書き方'],
 rows:cells.flatMap((row,r)=>row.map((value,c)=>{
  const offset=(r*columns+c)*elementWidth;
  return [r+'、'+c,String(offset),String(value),bytes(representation.slice(offset,offset+elementWidth))];
 })),
};
const endianness={
 caption:'二つのバイトを、どちらから重く読むか',
 columns:['目的','バイト','ビッグエンディアンで読む','リトルエンディアンで読む'],
 rows:[
  ['4660を上位のバイトから並べる',asBig(4660)],
  ['4660を下位のバイトから並べる',asLittle(4660)],
 ].map(([name,b])=>[name,bytes(b),String(decodeBig(b)),String(decodeLittle(b))]),
};
const boundaries={
 caption:'一つのプロセスの中で渡すか、外へ送るか',
 columns:['場面','渡せるもの','注意すること'],
 rows:[
  ['Pythonが同じプロセスでCを呼ぶ','合っている型と、使える配列の先頭と行数','呼ぶ間に元の配列が残ること、行数が合うこと'],
  ['データを別の工房へ送る','バイト列、要素の幅、並べ方、行数などの約束','物理の置き場所を指す数は送らず、相手側で表現を復元'],
 ],
};
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopExchangedTilesTrials={
 agreement:single([
  '3個の16ビットの数を一行にし、Cに行へのポインタと行数を渡します。返る合計の型もそろえます。',
  'Pythonのどんなリストでも、中の数が同じならCの生の配列として読めます。',
  'Cに行の先頭を渡すだけで、行がいくつあるかも必ず分かります。',
 ],0,[
  '両側で要素の型、行の形、何行を渡すかを決めました。',
  'PythonのリストとCの配列は、値をまとめる方法が異なります。',
  'このCのポインタから、確保した行数を自動で得るしくみはありません。',
 ],agreement),
 layout:single([
  '2行目の真ん中は、数え始めが0なら先頭から5バイトです。',
  '2行目の真ん中は8バイト目の値5です。最初の行が6バイト、次の行で2バイト進みます。',
  '行や列の位置は、最初に入っていた数を足して決めます。',
 ],1,[
  '一つの要素が2バイトなので、行と列の数をそのままバイト数にできません。',
  '先頭から一行分の6と、次の行で一要素分の2を足すと8です。',
  '要素が何バイトか、行がいくつの要素を持つかが、場所を決めます。',
 ],layout),
 endianness:single([
  '12 34の二つのバイトは、どちらを先に重く見ても同じ数です。',
  '上位と下位のバイトを入れ替えることと、配列を行から並べるか列から並べるかは同じことです。',
  '12を上位にすると4660、34を上位にすると13330です。送る先と同じバイト順を決めます。',
 ],2,[
  '違う重みの場所に置くと、全体の数が変わります。',
  'バイト順は一つの数の中の並びです。配列の並べ方は要素同士の順です。',
  '同じ二つのバイトでも、上位と下位が逆になると別の数になります。',
 ],endianness),
 transfer:single([
  '同じプロセス内では使える間だけポインタを渡せます。別の工房には配置の約束と値のバイトを渡して、復元してもらいます。',
  'どの工房でも同じ数の番地を使うので、外へ送るときもポインタだけで十分です。',
  'Cから戻る前でも、呼ぶ側が配列を片付けておけば、Cは値を毎回復元できます。',
 ],0,[
  '同じ場所を使う場合は、値を読める期間を守ります。別の場所に送る場合は、合意した形で値を渡します。',
  'ポインタはその実行中の置き場所を示します。別の場所にある同じ数の番地は、同じデータを指すとは限りません。',
  'Cがまだ使う配列は、呼び出しが終わるまで残す必要があります。',
 ],boundaries),
};
