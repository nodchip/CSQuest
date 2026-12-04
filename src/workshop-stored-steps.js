function initial(){return {east:{count:2},west:{count:3}};}
export function update(mode){
 const old=initial(),next=mode==='inplace'?old:{...old};
 if(mode==='path')next.east={...old.east,count:4};
 else next.east.count=4;
 return [
  String(old.east.count),String(next.east.count),
  old.east===next.east?'共有':'別の枝',
  old.west===next.west?'共有':'別の枝',
  {inplace:'0',shallow:'1',path:'2'}[mode],
 ];
}
const structures={
 caption:'同じ場所の更新と、新しい版に写す範囲',
 columns:['操作','古い版の東','新しい版の東','東の枝','西の枝','新しく作った模型の箱'],
 rows:[
  ['同じ場所で更新',...update('inplace')],
  ['外側の箱だけを写して東を書き換える',...update('shallow')],
  ['外側と変更する東の枝を写す',...update('path')],
 ],
};
export const supplies=[2,3,4,1];
const requests=[3,2,3];

export function direct(values,queries=requests){
 let additions=0;
 const totals=queries.map(length=>values.slice(0,length).reduce((sum,n)=>{additions++;return sum+n;},0));
 return {totals,additions};
}
export function partial(values,queries=requests){
 const prefix=[0];
 for(const value of values)prefix.push(prefix.at(-1)+value);
 return {totals:queries.map(length=>prefix[length]),additions:values.length,stored:prefix};
}
const scratch=direct(supplies),retained=partial(supplies);
const changed=[5,...supplies.slice(1)],renewed=partial(changed);
const computations={
 caption:'部分計算を記録して使う場合と、その都度計算する場合',
 columns:['方式','求めた合計（先頭3、先頭2、先頭3）','加算した回数','結果以外に保持する合計'],
 rows:[
  ['毎回その場で計算する',scratch.totals.join(' ／ '),String(scratch.additions),'なし'],
  ['先頭からの合計を先に保存する',retained.totals.join(' ／ '),String(retained.additions),retained.stored.join(' ／ ')],
 ],
};
const invalidation={
 caption:'元の数が変わったとき、保存した部分計算を比べる',
 columns:['数の版','最初の三つの合計','今の入力と合うか'],
 rows:[
  ['最初の版で作った合計を新しい版で使う',String(retained.stored[3]),'新しい版には合わない'],
  ['新しい版で合計を作り直す',String(renewed.stored[3]),'新しい版に合う'],
  ['新しい版の先頭三つだけ、その場で計算する',String(direct(changed).totals[0]),'新しい版に合う'],
 ],
};
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopStoredStepsTrials={
 update:single([
  '前の版を読まなくてよいなら、同じ場所を更新して箱を増やさずに済みます。前の版を残すなら、変更する枝を写します。',
  '同じ場所を変えても、保存した前の版からは必ず前の数を読めます。',
  '前の版を残すには、変更しない枝も含めて全てを写すしかありません。',
 ],0,[
  '同じ場所を使うほうが作る箱は少なくなります。複数の版が必要なら、変更しない枝だけを共有できます。',
  '前の版と新しい版が同じ場所を参照していれば、どちらからでも更新後の数を読みます。',
  'ここでは変更しない西の枝を共有しても、古い東の数を保てます。',
 ],structures),
 alias:single([
  '外側だけを写せば、内側の東を変更しても前の版は残ります。',
  '箱の外側を写すだけだと、両方が同じ東の枝を指します。東の枝も写してから新しい版を作ります。',
  '枝を写しても、数字が同じ名前なので両方の版が書き換わります。',
 ],1,[
  '東の枝の場所は共有したままです。元の版を見直すと、東の数が変わっています。',
  '新しい版へつながる東だけを作り直し、変わらない西は両方の版で読めます。',
  '書き換えた数の場所が別なら、一方を書き換えてももう一方は変わりません。',
 ],structures),
 partial:single([
  '途中の合計を記録しても、同じ計算を何度頼まれたかに関係なく加算数と記憶量は同じです。',
  '途中の合計は捨て、一度計算した最終の合計だけをどの区間にも使います。',
  '先頭からの合計を数ごとに保存すると、同じ版について複数の要求に再利用できます。保存を増やして加算を減らします。',
 ],2,[
  '固定の要求では毎回計算が8回、途中を先に保存する方法が4回です。途中の合計の保管には場所が要ります。',
  '途中の位置が異なれば、必要な合計も異なります。最後の合計だけからは分かりません。',
  '途中の合計を保存する手間は最初にかかります。一度だけ少量を数える場合はその場で済むこともあります。',
 ],computations),
 invalidation:single([
  '入力を変えたら、古い版の合計をそのまま新しい版に使わず、区別するか作り直します。',
  '前の版の途中の合計は、最初の数が変わってもそのまま使えます。',
  '古い途中の合計だけを変えて元の数は変えないことにします。',
 ],0,[
  '合計に使った入力が変わると、結果も変わります。古い版に対してなら、古い途中の合計を使えます。',
  '最初の数は先頭三つの合計にも含まれます。新しい版に対する値を確かめます。',
  '途中の合計が、どの数から作られたか分かるようにそろえます。',
 ],invalidation),
};
