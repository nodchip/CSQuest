function parameterCopies(mode,order=['a','b'],exception=false){
 const outside={value:10};
 const local=mode==='reference'?{a:outside,b:outside}:{a:{...outside},b:{...outside}};
 local.a.value++;
 if(!exception)local.b.value+=2;
 const localValues=[local.a.value,local.b.value];
 if(mode==='copyback'&&!exception)
  for(const name of order)outside.value=local[name].value;
 return {localValues,outside:outside.value,result:exception?'例外':'正常'};
}
const pass={
 caption:'同じ外側の箱を二つの引数に渡す',
 columns:['方式','呼ばれた側のa／b','外側の数','理由'],
 rows:[
  ['値渡し','value',undefined,'aとbは数のコピー。書き換えを戻さない'],
  ['参照渡し','reference',undefined,'aとbは同じ箱の別名'],
  ['値結果渡し（a、bの順に戻す）','copyback',['a','b'],'aの11を戻したあと、bの12を同じ箱に書く'],
  ['値結果渡し（b、aの順に戻す）','copyback',['b','a'],'bの12を戻したあと、aの11を同じ箱に書く'],
 ].map(([label,mode,order,reason])=>{
  const {localValues,outside}=parameterCopies(mode,order);
  return [label,localValues.join(' ／ '),String(outside),reason];
 }),
};
function refValue(){
 const caller={count:10};
 function touch(copy){
  copy.count++;
  copy={count:99};
  return copy.count;
 }
 const result=touch(caller);
 return [String(result),String(caller.count)];
}
const identity={
 caption:'参照そのものを値として写したとき',
 columns:['呼び出しの結果','局所で差し替えた参照の先','呼ぶ側が参照する箱'],
 rows:[['最初の箱を増やしてから、局所の参照を別の箱に差し替える',...refValue()]],
};
function evaluateArgument(mode,count){
 let calls=0,memo;
 const expression=()=>++calls;
 if(mode==='value')memo=expression();
 let result=0;
 for(let i=0;i<count;i++){
  const item=mode==='name'?expression():(memo??=expression());
  result+=item;
 }
 return [String(calls),String(result)];
}
const delayed={
 caption:'式を渡したときに、いつ何度評価するか',
 columns:['方式','二度使うときの評価回数','二度使う式の値の合計','一度も使わないときの評価回数'],
 rows:[
  ['値呼び','value'],['名前呼び','name'],['必要呼び','need'],
 ].map(([label,mode])=>[label,...evaluateArgument(mode,2),evaluateArgument(mode,0)[0]]),
};
const exits={
 caption:'一つ目の更新だけで例外になったとき',
 columns:['方式','戻る経路','外側の箱','書き戻すか'],
 rows:[
  ['参照渡し','reference','すでに共有の箱が変わった'],
  ['値結果渡し','copyback','この模型では正常に戻らないため書き戻さない'],
 ].map(([label,mode,reason])=>{
  const {outside,result}=parameterCopies(mode,undefined,true);
  return [label,result,String(outside),reason];
 }),
};
const interfaces={
 caption:'他の仕事へ情報を渡す四つの窓口',
 columns:['窓口','見える所','値を変えたり受け取ったりする方法'],
 rows:[
  ['明示した引数と戻り値','呼び出す場所と、呼ばれる関数','引数を渡し、必要なら戻る値を受け取る'],
  ['非局所の束縛','内側の関数と、それを囲む関数','捕捉した変数を読み、言語が許すときに更新する'],
  ['大域の束縛','同じモジュールの複数の関数','共有する状態を読み書きする'],
  ['モジュールの import と export','公開した機能を読み込む別のモジュール','内部の箱を共有せず公開した操作を呼ぶ'],
 ],
};
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopPassingLanternsTrials={
 pass:single([
  '参照渡しと値結果渡しでは、どちらでも呼ぶ側の箱は必ず13になります。',
  '値渡しでは10のまま、参照渡しでは13、値結果渡しでは最後に戻すaかbで11か12になります。',
  '値で渡すと局所の数は変わらず、外側の箱だけが13になります。',
 ],1,[
  '値結果渡しでは、手続きの途中は局所に写した二つの数を別々に変えます。',
  '参照渡しは二つの名前が同じ箱を変えます。値結果渡しでは二つの数のどちらを最後に戻すかが重要です。',
  '値渡しでは局所の変数だけが増え、外側の箱には書き戻しません。',
 ],pass),
 reference:single([
  '参照を値で渡すと、参照する箱は必ず新しく複製されます。',
  '局所の参照を別の箱に差し替えると、呼ぶ側で変数が指す先も必ず変わります。',
  '参照を値として写すと箱は共有できます。その参照を局所で差し替えても、呼ぶ側の変数は元の箱を指します。',
 ],2,[
  '参照を写しているので、最初は同じ箱を読みます。',
  '写した参照を差し替えています。呼ぶ側にある参照自体を書き換える操作は行いません。',
  '最初の箱の変更は見えますが、参照を入れ替えたあとも、呼ぶ側の参照は元の箱を向いています。',
 ],identity),
 delayed:single([
  '値呼びは渡すときに一度、名前呼びは使うたび、必要呼びは最初に必要なとき一度評価します。',
  '必要呼びは使うたび値を計算し直し、名前呼びは最初の値を保存します。',
  'どの方式でも一度も使わない式は最初に評価します。',
 ],0,[
  '値呼びと必要呼びの結果はこの例で同じですが、一度も使わないときの評価回数は異なります。',
  '名前呼びは使うたび評価し、必要呼びは最初に得た値を再利用します。',
  '名前呼びと必要呼びでは、式が使われなければ評価されません。',
 ],delayed),
 exits:single([
  '例外が起きると、それまでに共有の箱へ書いた値も必ず元に戻ります。',
  '正常にだけ書き戻す規則では、値結果渡しの変更は外に戻りません。参照渡しは共有の場所をすでに変えています。',
  '例外なら、値結果渡しで局所の二つの箱を必ず逆順に戻します。',
 ],1,[
  '例外で制御が戻ることは、先に行った代入を取り消すこととは別です。',
  'この模型では例外で戻る場合に書き戻しません。参照渡しで変更した箱は11のままです。',
  'この模型では、正常な戻り方をしたときだけ値結果を戻します。',
 ],exits),
 interfaces:single([
  '別の巻物の機能を呼びたいなら、その巻物の全ての変数を公開します。',
  '別の関数と値を共有したいときは、どの場合でも大域の変数に移します。',
  '仕事の入力と結果を明示するには引数と戻り値を使います。必要な機能だけをモジュールから読み込み、非局所や大域を共有する場合は更新の行き先を確かめます。',
 ],2,[
  '公開された操作だけを読み込んで使うこともできます。',
  '引数、捕捉した変数、公開した操作など、目的に応じた方法があります。',
  '別の単位へ値や機能を渡しながら、読み書きする状態をどこに置くか選べました。',
 ],interfaces),
};
