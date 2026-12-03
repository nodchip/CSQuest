const root=new Map([
 ['x',{location:'A',writable:true}],
 ['y',{location:'A',writable:true}],
 ['limit',{location:'C',writable:false}],
]);
const local=new Map([['x',{location:'B',writable:true}]]);
export const initial=new Map([['A',2],['B',9],['C',5]]);

export function binding(scopes,name){
 for(const scope of scopes)
  if(scope.has(name))return scope.get(name);
 throw new ReferenceError('宣言がない '+name);
}
export function stored(scopes,store,name){
 return store.get(binding(scopes,name).location);
}
export function assign(scopes,store,name,value){
 const {location,writable}=binding(scopes,name);
 if(!writable)throw new TypeError('代入できない '+name);
 return new Map(store).set(location,value);
}
export const outside=[root],inside=[local,root];
const afterAlias=assign(inside,initial,'y',stored(inside,initial,'x')+1);
const afterLocal=assign(inside,afterAlias,'x',stored(inside,afterAlias,'y')+1);

const walk={
 caption:'環境の場所と、今ストアに入っている値',
 columns:['見ている範囲','名前','環境で見つかる場所','ストアで読む値'],
 rows:[['外側',outside],['内側',inside]].flatMap(([label,scopes])=>
  ['x','y','limit'].map(name=>[label,name,binding(scopes,name).location,String(stored(scopes,initial,name))])),
};
function probe(name){
 try{
  assign(inside,initial,name,7);
  return '書き込める';
 }catch(err){if(!(err instanceof TypeError))throw err;return err.message;}
}
const leftRight={
 caption:'場所を探す操作と、値を求める操作',
 columns:['式の使い方','見つけるもの','結果'],
 rows:[
  ['左に x を置く','内側の x が指す場所 '+binding(inside,'x').location,probe('x')],
  ['右に x + 1 を置く','場所Bから値を読み、1を足した結果',String(stored(inside,initial,'x')+1)],
  ['左に x + 1 を置く','この算術の結果は、一つの場所を指さない','書き込めない'],
  ['左に limit を置く','場所 '+binding(inside,'limit').location+' はある',probe('limit')],
 ],
};
const changes={
 caption:'別名に書いた値と、別の箱に書いた値',
 columns:['操作','場所A（外のx、y）','場所B（内のx）','場所C（limit）'],
 rows:[['最初',initial],['内側で y = x + 1',afterAlias],['内側で x = y + 1',afterLocal]].map(
  ([label,store])=>[label,...['A','B','C'].map(location=>String(store.get(location)))]),
};
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopNameBoxesTrials={
 lookup:single([
  '名前を探す環境には、常に今の数が直接入っています。ストアは名前を選ぶ場所です。',
  '内側で x を探すと B、y を探すと A が見つかります。それぞれの場所をストアで読むと9と2です。',
  '内側に x があるので、同じ場所を指していた y も自動的に場所Bへ変わります。',
 ],1,[
  '環境では名前から場所を見つけます。その場所の現在値はストアにあります。',
  '同じ x という名前でも、内側を先に探すと場所Bを指します。y は外側まで探して場所Aを選びます。',
  '同じ場所を指す名前があっても、一方の名前を内側で宣言し直すだけで、他方の結びつきは変わりません。',
 ],walk),
 assignment:single([
  'x + 1 は値にできるので、数字を入れ直す代入先にもできます。',
  'limit は変更できないので、必ず場所を持ちません。',
  '代入先には書き込める場所が要ります。x + 1 は値を作り、limit は場所があっても書き込めません。',
 ],2,[
  '加算した結果から、書き直せる場所を一つ特定することはできません。',
  'この模型では limit に場所 C があります。場所があることと、変更が許されることを分けます。',
  '左辺値は場所を表せます。その場所が変更できるかも確かめます。右側で名前を使うと、場所から値を読みます。',
 ],leftRight),
 alias:single([
  '内側で y = x + 1 を行うと、外のxとyが使うAは10になります。次に x = y + 1 を行うと、内のxが使うBは11になります。',
  '内側で二回代入するので、二回ともBだけが変わります。',
  '左辺の名前が異なるので、yへ代入しても外のxを読む結果は変わりません。',
 ],0,[
  '右の値を求めたあと、左が指す場所に書きました。別名でも場所が同じなら、そこから読む値は同じです。',
  '最初の左辺 y の宣言は外にあり、場所Aを指します。',
  '名前が異なっても y と外側のxは同じAを指すため、外のxから読む値も変わります。',
 ],changes),
};
