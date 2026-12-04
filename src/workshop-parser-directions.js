import {createPredictionTable,predictTrace} from './workshop-ll-table.js';

const grammar={S:[['(','S',')'],['a'],[]]};
export const prediction=createPredictionTable(grammar,'S');

const S1=['S',3,'S → ( S )'];
const S2=['S',1,'S → a'];
const S3=['S',0,'S は何も置かない'];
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

export function shiftReduceTrace(input){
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
 caption:'次の札から S に何を置くか決める表',
 columns:['先を読む札','S の展開'],
 rows:['(','a',')','$','+'].map(token=>[
  token,(prediction.S.get(token)??[]).map(rule=>rule.length?'S → '+rule.join(' '):'S は何も置かない').join(' ／ ')||'規則なし',
 ]),
};
const topDown={
 caption:'大きな枠から広げて、内側が空の () を読む',
 columns:['山の先頭からの順','次の札','操作'],
 rows:predictTrace(prediction,'S','()').rows,
};
const bottomUp={
 caption:'読んだ札を組み合わせて (a) を読む',
 columns:['状態（右端が現在）','積んだ記号','次の札','操作'],
 rows:shiftReduceTrace('(a)').rows,
};
const outcomes={
 caption:'同じ規則で二通りの読み取りを比べる',
 columns:['巻物','大きな枠から広げる','読んだ札から組む'],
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
  '次にどんな札が見えても、必ず S に何も置かず終えられる',
 ],1,[
  '一つ先の札に合わせて、同じ S でも展開を選び分けます。',
  '次の札が ( か a なら、S からその印を置く決まりを選びます。) か巻物の終わりなら、S に印を何も置かず次に進めます。',
  '空にしてよいのは、S の直後に来られる札が見えているときです。',
 ],lookahead),
 top:single([
  '内側の S が先頭、次の札が ) なら S を空にしてから、) を照合します。',
  '次の札が ) なら先頭の S を展開せずに ) を読み捨てます。',
  '内側の S でもう一組の括弧を作ります。',
 ],0,[
  'S に何も置かずに片づけても、読み取り位置は動きません。次に、山の先頭に来た ) を巻物の ) と照らし合わせます。',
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
  '左から札を読み、今の状況と次の札を見て、積むか一組にまとめるかを決めます。右端の印から枝を広げる手順を逆にたどる形です。',
 ],bottomUp),
 compare:single([
  '読んだ札から組む方法なら、閉じ括弧がなくても最後に根を作って (a を通せる',
  '大きな枠から広げても、読んだ札を組み合わせて外側へ進んでも、この決まりで通る巻物は同じ',
  'いくつもの組み方を同時にたどる読み方は、大きな枠から広げる読み方の別名なので、同じ案内表をそのまま使える',
 ],1,[
  '閉じ括弧がなければ ( S ) がそろわず、還元できません。',
  '組む向きと使う表は違います。読んだ札から始める方法には、組み方が分かれたら複数の枝を同時にたどるものもあります。',
  'いくつもの組み方をたどる見本も、読んだ札を組み合わせるところから始めます。',
 ],outcomes),
};
