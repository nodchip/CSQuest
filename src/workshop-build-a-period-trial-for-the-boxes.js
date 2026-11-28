const size=512;
function sequence(base){
 const values=[1];
 for(let x=1;x<size;x++)values.push(values.at(-1)*base%21);
 return values;
}
const powers=sequence(2);
function order(base){return sequence(base).findIndex((value,i)=>i>0&&value===1);}
function probability(k){
 const groups=new Map();
 for(const [x,value] of powers.entries()){
  const angle=2*Math.PI*x*k/size;
  const [re,im]=groups.get(value)??[0,0];
  groups.set(value,[re+Math.cos(angle),im-Math.sin(angle)]);
 }
 return Array.from(groups.values()).reduce((sum,[re,im])=>sum+re*re+im*im,0)/size**2;
}
function measured(){
 return [[0,0,1],[85,1,6],[171,1,3],[256,1,2]].map(([k,n,d])=>[
  String(k),"約"+(100*probability(k)).toFixed(2)+"%",n+"/"+d,d+"は"+(powers[d]===1?"合う":"合わない"),
 ]);
}
const retries=[[2,"偶数なので続ける"],[4,"奇数なので別の底を試す"]].map(([base,action])=>[String(base),String(order(base)),action]);
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const periodTrialForBoxes={
 assemble:step(["最初に1入力だけを測り、全ての入力の干渉を使う","入力→余り→逆QFTと測定→古典の検査をつなぐ","周期の検査後に逆QFTで最初の番号を得る"],1,["先に一つの入力を選ぶと、繰り返し全体の干渉を使えません。","模型の部品をつないで測定分布を作れました。","分布の候補を測定してから、古典の検査を行います。"],{caption:"量子の部品と古典の検査を組む",columns:["順","処理","出てくるもの"],rows:[["1","入力を均等に用意する","0～511の振幅"],["2","21で割った2の累乗の余りへ結びつける","間隔6の繰り返し"],["3","逆QFTで振幅を合わせ、測定する","番号と分布"],["4","古典の計算で周期と約数を確かめる","検査結果"]]}),
 samples:step(["85から1/6を候補にし、6で余りが1に戻るか確かめる","測定番号85をそのまま周期にする","最頻の番号なら分母を調べなくてよい"],0,["分数の候補を元の規則に当て、使える周期を見つけました。","番号を512で割ってから分数で読みます。","出やすさと、分母が元の規則に合うかは別の確認です。"],{caption:"模型の測定例で候補を照合",columns:["番号","確率","近い分数","分母の検査"],rows:measured()}),
 classical:step(["周期6を約数として使う","8と21の最大公約数だけを使う","8の前後と21で最大公約数を取り、7と3を得る"],2,["周期と21の約数は別です。","今回は半分の周期の累乗の前後を使います。","量子の測定を、通常の整数計算で二つの約数につなげました。"],{caption:"周期から古典の計算で約数を求める",columns:["計算","結果","使い道"],rows:[["2の6乗を21で割る","余り1","6を確認"],["2の3乗","8","前後の7・9を作る"],["21との最大公約数","7、3","7×3で21"]]}),
 retry:step(["4の周期3を整数で二つに分けて続ける","周期3では同じ後処理を使わず、別の底でやり直す","底が変わっても周期は必ず6"],1,["この手順は偶数周期を条件にしています。","別の底で結果が条件に合うかを確かめました。","累乗の底を変えると余りの繰り返しも変わります。"],{caption:"同じ模型に別の底を入れる",columns:["底","周期","判定"],rows:retries}),
};
