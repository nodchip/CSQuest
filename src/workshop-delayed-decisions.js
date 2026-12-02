function pickEager(condition,yes,no){return condition?yes:no;}
function pickDelayed(condition,yes,no){return (condition?yes:no)();}
export function watch(condition,eager,raise){
 const trace=[];
 const yes=()=>{trace.push('点灯');return '灯った';};
 const no=()=>{
  trace.push('消灯を試す');
  if(raise)throw new Error('予備の仕掛けがまだ外れている');
  return '消えた';
 };
 let result;
 try{result=eager?pickEager(condition,yes(),no()):pickDelayed(condition,yes,no);}
 catch(error){result=error.message;}
 return [trace.join(' → '),result];
}
const timing={
 caption:'選ばれない側も、関数へ渡す前に実行するか',
 columns:['値の渡し方','実行した操作','結果'],
 rows:[
  ['先に値を作る',...watch(true,true,false)],
  ['実行する手続きを渡す',...watch(true,false,false)],
  ['手続きを渡し、もう片方を選ぶ',...watch(false,false,false)],
 ],
};
const unused={
 caption:'今回は使わない方の手続きを呼ぶと、異常が起きる場合',
 columns:['値の渡し方','実行した操作','結果'],
 rows:[
  ['先に両方の値を作る',...watch(true,true,true)],
  ['選ばれるまで手続きを実行しない',...watch(true,false,true)],
 ],
};
export function* parts(start=1){
 for(let n=start;;n++)yield n*2;
}
function take(count){
 const generated=parts();
 const values=Array.from({length:count},()=>generated.next().value);
 return values.join('、');
}
const streams={
 caption:'終わりを決めていない列から、必要なところだけ取り出す',
 columns:['必要な個数','取り出したもの','次へ進んだ回数'],
 rows:[2,3,5].map(count=>[String(count),take(count),String(count)]),
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopDelayedDecisionsTrials={
 timing:step([
  'どちらも、選んだ後で点灯する操作だけを呼びます。',
  '先に値を作ると両方を呼びます。手続きを渡せば、選んだ側だけを呼べます。',
  '手続きを渡すと、選ぶ前に両方を必ず呼びます。',
 ],1,[
  '選ぶ関数を呼ぶ前に値を作っている場合は、両方が実行されます。',
  '値を求める時点と、どの側を実行するかを分けられました。',
  '手続き自体を渡してから、必要な方を呼び出せます。',
 ],timing),
 unused:step([
  '手続きを渡し、選んだ側だけ呼ぶと、使わない側の異常を起こさず点灯できます。',
  '先に両方の値を作っても、使わない側から異常は起きません。',
  '選ぶ側を変えずに、いつでも両方とも処理を飛ばします。',
 ],0,[
  '実行する側を選んでから値を求め、不要な異常や記録を避けられました。',
  'どちらを使うか決める前に計算すると、使わない側の仕掛けも動き、そこで止まってしまいます。',
  '今回は点灯の処理が必要です。選んだ側を呼びます。',
 ],unused),
 streams:step([
  '列の全部を先に作り終え、初めの3個を取ります。',
  '3個を取ると、続きの値も全て先に求めます。',
  '値を一つずつ作り、3個を取り出したらそこで止めます。',
 ],2,[
  '終わりがない列は、全部を作り終えるまで待てません。',
  '後の値はまだ必要ないので、ここでは作りません。',
  '必要な個数だけ値を求め、取り出せました。',
 ],streams),
};
