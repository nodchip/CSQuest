import {recoveryCases,recoveryExecute,recoveryInitial,recoveryNext} from './parser-recovery.js';

export const lists={
 missingNumber:['火','=','1',';','水','=',';','風','=','3',';'],
 missingEnd:['火','=','1',';','水','=','2','風','=','3',';','土','=','4',';'],
 unfinished:['火','=','1',';','水','=','2'],
};
const name=token=>typeof token==='string'&&/^[火水風土]$/.test(token);
const number=token=>typeof token==='string'&&/^[0-9]+$/.test(token);
export function parse(tokens,policy){
 const accepted=[],discarded=[],diagnostics=[];
 let cursor=0;
 while(cursor<tokens.length){
  let key,value;
  if(name(tokens[cursor]))key=tokens[cursor++];
  if(key&&tokens[cursor]==='='){
   cursor++;
   if(number(tokens[cursor]))value=tokens[cursor++];
  }
  if(value&&tokens[cursor]===';'){
   accepted.push(key+'='+value);
   cursor++;
   continue;
  }
  const next=tokens[cursor],message=value?'; が必要':'名前・等号・数が必要';
  diagnostics.push((next??'末尾')+' の手前で '+message);
  if(policy==='stop')break;
  if(policy==='insert'&&value&&name(next)&&tokens[cursor+1]==='='){
   accepted.push(key+'='+value+'（区切りを仮追加）');
   continue;
  }
  while(cursor<tokens.length&&tokens[cursor]!==';')discarded.push(tokens[cursor++]);
  if(tokens[cursor]===';')cursor++;
 }
 return {accepted,discarded,diagnostics};
}
function previousRecovery(id){
 const trial=recoveryInitial(id);
 while(!trial.done)recoveryExecute(trial,recoveryNext(trial));
 return trial.accepted.map(({name,value})=>name+'='+value.normalize('NFKC'));
}
const labels={missingNumber:'水の数がない',missingEnd:'水と風の間の区切りがない',unfinished:'末尾の区切りも次の行もない'};
function format(list){return list.join(' ／ ')||'なし';}
const panic={
 caption:'区切りまで札を捨てると残る指示',
 columns:['巻物','以前の読み取り機で確定した文','今回捨てた札','診断'],
 rows:Object.keys(recoveryCases).map(id=>{
  const result=parse(lists[id],'panic');
  return [labels[id],format(previousRecovery(id)),format(result.discarded),format(result.diagnostics)];
 }),
};
const policies={
 caption:'停止、区切りまで廃棄、区切りの仮追加の比較',
 columns:['巻物','すぐ停止','次の ; まで廃棄','次の指示があるときのみ仮追加'],
 rows:Object.entries(lists).map(([id,tokens])=>[
  labels[id],...['stop','panic','insert'].map(policy=>format(parse(tokens,policy).accepted)),
 ]),
};
const diagnostics={
 caption:'仮の区切りと残った誤りを区別する',
 columns:['巻物','仮追加を許す読み取り機で残った札','通知'],
 rows:Object.entries(lists).map(([id,tokens])=>{
  const result=parse(tokens,'insert');
  return [labels[id],format(result.accepted),format(result.diagnostics)];
 }),
};
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopBrokenScrollsTrials={
 panic:single([
  '水の数や区切りが欠けたら、次の ; までいらない札を捨てます。その ; が風の文の末尾なら風の文も失います。',
  '次の ; で再開すれば、風の文も必ず残ります。',
  '値が読めないときは、最後まで読んでも火の文を受け取れません。',
 ],0,[
  '水の数が欠ける場合はすぐ ; が見つかります。水の ; がない場合は風の末尾の ; まで捨てます。',
  '見つけた最初の ; が一つ後の文の末尾であれば、その文も捨てられます。',
  'エラーより前に確定した火の文は残ります。',
 ],panic),
 repair:single([
  '水の数がなくても0を適当に入れれば、元の指示のままです。',
  '次が名前と等号で、新しい文と判断できるときだけ、欠けた区切りを仮に追加します。直した箇所を知らせます。',
  '末尾に ; がなくても、何を省いたのか判断せずいつでも受け取ります。',
 ],1,[
  '欠けた数は元の意図を復元できません。0を補うと違う指示を出すことがあります。',
  '水の指示が数までそろっていれば、次の文を捨てずに残せます。規則で想定した形のときだけ適用します。',
  'この方法は、次の文の始まりが手がかりです。末尾にその手がかりはありません。',
 ],policies),
 verify:single([
  '文を受理した結果だけを送れば、元の巻物に誤りがあったかは伝えなくてよいです。',
  '水の数を作り、水の ; を補い、両方とも正常な指示として届けます。',
  '診断と復旧した結果を一緒に伝えます。数が抜けた水の文は確定せず、区切りを足した文には仮追加の印を残します。',
 ],2,[
  '黙って復旧すると、受け取った人は巻物の誤りを見落とします。',
  '数が欠けている場合は、意図した数を読み取り機で決められません。',
  'エラーの位置と期待した札を知らせると、書き手が元の巻物を確かめられます。',
 ],diagnostics),
};
