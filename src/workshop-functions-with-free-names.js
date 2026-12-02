export const v=name=>({kind:'name',name});
const app=(fn,arg)=>({kind:'app',fn,arg});
export const lam=(parameter,body)=>({kind:'lambda',parameter,body});
export function names(term,includeBound=false){
 if(term.kind==='name')return new Set([term.name]);
 if(term.kind==='app')return new Set([...names(term.fn,includeBound),...names(term.arg,includeBound)]);
 const found=names(term.body,includeBound);
 if(includeBound)found.add(term.parameter);else found.delete(term.parameter);
 return found;
}
export function substitute(term,name,replacement){
 if(term.kind==='name')return term.name===name?replacement:term;
 if(term.kind==='app')return app(substitute(term.fn,name,replacement),substitute(term.arg,name,replacement));
 if(term.parameter===name)return term;
 let {parameter,body}=term;
 if(names(replacement).has(parameter)){
  const used=new Set([...names(term,true),...names(replacement,true),name]);
  let fresh='z';
  while(used.has(fresh))fresh+='z';
  body=substitute(body,parameter,v(fresh));
  parameter=fresh;
 }
 return lam(parameter,substitute(body,name,replacement));
}
export function reduce(term){
 if(term.kind==='name')return null;
 if(term.kind==='lambda'){
  const body=reduce(term.body);
  return body?lam(term.parameter,body):null;
 }
 if(term.fn.kind==='lambda')return substitute(term.fn.body,term.fn.parameter,term.arg);
 const fn=reduce(term.fn);
 if(fn)return app(fn,term.arg);
 const arg=reduce(term.arg);
 return arg?app(term.fn,arg):null;
}
function format(term,wrap=false){
 if(term.kind==='name')return term.name;
 const text=term.kind==='lambda'?`λ${term.parameter}.${format(term.body)}`:`${format(term.fn,term.fn.kind==='lambda')} ${format(term.arg,true)}`;
 return wrap?`(${text})`:text;
}
function reductionRows(term){
 const rows=[];
 for(let step=0;step<8;step++){
  rows.push([String(step),format(term)]);
  const after=reduce(term);
  if(!after)return rows;
  term=after;
 }
 throw new Error('用意した式の簡約が終わりません。');
}
export const capture=app(lam('x',lam('y',v('x'))),v('y'));
const applyTwice=lam('f',lam('x',app(v('f'),app(v('f'),v('x')))));
export const twice=app(app(applyTwice,lam('z',v('z'))),v('a'));
const bindings={
 caption:'渡すものの中にある自由な名前が、別の目印に結び付かないようにする',
 columns:['段階','式'],
 rows:[
  ['最初',format(capture)],
  ['内側で使う札の名前を替える','(λx.λz.x) y'],
  ['xに自由なyを渡す',format(reduce(capture))],
 ],
};
const construction={
 caption:'与えた関数fを、受け取った値xに二度使う',
 columns:['構成','式'],
 rows:[
  ['fをxに適用',format(app(v('f'),v('x')))],
  ['その結果へ再度fを適用',format(app(v('f'),app(v('f'),v('x'))))],
  ['fとxを受け取る関数にする',format(applyTwice)],
 ],
};
const evaluation={
 caption:'恒等関数を渡し、二度使う式を次々に簡約する',
 columns:['簡約回数','残った式'],
 rows:reductionRows(twice),
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopFunctionsWithFreeNamesTrials={
 bindings:step([
  'そのまま置き換え、yを内側のλyに結び付けます。',
  '内側で決めた名 y を新しい z に替えてから、外から来た y を x に入れる',
  '内側の変数と、渡す側の自由なyをどちらもzに変えます。',
 ],1,[
  '外から来た名前が、内側で決めた同じ名前に取り違えられないようにします。',
  '内側で決めた名前だけ替え、渡した y を外から来た名前のまま保てました。',
  '名前を変えるのは、その λ が受け持つ印です。',
 ],bindings),
 construction:step([
  'fを受け取り、xを受け取り、fをf(x)に適用する形を選びます。',
  'fを受け取ったら、xを使わずにfを返します。',
  'xをfに二つ渡し、一回だけfを呼びます。',
 ],0,[
  '同じ関数を二度使う式を組にできました。',
  '受け取ったxへ、fを二回続けて適用します。',
  '一度目の結果に、同じ関数をもう一度使います。',
 ],construction),
 evaluation:step([
  '恒等関数を二度使うので、結果は二つのaを並べた式です。',
  '最初の置換だけで、簡約する箇所はなくなります。',
  '恒等関数を適用するたびにその渡す値が残り、最後にaだけが残ります。',
 ],2,[
  '二度使うことは値を増やすことではありません。恒等関数は受け取ったものを返します。',
  '関数が適用される形が残る間は、さらに簡約できます。',
  '簡約できる箇所を順に選び、残ったaが正規形だと確認できました。',
 ],evaluation),
};
