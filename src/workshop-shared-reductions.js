const plus=(left,right)=>({kind:'add',left,right});
const number=value=>({kind:'number',value});
const variable={kind:'bound'};
const argument=plus(number(2),number(3));
const twice=plus(variable,variable);
const constant=number(7);

const namedArgument=plus({kind:'name',text:'seed'},number(3));
function evaluate(body,mode,expression=argument,environment={}){
 let calculations=0;
 const steps=[];
 let cell={state:'遅延',expression,environment};
 function valueOf(node,scope){
  if(node.kind==='name')return scope[node.text];
  if(node.kind==='number')return node.value;
  return valueOf(node.left,scope)+valueOf(node.right,scope);
 }
 function computeArgument(){
  calculations++;
  const value=valueOf(cell.expression,cell.environment);
  steps.push((cell.expression===argument?'2 + 3':'seed + 3')+' を計算して '+value);
  return value;
 }
 function force(){
  if(cell.state==='済み'){
   steps.push('節の値 '+cell.value+' を読む');
   return cell.value;
  }
  const result=computeArgument();
  if(mode==='need'||mode==='eager'){
   cell={state:'済み',value:result};
   steps.push('同じ節に '+result+' を残す');
  }
  return result;
 }
 function run(node){
  if(node.kind==='number')return node.value;
  if(node.kind==='bound')return force();
  return run(node.left)+run(node.right);
 }
 if(mode==='eager')force();
 const result=run(body);
 return {result,calculations,steps,cell:cell.state};
}
const evaluations={
 caption:'渡した式を二度使うときの答え',
 columns:['式','評価のしかた','値','渡した式を実際に計算した回数'],
 rows:[['(λx. x + x) (2 + 3)',twice],['(λx. 7) (2 + 3)',constant]].flatMap(([expression,body])=>
  [['渡す前に計算する','eager'],['使うたびに計算する','name'],['初めて使うときの答えを控える','need']].map(([label,mode])=>{
   const r=evaluate(body,mode);
   return [expression,label,String(r.result),String(r.calculations)];
  })),
};
const steps=evaluate(twice,'need').steps;
const sharing={
 caption:'二つの x が同じ節を参照するグラフ',
 columns:['段階','グラフの見方','操作の記録'],
 rows:[
  ['始めるとき','左のx → T、右のx → T','Tは未評価の 2 + 3'],
  ['最初にxを読む','左のx → T ← 右のx',steps[0]+'。'+steps[1]],
  ['次にxを読む','左のx → T ← 右のx',steps[2]],
  ['最後','5 + 5','式の値は '+evaluate(twice,'need').result],
 ],
};
const implementation={
 caption:'遅らせている計算の中身と、評価した後の状態',
 columns:['状態','保存する情報','いつ使うか'],
 rows:[
  ['遅延','実行する式と、その式の自由な名前を読む環境','最初に値が必要になるまで式を動かさない'],
  ['評価済み','求めた値','同じ節への別の参照から結果を再利用'],
  ['未使用','式と環境のまま','値が必要にならなければ評価せず、届かなくなれば回収できる'],
  ['seed + 3 を遅らせる','同じ式に、seed が2の環境と4の環境をそれぞれ保存',
   '式の値を二度足した結果は '+evaluate(twice,'need',namedArgument,{seed:2}).result+' と '+evaluate(twice,'need',namedArgument,{seed:4}).result],
 ],
};
function separate(){
 const left=evaluate(variable,'need'),right=evaluate(variable,'need');
 return [String(left.result+right.result),String(left.calculations+right.calculations)];
}
const identity={
 caption:'見た目が同じ式と、同じ節を共有する式',
 columns:['式の持ち方','足した後の値','渡した式を計算する回数'],
 rows:[
  ['一つの節を二つのxで共有',String(evaluate(twice,'need').result),String(evaluate(twice,'need').calculations)],
  ['別の節を二つ作る',...separate()],
 ],
};
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopSharedReductionsTrials={
 strategy:single([
  'どの方法でも 2 + 3 は同じ回数だけ計算します。',
  '初めて使うときの答えを控えれば、x が二度出ても計算は一度。７を返すだけなら x を使わず、計算もしない',
  '使うたびに計算する方法も、初めての答えを控える方法も、頼んだ時点で必ず計算する',
 ],1,[
  'xを読む回数と、渡す値を実際に計算する回数を分けます。',
  '必要になったときの結果を共有でき、必要のない渡す値は実行せずに済みました。',
  '使う時まで待つ二つの方法は、実際に x を読む時に初めて計算します。',
 ],evaluations),
 graph:{
  choices:[
   '最初の参照で式を計算し、節を求めた値に置き換える',
   'xごとに式を別々の節へ複製する',
   'xが二つあっても、同じ遅延の節へつなぐ',
   '次の参照で置き換えた節の値を読み、もう一度計算せず足し算へ進む',
   '渡す値が使われるかを見る前に、全ての渡す値を計算する',
  ],
  answer:[2,0,3],
  run(selected){
   const ok=selected.length===3&&selected[0]===2&&selected[1]===0&&selected[2]===3;
   return {ok,lines:[ok?'一つの節を書き換えて、二回目は同じ値をそのまま使いました。':'節を共有し、最初に必要になったときだけ評価してから、次の参照で値を読みます。'],plot:sharing};
  },
 },
 cell:single([
  '評価する前は式とその環境、評価したあとは値を保存します。',
  '式に名前が出てきても、どの環境で読むかを残す必要はありません。',
  '一度評価したら値を捨て、次に読むたび式を作り直します。',
 ],0,[
  '評価を遅らせても定義の環境を保ち、値が出たら次回使う形にします。',
  '同じ名前でも環境で値は異なります。式をあとで動かすときも、必要な環境を用意します。',
  '初めて使うときに答えを控え、次も同じ札からその答えを使います。',
 ],implementation),
 identity:single([
  '式の印が同じなら、別々に作った節でも実行中に必ず共有されます。',
  '一つの節を共有した場合は最初の結果も、二つの参照も捨てます。',
  '別の節に同じ式を書いた場合は、両方が必要ならそれぞれ計算します。一つの節の共有とは区別します。',
 ],2,[
  '同じ綴りを書くだけでは、実行時に同じ節であるとは限りません。',
  '最初に求めた値を一つ残し、二つの参照がその値を読みます。',
  '実行中に同じ場所に値を残せるかどうかで、計算した回数が変わります。',
 ],identity),
};

export function tryNoteReadings(use,method,{seed,twoNotes=false}={}){
 if(twoNotes){
  const [total,calculations]=separate();
  return [['二つの机の合計',total],['札の式を計算した回数',calculations+'回'],['先に求めた答えを右で使えたか','使えない']];
 }
 const body=use==='twice'?twice:constant;
 const reading=seed===undefined?evaluate(body,method):evaluate(body,method,namedArgument,{seed});
 return [['仕事の答え',String(reading.result)],['札の式を計算した回数',reading.calculations+'回'],
  ['札の答え',reading.cell==='済み'?'次に開く人へ残る':'札には書き残さない']];
}
