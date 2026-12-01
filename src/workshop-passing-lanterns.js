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
 caption:'渡し方を変えたとき、作業後にあなたの箱に残る数',
 columns:['渡し方','精霊が見る数（A ／ B）','元の箱の数','理由'],
 rows:[
  ['数だけ写す','value',undefined,'精霊は A と B に10を写し、写した数だけを変える'],
  ['同じ箱を使う','reference',undefined,'精霊は A と B の両方から元の箱に書く。箱の数は10、11、13と変わる'],
  ['別々に写し、A、B の順に書き戻す','copyback',['a','b'],'元の箱に A の11を書き、そのあと B の12で上書きする'],
  ['別々に写し、B、A の順に書き戻す','copyback',['b','a'],'元の箱に B の12を書き、そのあと A の11で上書きする'],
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
 caption:'箱の中身を写さず、箱を指す札だけ写したとき',
 columns:['試したこと','持ち替えた札が指す箱','頼んだ側の札が指す箱'],
 rows:[['最初の箱を増やしてから、受け取った札を別の箱を指す札に替える',...refValue()]],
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
 caption:'渡した式から、いつ何度答えを出すか',
 columns:['方式','二度使うときの計算回数','二度使う式の値の合計','一度も使わないときの計算回数'],
 rows:[
  ['渡す前に一度計算する','value'],['使うたびに計算する','name'],['初めて使うときに計算し、控える','need'],
 ].map(([label,mode])=>[label,...evaluateArgument(mode,2),evaluateArgument(mode,0)[0]]),
};
const exits={
 caption:'一つ目を書き換えたところで仕事を打ち切ったとき',
 columns:['渡し方','作業の結果','元の箱の数','その数が残る理由'],
 rows:[
  ['同じ箱を使う','reference','精霊は元の箱に足した数をもう書いている'],
  ['写して、作業を終えたときに書き戻す','copyback','仕事を終えられなかったので、手元の数は書き戻さない'],
 ].map(([label,mode,reason])=>{
  const {outside,result}=parameterCopies(mode,undefined,true);
  return [label,result==='例外'?'途中で打ち切り':'最後まで完了',String(outside),reason];
 }),
};
const interfaces={
 caption:'他の仕事へ情報を渡す四つの窓口',
 columns:['窓口','見える所','値を変えたり受け取ったりする方法'],
 rows:[
  ['渡す数と返す答えを示す','仕事を頼む側と、引き受ける側','最初に数を渡し、必要なら答えを受け取る'],
  ['外側の作業台の札','内側の作業台と、それを囲む外側の作業台','外側の作業台の札を読む。書き換えが許されている札には書ける'],
  ['巻物全体で共用する札','同じ巻物に書かれたいくつもの手順','共有する状態を読み書きする'],
  ['別の巻物から、公開された手順を借りる','公開された手順を借りる側の巻物','内部の箱を共有せず公開した操作を呼ぶ'],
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
  '同じ箱に書き込んでも、別々に写して後から書き戻しても、外の箱は必ず13になる',
  '数だけ写すと外の箱は10のまま。同じ箱を使うと13。別々に写して最後に書き戻すと、最後に戻す方によって11か12になる',
  '数だけ写すと、写した数は変わらず、外の箱だけが13になる',
 ],1,[
  'あとで書き戻す方法でも、途中は手元に写した二つの数を別々に変えます。',
  '同じ箱を使うと、a と b はどちらもその箱に書きます。別々に写す方法では、最後に書き戻した方の数が箱に残ります。',
  '数だけ写すと、増えるのは写した数だけです。外の箱には何も書き戻しません。',
 ],pass),
 reference:single([
  '箱を指す札を写すと、その札が指す箱も必ずもう一つ作られる',
  '受け取った札を別の箱を指す札に替えると、頼んだ側の札も必ず別の箱を指す',
  '指し札を写すと同じ箱を使える。受け取った札を持ち替えても、頼んだ側の札は元の箱を指す',
 ],2,[
  '写したのは指し札です。最初は、元の札と同じ箱を指しています。',
  '持ち替えたのは受け取った側の札だけです。頼んだ側の札は、前と同じ箱を指しています。',
  '最初の箱に書いた変更は、頼んだ側にも見えます。受け取った札を持ち替えても、頼んだ側の札は最初の箱を指したままです。',
 ],identity),
 delayed:single([
  '渡す前に一度作る方法、使うたびに作る方法、最初に使うときに作って答えを控える方法がある',
  '初めて使うときまで待つ方法は、使うたびに数を作る。式をそのまま渡す方法は、最初の数を控えて使い回す',
  'どの方法でも、使わない式は最初に計算する',
 ],0,[
  '渡す前に作る方法と、初めて使うときの答えを控える方法は、この例で二回使うと同じ合計になります。一度も使わないと、作る回数が違います。',
  '式をそのまま使う方法は毎回数を作ります。最初に使うときの答えを控える方法は、二度目もその答えを使います。',
  '使うときまで待つ二つの方法では、式を一度も使わなければ数を作りません。',
 ],delayed),
 exits:single([
  '仕事を打ち切ったら、すでに外の箱に書いた値も必ず元に戻る',
  '最後まで終えたときだけ書き戻す約束なら、途中で止まると手元の写しは戻らない。同じ箱を使う方法は、もう外の箱まで変えている',
  '途中で止まったら、別々に写した二つの数を必ず逆順に書き戻す',
 ],1,[
  '仕事が途中で終わっても、そこまでに箱へ書いた値は元に戻りません。',
  'この試し方では、途中で止まったときに書き戻しません。同じ箱にすでに書いた場合は11が残ります。',
  'この見本では、仕事を最後まで終えた場合だけ、手元に写した数を元の箱に書き戻します。',
 ],exits),
 interfaces:single([
  '別の巻物の手順を借りるには、その巻物で使う札を全部公開する',
  '別の作業で同じ札を使うなら、どんな場合でも工房全体の棚へ移す',
  '仕事に渡す数と返す答えを示す。別の巻物からは必要な手順だけ借り、外側や工房全体の札を共用するときはどこに書くか確かめる',
 ],2,[
  '公開された操作だけを読み込んで使うこともできます。',
  '最初に値を渡す、外側の作業台の札を読む、公開された手順を借りるなど、目的に合う方法を選べます。',
  'ほかの作業へ数や手順を渡しながら、どこに置いた札を読み書きするか選べました。',
 ],interfaces),
};
