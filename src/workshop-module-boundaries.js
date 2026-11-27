import * as kit from './workshop-lantern-kit.js';

const api={
 caption:'別の巻物から使えるものと、部屋の内側にあるもの',
 columns:['機能またはデータ','他のモジュールで読み込めるか','用途'],
 rows:[
  ['makeLampStock',typeof kit.makeLampStock==='function'?'公開':'非公開','予備の置き場と操作を受け取る'],
  ['atWorktable',typeof kit.atWorktable==='function'?'公開':'非公開','台を開いてから指定の処理を行う'],
  ['initial',Object.hasOwn(kit,'initial')?'公開':'非公開','モジュールの内側で使う初めの数'],
 ],
};
const representations={
 caption:'品数の表し方を変えても、同じ取り出し口を使う',
 columns:['内側の表し方','東の初めの数','take の結果','count で読み直す'],
 rows:[['一覧','list'],['名前で引く表','map']].map(([label,kind])=>{
  const stock=kit.makeLampStock(kind);
  return [label,String(stock.count('東')),String(stock.take('東')),String(stock.count('東'))];
 }),
};
function performRepair(table,stock,task){
 try{
  return kit.atWorktable(table,()=>{
   if(task==='invalid')throw new TypeError('材質の札を読めない');
   const left=stock.take(task==='ok'?'東':'北');
   return '修理できた。残り '+left;
  });
 }catch(err){
  if(err instanceof kit.InsufficientSpare)return '作業を保留。'+err.message;
  throw err;
 }
}
function repair(task){
 const table={open:false,log:[]},stock=kit.makeLampStock('map');
 let outcome;
 try{outcome=performRepair(table,stock,task);}
 catch(err){outcome='上の担当へ伝える。'+err.message;}
 return [outcome,table.log.join(' → '),table.open?'開いている':'閉じている'];
}
const exceptions={
 caption:'開く・作業する・閉じる手順と、作業の結果',
 columns:['試す場面','渡す結果','作業台の記録','最後の作業台'],
 rows:[['予備がある','ok'],['予備がない','missing'],['材質の札が読めない','invalid']].map(
  ([label,task])=>[label,...repair(task)]),
};
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopModuleBoundariesTrials={
 api:single([
  '初めの数を入れた変数を大域に置き、どの巻物からも直接書けるようにします。',
  '予備の置き場を作る関数と、作業を進める関数を公開します。最初の数を記録する変数は内側に残します。',
  '他の巻物が公開関数を使うには、その関数と内部の全データを必ず写します。',
 ],1,[
  'その場合は、誰がどの数を変更したか追いにくくなります。',
  'モジュールは export で使わせる名前を指定し、別の巻物は import して公開した働きを使います。',
  '公開した名前を読み込めば関数を使えます。内部の変数まで公開する必要はありません。',
 ],api),
 representation:single([
  '品数を読む count と、一つ取り出す take が同じ働きをするなら、内部の一覧を名前で引く表に変えても使えます。',
  '別の巻物から、必ず一覧の一番左にある数を直接読みます。',
  '名前で引く表に変えると、他の巻物が品数を取り出す命令の順も必ず変わります。',
 ],0,[
  '内部の形を見せず、同じ操作だけを使えば、記録を変えても使う側の手順は保てます。',
  '一覧の順を前提にすると、別の記録方法に交換しにくくなります。',
  '表から読む処理を内側に隠し、同じ意味の操作を公開できます。',
 ],representations),
 control:single([
  '台を開く処理と閉じる処理の間に、必ず予備を取り出す一つの修理を埋めます。',
  'どの作業でも、呼ぶ側が閉じる命令を最初に行います。',
  '開く・最後に閉じる手順を一つにまとめ、間に行う修理の手順を別に渡せるようにします。',
 ],2,[
  '共通の処理と、毎回変えたい作業を分けると、同じ仕組みを別の修理にも使えます。',
  '修理が終わってから閉じます。作業が途中で止まっても、後片付けを行います。',
  '作業を関数として渡せば、呼ぶ側は違う仕事を選び、共通部分でいつも後片付けできます。',
 ],exceptions),
 recover:single([
  'どの誤りも予備不足として扱い、修理が終わったと記録します。',
  '予備不足は作業を保留にします。別の誤りは担当へ伝え、どの結果でも作業台を閉じます。',
  '予備がないときは途中で止まるので、作業台は開いたままにしておきます。',
 ],1,[
  '違う原因を同じ理由で処理すると、後で正しく直せなくなります。',
  '例外で作業が止まった場合も、finally で閉じてから、分かる理由だけに応じた処理を行います。',
  '途中で止まっても、使い終えた作業台を閉じる必要があります。',
 ],exceptions),
};
