export const number=value=>({kind:'number',value});
export const flag=value=>({kind:'flag',value});
export const add=(left,right)=>({kind:'add',left,right});
export const choose=(test,yes,no)=>({kind:'choose',test,yes,no});
export function type(term){
 if(term.kind==='number')return '数';
 if(term.kind==='flag')return '真偽';
 if(term.kind==='add')return type(term.left)==='数'&&type(term.right)==='数'?'数':null;
 const yes=type(term.yes);
 return type(term.test)==='真偽'&&yes===type(term.no)?yes:null;
}
export function next(term){
 if(term.kind==='number'||term.kind==='flag')return null;
 if(term.kind==='choose'){
  if(term.test.kind==='flag')return term.test.value?term.yes:term.no;
  const progress=next(term.test);
  return progress?choose(progress,term.yes,term.no):null;
 }
 const {left,right}=term;
 if(left.kind!=='number'){
  const progress=next(left);
  return progress?add(progress,right):null;
 }
 if(right.kind!=='number'){
  const progress=next(right);
  return progress?add(left,progress):null;
 }
 return number(left.value+right.value);
}
function show(term){
 if(term.kind==='number')return String(term.value);
 if(term.kind==='flag')return term.value?'真':'偽';
 if(term.kind==='add')return `(${show(term.left)} + ${show(term.right)})`;
 return `もし ${show(term.test)} なら ${show(term.yes)}、それ以外なら ${show(term.no)}`;
}
export const working=choose(flag(true),add(number(2),number(3)),number(0));
export const stuck=add(flag(true),number(1));
const traces=[];
for(let term=working;term;term=next(term))traces.push([show(term),type(term)]);
const typing={
 caption:'型の規則を、小さな式から組み立てる',
 columns:['式','必要な部分の型','式全体の型'],
 rows:[
  ['2 + 3','左右が数',type(add(number(2),number(3)))],
  [show(working),'条件が真偽、両方の結果が数',type(working)],
  [show(stuck),'真偽を足し算に使う',type(stuck)??'型の規則に合わない'],
 ],
};
const trace={caption:'式を一段ずつ進めたとき、その型を保つか',columns:['今の式','型'],rows:traces};
const progress={
 caption:'正しく型が付いた式について、進む場合を調べる',
 columns:['式の形','根拠'],
 rows:[
  ['数や真偽の値','すでに値'],
  ['足し算','途中の部分が進むか、左右が数なら足し算が進む'],
  ['条件分岐','条件が進むか、真偽の値なら片方を選ぶ'],
 ],
};
const preservation={
 caption:'一段進んでも、式全体の型を保つ理由',
 columns:['進む場合','型を保つ理由'],
 rows:[
  ['部分式が一段進む','部分式の型が保たれ、外側の規則を再び適用できる'],
  ['二つの数を足す','結果が数'],
  ['条件が真か偽で片側へ進む','型の規則で両方の分岐が同じ型'],
  ['型の合わない足し算',next(stuck)===null?'値でも次の式でもない状態になり得る':'一段進む'],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopTypesAlongAStepTrials={
 typing:step([
  '真偽と数は、値である限りどちらも足し算に使えます。',
  '分岐の条件は数を使うので、真偽を使う例は許されません。',
  '足し算は二つの数を求め、条件分岐では真偽の条件と同じ型の二つの結果を求めます。',
 ],2,[
  '足し算に使える値の型を、型の規則で確かめます。',
  'この言語の条件は真偽で表します。',
  '部分の型を確認し、式全体の型を決められました。',
 ],typing),
 trace:step([
  '条件を調べて2 + 3へ進み、次に値5を得ます。型は数のままです。',
  '条件の真偽の型が、そのまま結果の型になります。',
  '値を一度変えたら、型も必ず変わります。',
 ],0,[
  '条件分岐の結果と、次の計算の結果で同じ型を確かめられました。',
  '条件に使う型と、選んで得られる式の型を区別します。',
  '値が変わっても、同じ型の別の値になる場合があります。',
 ],trace),
 progress:step([
  '型が合えば、どの式もまだ実行する操作が残っています。',
  '値であればそこで終わり、足し算や条件分岐は部分式か全体を一段進められます。',
  '正しく型を付けても、足し算が足せない型の値に出会う場合があります。',
 ],1,[
  '数や真偽は、これ以上進めなくても値として完了しています。',
  '型が合う場合を形ごとに分けて、次へ進める理由を選べました。',
  '型の規則が、足し算の左右に数を要求しています。',
 ],progress),
 preservation:step([
  '例の式が数のままなので、未提示の型の言語でも保存が成り立ちます。',
  '部分式の型が変わっても、外側に付けた型をそのまま使えます。',
  '一段進む規則ごとに、部分式の型や、選ぶ分岐の型を使って全体の型を保ちます。',
 ],2,[
  '証明には、扱う言語の実行規則のすべての場合の根拠が必要です。',
  '部分式の型を保つため、外側の型の規則を再び使えます。',
  '式の形と一段の実行規則に分け、進行と保存の根拠をつなげられました。',
 ],preservation),
};
