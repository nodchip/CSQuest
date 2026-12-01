function declarations(){
 const limit=4;
 let total=1;
 const outside=total;
 let inner;
 {
  let total=2;
  total=total+1;
  inner=total;
 }
 const before=total;
 total=total+2;
 return [String(limit),String(outside),String(inner),String(before),String(total)];
}
const names={
 caption:'壁と作業室の黒板に残る数を比べる',
 columns:['試したこと','決まった上限（limit）','壁の板（開始時）','作業室の板（作業後）','壁の板（戻った直後）','壁の板（作業後）'],
 rows:[['壁の板は1、作業室の板は2から始める',...declarations()]],
};
const requirement=lamp=>lamp.ready?lamp.count*2:0;
function report(lamp,ledger){ledger.push(lamp.name+' を確認');}

const buds=[{name:'東',count:2,ready:true},{name:'西',count:3,ready:false}];
const commands={
 caption:'条件式の値と命令が変える帳面',
 columns:['灯り','条件','function が返す数','procedure の命令で帳面に増えた行'],
 rows:buds.map(lamp=>{
  const ledger=[];
  report(lamp,ledger);
  return [lamp.name,lamp.ready?'点灯できる':'点灯できない',String(requirement(lamp)),ledger[0]];
 }),
};
function definite(n){
 const labels=[];
 for(let i=1;i<=n;i++)labels.push(i);
 return labels;
}
function indefinite(levels){
 let i=0;
 const work=[];
 while(i<levels.length&&levels[i]!=='準備完了')work.push(levels[i++]);
 return work;
}
const repetitions={
 caption:'回数を知っている反復と、途中の条件で止まる反復',
 columns:['方法','入力','実行した回数','止まるとき'],
 rows:[
  ['回数を決める','札を5枚知っている',String(definite(5).length),'ちょうど5回'],
  ['途中の条件','未完成、準備完了、未完成',String(indefinite(['未完成','準備完了','未完成']).length),'準備完了を見たとき'],
  ['途中の条件','準備完了、未完成',String(indefinite(['準備完了','未完成']).length),'最初から条件が偽'],
  ['途中の条件','未完成、未完成',String(indefinite(['未完成','未完成']).length),'材料の列が終わったとき'],
 ],
};
function iteration(){
 const cursor=[2,0,3].values(),rows=[];
 for(let i=1;i<=4;i++){
  const result=cursor.next();
  rows.push([String(i),result.done?'true':'false',result.done?'値なし':String(result.value),result.done?'ここで止まる':'この値を使う']);
 }
 return rows;
}
const iterator={
 caption:'値が0の札と、次の値がないことを区別する',
 columns:['next を呼んだ回数','done','値','扱い'],
 rows:iteration(),
};
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopLanternProceduresTrials={
 names:single([
  '作業室の板は3。工房に戻った直後、壁の板は1のまま。壁の板に2を足すと3になる。',
  '板の名前がどちらも total なので、作業室の板に書くと壁の板も3になる。',
  '壁と作業室の板が別々なので、上限の limit も自由に書き換えられる。',
 ],0,[
  'どちらも total ですが、奥の作業室ではそこで用意した板を使います。壁の板が変わるのは、工房に戻ってからです。',
  '工房の壁と奥の作業室には別々の板があります。作業室で1を足したとき、壁の板は変わりません。',
  '上限を示す札の limit は、読むだけの決まりです。黒板の数とは違い、書き換えられません。',
 ],names),
 commands:single([
  '帳面に書く命令も 0 または灯りの数を返す式として使います。',
  '点灯できるかで選ぶ式は数を返します。帳面に一行増やす手続きは、その動作をさせる命令として呼びます。',
  '関数も手続きも、必ず同じ共有帳面に書き込みます。',
 ],1,[
  'この手続きは帳面を更新するために呼び、計算に使える数を返しません。',
  '点灯するかで式の値を選び、その値を返す関数と、帳面に書く手続きを区別しました。',
  '例の関数は値を返すだけです。関数で副作用が可能かは言語と設計によります。',
 ],commands),
 repeat:single([
  '札を5枚処理する場合も、準備できるまで続ける場合も、毎回必ず5回行います。',
  '条件で止まる場合も、一度は帳面に書きます。最初から準備できているかは見なくてよいです。',
  '数が分かっていれば5回を決めます。準備を確かめる場合は条件を毎回評価し、完了したら次の作業をしません。',
 ],2,[
  '準備を確かめる文は途中の状態で回数が異なります。',
  'while の条件を最初に確かめるので、0回の場合もあります。',
  '繰り返しを始める前に回数が決まる場合と、途中まで分からない場合を区別しました。',
 ],repetitions),
 iterator:{
  choices:[
   'done が false なら、その値が0でも使って、また次を頼む',
   '値が0なら、まだ次があっても止める',
   '列を順に読むための反復子に次の値を頼む',
   'done が true なら、値を使わず終える',
   '最初に全ての値を1に変更してから読む',
  ],
  answer:[2,0,3],
  run(selected){
   const ok=selected.length===3&&selected[0]===2&&selected[1]===0&&selected[2]===3;
   return {ok,lines:[ok?'値が0の札も読み、反復子が終わりを知らせた所で止められました。':'次の値を一つずつ頼み、値の中身と終わりの印を分けます。'],plot:iterator};
  },
 },
};
