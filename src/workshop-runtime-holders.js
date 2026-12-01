const tables={
 plain:{name:'基本の表',slots:[{name:'Lamp.amount',run:()=>2}]},
 bright:{name:'明るい灯りの表',slots:[{name:'Bright.amount',run:()=>5}]},
};
function invoke(object,slot){
 const item=tables[object.table].slots[slot];
 return [tables[object.table].name,item.name,String(item.run(object))];
}
const dispatch={
 caption:'同じ呼び方で、実際の道具の表を引く',
 columns:['同じ名前の呼び出し','相手が持つ表への参照','同じ番の欄が指す処理','結果'],
 rows:[
  ['amount() を基本の灯りへ',...invoke({table:'plain'},0)],
  ['amount() を明るい灯りへ',...invoke({table:'bright'},0)],
 ],
};
function update(environment,delta){environment.total+=delta;return environment.total;}
function read(environment){return environment.total;}
function make(total){return {code:update,environment:{total}};}
function apply(callable,argument){return callable.code(callable.environment,argument);}
const A=make(10),B=make(10);
const closures={
 caption:'同じ手順を、異なる環境で実行する',
 columns:['呼び出し','処理の参照','取り出した環境','値'],
 rows:[
  ['Aを返したあと、3を足す',A.code.name,'Aの環境',String(apply(A,3))],
  ['Bを返したあと、2を足す',B.code.name,'Bの環境',String(apply(B,2))],
  ['Aを渡す値で受け取り、0を足す',A.code.name,'Aの環境',String(apply(A,0))],
 ],
};
const shared={code:read,environment:A.environment};
const copied={code:A.code,environment:{...A.environment}};
apply(A,1);
const capture={
 caption:'同じ環境を使う場合と、現在値を写した環境',
 columns:['Aの環境を変えてから読む','関数が持つ情報','変えたあとの値'],
 rows:[
  ['A','名前を更新するコードとAの環境',String(apply(A,0))],
  ['Aと環境を共有する読み取り','読むコードとAの環境',String(apply(shared,0))],
  ['Aの数を写した機械','同じ更新コードと写した環境',String(apply(copied,0))],
 ],
};
const choices={
 caption:'実行時にどの処理と状態を使うか',
 columns:['使う機構','持っている情報','呼ぶときに行うこと'],
 rows:[
  ['メソッド表から選択','オブジェクトから、その型で使う表を取り出せる','表から同じ欄を引き、受け手とともに処理を呼ぶ'],
  ['手順と控えた値を一緒に使う','使う手順と、作ったときに手元へ控えた札','その環境と渡す値を使って処理を呼ぶ'],
 ],
};
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopRuntimeHoldersTrials={
 dispatch:single([
  '呼び出し方が同じなら、基本の灯りの処理が必ず選ばれます。',
  '実物が指すメソッド表で同じ番の欄を調べます。基本の灯りと明るい灯りで、選ばれる処理が異なります。',
  'メソッドを呼ばれるたび、新しい処理の命令をオブジェクトの中に全部写します。',
 ],1,[
  'この方法では、実物の種類によって、頼まれたときに選ぶ手順が違います。',
  '表の欄を通して呼ぶので、同じ呼び方で2を返す処理と5を返す処理に分けられました。',
  '同じ型の物は同じ表の参照を使えます。処理の本体を物ごとに写す必要はありません。',
 ],dispatch),
 closures:single([
  '同じ更新の手順を使うAとBでも、作ったときの環境は別です。手順と環境を一緒に渡します。',
  'A と B が同じ手順を使うなら、別々に控えたはずの値も必ず同じ箱に入る',
  '道具を作った仕事が終わると、作った道具が控えていた値は必ず使えなくなる',
 ],0,[
  '同じコードと異なる環境を組にできます。関数を渡した先でも、この環境を使います。',
  'どの環境を持つかを、コードの同一性と分けます。',
  '道具を作った仕事が終わっても、作った道具が引き続き手元の控えを使えるようにできます。',
 ],closures),
 capture:single([
  'Aを変えると、数をコピーした環境も必ず14になります。',
  '同じ環境を共有する読み取りと、数を写した読み取りは、どちらも書き換えを受けません。',
  'Aと環境を共有する読み取りは14を見ます。13のときに数を写した環境は13を保ちます。',
 ],2,[
  'この例でコピーしたのは数です。別の環境にある数には変更が届きません。',
  '同じ環境なら、別の処理からも変わった値を読み取れます。',
  '値を写して持つ場合と、同じ箱を指す札を持つ場合では、箱が書き換えられた後に読む値が違います。',
 ],capture),
 compare:single([
  '両方とも、巻物に最後に書いた関数の名前を使って呼び出します。',
  '手順の一覧は、受け取った道具に合う仕事を選びます。値を控えておく方法は、控えた値を添えて手順を使います。',
  '手元に控える値が違うたびに、手順そのものを新しく書き直さなければならない',
 ],1,[
  '実行時に得た相手や環境の参照に注目します。',
  '使う処理の選び方と、処理に渡す状態を分けられました。実際の配置は言語や処理系で変わります。',
  '控えた値が別々でも、手順そのものは使い回せます。',
 ],choices),
};
