import {sheetResult} from './sheet-lantern.js';

const table=(caption,columns,rows)=>({caption,columns,rows});
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['試す案を一つ選びましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
const referenceCases=[['どちらも相対',false,false],['係数だけ固定',false,true],['束数だけ固定',true,false],['両方固定',true,true]];
const references=table('束数と係数の参照を一行下に写す',['参照','移した式','一行目','二行目'],
 referenceCases.map(([label,herb,factor])=>{
  const result=sheetResult(herb,factor,5,2);
  return [label,result.formula3,result.first,result.second];
 }));
const kinds=['薬草A','薬草B','薬草C'];
const prices=[2,4];
function receipts(quantities){
 const values=quantities.map(quantity=>prices.map(price=>quantity*price));
 const totals=prices.map((_,i)=>values.reduce((sum,row)=>sum+row[i],0));
 return [...values.map((row,index)=>[kinds[index],quantities[index],...row]),['合計','―',...totals]];
}
const first=receipts([3,5,7]);
const change=receipts([3,6,7]);
const grid=table('二つの係数で量を計算する',['材料','束数','係数2','係数4'],first);
const recalculated=table('薬草Bを5束から6束に変更',['材料','束数','係数2','係数4'],change);
const dependencies=table('表計算の式と札が指す場所',['式の目的','札が指す場所','調べること'],[
 ['小計を計算','その行の束数と、列の上に置いた係数','コピーする方向で固定する行と列'],
 ['小計を足す','その列の小計の範囲','合計セル自身を範囲に入れない'],
 ['20以上なら目印をつける','その行の小計','比較する境界と、値が変わった結果'],
]);
export const valleySpreadsheetSuppliesTrials={
 relative:single([
  '同じ係数のまま別の行の束数に掛けるには、束数の行が動く参照と、係数を固定した参照を使う',
  '式を下に写したら束数も係数も同じセルのままにする',
  '係数が違う場合でも、下に写す式は常に両方とも相対参照にする',
 ],0,[
  '元の例では B3 の束数5と、固定した E2 の係数2を使うので、二行目の量は10です。',
  '束数も固定すると、別の行の束数を読まないため、行を変えた結果になりません。',
  'どちらを固定し、どちらを移動の方向で変えるかは仕事によって決まります。',
 ],references),
 mixed:single([
  '縦と横に写すので、どの参照も動かないよう完全に固定する',
  '係数の行だけ固定し、束数の列だけ固定する。縦へ写せば束数の行、横へ写せば係数の列が変わる',
  '縦へも横へも、両方の値は同じ方向に移るようにする',
 ],1,[
  '必要な束数の行と係数の列は場所ごとに違います。',
  '混合参照は行だけ、または列だけを固定します。この表の規則で3束の行は6と12、7束の行は14と28になります。',
  '横は束数の列を動かさず、縦は係数がある行を動かしません。',
 ],grid),
 recompute:single([
  '元の記録の束数を直しても、コピーした式で掛けた量や合計は変わりません',
  '薬草Bの量を変えると、B以外のすべての束数と係数まで同じ値に変わる',
  '薬草Bを6束に直すと、係数ごとの小計が12と24に変わり、二列の合計は32と64に変わる',
 ],2,[
  '式が参照する値を変えると、再計算の条件がそろったときに結果が変わります。',
  '変更した値を参照する式と、その結果に依存する式をたどります。',
  '参照する入力が変わって、薬草Bの小計と列の合計が順に再計算されました。',
 ],recalculated),
 cycle:single([
  '合計を出す時に、その合計セルを足す範囲に含める。まだ合計が分からなくても関係ない',
  '合計は値のある小計だけを範囲にし、合計自身の参照を外す。目印を付ける場合はその行の小計が20以上かを調べる',
  '合計の式を先に消してから全ての値を書き写せば、今後束数を直したときも、自動で合計を更新できる',
 ],1,[
  '合計が自分自身の値を参照すると循環します。計算に含めたい行だけを指定します。',
  '足す範囲と判定に使う値を分けると、札が指す場所の変化を追えます。直接・間接に同じセルへ戻らないようにします。',
  '値だけを写すと、元の値の変更では更新されません。',
 ],dependencies),
};
