export function orders(a,b){
 if(!a.length)return [b];
 if(!b.length)return [a];
 return [...orders(a.slice(1),b).map(order=>[a[0],...order]),
  ...orders(a,b.slice(1)).map(order=>[b[0],...order])];
}
export function observe(order){
 const state={x:0,y:0};
 const reads={};
 for(const operation of order){
  if(operation==='Wx')state.x=1;
  if(operation==='Wy')state.y=1;
  if(operation==='Ry')reads.a=state.y;
  if(operation==='Rx')reads.b=state.x;
 }
 return [order.join(' → '),String(reads.a),String(reads.b)];
}
const sequential={
 caption:'全体の順を一つ決め、担当ごとの仕事の順は保つ',
 columns:['全体順','A が読んだ y','B が読んだ x'],
 rows:orders(['Wx','Ry'],['Wy','Rx']).map(observe),
};
const conflicts={
 caption:'どの性質を言語から保証してもらうか',
 columns:['扱い','結果について言えること'],
 rows:[
  ['同じ変数への競合する通常アクセスを同期しない','C では一つの通常ストアと同じ場所の競合アクセスがあれば未定義動作になり得る'],
  ['一つずつ逐次一貫の原子操作を使う','この例では単一の全体順で、各スレッドの順も保つ'],
  ['原子的なアクセスを relaxed で扱う','個々のアクセスは原子的だが、同じ全体順の保証はない'],
 ],
};
const publish={
 caption:'先に値を記録し、準備完了で受渡しする',
 columns:['送り側の順','受け取る側の確認','受渡しの条件'],
 rows:[
  ['値を書く → 準備完了を release で書く','フラグを acquire で読み、1を受取る','先の書込みが読取りの前になる'],
  ['値を書く → フラグを relaxed で書く','フラグを relaxed で読み、1を受取る','フラグだけでは値を同期する条件にならない'],
 ],
};
export const target={
 caption:'同じソースの acquire と release を、対象別に出力した一例',
 columns:['操作','Clang の AArch64 出力','Clang の x86-64 出力'],
 rows:[
  ['release のフラグ書込み','stlr','movl'],
  ['acquire のフラグ読取り','ldar','movl'],
  ['relaxed のフラグ書込み','str','movl'],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopOrderedMemoryTrials={
 sequential:step([
  '両方のスレッドが読んだ値を0にできます。各スレッドの書込みを読みの前にする必要はありません。',
  '各スレッドの書込みを読取りより前にした全体順を並べると、少なくとも一つの読取りが1になります。',
  '必ず両方とも1を読みます。どちらか一つだけ1になる順はありません。',
 ],1,[
  'この例の逐次一貫では、各スレッドで決めた前後を保つ必要があります。',
  '各スレッドの順を保つ六通りを調べ、両方の0が現れないことを確かめました。',
  '片方の書込みと読取りが先に終わり、その読取りが0の場合もあります。',
 ],sequential),
 conflicts:step([
  'C の通常の読書きで同期を欠くと、言語が決めた結果の保証を失う場合があります。原子的なアクセスで指定された順序は別に確認します。',
  '通常の共有変数は同期しなくても、すべて逐次一貫の順で動きます。',
  '原子的と指定すれば、どんな順序を選んでも逐次一貫と同じです。',
 ],0,[
  '通常の競合と原子的なアクセスを区別し、何を保証してもらうか選べました。',
  'C では競合する通常のアクセスを同期なしに行うと、定義された値を期待できません。',
  'relaxed でも各操作は原子的ですが、逐次一貫の全体順とは別です。',
 ],conflicts),
 publish:step([
  'フラグの値が1なら、どの順序の操作でも値がすぐ使える保証があります。',
  '値を書く前に release のフラグを立てれば、後に書く値も同じ受渡しで必ず読めます。',
  '先に値を書き、フラグを release で書きます。そのフラグを acquire で読み、対応する1を得た場合に値を読みます。',
 ],2,[
  'フラグを通じて値を同期する関係が成り立つかを見ます。',
  'release の前に書いた値が、この受渡しで順序づけられます。',
  '準備完了の合図を読んでから、先に書いた値を受け取れました。',
 ],publish),
 targets:step([
  'AArch64 と x86-64 でアセンブリは必ず一文字も違いません。',
  'この例では AArch64 に stlr と ldar、x86-64 に movl が出ます。対象の命令の性質に従い、元の順の保証を実現します。',
  'x86-64 で movl が出ると、ソースで指定した acquire と release はいつも失われています。',
 ],1,[
  '対象の命令によって、元の言語の性質を保つ方法が変わります。',
  '同じソースの順序の取り決めを、別の命令で表せることを確認しました。',
  '対象のメモリの順序の規則で、その場に必要な保証を満たします。',
 ],target),
};
