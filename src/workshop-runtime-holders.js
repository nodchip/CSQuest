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
  ['Aを引数で受け取り、0を足す',A.code.name,'Aの環境',String(apply(A,0))],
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
  ['クロージャを呼ぶ','呼べる処理と、定義のときに捕捉した環境','その環境と引数を使って処理を呼ぶ'],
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
  'この方式では、実物の型によって、呼び出し先の参照が異なります。',
  '表の欄を通して呼ぶので、同じ呼び方で2を返す処理と5を返す処理に分けられました。',
  '同じ型の物は同じ表の参照を使えます。処理の本体を物ごとに写す必要はありません。',
 ],dispatch),
 closures:single([
  '同じ更新の手順を使うAとBでも、作ったときの環境は別です。手順と環境を一緒に渡します。',
  'AとBが同じ手順なら、捕捉した値も必ず同じ箱に入ります。',
  '作った関数から戻ったあと、返された関数が捕捉した値は必ず使えなくなります。',
 ],0,[
  '同じコードと異なる環境を組にできます。関数を渡した先でも、この環境を使います。',
  'どの環境を持つかを、コードの同一性と分けます。',
  '関数が外へ返されても、言語の決まりに合わせて捕捉した値が使える表現にできます。',
 ],closures),
 capture:single([
  'Aを変えると、数をコピーした環境も必ず14になります。',
  '同じ環境を共有する読み取りと、数を写した読み取りは、どちらも書き換えを受けません。',
  'Aと環境を共有する読み取りは14を見ます。13のときに数を写した環境は13を保ちます。',
 ],2,[
  'この例でコピーしたのは数です。別の環境にある数には変更が届きません。',
  '同じ環境なら、別の処理からも変わった値を読み取れます。',
  '捕捉した値をどう持つかで、同じ実行の後にも値が異なります。',
 ],capture),
 compare:single([
  '両方とも、巻物に最後に書いた関数の名前を使って呼び出します。',
  'メソッド表は受け手に対応する処理を選びます。クロージャは持っているコードと捕捉した環境を使います。',
  'クロージャは捕捉した環境が違うたび、新しいコードを書き直さなければいけません。',
 ],1,[
  '実行時に得た相手や環境の参照に注目します。',
  '使う処理の選び方と、処理に渡す状態を分けられました。実際の配置は言語や処理系で変わります。',
  '環境が違っても、複数のクロージャで同じコードを利用できます。',
 ],choices),
};
