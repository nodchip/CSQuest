import {fitLampLine} from './observatory-lamp-regression.js';
import {featureCuts,featureEvaluate} from './square-features.js';
import {shapeFeature,shapeSamples} from './shape-features.js';

export const basisShapeCards=[
 '同じ正方形が別の位置にあっても、囲む長方形の幅と高さは同じ',
 '塗ったマスの数だけで、正方形と一列の模様を区別できる',
 '囲む長方形の幅と高さだけでは、中のマスの埋まり方の違いが消える',
 '模様の位置も知りたいときは、マスの座標など位置を表す値も残す',
];
export const basisSquareCards=[
 '元の値に境目を一つ置くと、中央に近いものを残して両端を同時に拾える',
 '値を二乗すると、負の側に離れた値も正の側に離れた値も大きく表される',
 '二乗した値を使うと、中央から離れたものを境目一つで拾える',
 '二乗の値だけを残すと、元の値が正か負かを区別できない',
];
export const basisCurveCards=[
 '元の値の列と二乗の列を作り、二つの係数と切片を学ぶ',
 '二乗を使った予測値は、どんな係数を選んでも元の値に対する直線になる',
 '新しい観測にも、訓練と同じ二乗の計算を使う',
 '観測した範囲の外でどれくらい当たるかは、別の観測がないと分からない',
];
export const basisProductCards=[
 '温度と風を足し合わせるだけの予測では、風に応じて温度の効き方を変えられない',
 '温度と風を掛けた値を新しい列にすると、その組み合わせの効きを表せる',
 '積の列があれば、温度と風そのものの効果を表す列を必ず消す',
 '特徴を増やしても、係数を選ぶのに使わなかった記録で確かめる',
];
export const basisAssumptionCards=[
 '手本に同じように合っても、見ていない札でどちらの方式が当たるかは、正解の付き方で変わる',
 '正解の付き方をすべて同じ重みで考えるこの例では、どの組の予測も平均正解率は同じになる',
 'どの実際の観測でも、どの方法を使っても平均は必ず50％になる',
 'どういう違いを予測に使うか、特徴を選ぶときに仮定を置いている',
];

const exact=(choice,expected)=>choice.length===expected.length&&expected.every(index=>choice.includes(index));
const number=value=>String(Number(value.toFixed(4)));
const mean=values=>values.reduce((sum,value)=>sum+value,0)/values.length;

const sampleShape={...shapeSamples,D:[0,5]};
const temperature=row=>row.temperature;
const wind=row=>row.wind;
const square=row=>row.temperature**2;
const product=row=>row.temperature*row.wind;
const curveRecords=[-2,-1,0,1,2].map(temperature=>({temperature,light:12+temperature+2*temperature**2}));
const curveValidation=[-1.5,0.5,1.5].map(temperature=>({temperature,light:12+temperature+2*temperature**2}));
const productRecords=[-1,1].flatMap(temperature=>[-1,1].map(wind=>({temperature,wind,light:10+2*temperature+3*wind+4*temperature*wind})));
const productValidation=[{temperature:.5,wind:-.5,light:8.5},{temperature:1,wind:.5,light:15.5}];

// In these balanced teaching records the centered feature columns are
// mutually orthogonal, so each slope is an independent least-squares fit.
function fitBasis(records,features){
 const columns=features.map(transform=>records.map(row=>({x:transform(row),y:row.light})));
 const weights=columns.map(column=>fitLampLine(column).slope);
 const baseline=mean(records.map(row=>row.light))-columns.reduce((sum,column,index)=>
  sum+mean(column.map(row=>row.x))*weights[index],0);
 const predict=row=>features.reduce((total,transform,index)=>total+weights[index]*transform(row),baseline);
 return {weights,baseline,predict};
}

function basisComparison(train,validation,base,expanded){
 return [base,expanded].map(features=>{
  const {weights,baseline,predict}=fitBasis(train,features);
  const mse=rows=>mean(rows.map(row=>(predict(row)-row.light)**2));
  return {weights,baseline,train:mse(train),validation:mse(validation),predictions:validation.map(predict)};
 });
}

export function compareCurveBasis(){
 return basisComparison(curveRecords,curveValidation,[temperature],[temperature,square]);
}

export function compareProductBasis(){
 return basisComparison(productRecords,productValidation,[temperature,wind],[temperature,wind,product]);
}

export function basisLabelCompletions(){
 const pairs=[0,1].flatMap(first=>[0,1].map(second=>[first,second]));
 return pairs.map(guess=>({guess,correct:pairs.map(labels=>guess.filter((value,index)=>value===labels[index]).length)}));
}

export function runBasisShapes(choice){
 return {ok:exact(choice,[0,2,3]),lines:[
  ...Object.entries(sampleShape).map(([name,cells])=>'札 '+name+'。塗ったマスは '+shapeFeature('area',cells)+
   ' 個。囲む長方形は '+shapeFeature('bounds',cells)+'。位置は '+shapeFeature('position',cells)+'。'),
  '同じ正方形の札ＡとＢは位置が違います。囲む長方形の幅と高さなら、ＡとＢを同じにして、一列のＣと区別できます。',
  '幅と高さだけでは、２マスだけ塗ったＤもＡ・Ｂと同じです。塗ったマスの数も加えると、この４枚を目的に合わせて分けられます。',
 ]};
}

export function runBasisSquare(choice){
 const bestOriginal=Math.max(...featureCuts.original.flatMap(cut=>['above','below'].map(direction=>
  featureEvaluate('original',cut,direction,'training').correct)));
 const squared=featureEvaluate('square',2.5,'above','training');
 return {ok:exact(choice,[1,2,3]),lines:[
  ...squared.rows.map(({x,feature,prediction})=>'中央からの位置 '+x+'。二乗は '+feature+'。'+(prediction?'拾う':'拾わない')+'。'),
  '元の値に片側だけを拾う境目を置くと、最良でも '+bestOriginal+'/4 件です。二乗が 2.5 より大きいものを拾うと '+squared.correct+'/4 件。',
  '二乗した値が同じなら左右は区別できません。符号も必要な目的なら、元の値を一緒に残します。',
 ]};
}

export function runBasisCurve(choice){
 const [line,curve]=compareCurveBasis();
 return {ok:exact(choice,[0,2,3]),lines:[
  ...curveRecords.map(({temperature,light})=>'温度 '+temperature+'。二乗 '+temperature**2+'。明るさ '+light+'。'),
  '訓練から、元の温度だけなら「'+line.baseline+' ＋ '+line.weights[0]+' × 温度」。二乗を足すと「'+
   curve.baseline+' ＋ '+curve.weights[0]+' × 温度 ＋ '+curve.weights[1]+' × 温度の二乗」です。',
  '別の３件で平均二乗誤差は、元の温度だけで '+number(line.validation)+'、二乗を足すと '+number(curve.validation)+'。',
  '係数を掛けて足す計算は同じでも、特徴の列に二乗があると、元の温度の変化に対して曲がった形を表せます。',
 ]};
}

export function runBasisProduct(choice){
 const [line,mixed]=compareProductBasis();
 return {ok:exact(choice,[0,1,3]),lines:[
  ...productRecords.map(({temperature,wind,light})=>'温度 '+temperature+'、風 '+wind+'、積 '+temperature*wind+'、明るさ '+light+'。'),
  '温度と風だけなら、係数は '+line.weights.join('・')+' です。積も使うと温度・風・積の係数は '+mixed.weights.join('・')+'。',
  '積を使った式では、温度の効き方が 2 ＋ 4 × 風 になります。風が −1 なら −2、１なら６です。',
  '取り置いた２件で平均二乗誤差は、積なしで '+number(line.validation)+'、積ありで '+number(mixed.validation)+'。',
 ]};
}

export function runBasisAssumptions(choice){
 const completion=basisLabelCompletions();
 const tendencies=[0.75,0.125,0.125,0];
 const expected=entry=>entry.correct.reduce((total,count,index)=>total+count*tendencies[index],0);
 return {ok:exact(choice,[0,1,3]),lines:[
  '２枚の未観測札に０か１の正解が付くとします。同じ手本であっても、未観測の正解は 00・01・10・11 のどれでもありえます。',
  ...completion.map(({guess,correct})=>'予測 '+guess.join('')+' の正解数は、正解の４通りに対して '+correct.join('・')+
   ' 件。４通りを同じ重みで見ると平均 '+mean(correct)+' / 2 件です。'),
  '正解が 00 になる場合が４分の３を占める別の例では、予測 00 の平均は '+expected(completion[0])+
   ' / 2 件、予測 11 は '+expected(completion[3])+' / 2 件に変わります。',
  '見ていない札の正解の付き方に何も優先順位をつけない、この例での結果です。実際の資料では、どんな違いに意味があるかを考えます。',
 ]};
}
