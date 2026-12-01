import {createPredictionTable,predictTrace} from './workshop-ll-table.js';

const grammar={S:[['(','S',')'],['a'],[]]};
const prediction=createPredictionTable(grammar,'S');

const S1=['S',3,'S → ( S )'];
const S2=['S',1,'S → a'];
const S3=['S',0,'S → ε'];
// SLR table for S' → S and the three productions above.
const actions=[
 {'(':2,a:3,')':S3,$:S3},
 {$:'accept'},
 {'(':2,a:3,')':S3,$:S3},
 {')':S2,$:S2},
 {')':5},
 {')':S1,$:S1},
];
const afterReduce=[{S:1},{},{S:4},{},{},{}];

function shiftReduceTrace(input){
 const tokens=[...input,'$'],states=[0],symbols=[],rows=[];
 let cursor=0;
 for(;;){
  const look=tokens[cursor],action=actions[states.at(-1)][look];
  const view=[states.join(' '),symbols.join(' ')||'なし',look];
  if(action===undefined){
   rows.push([...view,'移動も還元もできない']);
   return {ok:false,rows};
  }
  if(action==='accept'){
   rows.push([...view,'受理']);
   return {ok:true,rows};
  }
  if(typeof action==='number'){
   rows.push([...view,look+' を積み、状態 '+action+' に移る']);
   states.push(action);
   symbols.push(look);
   cursor++;
  }else{
   const [name,length,rule]=action;
   states.length-=length;
   symbols.length-=length;
   const next=afterReduce[states.at(-1)][name];
   rows.push([...view,rule+' で還元し、状態 '+next+' に移る']);
   states.push(next);
   symbols.push(name);
  }
 }
}
const lookahead={
 caption:'LLの先読み表。行はS、列は次の札',
 columns:['先を読む札','S の展開'],
 rows:['(','a',')','$','+'].map(token=>[
  token,(prediction.S.get(token)??[]).map(rule=>'S → '+(rule.join(' ')||'ε')).join(' ／ ')||'規則なし',
 ]),
};
const topDown={
 caption:'LLで内側が空の () を読む',
 columns:['山の先頭からの順','次の札','操作'],
 rows:predictTrace(prediction,'S','()').rows,
};
const bottomUp={
 caption:'SLRで (a) を読む',
 columns:['状態（右端が現在）','積んだ記号','次の札','操作'],
 rows:shiftReduceTrace('(a)').rows,
};
const outcomes={
 caption:'同じ規則で二通りの読み取りを比べる',
 columns:['巻物','LL（展開）','SLR（移動と還元）'],
 rows:['','a','()','(a)','((a))','(a',')','a()'].map(input=>[
  input||'空の巻物',predictTrace(prediction,'S',input).ok?'受理':'拒否',
  shiftReduceTrace(input).ok?'受理':'拒否',
 ]),
};
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopParserDirectionsTrials={
 table:single([
  '山の先頭が S なら、先読みが ( でも a でも ) でも全部同じ規則を使います。',
  '次が ( なら括弧を展開し、a なら a を出します。) または末尾なら S を空にできます。',
  'εは必ず最初に使えるので、次がどんな札でも S を空にできます。',
 ],1,[
  '一つ先の札に合わせて、同じ S でも展開を選び分けます。',
  'FIRST は規則から最初に読める札を調べます。空にできる規則は、S の直後に来てよい ) と末尾を FOLLOW から選びます。',
  '空にしてよいのは、S の直後に来られる札が見えているときです。',
 ],lookahead),
 top:single([
  '内側の S が先頭、次の札が ) なら S を空にしてから、) を照合します。',
  '次の札が ) なら先頭の S を展開せずに ) を読み捨てます。',
  '内側の S でもう一組の括弧を作ります。',
 ],0,[
  'εで展開しても読み取り位置は動きません。山の先頭に ) が来た次の操作で ) を照合します。',
  '未展開の S が残っています。照合するには、まず S を空にする必要があります。',
  'もう一組を作る規則は、先読みが ( のときに使います。',
 ],topDown),
 bottom:single([
  '( を見た時点で、山に記号を積まず一番外の S を展開します。',
  'a を読む前に a を S に還元します。',
  '読むたび記号と状態を積みます。a が山に現れたあと S に還元し、閉じ括弧を読んだあと ( S ) を S に還元します。',
 ],2,[
  '最初に大きな枝を広げる方法もあります。ここでは読んだ部品をまとめ、いちばん大きな枝へ向かいます。',
  '還元してよいのは、規則の右辺が山にそろい、今の状態と先読みが許すときです。',
  'LRは左から札を読み、状態と先読みで移動・還元を選びます。右端導出を逆にたどって根を作ります。',
 ],bottomUp),
 compare:single([
  'LRは閉じ括弧がなくても、最後に根を作れば (a を受理します。',
  '今回の文法は両方で使えます。LLは根から展開し、LRは読んだ部品から根へ還元しますが、受理される巻物は同じです。',
  'GLRはLLの別名なので、LLの先読み表をそのまま使います。',
 ],1,[
  '閉じ括弧がなければ ( S ) がそろわず、還元できません。',
  '解析の向きや表の構成は異なります。GLRはLRの動作が複数あり得るとき、複数の解析経路を並行に扱えます。',
  'GLR の見本は読んだ部品から組み立て、途中で読み方が分かれたときに複数の枝をたどります。',
 ],outcomes),
};
