export function parameterCopies(mode,order=['a','b'],exception=false){
 const outside={value:10};
 const local=mode==='reference'?{a:outside,b:outside}:{a:{...outside},b:{...outside}};
 local.a.value++;
 const firstResult=local.a.value;
 if(!exception)local.b.value+=2;
 const localValues=[local.a.value,local.b.value];
 if(mode==='copyback'&&!exception)
  for(const name of order)outside.value=local[name].value;
 return {firstResult,localValues,outside:outside.value,result:exception?'例外':'正常'};
}
const pass={
 caption:'作業が終わったとき、机の黒板に残る数',
 columns:['渡し方','作業後の数（A ／ B）','元の黒板の数','理由'],
 rows:[
  ['数だけ写す','value',undefined,'ノノは10を二枚の板に写し、それぞれの板で足し算をする'],
  ['元の黒板に直接書く','reference',undefined,'A で10を11に書き換える。B は同じ板の11から始めるので13になる'],
  ['別の板に写し、A、B の順に書き戻す','copyback',['a','b'],'元の黒板に A の11を書き、次に B の12に書き換える'],
  ['別の板に写し、B、A の順に書き戻す','copyback',['b','a'],'元の黒板に B の12を書き、次に A の11に書き換える'],
 ].map(([label,mode,order,reason])=>{
  const {localValues,outside}=parameterCopies(mode,order);
  return [label,localValues.join(' ／ '),String(outside),reason];
 }),
};
export function refValue(retarget=true){
 const caller={count:10};
 function touch(copy){
  copy.count++;
  if(retarget)copy={count:99};
  return copy.count;
 }
 const result=touch(caller);
 return [String(result),String(caller.count)];
}
const identity={
 caption:'黒板の場所を書いた札だけを写して渡す',
 columns:['試したこと','ノノの札が示す黒板（棚）','リラの札が示す黒板（机）'],
 rows:[['机の黒板を11にしてから、ノノの札を「棚の黒板」に書き換える',...refValue()]],
};
export function evaluateArgument(mode,count){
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
 caption:'数が必要になったとき、いつ道具を動かすか',
 columns:['方式','数を二回使うときの計算回数','使った二つの数の合計','数を使わないときの計算回数'],
 rows:[
  ['仕事を頼む前に一度計算する','value'],['使うたびに計算する','name'],['初めて使うときに計算し、控える','need'],
 ].map(([label,mode])=>[label,...evaluateArgument(mode,2),evaluateArgument(mode,0)[0]]),
};
const exits={
 caption:'1を足したところで作業を中断したとき',
 columns:['書き方','作業の結果','机の黒板に書いてある数字','理由'],
 rows:[
  ['元の黒板に直接書く','reference','ノノは机の黒板に11を書いた'],
  ['写して、作業を終えたときに書き戻す','copyback','最後まで終わらなかったので、写した板の数は戻さない'],
 ].map(([label,mode,reason])=>{
  const {outside,result}=parameterCopies(mode,undefined,true);
  return [label,result==='例外'?'途中で打ち切り':'最後まで完了',String(outside),reason];
 }),
};
const interfaces={
 caption:'ほかの作業に数や手順を渡す四つの方法',
 columns:['渡し方','使える人や手順','数や手順の使い方'],
 rows:[
  ['渡す数と返す答えを示す','仕事を頼む側と、引き受ける側','最初に数を渡し、必要なら答えを受け取る'],
  ['大きな手順で使う札','大きな手順と、その途中にある小さな手順','小さな手順から札を読む。書き換えてよい札なら変更もできる'],
  ['巻物全体で共用する札','同じ巻物に書かれたいくつもの手順','どの手順からも、同じ札を読み書きする'],
  ['別の巻物から、公開された手順を借りる','公開された手順を借りる側の巻物','貸し出されている手順だけを使う'],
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
  '元の黒板に直接書いても、別々に写してから戻しても、元の黒板は13になる',
  '数だけ写すと元の黒板は10のまま。直接書くと13になる。別々に写してから戻すと、順番によって11か12になる',
  '数だけ写すと、写した数は変わらず、元の黒板だけが13になる',
 ],1,[
  'あとで書き戻す方法では、作業中は別の板に写した二つの数を別々に変えます。',
  '直接書く方法では、A と B の計算が元の黒板に順に残ります。別の板に写す方法では、最後に書き戻した数が元の黒板に残ります。',
  '数だけ写す方法で増えるのは、別の板に写した数です。元の黒板は10のままです。',
 ],pass),
 reference:single([
  '札を写すと、机の黒板ももう一枚できる',
  'ノノが札を「棚の黒板」に書き換えると、リラの札も「棚の黒板」に変わる',
  'リラの札は「机の黒板」のまま。机の黒板には、ノノが足したあとの数が残る',
 ],2,[
  'ノノに渡したのは札の写しです。どちらの札にも同じ「机の黒板」と書いてあります。',
  '書き換えたのはノノの札だけです。リラの札には「机の黒板」と書いてあります。',
  '机の黒板は11になり、リラの札は引き続きその黒板を示しています。',
 ],identity),
 delayed:single([
  '渡す前に一度作る方法、使うたびに作る方法、最初に使うときに作って答えを控える方法がある',
  '最初の答えを控える方法でも毎回計算する。道具だけを渡す方法では最初の数を使い回す',
  'どの方法でも、数を一度も使わないときは最初に計算する',
 ],0,[
  '渡す前に作る方法と、初めて使うときの答えを控える方法は、この例で二回使うと同じ合計になります。一度も使わないと、作る回数が違います。',
  '答えを控えない方法では、数が要るたびに道具を動かします。最初に使うときの答えを控える方法は、二度目もその答えを使います。',
  '数が要るときまで待つ方法では、数を使わなければ道具は動きません。',
 ],delayed),
 exits:single([
  'どちらの方法でも「10」と書いてある',
  '直接書く方法では「11」、最後に書き戻す方法では「10」と書いてある',
  'どちらの方法でも「11」と書いてある',
 ],1,[
  '直接書く方法では、中断する前に机の黒板の「10」を「11」に書き換えています。',
  '直接書く方法では、机の黒板に「11」を書きました。最後に書き戻す方法では、「11」を別の黒板に書いたところで中断したので、机の黒板は「10」のままです。',
  '最後に書き戻す方法では、「11」は別の黒板に書いてあります。途中で作業を止めたので、机の黒板は「10」のままです。',
 ],exits),
 interfaces:single([
  '別の巻物の手順を借りるには、その巻物で使う札を全部公開する',
  '別の仕事でも使う札は、すべて工房の共有棚へ移す',
  '仕事を頼むときは渡す数と返してほしい答えを伝える。別の巻物からは必要な手順だけを借り、共用の札は誰がどこに書くか確かめる',
 ],2,[
  '公開された操作だけを読み込んで使うこともできます。',
  '最初に数を渡す、同じ巻物にある札を読む、貸し出された手順を借りるなど、仕事に合う方法を選べます。',
  'ほかの作業へ数や手順を渡しながら、どこに置いた札を読み書きするか選べました。',
 ],interfaces),
};
