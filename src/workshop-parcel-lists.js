export const parcels=[['橋','灯り'],['橋','灯り'],['森','葦'],['橋','油']];
const join=items=>items.join('、')||'空';
const kinds=parcels.map(([,item])=>item);
const bag=place=>parcels.filter(([key])=>key===place).map(([,item])=>item);
const sortedKinds=[...new Set(kinds)].sort();

export const front=['灯り','油'],back=['葦'];
const frontTail={value:back};
const difference={
 caption:'開いた末尾 M に、続きの列を与える',
 columns:['段階','先頭から見える列','末尾の状態'],
 rows:[
  ['別々の列','[灯り, 油 | M] と [葦 | E]','M と E はまだ何も指していない'],
  ['M を後ろの列と合わせる','[灯り, 油, 葦 | E]','E が新しい末尾'],
  ['E を空の列に合わせる',join([...front,...frontTail.value]),'末尾を閉じた'],
 ],
};
export function reverseTrace(items){
 const rows=[];
 let reversed=[];
 for(const item of items){
  reversed=[item,...reversed];
  rows.push([item,join(reversed)]);
 }
 return {rows,reversed};
}
const reverse={
 caption:'reversed(残り, 結果, 一時の列) で、残りに同じ決まりを使う',
 columns:['いま読む物','一時の列の先頭に付けた結果'],
 rows:[['開始','空'],...reverseTrace([...front,...back]).rows,['何も残らない','一時の列を結果として返す']],
};
const results={
 caption:'反転の結果を通常、空、同じ物が二つの場合で試す',
 columns:['最初の列','予想と比べる結果'],
 rows:[[...front,...back],[],['灯り','灯り','葦']].map(items=>[join(items),join(reverseTrace(items).reversed)]),
};
const solutions={
 caption:'利用者が parcel(場所, 種類) と定義した構造から、答えを集める',
 columns:['手続き','集め方','結果'],
 rows:[
  ['findall','場所をまとめ、見つかった順に全件',join(kinds)],
  ['bagof','場所ごとに分け、重複を保持',[...new Set(parcels.map(([place])=>place))].sort().map(place=>place+'：'+join(bag(place))).join(' ／ ')],
  ['setof','場所をまとめ、重複を除いて原子の順に整列',join(sortedKinds)],
  ['門で findall','答えなしの場合','空の列を返す'],
  ['門で bagof','答えなしの場合','問い合わせが失敗'],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopParcelListsTrials={
 different:step([
  '先に二つの列の末尾を閉じてしまい、そのあと同じ場所に後ろの列をつなぎます。',
  '先の列の開いた末尾 M を後ろの列の先頭と合わせます。最後に E を空の列に合わせます。',
  '先の列と後ろの列を同じ列にして、灯り、油、葦の順を取り出します。',
 ],1,[
  '閉じた末尾に別の列を足せません。開いた末尾を使います。',
  '先にある要素を写す手順を通らずに、開いた末尾をつなげました。',
  'M に後ろの列を入れ、前後の要素は順番を保ちます。',
 ],difference),
 reverse:step([
  '一つずつ読み、読んだ物を一時の列の前に付けます。空になったら一時の列が答えです。',
  '一つずつ読み、読んだ物を一時の列の末尾に付けます。',
  '毎回、最後に読んだ物だけを残します。空になったら最後の一つを返します。',
 ],0,[
  '今読んだ物の後ろに、それまでに読んだ物が逆順で並びます。',
  '末尾に付けると、元の順が保たれます。',
  '逆順にするには、それまでに読んだ物も保ちます。',
 ],reverse),
 examples:step([
  '同じ灯りは逆順にした後は一つにまとめます。',
  '何もない列を反転すると、答えはありません。',
  '灯り、油、葦は葦、油、灯りになります。空は空で、二つの灯りはどちらも残ります。',
 ],2,[
  '列の順を反転するだけなので、同じ値の個数を保ちます。',
  '空の列に対して、規則が答えの空の列を返します。',
  '通常、空の列、重複がある列を試せました。',
 ],results),
 solutions:step([
  '三つの手続きは全て、重複を取り除いて見つけた順に並べます。',
  'findall は全件、bagof はこの問いでは場所ごとの全件、setof は場所をまとめる指定をして重複を除いた種類を返します。',
  'findall と bagof は、答えが一つもない場合に必ず同じ空の列を返します。',
 ],1,[
  'findall と bagof では二枚ある灯りが両方残ります。',
  '利用者が決めた構造から、どの単位で集めるかを指定できました。',
  'findall は空の列を返し、bagof は失敗します。',
 ],solutions),
};
