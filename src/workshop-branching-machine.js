export const instructions={
 0:{block:'条件',instruction:'n <= 0 なら 6 へ、ほかは 1 へ',act:s=>s.n<=0?6:1},
 1:{block:'選択',instruction:'n が偶数なら 2 へ、ほかは 4 へ',act:s=>s.n%2===0?2:4},
 2:{block:'偶数',instruction:'合計に2を足し、3へ',act:s=>{s.sum+=2;return 3;}},
 3:{block:'合流',instruction:'n を1減らし、0へジャンプ',act:s=>{s.n--;return 0;}},
 4:{block:'奇数',instruction:'合計に1を足し、5へ',act:s=>{s.sum++;return 5;}},
 5:{block:'奇数の後',instruction:'3へジャンプ',act:()=>3},
 6:{block:'終了',instruction:'合計を返す',act:()=>null},
};
export function run(n){
 const state={n,sum:0},rows=[];
 for(let pc=0;pc!==null;){
  const here=instructions[pc];
  rows.push([String(pc),here.block,String(state.n),String(state.sum)]);
  pc=here.act(state);
 }
 return {rows,result:state.sum};
}
const graph={
 caption:'条件で進む先と、同じ場所へ戻る矢印',
 columns:['場所','進む場合','進む先'],
 rows:[
  ['条件','n > 0','偶数か奇数かを調べる'],
  ['条件','n <= 0','終了する'],
  ['選択','偶数','合計に2を足す'],
  ['選択','奇数','合計に1を足す'],
  ['足した後','いつも','n を1減らし、条件へ戻る'],
 ],
};
const lower={
 caption:'図の矢印を、番地付きの命令に置き換える',
 columns:['命令の番地','元の場所','次の場所を選ぶ命令'],
 rows:Object.entries(instructions).map(([pc,{block,instruction}])=>[pc,block,instruction]),
};
const steps={
 caption:'入力3で、番地、n、合計の動きを順に追う',
 columns:['番地','命令の場所','命令の前の n','命令の前の合計'],
 rows:run(3).rows,
};
const outputs={
 caption:'反復なし、一回、複数回の入力を確かめる',
 columns:['入力','実行する加算の回数','返る合計'],
 rows:[-1,0,1,3,4].map(n=>{
  const {rows,result}=run(n);
  return [String(n),String(rows.filter(r=>r[0]==='2'||r[0]==='4').length),String(result)];
 }),
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopBranchingMachineTrials={
 graph:step([
  '偶数の後も奇数の後も、n を減らさずにずっと足します。',
  'n > 0 の場合に偶奇を選んでどちらかを足し、合流して n を減らすと条件に戻ります。',
  '一回分を足したら、n の残りに関わらず必ず終了します。',
 ],1,[
  '反復を終えるために、両方の枝で n を減らす場所を通ります。',
  '条件分岐、処理後の合流、反復の戻り道を結べました。',
  'n が0以下になるまで、次の反復へ進みます。',
 ],graph),
 lower:step([
  '0はループの条件で、1は偶奇の条件分岐です。足した後は3で数を減らして0へ戻り、終了は6です。',
  '0はいつも6へ進みます。ループが必要な入力も終了します。',
  '5は条件を確認せず0へ飛び、n を減らす3は通りません。',
 ],0,[
  '条件付きの分岐と無条件のジャンプを番地に置けました。',
  '最初の条件で n が正のときは偶数か奇数かを調べます。',
  '奇数の処理も、3で数を減らしてから戻ります。',
 ],lower),
 trace:step([
  '入力3の初回は偶数として2を足し、残りを見ずに終了します。',
  '偶数か奇数かの判断は、いつも最初に受け取った3で行います。',
  'nを3、2、1と変え、1、2、1を足します。0になったら合計4を返します。',
 ],2,[
  'n が3なら初めに奇数側へ進みます。',
  'n を減らして戻り、そのときの値で偶数か奇数かを見ます。',
  '選択でどの書込みが実行され、次の条件を変えるか確認できました。',
 ],steps),
 outputs:step([
  '入力0でも必ず一回だけ足してから返します。',
  '負や0は一度も足しません。入力1、3、4では決まった回数の読書きをして1、4、6を返します。',
  '入力4では二回だけ足すので4を返します。',
 ],1,[
  '今回は、最初に続ける条件を確かめる反復です。',
  '反復に入る前後の値を追い、五種類の結果を確かめました。',
  'n が正の間、一つずつ減らすので4回反復します。',
 ],outputs),
};
